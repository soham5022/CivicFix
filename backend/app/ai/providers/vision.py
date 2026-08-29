from typing import Dict, Any, List, Optional
from app.ai.base import AIProvider
from app.schemas.schemas import AIAnalysisResponse, AIVerificationResponse
from app.ai.providers.mock import MockAIProvider

class VisionAIProvider(AIProvider):
    """
    Template for multimodal vision models (e.g. Gemini 1.5 Pro / GPT-4o).
    To enable:
    1. Set GEMINI_API_KEY or OPENAI_API_KEY
    2. Pass base64 image with structured system prompt
    3. Parse returned JSON into AIAnalysisResponse
    """
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key
        self._fallback = MockAIProvider()

    async def analyze_image(self, image_bytes: bytes, filename: Optional[str] = None, context: Optional[Dict[str, Any]] = None) -> AIAnalysisResponse:
        res = await self._fallback.analyze_image(image_bytes, filename, context)
        res.provider = "vision_llm_stub"
        return res

    async def generate_embedding(self, image_bytes: bytes) -> List[float]:
        return await self._fallback.generate_embedding(image_bytes)

    async def verify_resolution(self, before_image_bytes: Optional[bytes], after_image_bytes: bytes, category_code: str, notes: Optional[str] = None) -> AIVerificationResponse:
        res = await self._fallback.verify_resolution(before_image_bytes, after_image_bytes, category_code, notes)
        res.provider = "vision_llm_stub"
        return res
