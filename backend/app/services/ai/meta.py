from __future__ import annotations

import asyncio
import base64
import io
import time

import httpx
from PIL import Image

from app.services.ai.base import ImageProvider, ProviderError, ProviderRequest, ProviderResult
from app.services import image_processing as pipeline


ASPECT_SIZES = {
    "1:1": "1024x1024",
    "4:5": "1024x1280",
    "3:4": "1024x1365",
    "16:9": "1280x720",
    "9:16": "720x1280",
}


class MetaImageProvider(ImageProvider):
    """Meta Model API image editing through the OpenAI-compatible Images API."""

    name = "meta"

    def __init__(
        self,
        api_key: str,
        model: str,
        base_url: str = "https://api.meta.ai/v1",
        reasoning_strength: str = "high",
        timeout_seconds: float = 240.0,
    ) -> None:
        self.api_key = api_key
        self.model = model
        self.base_url = base_url.rstrip("/")
        self.reasoning_strength = reasoning_strength if reasoning_strength in {"low", "high"} else "high"
        self.timeout = httpx.Timeout(timeout_seconds, connect=20.0)

    async def generate(self, request: ProviderRequest) -> ProviderResult:
        started = time.perf_counter()
        source_png = await asyncio.to_thread(self._to_png, request.image_bytes)
        fields = {
            "model": self.model,
            "prompt": request.prompt,
            "n": "1",
            "size": ASPECT_SIZES.get(request.aspect_ratio, "1024x1024"),
            "response_format": "b64_json",
            "reasoning_strength": self.reasoning_strength,
            "tool_enablement": '{"enable_image_search": false, "enable_web_search": false, "enable_shell": false}',
        }
        files = {"image": ("source.png", source_png, "image/png")}

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            try:
                response = await client.post(
                    f"{self.base_url}/images/edits",
                    headers={"Authorization": f"Bearer {self.api_key}"},
                    data=fields,
                    files=files,
                )
            except httpx.HTTPError as exc:
                raise ProviderError(
                    "The Meta image service could not be reached. Please try again.",
                    retryable=True,
                ) from exc

            if response.status_code >= 400:
                raise self._error_for(response)

            try:
                payload = response.json()
            except ValueError as exc:
                raise ProviderError("Meta returned an unreadable response.", retryable=True) from exc

            image_bytes = await self._image_bytes_from_payload(client, payload)
            upstream_format = str(payload.get("output_format") or "webp")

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
                "upstream_format": upstream_format,
                "view": request.view,
                "usage": payload.get("usage"),
            },
        )

    @staticmethod
    def _to_png(data: bytes) -> bytes:
        with Image.open(io.BytesIO(data)) as opened:
            opened.load()
            image = opened.convert("RGBA" if "A" in opened.getbands() else "RGB")
        output = io.BytesIO()
        image.save(output, format="PNG")
        return output.getvalue()

    async def _image_bytes_from_payload(
        self,
        client: httpx.AsyncClient,
        payload: dict,
    ) -> bytes:
        items = payload.get("data") or []
        if not items:
            raise ProviderError("Meta did not return an image. Try a different direction or image.")
        item = items[0]
        encoded = item.get("b64_json")
        if encoded:
            try:
                return base64.b64decode(encoded)
            except Exception as exc:
                raise ProviderError("Meta returned an invalid image payload.", retryable=True) from exc
        url = item.get("url")
        if url:
            try:
                response = await client.get(url)
                response.raise_for_status()
                return response.content
            except httpx.HTTPError as exc:
                raise ProviderError("The Meta image download failed. Please try again.", retryable=True) from exc
        raise ProviderError("Meta did not return image data. Try a different direction or image.")

    def _error_for(self, response: httpx.Response) -> ProviderError:
        code = None
        message = ""
        try:
            payload = response.json()
            error = payload.get("error") or {}
            code = error.get("code") or error.get("type")
            message = str(error.get("message") or "")
        except ValueError:
            message = response.text

        message = self._safe_error(message)
        status = response.status_code
        if status == 401:
            return ProviderError("The Meta API key was rejected. Check META_API_KEY.", retryable=False)
        if status == 402:
            return ProviderError(
                "Meta billing is not configured for this API key. Resolve the billing issue in the Meta dashboard.",
                retryable=False,
            )
        if status == 429:
            return ProviderError(
                "The Meta image service hit a rate or quota limit. Please try again shortly.",
                retryable=True,
            )
        if status >= 500:
            return ProviderError("The Meta image service is temporarily unavailable. Please try again.", retryable=True)
        detail = f" ({code})" if code else ""
        return ProviderError(f"Meta image generation failed{detail}: {message or 'Unknown error.'}")

    def _safe_error(self, message: str) -> str:
        if self.api_key:
            message = message.replace(self.api_key, "[redacted]")
        return " ".join(message.split())[:320]
