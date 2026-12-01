from __future__ import annotations

import asyncio
import io
import time

from PIL import Image

from app.services.ai.base import ImageProvider, ProviderError, ProviderRequest, ProviderResult
from app.services import image_processing as pipeline


class LocalStudioProvider(ImageProvider):
    """Deterministic offline image-to-image pipeline.

    This is a genuine processing pipeline, not a fake result: it applies a
    style-specific transformation with Pillow/OpenCV. It cannot invent new
    clothing or poses, so the interface labels it as a local preview.
    """

    name = "studio-local"
    model = "art-studio-local-v1"

    async def generate(self, request: ProviderRequest) -> ProviderResult:
        started = time.perf_counter()
        try:
            with Image.open(io.BytesIO(request.image_bytes)) as opened:
                opened.load()
                source = opened.convert("RGBA" if "A" in opened.getbands() else "RGB")
            styled = await asyncio.to_thread(
                pipeline.apply_style,
                source,
                request.style.id,
                colors=request.settings.colors,
                prompt=request.prompt,
                background=request.settings.background,
                detail=request.settings.detail,
                preserve_face=request.settings.preserve_face,
                view=request.view if request.character.view != "front" or request.view else None,
            )
            result_image = await asyncio.to_thread(
                pipeline.normalize_result,
                styled,
                request.aspect_ratio,
                request.settings.remove_background,
            )
            data = await asyncio.to_thread(pipeline.encode_image, result_image, "PNG")
        except ProviderError:
            raise
        except Exception as exc:
            raise ProviderError("The local studio pipeline could not process this image.") from exc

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
                "pipeline": "Pillow + OpenCV",
                "note": "Local stylistic preview. Semantic edits require the Gemini provider.",
                "view": request.view,
            },
        )
