from __future__ import annotations

import asyncio
import base64
import io
import time

import httpx
from PIL import Image

from app.services.ai.base import ImageProvider, ProviderError, ProviderRequest, ProviderResult
from app.services import image_processing as pipeline


_SIZE_BY_ASPECT = {
    "1:1": "1024x1024",
    "4:5": "1024x1280",
    "3:4": "1152x1536",
    "16:9": "1536x864",
    "9:16": "864x1536",
}


class OpenAIImageProvider(ImageProvider):
    """OpenAI GPT Image editing through /v1/images/edits."""

    name = "openai"

    def __init__(
        self,
        api_key: str,
        model: str,
        base_url: str = "https://api.openai.com/v1",
        quality: str = "medium",
        complexity: str = "medium",
        timeout_seconds: float = 300.0,
    ) -> None:
        self.api_key = api_key
        self.model = model
        self.base_url = base_url.rstrip("/")
        self.quality = quality
        self.complexity = complexity
        self.timeout = httpx.Timeout(timeout_seconds, connect=20.0)

    async def generate(self, request: ProviderRequest) -> ProviderResult:
        started = time.perf_counter()
        png_bytes = await asyncio.to_thread(self._to_png, request.image_bytes)
        data = {
            "model": self.model,
            "prompt": request.prompt,
            "size": _SIZE_BY_ASPECT.get(request.aspect_ratio, "1024x1536"),
            "quality": self.quality,
            "complexity": self.complexity,
            "n": "1",
            "output_format": "png",
        }
        if request.settings.remove_background:
            data["background"] = "transparent"

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            try:
                response = await client.post(
                    f"{self.base_url}/images/edits",
                    headers={"Authorization": f"Bearer {self.api_key}"},
                    files={"image": ("source.png", png_bytes, "image/png")},
                    data=data,
                )
            except httpx.HTTPError as exc:
                raise ProviderError(
                    "The OpenAI image service could not be reached. Please try again.",
                    retryable=True,
                ) from exc

            if response.status_code >= 400:
                raise self._error_for(response)

            try:
                body = response.json()
            except ValueError as exc:
                raise ProviderError("OpenAI returned an unreadable response.", retryable=True) from exc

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
            data_bytes = await asyncio.to_thread(pipeline.encode_image, result_image, "PNG")
        except Exception as exc:
            raise ProviderError("The generated image could not be processed.") from exc

        duration_ms = int((time.perf_counter() - started) * 1000)
        return ProviderResult(
            image_bytes=data_bytes,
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
                "quality": self.quality,
                "complexity": self.complexity,
                "size": data["size"],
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
    ) -> tuple[bytes, str]:
        items = payload.get("data") or []
        if not items:
            raise ProviderError("OpenAI did not return an image. Try a different direction or image.")
        item = items[0]
        media_type = str(item.get("media_type") or "image/png")
        encoded = item.get("b64_json")
        if encoded:
            try:
                return base64.b64decode(encoded), media_type
            except Exception as exc:
                raise ProviderError("OpenAI returned an invalid image payload.", retryable=True) from exc
        url = item.get("url")
        if url:
            try:
                response = await client.get(url)
                response.raise_for_status()
                return response.content, media_type
            except httpx.HTTPError as exc:
                raise ProviderError("The OpenAI image download failed. Please try again.", retryable=True) from exc
        raise ProviderError("OpenAI did not return image data. Try a different direction or image.")

    def _error_for(self, response: httpx.Response) -> ProviderError:
        message = ""
        code = None
        error_type = None
        try:
            payload = response.json()
            error = payload.get("error") or {}
            message = str(error.get("message") or "")
            code = error.get("code")
            error_type = error.get("type")
        except ValueError:
            message = response.text

        message = self._safe_error(message)
        status = response.status_code
        if status == 401:
            return ProviderError("The OpenAI API key was rejected. Check OPENAI_API_KEY.")
        if status == 403:
            return ProviderError(
                "OpenAI denied this request. Complete API organization verification or check the key permissions."
            )
        if status == 429:
            if code == "credit_balance_exhausted" or error_type == "insufficient_quota":
                return ProviderError(
                    "The OpenAI account has no image credits. Add credits at "
                    "https://platform.openai.com/settings/organization/billing/, then retry."
                )
            return ProviderError(
                "OpenAI hit a rate limit. Please try again shortly.",
                retryable=True,
            )
        if status >= 500:
            return ProviderError(
                "The OpenAI image service is temporarily unavailable. Please try again.",
                retryable=True,
            )
        detail = f" ({code})" if code else ""
        return ProviderError(f"OpenAI image generation failed{detail}: {message or 'Unknown error.'}")

    def _safe_error(self, message: str) -> str:
        if self.api_key:
            message = message.replace(self.api_key, "[redacted]")
        return " ".join(message.split())[:320]
