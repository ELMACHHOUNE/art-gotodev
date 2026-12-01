from __future__ import annotations

import time
from io import BytesIO

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.config import get_settings
from app.main import app


def _png_bytes(size: tuple[int, int] = (160, 200)) -> bytes:
    buffer = BytesIO()
    Image.new("RGB", size, (182, 122, 84)).save(buffer, format="PNG")
    return buffer.getvalue()


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("STORAGE_DIR", str(tmp_path / "storage"))
    monkeypatch.setenv("MONGODB_URI", "")
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setenv("META_API_KEY", "")
    monkeypatch.setenv("AI_PROVIDER", "studio")
    get_settings.cache_clear()

    with TestClient(app) as test_client:
        yield test_client

    get_settings.cache_clear()


def _upload(client: TestClient) -> dict:
    response = client.post(
        "/api/v1/uploads",
        files={"file": ("portrait.png", _png_bytes(), "image/png")},
    )
    assert response.status_code == 201, response.text
    return response.json()


def test_health_meta_and_styles(client):
    health = client.get("/api/v1/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"
    assert health.json()["database"] == "memory"

    meta = client.get("/api/v1/meta")
    assert meta.status_code == 200
    payload = meta.json()
    assert payload["app_name"] == "GoToDev Art"
    assert payload["provider"] == "studio-local"
    assert payload["ai_configured"] is False

    styles = client.get("/api/v1/styles")
    assert styles.status_code == 200
    assert len(styles.json()["styles"]) == 7

    options = client.get("/api/v1/characters/options")
    assert options.status_code == 200
    assert len(options.json()["views"]) == 5


def test_upload_rejects_non_image(client):
    response = client.post(
        "/api/v1/uploads",
        files={"file": ("notes.txt", b"not an image", "text/plain")},
    )
    assert response.status_code == 400


def test_generation_flow(client):
    upload = _upload(client)

    response = client.post(
        "/api/v1/generations",
        json={
            "upload_id": upload["id"],
            "style_id": "anime",
            "mode": "portrait",
            "title": "Test study",
            "prompt": "A quiet test portrait",
            "settings": {
                "aspect_ratio": "1:1",
                "detail": "subtle",
                "preserve_face": True,
                "remove_background": False,
            },
        },
    )
    assert response.status_code == 202, response.text
    generation_id = response.json()["id"]

    detail = None
    for _ in range(80):
        detail = client.get(f"/api/v1/generations/{generation_id}").json()
        if detail["status"] in {"completed", "failed"}:
            break
        time.sleep(0.15)

    assert detail is not None
    assert detail["status"] == "completed", detail
    assert detail["result"]["url"].startswith("/api/v1/media/")
    assert detail["result"]["width"] == 1400
    assert detail["result"]["height"] == 1400

    media = client.get(detail["result"]["url"])
    assert media.status_code == 200
    assert media.headers["content-type"].startswith("image/")

    favorite = client.post(f"/api/v1/generations/{generation_id}/favorite")
    assert favorite.status_code == 200
    assert favorite.json()["favorite"] is True

    listing = client.get("/api/v1/generations")
    assert listing.status_code == 200
    assert listing.json()["total"] == 1


def test_character_generation(client):
    upload = _upload(client)

    response = client.post(
        "/api/v1/characters/generations",
        json={
            "upload_id": upload["id"],
            "style_id": "illustration",
            "mode": "character",
            "title": "Test character",
            "prompt": "",
            "settings": {"aspect_ratio": "1:1", "detail": "subtle"},
            "character": {
                "view": "profile",
                "pose": "neutral standing pose",
                "contact_sheet": False,
            },
        },
    )
    assert response.status_code == 202, response.text
    generation_id = response.json()["id"]

    detail = None
    for _ in range(80):
        detail = client.get(f"/api/v1/generations/{generation_id}").json()
        if detail["status"] in {"completed", "failed"}:
            break
        time.sleep(0.15)

    assert detail is not None
    assert detail["status"] == "completed", detail
    assert detail["mode"] == "character"
    assert detail["character"]["view"] == "profile"
