import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, File, HTTPException, Request, UploadFile

from app.deps import get_repo, get_session_id, get_settings_from_app, get_storage
from app.schemas import MediaInfo, UploadResponse
from app.services import image_processing as pipeline

router = APIRouter(prefix="/uploads", tags=["uploads"])


@router.post("", response_model=UploadResponse, status_code=201)
async def upload_image(request: Request, file: UploadFile = File(...)) -> UploadResponse:
    settings = get_settings_from_app(request)
    repo = get_repo(request)
    storage = get_storage(request)
    session_id = get_session_id(request)

    raw = await file.read(settings.max_upload_size_bytes + 1)
    image, source_format = pipeline.load_image(raw, settings.max_upload_size_bytes)
    sanitized, storage_format = pipeline.sanitize_for_storage(image, source_format)
    relative = await storage.save_upload(sanitized, storage_format)

    upload_id = uuid.uuid4().hex
    now = datetime.now(timezone.utc)
    document = {
        "id": upload_id,
        "session_id": session_id,
        "storage_path": relative,
        "width": image.width,
        "height": image.height,
        "format": storage_format,
        "size_bytes": len(sanitized),
        "original_filename": (file.filename or "portrait")[:160],
        "created_at": now,
    }
    await repo.create_upload(document)
    return UploadResponse(
        id=upload_id,
        media=MediaInfo(
            url=storage.media_url(relative),
            width=image.width,
            height=image.height,
            format=storage_format,
            size_bytes=len(sanitized),
        ),
        created_at=now,
    )


@router.delete("/{upload_id}", status_code=204)
async def delete_upload(upload_id: str, request: Request) -> None:
    repo = get_repo(request)
    storage = get_storage(request)
    session_id = get_session_id(request)
    upload = await repo.get_upload(upload_id, session_id)
    if not upload:
        raise HTTPException(status_code=404, detail="Upload not found.")
    await repo.delete_upload(upload_id, session_id)
    storage.delete(upload["storage_path"])
