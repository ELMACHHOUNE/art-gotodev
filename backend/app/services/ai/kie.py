from __future__ import annotations

import asyncio
import io
import json
import time
import uuid

import httpx
from PIL import Image

from app.services.ai.base import ImageProvider, ProviderError, ProviderRequest, ProviderResult
from app.services import image_processing as pipeline


_ASPECT_RATIOS = {
    "1:1": "1:1",
    "4:5": "3:4",
    "3:4": "3:4",
    "16:9": "16:9",
    "9:16": "9:16",
}


class KieImageProvider(ImageProvider):
    """KIE task API with image upload and asynchronous polling."""

    name = "kie"

    def __init__(
        self,
        api_key: str,
        model: str,
        base_url: str = "https://api.kie.ai",
        upload_url: str = "https://kieai.redpandaai.co",
        size: str = "2K",
        poll_interval: float = 3.0,
        timeout_seconds: float = 360.0,
    ) -> None:
        self.api_key = api_key
        self.model = model
        self.base_url = base_url.rstrip("/")
        self.upload_url = upload_url.rstrip("/")
        self.size = size
        self.poll_interval = max(1.0, poll_interval)
        self.timeout_seconds = timeout_seconds
        self.timeout = httpx.Timeout(timeout_seconds, connect=20.0)

    async def generate(self, request: ProviderRequest) -> ProviderResult:
        started = time.perf_counter()
        source_png = await asyncio.to_thread(self._to_png, request.image_bytes)
        prompt = " ".join(request.prompt.split())[:5000]
        if len(prompt) < 4:
            prompt = f"Create an artistic reinterpretation of the supplied portrait in the {request.style.name} style."

        async with httpx.AsyncClient(timeout=self.timeout, follow_redirects=True) as client:
            image_url = await self._upload(client, source_png)
            task_id = await self._create_task(client, prompt, image_url, request.aspect_ratio)
            result_url, task = await self._wait_for_result(client, task_id)
            image_bytes = await self._download(client, result_url)

        try:
            with Image.open(io.BytesIO(image_bytes)) as opened:
                opened.load()
                source = opened.convert("RGBA" if "A" in opened.getbands() else "RGB")
            result_image = await asyncio.to_thread(
                pipeline.normalize_result,
                source,
                request.aspect_ratio,
                request.settings.remove_background,
            )
            data = await asyncio.to_thread(pipeline.encode_image, result_image, "PNG")
        except Exception as exc:
            raise ProviderError("The generated image could not be processed.") from exc

        duration_ms = int((time.perf_counter() - started) * 1000)
        return ProviderResult(
            image_bytes=data,
            mime_type="image/png",
            provider=self.name,
            model=self.model,
            duration_ms=duration_ms,
            width=result_image.width,
            height=result_image.height,
            format="PNG",
            metadata={
                "task_id": task_id,
                "credits_consumed": task.get("creditsConsumed"),
                "upstream_cost_seconds": task.get("costTime"),
                "size": self.size,
                "aspect_ratio": _ASPECT_RATIOS.get(request.aspect_ratio, "3:4"),
                "view": request.view,
            },
        )

    async def _upload(self, client: httpx.AsyncClient, png_bytes: bytes) -> str:
        try:
            response = await client.post(
                f"{self.upload_url}/api/file-stream-upload",
                headers={"Authorization": f"Bearer {self.api_key}"},
                files={"file": ("source.png", png_bytes, "image/png")},
                data={
                    "uploadPath": "images/gotodev-art",
                    "fileName": f"{uuid.uuid4().hex}.png",
                },
            )
        except httpx.HTTPError as exc:
            raise ProviderError("The KIE file upload service could not be reached.", retryable=True) from exc
        if response.status_code >= 400:
            raise self._http_error(response)
        try:
            body = response.json()
        except ValueError as exc:
            raise ProviderError("KIE returned an unreadable upload response.", retryable=True) from exc
        if not body.get("success") or body.get("code") != 200:
            raise self._business_error(body.get("code"), body.get("msg"), body.get("data"))
        url = ((body.get("data") or {}).get("downloadUrl") or "").strip()
        if not url:
            raise ProviderError("KIE did not return an uploaded image URL.")
        return url

    async def _create_task(
        self,
        client: httpx.AsyncClient,
        prompt: str,
        image_url: str,
        aspect_ratio: str,
    ) -> str:
        payload = {
            "model": self.model,
            "input": {
                "prompt": prompt,
                "image_urls": [image_url],
                "aspect_ratio": _ASPECT_RATIOS.get(aspect_ratio, "3:4"),
                "size": self.size,
                "output_format": "png",
                "nsfw_checker": False,
            },
        }
        try:
            response = await client.post(
                f"{self.base_url}/api/v1/jobs/createTask",
                headers={"Authorization": f"Bearer {self.api_key}"},
                json=payload,
            )
        except httpx.HTTPError as exc:
            raise ProviderError("The KIE image service could not be reached.", retryable=True) from exc
        if response.status_code >= 400:
            raise self._http_error(response)
        try:
            body = response.json()
        except ValueError as exc:
            raise ProviderError("KIE returned an unreadable task response.", retryable=True) from exc
        if body.get("code") != 200:
            raise self._business_error(body.get("code"), body.get("msg"), body.get("data"))
        task_id = ((body.get("data") or {}).get("taskId") or "").strip()
        if not task_id:
            raise ProviderError("KIE did not return a task id.")
        return task_id

    async def _wait_for_result(self, client: httpx.AsyncClient, task_id: str) -> tuple[str, dict]:
        deadline = time.monotonic() + self.timeout_seconds
        while time.monotonic() < deadline:
            await asyncio.sleep(self.poll_interval)
            try:
                response = await client.get(
                    f"{self.base_url}/api/v1/jobs/recordInfo",
                    headers={"Authorization": f"Bearer {self.api_key}"},
                    params={"taskId": task_id},
                )
            except httpx.HTTPError as exc:
                raise ProviderError("The KIE task status could not be checked.", retryable=True) from exc
            if response.status_code >= 400:
                raise self._http_error(response)
            try:
                body = response.json()
            except ValueError as exc:
                raise ProviderError("KIE returned an unreadable task status.", retryable=True) from exc
            if body.get("code") != 200:
                raise self._business_error(body.get("code"), body.get("msg"), body.get("data"))
            data = body.get("data") or {}
            state = data.get("state")
            if state == "success":
                return self._result_url(data), data
            if state == "fail":
                detail = data.get("failMsg") or data.get("failCode") or "Unknown generation failure."
                raise ProviderError(f"KIE image generation failed: {self._safe(str(detail))}")
        raise ProviderError("KIE image generation timed out. Please try again.", retryable=True)

    @staticmethod
    def _result_url(data: dict) -> str:
        response = data.get("response") or {}
        urls = response.get("resultUrls") or []
        if urls:
            return str(urls[0])
        raw = data.get("resultJson")
        if raw:
            try:
                parsed = json.loads(raw) if isinstance(raw, str) else raw
                urls = (parsed or {}).get("resultUrls") or []
                if urls:
                    return str(urls[0])
            except (ValueError, TypeError):
                pass
        raise ProviderError("KIE completed the task without an image URL.")

    async def _download(self, client: httpx.AsyncClient, url: str) -> bytes:
        try:
            response = await client.get(url)
            if response.status_code < 400 and response.content:
                return response.content
        except httpx.HTTPError:
            pass
        try:
            response = await client.post(
                f"{self.base_url}/api/v1/common/download-url",
                headers={"Authorization": f"Bearer {self.api_key}"},
                json={"url": url},
            )
            if response.status_code < 400:
                body = response.json()
                fresh = body.get("data")
                if body.get("code") == 200 and isinstance(fresh, str) and fresh:
                    download = await client.get(fresh)
                    download.raise_for_status()
                    return download.content
        except (httpx.HTTPError, ValueError):
            pass
        raise ProviderError("The generated KIE image could not be downloaded.", retryable=True)

    def _http_error(self, response: httpx.Response) -> ProviderError:
        try:
            body = response.json()
        except ValueError:
            body = {}
        return self._business_error(
            body.get("code") or response.status_code,
            body.get("msg") or response.text,
            body.get("data"),
        )

    def _business_error(self, code, message, data) -> ProviderError:
        message = self._safe(str(message or "Unknown error."))
        if code == 401:
            return ProviderError("The KIE API key was rejected. Check KIE_API_KEY.")
        if code == 402:
            return ProviderError(
                "The KIE account has insufficient credits. Add credits at https://kie.ai, then retry."
            )
        if code == 429:
            return ProviderError("KIE rate limit exceeded. Please try again shortly.", retryable=True)
        if code == 422:
            return ProviderError(f"KIE rejected the request parameters: {message}")
        if code in (455, 500):
            return ProviderError("The KIE image service is temporarily unavailable.", retryable=True)
        if code == 501:
            return ProviderError(f"KIE image generation failed: {message}")
        detail = f" ({code})" if code else ""
        return ProviderError(f"KIE image generation failed{detail}: {message}")

    def _safe(self, message: str) -> str:
        if self.api_key:
            message = message.replace(self.api_key, "[redacted]")
        return " ".join(message.split())[:320]

    @staticmethod
    def _to_png(data: bytes) -> bytes:
        with Image.open(io.BytesIO(data)) as opened:
            opened.load()
            image = opened.convert("RGBA" if "A" in opened.getbands() else "RGB")
        output = io.BytesIO()
        image.save(output, format="PNG")
        return output.getvalue()
