from fastapi import APIRouter, BackgroundTasks, Request

from app.deps import get_provider, get_repo, get_session_id, get_storage
from app.schemas import GenerationRecord, GenerationRequest
from app.services.generation_service import create_generation, to_record

router = APIRouter(prefix="/characters", tags=["characters"])

VIEWS = [
    {
        "id": "front",
        "label": "Front",
        "description": "Shoulders square to camera, neutral and direct.",
    },
    {
        "id": "three-quarter",
        "label": "Three-quarter",
        "description": "A subtle turn that reveals depth and character.",
    },
    {
        "id": "profile",
        "label": "Profile",
        "description": "A clean side silhouette with a calm expression.",
    },
    {
        "id": "full-body",
        "label": "Full body",
        "description": "Head-to-toe interpretation with complete outfit language.",
    },
    {
        "id": "expressions",
        "label": "Expressions",
        "description": "A facial expression study inside one artwork.",
    },
]

POSES = [
    "neutral standing pose",
    "editorial three-quarter stance",
    "seated portrait",
    "walking, mid-motion",
    "arms crossed, confident",
    "looking over the shoulder",
]

EXPRESSIONS = [
    "calm and composed",
    "quiet confidence",
    "subtle smile",
    "thoughtful",
    "serious and cinematic",
    "curious",
]


@router.get("/options")
async def character_options() -> dict:
    return {
        "views": VIEWS,
        "poses": POSES,
        "expressions": EXPRESSIONS,
        "disclaimer": (
            "Character consistency is experimental. Generated views are artistic interpretations, "
            "not a guaranteed turnaround of the same 3D asset. For the most coherent results, "
            "configure the Gemini image provider."
        ),
        "contact_sheet_note": (
            "A contact sheet composes four separate character views into one artwork and may take longer."
        ),
    }


@router.post("/generations", response_model=GenerationRecord, status_code=202)
async def generate_character(
    payload: GenerationRequest,
    request: Request,
    background_tasks: BackgroundTasks,
) -> GenerationRecord:
    character = payload.character.model_copy(update={"contact_sheet": False})
    character_payload = payload.model_copy(update={"mode": "character", "character": character})
    document = await create_generation(
        repo=get_repo(request),
        storage=get_storage(request),
        provider=get_provider(request),
        session_id=get_session_id(request),
        payload=character_payload,
        background_tasks=background_tasks,
    )
    return to_record(document)


@router.post("/contact-sheets", response_model=GenerationRecord, status_code=202)
async def generate_contact_sheet(
    payload: GenerationRequest,
    request: Request,
    background_tasks: BackgroundTasks,
) -> GenerationRecord:
    character = payload.character.model_copy(update={"contact_sheet": True})
    character_payload = payload.model_copy(update={"mode": "character", "character": character})
    document = await create_generation(
        repo=get_repo(request),
        storage=get_storage(request),
        provider=get_provider(request),
        session_id=get_session_id(request),
        payload=character_payload,
        background_tasks=background_tasks,
    )
    return to_record(document)
