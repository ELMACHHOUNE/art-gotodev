from __future__ import annotations

import logging
import re
import secrets
from contextlib import asynccontextmanager
from urllib.parse import urlparse

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app import __version__
from app.config import get_settings
from app.repository import build_repository
from app.routers import characters, generations, health, media, styles, uploads
from app.services.ai import build_provider
from app.services.image_processing import ImageValidationError
from app.services.storage import StorageService

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger("gotodev-art")

SESSION_PATTERN = re.compile(r"^[A-Za-z0-9_-]{20,64}$")
UNSAFE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    storage = StorageService(settings)
    storage.ensure_directories()
    repo = await build_repository(settings)
    provider = build_provider(settings)

    app.state.settings = settings
    app.state.storage = storage
    app.state.repo = repo
    app.state.provider = provider

    logger.info(
        "%s %s started — database=%s provider=%s model=%s",
        settings.app_name,
        __version__,
        repo.database_mode,
        provider.name,
        provider.model,
    )
    if repo.database_mode == "memory":
        logger.warning(
            "MongoDB is not configured or unreachable. Sessions and artworks are ephemeral. "
            "Set MONGODB_URI to a standard mongodb:// Atlas connection string."
        )
    if provider.name == "studio-local":
        logger.warning(
            "No hosted image provider is active. Set KIE_API_KEY and AI_PROVIDER=kie, "
            "OPENAI_API_KEY and AI_PROVIDER=openai, OPENROUTER_API_KEY and AI_PROVIDER=openrouter, "
            "META_API_KEY and AI_PROVIDER=meta, or GEMINI_API_KEY and AI_PROVIDER=gemini "
            "for full semantic generation."
        )

    try:
        yield
    finally:
        await provider.close()
        await repo.close()


app = FastAPI(
    title="GoToDev Art API",
    description=(
        "Creative technology API for GoToDev Art. Upload a portrait, apply an artistic "
        "direction and create original character artwork. Session ownership is enforced "
        "with an httpOnly cookie; media is private to the session that created it."
    ),
    version=__version__,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)


@app.middleware("http")
async def session_middleware(request: Request, call_next):
    settings = request.app.state.settings
    session_id = request.cookies.get(settings.session_cookie_name)
    is_new = False
    if not session_id or not SESSION_PATTERN.match(session_id):
        session_id = secrets.token_urlsafe(24)
        is_new = True
    request.state.session_id = session_id

    repo = getattr(request.app.state, "repo", None)
    if repo is not None:
        try:
            await repo.touch_session(session_id)
        except Exception:
            logger.exception("Could not touch session")

    if request.method in UNSAFE_METHODS:
        origin = request.headers.get("origin")
        if origin:
            allowed = set(settings.cors_origin_list)
            same_host = urlparse(origin).netloc == request.url.netloc
            if origin not in allowed and not same_host:
                return JSONResponse(
                    status_code=403,
                    content={"detail": "Origin is not allowed to modify studio data."},
                )

    response = await call_next(request)

    if is_new:
        response.set_cookie(
            key=settings.session_cookie_name,
            value=session_id,
            max_age=settings.session_cookie_max_age_days * 24 * 60 * 60,
            httponly=True,
            samesite="lax",
            secure=settings.is_production,
            path="/",
        )

    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
    max_age=600,
)


@app.exception_handler(ImageValidationError)
async def image_validation_handler(request: Request, exc: ImageValidationError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})


@app.get("/", include_in_schema=False)
async def root() -> dict:
    settings = get_settings()
    return {
        "name": "GoToDev Art API",
        "version": __version__,
        "api": settings.api_prefix,
        "docs": "/docs",
    }


api_prefix = get_settings().api_prefix
app.include_router(health.router, prefix=api_prefix)
app.include_router(styles.router, prefix=api_prefix)
app.include_router(uploads.router, prefix=api_prefix)
app.include_router(media.router, prefix=api_prefix)
app.include_router(generations.router, prefix=api_prefix)
app.include_router(characters.router, prefix=api_prefix)
