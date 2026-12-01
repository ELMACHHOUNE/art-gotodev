from fastapi import APIRouter

from app.schemas import StylesResponse
from app.services.styles import get_styles_response

router = APIRouter(tags=["styles"])


@router.get("/styles", response_model=StylesResponse)
async def list_styles() -> StylesResponse:
    return get_styles_response()
