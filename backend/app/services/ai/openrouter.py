from __future__ import annotations

import asyncio
import base64
import io
import time

import httpx
from PIL import Image

from app.services.ai.base import ImageProvider, ProviderError, ProviderRequest, ProviderResult
from app.services import image_processing as pipeline


class OpenRouterImageProvider(ImageProvider):
    """OpenRouter Image API with reference-image editing support."""

    name = "openrouter"

    def __init__(
        self,
        api_key: str,
        model: str,
        base_url: str = "https://openrouter.ai/api/v1",
        resolution: str = "1K",
        timeout_seconds: float = 240.0,
    ) -> None:
        self.api_key = api_key
        self.model = model
        self.base_url = base_url.rstrip("/")
        self.resolution = resolution
        self.timeout = httpx.Timeout(timeout_seconds, connect=20.0)

    async def generate(self, request: ProviderRequest) -> ProviderResult:
        started = time.perf_counter()
        data_url = await asyncio.to_thread(self._to_data_url, request.image_bytes)
        payload = {
            "model": self.model,
            "prompt": request.prompt,
            "input_references": [
                {"type": "image_url", "image_url": {"url": data_url}},
            ],
            "aspect_ratio": request.aspect_ratio,
            "resolution": self.resolution,
            "output_format": "png",
            "response_format": "b64_json",
            "n": 1,
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            try:
                response = await client.post(
                    f"{self.base_url}/images",
                    headers={"Authorization": f"Bearer {self.api_key}"},
                    json=payload,
                )
            except httpx.HTTPError as exc:
                raise ProviderError(
                    "The OpenRouter image service could not be reached. Please try again.",
                    retryable=True,
                ) from exc

            if response.status_code >= 400:
                raise self._error_for(response)

            try:
                body = response.json()
            except ValueError as exc:
                raise ProviderError("OpenRouter returned an unreadable response.", retryable=True) from exc

            image_bytes, media_type = await self._image_bytes_from_payload(client, body)
            usage = body.get("usage")

        try:
            with Image.open(io.BytesIO(image_bytes)) as opened:
                opened.load()
                source = opened.convert("RGBA" if "A" in opened.getbands() else "RGB")
            result_image = await asyncio.to_thread(
                pipeline.normalize_result,
                source,
                request.aspect_ratio,
                request.settings.remove_background,
            )
            data = await asyncio.to_thread(pipeline.encode_image, result_image, "PNG")
        except Exception as exc:
            raise ProviderError("The generated image could not be processed.") from exc

        duration_ms = int((time.perf_counter() - started) * 1000)
        return ProviderResult(
            image_bytes=data,
            mime_type="image/png",
            provider=self.name,
            model=self.model,
            duration_ms=duration_ms,
            width=result_image.width,
            height=result_image.height,
            format="PNG",
            metadata={
                "upstream_format": media_type,
                "view": request.view,
                "usage": usage,
            },
        )

    @staticmethod
    def _to_data_url(data: bytes) -> str:
        with Image.open(io.BytesIO(data)) as opened:
            opened.load()
            image = opened.convert("RGBA" if "A" in opened.getbands() else "RGB")
        output = io.BytesIO()
        image.save(output, format="PNG")
        encoded = base64.b64encode(output.getvalue()).decode("ascii")
        return f"data:image/png;base64,{encoded}"

    async def _image_bytes_from_payload(
        self,
        client: httpx.AsyncClient,
        payload: dict,
    ) -> tuple[bytes, str]:
        items = payload.get("data") or []
        if not items:
            raise ProviderError("OpenRouter did not return an image. Try a different direction or image.")
        item = items[0]
        media_type = str(item.get("media_type") or "image/png")
        encoded = item.get("b64_json")
        if encoded:
            try:
                return base64.b64decode(encoded), media_type
            except Exception as exc:
                raise ProviderError("OpenRouter returned an invalid image payload.", retryable=True) from exc
        url = item.get("url")
        if url:
            try:
                response = await client.get(url)
                response.raise_for_status()
                return response.content, media_type
            except httpx.HTTPError as exc:
                raise ProviderError("The OpenRouter image download failed. Please try again.", retryable=True) from exc
        raise ProviderError("OpenRouter did not return image data. Try a different direction or image.")

    def _error_for(self, response: httpx.Response) -> ProviderError:
        message = ""
        code = None
        metadata = {}
        try:
            payload = response.json()
            error = payload.get("error") or {}
            message = str(error.get("message") or "")
            code = error.get("code")
            metadata = error.get("metadata") or {}
        except ValueError:
            message = response.text

        message = self._safe_error(message)
        status = response.status_code
        limit_source = metadata.get("limit_source")
        if status == 401:
            return ProviderError("The OpenRouter API key was rejected. Check OPENROUTER_API_KEY.")
        if status == 402:
            if limit_source == "openrouter_in_flight_budget":
                return ProviderError(
                    "OpenRouter's in-flight budget is full. Wait a moment and try again.",
                    retryable=True,
                )
            return ProviderError(
                "OpenRouter has insufficient credits. Add credits at "
                "https://openrouter.ai/settings/credits, then retry.",
            )
        if status == 403:
            return ProviderError("The OpenRouter API key spending limit is exhausted.")
        if status == 429:
            return ProviderError(
                "OpenRouter hit a rate limit. Please try again shortly.",
                retryable=True,
            )
        if status >= 500:
            return ProviderError(
                "The OpenRouter image service is temporarily unavailable. Please try again.",
                retryable=True,
            )
        detail = f" ({code})" if code else ""
        return ProviderError(f"OpenRouter image generation failed{detail}: {message or 'Unknown error.'}")

    def _safe_error(self, message: str) -> str:
        if self.api_key:
            message = message.replace(self.api_key, "[redacted]")
        return " ".join(message.split())[:320]
