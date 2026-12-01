from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables / .env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "GoToDev Art"
    app_env: str = "development"

    mongodb_uri: str = ""
    mongodb_database: str = "gotodev_art"

    ai_provider: str = "gemini"
    gemini_api_key: str = ""
    gemini_image_model: str = "gemini-2.5-flash-image"

    storage_dir: str = "./storage"
    max_upload_size_mb: int = 10
    cors_origins: str = "http://localhost:5173"

    session_cookie_name: str = "art_session"
    session_cookie_max_age_days: int = 365

    public_media_base_url: str = ""

    api_prefix: str = "/api/v1"
    media_url_prefix: str = "/api/v1/media"

    @field_validator("ai_provider")
    @classmethod
    def validate_provider(cls, value: str) -> str:
        allowed = {"gemini", "studio", "local"}
        normalised = (value or "gemini").strip().lower()
        if normalised not in allowed:
            raise ValueError(f"AI_PROVIDER must be one of {sorted(allowed)}")
        return normalised

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def storage_path(self) -> Path:
        return Path(self.storage_dir).resolve()

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() == "production"

    @property
    def gemini_configured(self) -> bool:
        return bool(self.gemini_api_key.strip())

    @property
    def max_upload_size_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024


@lru_cache
def get_settings() -> Settings:
    return Settings()
