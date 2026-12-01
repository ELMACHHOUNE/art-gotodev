import re

from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.responses import FileResponse

from app.deps import get_repo, get_session_id, get_storage

router = APIRouter(tags=["media"])

SAFE_MEDIA_PATTERN = re.compile(r"^[a-f0-9]{32}\.(png|jpg|jpeg|webp)$")
ALLOWED_KINDS = {"uploads", "outputs"}


@router.get("/media/{kind}/{filename}")
async def serve_media(
    kind: str,
    filename: str,
    request: Request,
    download: bool = Query(False),
) -> FileResponse:
    if kind not in ALLOWED_KINDS or not SAFE_MEDIA_PATTERN.match(filename):
        raise HTTPException(status_code=404, detail="Media not found.")

    repo = get_repo(request)
    storage = get_storage(request)
    session_id = get_session_id(request)
    relative = f"{kind}/{filename}"

    owner = await repo.get_media_owner(relative)
    if not owner or owner != session_id:
        raise HTTPException(status_code=404, detail="Media not found.")

    path = storage.resolve(relative)
    if not path.is_file():
        raise HTTPException(status_code=404, detail="Media not found.")

    headers = {
        "Cache-Control": "private, max-age=86400",
        "X-Content-Type-Options": "nosniff",
    }
    if download:
        return FileResponse(
            path,
            media_type=storage.mime_for(relative),
            filename=f"gotodev-art-{filename}",
            content_disposition_type="attachment",
            headers=headers,
        )
    return FileResponse(
        path,
        media_type=storage.mime_for(relative),
        content_disposition_type="inline",
        headers=headers,
    )
