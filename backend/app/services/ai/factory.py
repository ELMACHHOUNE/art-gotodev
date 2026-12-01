from app.config import Settings
from app.services.ai.base import ImageProvider
from app.services.ai.gemini import GeminiImageProvider
from app.services.ai.local import LocalStudioProvider


def build_provider(settings: Settings) -> ImageProvider:
    provider = settings.ai_provider.strip().lower()
    if provider == "gemini" and settings.gemini_configured:
        return GeminiImageProvider(
            api_key=settings.gemini_api_key,
            model=settings.gemini_image_model,
        )
    return LocalStudioProvider()
