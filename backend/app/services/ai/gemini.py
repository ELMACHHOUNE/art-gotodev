from __future__ import annotations

import asyncio
import io
import time

from PIL import Image

from app.services.ai.base import ImageProvider, ProviderError, ProviderRequest, ProviderResult
from app.services import image_processing as pipeline


class GeminiImageProvider(ImageProvider):
    """Gemini image generation/editing through the official Google Gen AI SDK."""

    name = "gemini"

    def __init__(self, api_key: str, model: str) -> None:
        self.api_key = api_key
        self.model = model
        try:
            from google import genai
        except Exception as exc:  # pragma: no cover - dependency guard
            raise ProviderError("google-genai is not installed on the server.") from exc
        self._genai = genai
        self._client = genai.Client(api_key=api_key)

    async def generate(self, request: ProviderRequest) -> ProviderResult:
        started = time.perf_counter()
        from google.genai import types

        image_part = types.Part.from_bytes(data=request.image_bytes, mime_type=request.mime_type)
        contents = [request.prompt, image_part]

        try:
            config = types.GenerateContentConfig(
                response_modalities=["IMAGE"],
                image_config=types.ImageConfig(aspect_ratio=request.aspect_ratio),
            )
            response = await self._client.aio.models.generate_content(
                model=self.model,
                contents=contents,
                config=config,
            )
        except Exception as first_error:
            message = str(first_error).lower()
            if "image_config" in message or "response_modalities" in message or "invalid" in message:
                try:
                    response = await self._client.aio.models.generate_content(
                        model=self.model,
                        contents=contents,
                        config=types.GenerateContentConfig(response_modalities=["TEXT", "IMAGE"]),
                    )
                except Exception as second_error:
                    raise ProviderError(self._safe_error(second_error), retryable=True) from second_error
            else:
                raise ProviderError(self._safe_error(first_error), retryable=True) from first_error

        image_bytes: bytes | None = None
        mime_type = "image/png"
        text_fragments: list[str] = []
        parts = getattr(response, "parts", None) or []
        for part in parts:
            inline = getattr(part, "inline_data", None)
            if inline is not None:
                data = getattr(inline, "data", None)
                if isinstance(data, str):
                    import base64

                    data = base64.b64decode(data)
                if data:
                    image_bytes = data
                    mime_type = getattr(inline, "mime_type", None) or "image/png"
                    break
            text = getattr(part, "text", None)
            if text:
                text_fragments.append(text)

        if not image_bytes:
            detail = " ".join(text_fragments).strip()[:240]
            raise ProviderError(
                "The model did not return an image."
                + (f" Model response: {detail}" if detail else " Try a different direction or image.")
            )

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
                "upstream_mime_type": mime_type,
                "view": request.view,
            },
        )

    def _safe_error(self, error: Exception) -> str:
        message = str(error)
        if self.api_key:
            message = message.replace(self.api_key, "[redacted]")
        message = " ".join(message.split())
        if not message:
            message = "The Gemini request failed."
        return message[:320]
