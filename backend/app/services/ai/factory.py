from app.config import Settings
from app.services.ai.base import ImageProvider
from app.services.ai.fallback import FallbackImageProvider
from app.services.ai.gemini import GeminiImageProvider
from app.services.ai.kie import KieImageProvider
from app.services.ai.local import LocalStudioProvider
from app.services.ai.meta import MetaImageProvider
from app.services.ai.openai import OpenAIImageProvider
from app.services.ai.openrouter import OpenRouterImageProvider


def _primary_provider(settings: Settings) -> ImageProvider:
    provider = settings.ai_provider.strip().lower()
    if provider == "gemini" and settings.gemini_configured:
        return GeminiImageProvider(
            api_key=settings.gemini_api_key,
            model=settings.gemini_image_model,
        )
    if provider == "meta" and settings.meta_configured:
        return MetaImageProvider(
            api_key=settings.meta_api_key,
            model=settings.meta_image_model,
            base_url=settings.meta_base_url,
            reasoning_strength=settings.meta_reasoning_strength,
        )
    if provider == "openrouter" and settings.openrouter_configured:
        return OpenRouterImageProvider(
            api_key=settings.openrouter_api_key,
            model=settings.openrouter_image_model,
            base_url=settings.openrouter_base_url,
            resolution=settings.openrouter_resolution,
        )
    if provider == "openai" and settings.openai_configured:
        return OpenAIImageProvider(
            api_key=settings.openai_api_key,
            model=settings.openai_image_model,
            base_url=settings.openai_base_url,
            quality=settings.openai_image_quality,
            complexity=settings.openai_image_complexity,
        )
    if provider == "kie" and settings.kie_configured:
        return KieImageProvider(
            api_key=settings.kie_api_key,
            model=settings.kie_image_model,
            base_url=settings.kie_base_url,
            upload_url=settings.kie_upload_url,
            size=settings.kie_image_size,
            poll_interval=settings.kie_poll_interval_seconds,
            timeout_seconds=settings.kie_timeout_seconds,
        )
    return LocalStudioProvider()


def build_provider(settings: Settings) -> ImageProvider:
    primary = _primary_provider(settings)
    if primary.name == "studio-local" or not settings.ai_fallback_local:
        return primary
    return FallbackImageProvider(primary, LocalStudioProvider())
