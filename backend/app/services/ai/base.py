from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field

from app.schemas import CharacterOptions, GenerationSettings, StyleInfo


class ProviderError(Exception):
    def __init__(self, message: str, *, retryable: bool = False) -> None:
        super().__init__(message)
        self.message = message
        self.retryable = retryable


@dataclass
class ProviderRequest:
    image_bytes: bytes
    mime_type: str
    style: StyleInfo
    settings: GenerationSettings
    character: CharacterOptions
    prompt: str
    aspect_ratio: str
    view: str | None = None
    extra: dict = field(default_factory=dict)


@dataclass
class ProviderResult:
    image_bytes: bytes
    mime_type: str
    provider: str
    model: str
    duration_ms: int
    width: int
    height: int
    format: str
    metadata: dict = field(default_factory=dict)


class ImageProvider(ABC):
    name: str
    model: str

    @abstractmethod
    async def generate(self, request: ProviderRequest) -> ProviderResult: ...

    async def close(self) -> None:
        return None
