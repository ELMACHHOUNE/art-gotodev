from __future__ import annotations

import logging

from app.services.ai.base import ImageProvider, ProviderError, ProviderRequest, ProviderResult

logger = logging.getLogger("gotodev-art")


class FallbackImageProvider(ImageProvider):
    """Use the local pipeline when the hosted provider cannot complete a request."""

    def __init__(self, primary: ImageProvider, fallback: ImageProvider) -> None:
        self.primary = primary
        self.fallback = fallback
        self.name = primary.name
        self.model = primary.model

    async def generate(self, request: ProviderRequest) -> ProviderResult:
        try:
            return await self.primary.generate(request)
        except ProviderError as exc:
            logger.warning(
                "Provider %s failed; using %s. Reason: %s",
                self.primary.name,
                self.fallback.name,
                exc.message,
            )
            result = await self.fallback.generate(request)
            result.metadata = {
                **(result.metadata or {}),
                "fallback_from": self.primary.name,
                "fallback_reason": exc.message,
            }
            return result

    async def close(self) -> None:
        await self.primary.close()
        await self.fallback.close()
