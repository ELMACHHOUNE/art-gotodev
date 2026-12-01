from __future__ import annotations

import asyncio
import copy
from abc import ABC, abstractmethod
from datetime import datetime, timezone
from typing import Any

from pymongo import ASCENDING, DESCENDING, ReturnDocument
from pymongo.asynchronous.mongo_client import AsyncMongoClient


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _public(document: dict[str, Any] | None) -> dict[str, Any] | None:
    if document is None:
        return None
    result = copy.deepcopy(document)
    if "_id" in result:
        result["id"] = str(result.pop("_id"))
    return result


class Repository(ABC):
    database_mode: str = "unknown"

    @abstractmethod
    async def connect(self) -> None: ...

    @abstractmethod
    async def close(self) -> None: ...

    @abstractmethod
    async def ping(self) -> bool: ...

    @abstractmethod
    async def touch_session(self, session_id: str) -> None: ...

    @abstractmethod
    async def create_upload(self, document: dict[str, Any]) -> dict[str, Any]: ...

    @abstractmethod
    async def get_upload(self, upload_id: str, session_id: str) -> dict[str, Any] | None: ...

    @abstractmethod
    async def delete_upload(self, upload_id: str, session_id: str) -> bool: ...

    @abstractmethod
    async def create_generation(self, document: dict[str, Any]) -> dict[str, Any]: ...

    @abstractmethod
    async def update_generation(
        self, generation_id: str, session_id: str, updates: dict[str, Any]
    ) -> dict[str, Any] | None: ...

    @abstractmethod
    async def get_generation(self, generation_id: str, session_id: str) -> dict[str, Any] | None: ...

    @abstractmethod
    async def list_generations(
        self,
        session_id: str,
        *,
        style_id: str | None = None,
        favorite: bool | None = None,
        search: str | None = None,
        mode: str | None = None,
        limit: int = 120,
    ) -> list[dict[str, Any]]: ...

    @abstractmethod
    async def count_generations(self, session_id: str) -> int: ...

    @abstractmethod
    async def delete_generation(self, generation_id: str, session_id: str) -> bool: ...

    @abstractmethod
    async def set_favorite(
        self, generation_id: str, session_id: str, favorite: bool
    ) -> dict[str, Any] | None: ...

    @abstractmethod
    async def get_media_owner(self, relative_path: str) -> str | None: ...


class MemoryRepository(Repository):
    """Development/demo repository used when MongoDB is not configured.

    It preserves the same interface and session ownership rules as MongoDB,
    but data is intentionally ephemeral.
    """

    database_mode = "memory"

    def __init__(self) -> None:
        self.sessions: dict[str, dict[str, Any]] = {}
        self.uploads: dict[str, dict[str, Any]] = {}
        self.generations: dict[str, dict[str, Any]] = {}
        self._lock = asyncio.Lock()

    async def connect(self) -> None:
        return None

    async def close(self) -> None:
        return None

    async def ping(self) -> bool:
        return True

    async def touch_session(self, session_id: str) -> None:
        async with self._lock:
            now = utcnow()
            session = self.sessions.setdefault(
                session_id, {"id": session_id, "created_at": now}
            )
            session["last_seen"] = now

    async def create_upload(self, document: dict[str, Any]) -> dict[str, Any]:
        async with self._lock:
            self.uploads[document["id"]] = copy.deepcopy(document)
            return copy.deepcopy(document)

    async def get_upload(self, upload_id: str, session_id: str) -> dict[str, Any] | None:
        async with self._lock:
            document = self.uploads.get(upload_id)
            if document and document.get("session_id") == session_id:
                return copy.deepcopy(document)
            return None

    async def delete_upload(self, upload_id: str, session_id: str) -> bool:
        async with self._lock:
            document = self.uploads.get(upload_id)
            if document and document.get("session_id") == session_id:
                del self.uploads[upload_id]
                return True
            return False

    async def create_generation(self, document: dict[str, Any]) -> dict[str, Any]:
        async with self._lock:
            self.generations[document["id"]] = copy.deepcopy(document)
            return copy.deepcopy(document)

    async def update_generation(
        self, generation_id: str, session_id: str, updates: dict[str, Any]
    ) -> dict[str, Any] | None:
        async with self._lock:
            document = self.generations.get(generation_id)
            if not document or document.get("session_id") != session_id:
                return None
            document.update(copy.deepcopy(updates))
            document["updated_at"] = utcnow()
            return copy.deepcopy(document)

    async def get_generation(self, generation_id: str, session_id: str) -> dict[str, Any] | None:
        async with self._lock:
            document = self.generations.get(generation_id)
            if document and document.get("session_id") == session_id:
                return copy.deepcopy(document)
            return None

    async def list_generations(
        self,
        session_id: str,
        *,
        style_id: str | None = None,
        favorite: bool | None = None,
        search: str | None = None,
        mode: str | None = None,
        limit: int = 120,
    ) -> list[dict[str, Any]]:
        async with self._lock:
            items = [
                copy.deepcopy(document)
                for document in self.generations.values()
                if document.get("session_id") == session_id
            ]
        if style_id:
            items = [item for item in items if item.get("style_id") == style_id]
        if favorite is not None:
            items = [item for item in items if bool(item.get("favorite")) is favorite]
        if mode:
            items = [item for item in items if item.get("mode") == mode]
        if search:
            needle = search.lower().strip()
            items = [
                item
                for item in items
                if needle in (item.get("title") or "").lower()
                or needle in (item.get("prompt") or "").lower()
                or needle in (item.get("style_name") or "").lower()
            ]
        items.sort(key=lambda item: item.get("created_at", utcnow()), reverse=True)
        return items[:limit]

    async def count_generations(self, session_id: str) -> int:
        async with self._lock:
            return sum(
                1
                for document in self.generations.values()
                if document.get("session_id") == session_id
            )

    async def delete_generation(self, generation_id: str, session_id: str) -> bool:
        async with self._lock:
            document = self.generations.get(generation_id)
            if document and document.get("session_id") == session_id:
                del self.generations[generation_id]
                return True
            return False

    async def set_favorite(
        self, generation_id: str, session_id: str, favorite: bool
    ) -> dict[str, Any] | None:
        async with self._lock:
            document = self.generations.get(generation_id)
            if not document or document.get("session_id") != session_id:
                return None
            document["favorite"] = favorite
            document["updated_at"] = utcnow()
            return copy.deepcopy(document)

    async def get_media_owner(self, relative_path: str) -> str | None:
        async with self._lock:
            for upload in self.uploads.values():
                if upload.get("storage_path") == relative_path:
                    return upload.get("session_id")
            for generation in self.generations.values():
                source = generation.get("source") or {}
                result = generation.get("result") or {}
                if source.get("storage_path") == relative_path:
                    return generation.get("session_id")
                if result.get("storage_path") == relative_path:
                    return generation.get("session_id")
        return None


class MongoRepository(Repository):
    database_mode = "mongodb"

    def __init__(self, uri: str, database: str) -> None:
        self.uri = uri
        self.database_name = database
        self.client: AsyncMongoClient | None = None
        self.db = None
        self.sessions = None
        self.uploads = None
        self.generations = None

    async def connect(self) -> None:
        self.client = AsyncMongoClient(
            self.uri,
            serverSelectionTimeoutMS=5000,
            tz_aware=True,
            appname="gotodev-art",
        )
        await self.client.admin.command("ping")
        self.db = self.client[self.database_name]
        self.sessions = self.db["sessions"]
        self.uploads = self.db["uploads"]
        self.generations = self.db["generations"]
        await self.sessions.create_index("last_seen")
        await self.uploads.create_index([("session_id", ASCENDING), ("created_at", DESCENDING)])
        await self.generations.create_index([("session_id", ASCENDING), ("created_at", DESCENDING)])
        await self.generations.create_index([("session_id", ASCENDING), ("style_id", ASCENDING)])
        await self.generations.create_index([("session_id", ASCENDING), ("favorite", ASCENDING)])
        await self.generations.create_index("source.storage_path")
        await self.generations.create_index("result.storage_path")

    async def close(self) -> None:
        if self.client is not None:
            await self.client.close()

    async def ping(self) -> bool:
        if self.client is None:
            return False
        try:
            await self.client.admin.command("ping")
            return True
        except Exception:
            return False

    async def touch_session(self, session_id: str) -> None:
        now = utcnow()
        await self.sessions.update_one(
            {"_id": session_id},
            {
                "$set": {"last_seen": now},
                "$setOnInsert": {"created_at": now},
            },
            upsert=True,
        )

    async def create_upload(self, document: dict[str, Any]) -> dict[str, Any]:
        payload = dict(document)
        payload["_id"] = payload.pop("id")
        await self.uploads.insert_one(payload)
        return _public(payload)  # type: ignore[return-value]

    async def get_upload(self, upload_id: str, session_id: str) -> dict[str, Any] | None:
        document = await self.uploads.find_one({"_id": upload_id, "session_id": session_id})
        return _public(document)

    async def delete_upload(self, upload_id: str, session_id: str) -> bool:
        result = await self.uploads.delete_one({"_id": upload_id, "session_id": session_id})
        return result.deleted_count > 0

    async def create_generation(self, document: dict[str, Any]) -> dict[str, Any]:
        payload = dict(document)
        payload["_id"] = payload.pop("id")
        await self.generations.insert_one(payload)
        return _public(payload)  # type: ignore[return-value]

    async def update_generation(
        self, generation_id: str, session_id: str, updates: dict[str, Any]
    ) -> dict[str, Any] | None:
        payload = dict(updates)
        payload["updated_at"] = utcnow()
        document = await self.generations.find_one_and_update(
            {"_id": generation_id, "session_id": session_id},
            {"$set": payload},
            return_document=ReturnDocument.AFTER,
        )
        return _public(document)

    async def get_generation(self, generation_id: str, session_id: str) -> dict[str, Any] | None:
        document = await self.generations.find_one({"_id": generation_id, "session_id": session_id})
        return _public(document)

    async def list_generations(
        self,
        session_id: str,
        *,
        style_id: str | None = None,
        favorite: bool | None = None,
        search: str | None = None,
        mode: str | None = None,
        limit: int = 120,
    ) -> list[dict[str, Any]]:
        query: dict[str, Any] = {"session_id": session_id}
        if style_id:
            query["style_id"] = style_id
        if favorite is not None:
            query["favorite"] = favorite
        if mode:
            query["mode"] = mode
        if search:
            escaped = search.strip().replace("\\", "\\\\").replace(".", "\\.")
            query["$or"] = [
                {"title": {"$regex": escaped, "$options": "i"}},
                {"prompt": {"$regex": escaped, "$options": "i"}},
                {"style_name": {"$regex": escaped, "$options": "i"}},
            ]
        cursor = self.generations.find(query).sort("created_at", DESCENDING).limit(limit)
        return [_public(document) for document in await cursor.to_list(length=limit)]  # type: ignore[misc]

    async def count_generations(self, session_id: str) -> int:
        return await self.generations.count_documents({"session_id": session_id})

    async def delete_generation(self, generation_id: str, session_id: str) -> bool:
        result = await self.generations.delete_one({"_id": generation_id, "session_id": session_id})
        return result.deleted_count > 0

    async def set_favorite(
        self, generation_id: str, session_id: str, favorite: bool
    ) -> dict[str, Any] | None:
        document = await self.generations.find_one_and_update(
            {"_id": generation_id, "session_id": session_id},
            {"$set": {"favorite": favorite, "updated_at": utcnow()}},
            return_document=ReturnDocument.AFTER,
        )
        return _public(document)

    async def get_media_owner(self, relative_path: str) -> str | None:
        upload = await self.uploads.find_one({"storage_path": relative_path})
        if upload:
            return upload.get("session_id")
        generation = await self.generations.find_one(
            {"$or": [{"source.storage_path": relative_path}, {"result.storage_path": relative_path}]}
        )
        if generation:
            return generation.get("session_id")
        return None


async def build_repository(settings) -> Repository:
    if settings.mongodb_uri.strip():
        mongo = MongoRepository(settings.mongodb_uri, settings.mongodb_database)
        try:
            await mongo.connect()
            return mongo
        except Exception as exc:  # pragma: no cover - depends on external service
            import logging

            logging.getLogger("gotodev-art").warning(
                "MongoDB connection failed (%s). Falling back to ephemeral in-memory storage.",
                exc,
            )
            await mongo.close()
    return MemoryRepository()
