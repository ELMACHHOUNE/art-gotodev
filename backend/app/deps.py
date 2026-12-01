from fastapi import Request

from app.config import Settings
from app.repository import Repository
from app.services.ai.base import ImageProvider
from app.services.storage import StorageService


def get_repo(request: Request) -> Repository:
    return request.app.state.repo


def get_storage(request: Request) -> StorageService:
    return request.app.state.storage


def get_provider(request: Request) -> ImageProvider:
    return request.app.state.provider


def get_settings_from_app(request: Request) -> Settings:
    return request.app.state.settings


def get_session_id(request: Request) -> str:
    return request.state.session_id
