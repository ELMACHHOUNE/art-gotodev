from __future__ import annotations

import io
import json

import httpx
import pytest
from PIL import Image

import app.services.ai.kie as kie
from app.schemas import CharacterOptions, GenerationSettings
from app.services.ai.base import ProviderRequest
from app.services.styles import get_style


def _png_bytes(size: tuple[int, int], color: tuple[int, int, int]) -> bytes:
    buffer = io.BytesIO()
    Image.new("RGB", size, color).save(buffer, format="PNG")
    return buffer.getvalue()


@pytest.mark.asyncio
async def test_kie_provider_uploads_polls_and_normalizes(monkeypatch):
    result_bytes = _png_bytes((1024, 1024), (30, 120, 180))
    seen: dict = {}

    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.path == "/api/file-stream-upload":
            assert request.headers["authorization"] == "Bearer test-key"
            return httpx.Response(
                200,
                json={"success": True, "code": 200, "data": {"downloadUrl": "https://files.test/source.png"}},
            )
        if request.url.path == "/api/v1/jobs/createTask":
            seen["create"] = json.loads(request.content)
            return httpx.Response(200, json={"code": 200, "data": {"taskId": "task-1"}})
        if request.url.path == "/api/v1/jobs/recordInfo":
            return httpx.Response(
                200,
                json={
                    "code": 200,
                    "data": {
                        "state": "success",
                        "response": {"resultUrls": ["https://files.test/result.png"]},
                        "creditsConsumed": 3.24,
                        "costTime": 1.5,
                    },
                },
            )
        if str(request.url) == "https://files.test/result.png":
            return httpx.Response(200, content=result_bytes, headers={"content-type": "image/png"})
        return httpx.Response(404, json={"code": 404, "msg": "not found"})

    real_client = httpx.AsyncClient

    def client_factory(*args, **kwargs):
        kwargs["transport"] = httpx.MockTransport(handler)
        return real_client(*args, **kwargs)

    monkeypatch.setattr(kie.httpx, "AsyncClient", client_factory)

    provider = kie.KieImageProvider(
        api_key="test-key",
        model="seedream/5-flash-image-to-image",
        size="2K",
    )
    provider.poll_interval = 0.0

    request = ProviderRequest(
        image_bytes=_png_bytes((512, 640), (120, 80, 60)),
        mime_type="image/png",
        style=get_style("anime"),
        settings=GenerationSettings(),
        character=CharacterOptions(),
        prompt="Anime key visual, preserve identity.",
        aspect_ratio="4:5",
    )

    result = await provider.generate(request)

    assert result.provider == "kie"
    assert (result.width, result.height) == (1120, 1400)
    assert result.metadata["task_id"] == "task-1"
    assert result.metadata["credits_consumed"] == 3.24
    assert seen["create"]["input"]["aspect_ratio"] == "3:4"
    assert seen["create"]["input"]["image_urls"] == ["https://files.test/source.png"]
    assert seen["create"]["input"]["size"] == "2K"
