from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator

GenerationMode = Literal["portrait", "character"]
GenerationStatus = Literal["queued", "processing", "completed", "failed"]
AspectRatio = Literal["1:1", "4:5", "3:4", "16:9", "9:16"]


class MediaInfo(BaseModel):
    url: str
    width: int
    height: int
    format: str
    size_bytes: int


class UploadResponse(BaseModel):
    id: str
    media: MediaInfo
    created_at: datetime


class CharacterOptions(BaseModel):
    view: Literal["front", "three-quarter", "profile", "full-body", "expressions"] = "front"
    pose: str = Field(default="neutral standing pose", max_length=120)
    contact_sheet: bool = False


class GenerationSettings(BaseModel):
    clothing: str = Field(default="", max_length=160)
    expression: str = Field(default="", max_length=120)
    background: str = Field(default="studio neutral", max_length=160)
    colors: str = Field(default="", max_length=120)
    composition: str = Field(default="editorial portrait", max_length=120)
    detail: Literal["subtle", "balanced", "rich"] = "balanced"
    aspect_ratio: AspectRatio = "4:5"
    preserve_face: bool = True
    remove_background: bool = False


class GenerationRequest(BaseModel):
    upload_id: str = Field(min_length=8, max_length=64)
    style_id: str = Field(min_length=2, max_length=48)
    mode: GenerationMode = "portrait"
    title: str = Field(default="", max_length=120)
    prompt: str = Field(default="", max_length=1000)
    settings: GenerationSettings = Field(default_factory=GenerationSettings)
    character: CharacterOptions = Field(default_factory=CharacterOptions)

    @field_validator("prompt", "title")
    @classmethod
    def strip_text(cls, value: str) -> str:
        return value.strip()


class GenerationRecord(BaseModel):
    id: str
    status: GenerationStatus
    mode: GenerationMode
    style_id: str
    style_name: str
    title: str
    prompt: str
    settings: GenerationSettings
    character: CharacterOptions
    source: MediaInfo
    result: MediaInfo | None = None
    provider: str
    model: str
    duration_ms: int | None = None
    error: str | None = None
    favorite: bool = False
    created_at: datetime
    updated_at: datetime


class GenerationListResponse(BaseModel):
    items: list[GenerationRecord]
    total: int


class FavoriteResponse(BaseModel):
    id: str
    favorite: bool


class StyleInfo(BaseModel):
    id: str
    name: str
    category: str
    description: str
    prompt: str
    accent: str
    preview: str
    tags: list[str]


class StylesResponse(BaseModel):
    styles: list[StyleInfo]
    categories: list[str]


class MetaResponse(BaseModel):
    app_name: str
    version: str
    environment: str
    provider: str
    model: str
    ai_configured: bool
    provider_note: str | None = None
    database_mode: str
    storage_mode: str
    max_upload_size_mb: int
    allowed_formats: list[str]
    session_persistence: bool


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    app: str
    version: str
    database: str
    ai_provider: str
    ai_configured: bool
    timestamp: datetime
