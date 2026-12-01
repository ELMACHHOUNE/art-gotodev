from fastapi import APIRouter, BackgroundTasks, HTTPException, Query, Request

from app.deps import get_provider, get_repo, get_session_id, get_storage
from app.schemas import (
    FavoriteResponse,
    GenerationListResponse,
    GenerationRecord,
    GenerationRequest,
)
from app.services.generation_service import create_generation, to_record

router = APIRouter(prefix="/generations", tags=["generations"])


@router.post("", response_model=GenerationRecord, status_code=202)
async def request_generation(
    payload: GenerationRequest,
    request: Request,
    background_tasks: BackgroundTasks,
) -> GenerationRecord:
    document = await create_generation(
        repo=get_repo(request),
        storage=get_storage(request),
        provider=get_provider(request),
        session_id=get_session_id(request),
        payload=payload,
        background_tasks=background_tasks,
    )
    return to_record(document)


@router.get("", response_model=GenerationListResponse)
async def list_generations(
    request: Request,
    style_id: str | None = Query(None),
    favorite: bool | None = Query(None),
    search: str | None = Query(None, max_length=120),
    mode: str | None = Query(None),
    limit: int = Query(120, ge=1, le=300),
) -> GenerationListResponse:
    repo = get_repo(request)
    session_id = get_session_id(request)
    documents = await repo.list_generations(
        session_id,
        style_id=style_id,
        favorite=favorite,
        search=search,
        mode=mode,
        limit=limit,
    )
    items = [to_record(document) for document in documents]
    return GenerationListResponse(items=items, total=len(items))


@router.get("/{generation_id}", response_model=GenerationRecord)
async def get_generation(generation_id: str, request: Request) -> GenerationRecord:
    document = await get_repo(request).get_generation(generation_id, get_session_id(request))
    if not document:
        raise HTTPException(status_code=404, detail="Artwork not found.")
    return to_record(document)


@router.post("/{generation_id}/favorite", response_model=FavoriteResponse)
async def toggle_favorite(generation_id: str, request: Request) -> FavoriteResponse:
    repo = get_repo(request)
    session_id = get_session_id(request)
    document = await repo.get_generation(generation_id, session_id)
    if not document:
        raise HTTPException(status_code=404, detail="Artwork not found.")
    updated = await repo.set_favorite(generation_id, session_id, not bool(document.get("favorite")))
    if not updated:
        raise HTTPException(status_code=404, detail="Artwork not found.")
    return FavoriteResponse(id=generation_id, favorite=bool(updated.get("favorite")))


@router.delete("/{generation_id}", status_code=204)
async def delete_generation(generation_id: str, request: Request) -> None:
    repo = get_repo(request)
    storage = get_storage(request)
    session_id = get_session_id(request)
    document = await repo.get_generation(generation_id, session_id)
    if not document:
        raise HTTPException(status_code=404, detail="Artwork not found.")
    await repo.delete_generation(generation_id, session_id)
    result = document.get("result") or {}
    if result.get("storage_path"):
        storage.delete(result["storage_path"])
