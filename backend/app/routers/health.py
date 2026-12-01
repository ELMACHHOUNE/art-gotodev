from datetime import datetime, timezone

from fastapi import APIRouter, Request

from app import __version__
from app.schemas import HealthResponse, MetaResponse

router = APIRouter(tags=["system"])


def _provider_configured(settings, provider_name: str) -> bool:
    if provider_name == "gemini":
        return settings.gemini_configured
    if provider_name == "meta":
        return settings.meta_configured
    if provider_name == "openrouter":
        return settings.openrouter_configured
    if provider_name == "openai":
        return settings.openai_configured
    if provider_name == "kie":
        return settings.kie_configured
    return False


@router.get("/health", response_model=HealthResponse)
async def health(request: Request) -> HealthResponse:
    repo = request.app.state.repo
    provider = request.app.state.provider
    settings = request.app.state.settings
    database_ok = await repo.ping()
    return HealthResponse(
        status="ok" if database_ok else "degraded",
        app=settings.app_name,
        version=__version__,
        database=repo.database_mode,
        ai_provider=provider.name,
        ai_configured=_provider_configured(settings, provider.name),
        timestamp=datetime.now(timezone.utc),
    )


@router.get("/meta", response_model=MetaResponse)
async def meta(request: Request) -> MetaResponse:
    repo = request.app.state.repo
    provider = request.app.state.provider
    settings = request.app.state.settings
    note = None
    if provider.name == "studio-local":
        if settings.ai_provider == "openai" and not settings.openai_configured:
            note = "OPENAI_API_KEY is not configured. The studio is running its local stylistic preview pipeline."
        elif settings.ai_provider == "openrouter" and not settings.openrouter_configured:
            note = "OPENROUTER_API_KEY is not configured. The studio is running its local stylistic preview pipeline."
        elif settings.ai_provider == "kie" and not settings.kie_configured:
            note = "KIE_API_KEY is not configured. The studio is running its local stylistic preview pipeline."
        elif settings.ai_provider == "meta" and not settings.meta_configured:
            note = "META_API_KEY is not configured. The studio is running its local stylistic preview pipeline."
        elif settings.ai_provider == "gemini" and not settings.gemini_configured:
            note = "GEMINI_API_KEY is not configured. The studio is running its local stylistic preview pipeline."
        else:
            note = "The studio is running the local stylistic preview pipeline."
    return MetaResponse(
        app_name=settings.app_name,
        version=__version__,
        environment=settings.app_env,
        provider=provider.name,
        model=provider.model,
        ai_configured=_provider_configured(settings, provider.name),
        provider_note=note,
        database_mode=repo.database_mode,
        storage_mode="local-filesystem",
        max_upload_size_mb=settings.max_upload_size_mb,
        allowed_formats=["JPEG", "PNG", "WebP"],
        session_persistence=repo.database_mode == "mongodb",
    )
