from __future__ import annotations

import io
import logging
import time
import uuid
from datetime import datetime, timezone

from fastapi import HTTPException
from PIL import Image
from starlette.background import BackgroundTasks

from app.repository import Repository
from app.schemas import (
    CharacterOptions,
    GenerationRecord,
    GenerationRequest,
    GenerationSettings,
    MediaInfo,
    StyleInfo,
)
from app.services import image_processing as pipeline
from app.services.ai.base import ImageProvider, ProviderError, ProviderRequest
from app.services.prompts import build_prompt
from app.services.storage import StorageService
from app.services.styles import get_style

logger = logging.getLogger("gotodev-art")


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def media_info_from_document(document: dict) -> MediaInfo:
    return MediaInfo(
        url=document["url"],
        width=int(document["width"]),
        height=int(document["height"]),
        format=document["format"],
        size_bytes=int(document["size_bytes"]),
    )


def _default_title(payload: GenerationRequest, style: StyleInfo) -> str:
    if payload.title:
        return payload.title
    if payload.prompt:
        compact = " ".join(payload.prompt.split())
        return compact[:72].rstrip(".,") or style.name
    noun = "Character" if payload.mode == "character" else "Portrait"
    return f"{style.name} {noun}"


def to_record(document: dict) -> GenerationRecord:
    result = document.get("result")
    return GenerationRecord(
        id=document["id"],
        status=document["status"],
        mode=document["mode"],
        style_id=document["style_id"],
        style_name=document["style_name"],
        title=document["title"],
        prompt=document.get("prompt", ""),
        settings=GenerationSettings(**document.get("settings", {})),
        character=CharacterOptions(**document.get("character", {})),
        source=media_info_from_document(document["source"]),
        result=media_info_from_document(result) if result else None,
        provider=document["provider"],
        model=document["model"],
        duration_ms=document.get("duration_ms"),
        error=document.get("error"),
        favorite=bool(document.get("favorite", False)),
        created_at=document["created_at"],
        updated_at=document["updated_at"],
    )


async def create_generation(
    *,
    repo: Repository,
    storage: StorageService,
    provider: ImageProvider,
    session_id: str,
    payload: GenerationRequest,
    background_tasks: BackgroundTasks,
) -> dict:
    upload = await repo.get_upload(payload.upload_id, session_id)
    if not upload:
        raise HTTPException(status_code=404, detail="Source image not found for this session.")

    style = get_style(payload.style_id)
    if style is None:
        raise HTTPException(status_code=422, detail="Unknown artistic style.")

    now = utcnow()
    generation_id = uuid.uuid4().hex
    source = {
        "url": storage.media_url(upload["storage_path"]),
        "storage_path": upload["storage_path"],
        "width": upload["width"],
        "height": upload["height"],
        "format": upload["format"],
        "size_bytes": upload["size_bytes"],
    }
    document = {
        "id": generation_id,
        "session_id": session_id,
        "upload_id": payload.upload_id,
        "status": "queued",
        "mode": payload.mode,
        "style_id": style.id,
        "style_name": style.name,
        "title": _default_title(payload, style),
        "prompt": payload.prompt,
        "settings": payload.settings.model_dump(),
        "character": payload.character.model_dump(),
        "source": source,
        "result": None,
        "provider": provider.name,
        "model": provider.model,
        "duration_ms": None,
        "error": None,
        "favorite": False,
        "created_at": now,
        "updated_at": now,
    }
    await repo.create_generation(document)

    background_tasks.add_task(
        process_generation,
        repo=repo,
        storage=storage,
        provider=provider,
        generation_id=generation_id,
        session_id=session_id,
        source_path=upload["storage_path"],
        style=style,
        payload=payload,
    )
    return document


async def process_generation(
    *,
    repo: Repository,
    storage: StorageService,
    provider: ImageProvider,
    generation_id: str,
    session_id: str,
    source_path: str,
    style: StyleInfo,
    payload: GenerationRequest,
) -> None:
    started = time.perf_counter()
    await repo.update_generation(
        generation_id,
        session_id,
        {"status": "processing", "started_at": utcnow()},
    )
    try:
        source_bytes = await storage.read(source_path)
        mime_type = storage.mime_for(source_path)

        if payload.mode == "character" and payload.character.contact_sheet:
            views = [
                ("front", "Front"),
                ("three-quarter", "Three-quarter"),
                ("profile", "Profile"),
                ("full-body", "Full body"),
            ]
            images: list[tuple[Image.Image, str]] = []
            per_view: list[dict] = []
            provider_name = provider.name
            model = provider.model
            for view, label in views:
                prompt = build_prompt(
                    style,
                    payload.settings,
                    payload.character,
                    payload.prompt,
                    mode="character",
                    view=view,
                )
                result = await provider.generate(
                    ProviderRequest(
                        image_bytes=source_bytes,
                        mime_type=mime_type,
                        style=style,
                        settings=payload.settings,
                        character=payload.character,
                        prompt=prompt,
                        aspect_ratio=payload.settings.aspect_ratio,
                        view=view,
                    )
                )
                with Image.open(io.BytesIO(result.image_bytes)) as opened:
                    opened.load()
                    images.append((opened.copy(), label))
                if len(per_view) == 0:
                    provider_name = result.provider
                    model = result.model
                per_view.append(
                    {
                        "view": view,
                        "duration_ms": result.duration_ms,
                        "provider": result.provider,
                        "model": result.model,
                    }
                )
            sheet = pipeline.compose_contact_sheet(images)
            data = pipeline.encode_image(sheet, "PNG")
            width, height, image_format = sheet.width, sheet.height, "PNG"
            metadata = {"contact_sheet": True, "views": [view for view, _ in views], "per_view": per_view}
        else:
            view = payload.character.view if payload.mode == "character" else None
            prompt = build_prompt(
                style,
                payload.settings,
                payload.character,
                payload.prompt,
                mode=payload.mode,
                view=view,
            )
            result = await provider.generate(
                ProviderRequest(
                    image_bytes=source_bytes,
                    mime_type=mime_type,
                    style=style,
                    settings=payload.settings,
                    character=payload.character,
                    prompt=prompt,
                    aspect_ratio=payload.settings.aspect_ratio,
                    view=view,
                )
            )
            data = result.image_bytes
            width, height, image_format = result.width, result.height, result.format
            provider_name = result.provider
            model = result.model
            metadata = result.metadata

        relative = await storage.save_output(data, image_format)
        duration_ms = int((time.perf_counter() - started) * 1000)
        result_document = {
            "url": storage.media_url(relative),
            "storage_path": relative,
            "width": width,
            "height": height,
            "format": image_format,
            "size_bytes": len(data),
        }
        await repo.update_generation(
            generation_id,
            session_id,
            {
                "status": "completed",
                "result": result_document,
                "provider": provider_name,
                "model": model,
                "duration_ms": duration_ms,
                "error": None,
                "result_meta": metadata,
            },
        )
    except ProviderError as exc:
        logger.warning("Generation %s failed: %s", generation_id, exc.message)
        await repo.update_generation(
            generation_id,
            session_id,
            {
                "status": "failed",
                "error": exc.message,
                "duration_ms": int((time.perf_counter() - started) * 1000),
            },
        )
    except Exception:
        logger.exception("Generation %s crashed", generation_id)
        await repo.update_generation(
            generation_id,
            session_id,
            {
                "status": "failed",
                "error": "The studio could not complete this artwork. Please try again.",
                "duration_ms": int((time.perf_counter() - started) * 1000),
            },
        )
