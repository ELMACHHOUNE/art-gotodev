from __future__ import annotations

import os
import uuid
from pathlib import Path

import aiofiles

from app.config import Settings

EXTENSION_BY_FORMAT = {
    "PNG": "png",
    "JPEG": "jpg",
    "WEBP": "webp",
}

MIME_BY_EXTENSION = {
    "png": "image/png",
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "webp": "image/webp",
}


class StorageService:
    """Filesystem storage with opaque names and path traversal protection."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        base_dir_env = os.getenv("STORAGE_DIR")
        if base_dir_env:
            self.base_dir = Path(base_dir_env)
        else:
            # Vercel sandbox: /var/task is read‑only, use /tmp instead
            self.base_dir = Path("/tmp/golettev-art")
        self.uploads_dir = self.base_dir / "uploads"
        self.outputs_dir = self.base_dir / "outputs"

    def ensure_directories(self) -> None:
        self.uploads_dir.mkdir(parents=True, exist_ok=True)
        self.outputs_dir.mkdir(parents=True, exist_ok=True)

    def _relative_name(self, folder: str, extension: str) -> str:
        return f"{folder}/{uuid.uuid4().hex}.{extension}"

    async def save_upload(self, data: bytes, image_format: str) -> str:
        extension = EXTENSION_BY_FORMAT.get(image_format.upper(), "png")
        relative = self._relative_name("uploads", extension)
        path = self.resolve(relative)
        path.parent.mkdir(parents=True, exist_ok=True)
        async with aiofiles.open(path, "wb") as handle:
            await handle.write(data)
        return relative

    async def save_output(self, data: bytes, image_format: str = "PNG") -> str:
        extension = EXTENSION_BY_FORMAT.get(image_format.upper(), "png")
        relative = self._relative_name("outputs", extension)
        path = self.resolve(relative)
        path.parent.mkdir(parents=True, exist_ok=True)
        async with aiofiles.open(path, "wb") as handle:
            await handle.write(data)
        return relative

    def resolve(self, relative: str) -> Path:
        candidate = (self.base_dir / relative).resolve()
        if not candidate.is_relative_to(self.base_dir):
            raise ValueError("Invalid storage path")
        return candidate

    def exists(self, relative: str) -> bool:
        try:
            return self.resolve(relative).is_file()
        except ValueError:
            return False

    async def read(self, relative: str) -> bytes:
        path = self.resolve(relative)
        async with aiofiles.open(path, "rb") as handle:
            return await handle.read()

    def delete(self, relative: str) -> None:
        try:
            path = self.resolve(relative)
        except ValueError:
            return
        if path.is_file():
            path.unlink(missing_ok=True)

    def media_url(self, relative: str) -> str:
        base = self.settings.public_media_base_url.rstrip("/")
        prefix = self.settings.media_url_prefix
        if base:
            return f"{base}{prefix}/{relative}"
        return f"{prefix}/{relative}"

    @staticmethod
    def mime_for(relative: str) -> str:
        extension = Path(relative).suffix.lower().lstrip(".")
        return MIME_BY_EXTENSION.get(extension, "application/octet-stream")
