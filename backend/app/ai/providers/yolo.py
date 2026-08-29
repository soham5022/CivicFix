from typing import Dict, Any, List, Optional
from app.ai.base import AIProvider
from app.schemas.schemas import AIAnalysisResponse, AIVerificationResponse
from app.ai.providers.mock import MockAIProvider

class YOLOProvider(AIProvider):
    """
    Template for YOLOv8/v9 vision model inference.
    To enable:
    1. pip install ultralytics torch
    2. Load model = YOLO("weights/civic_yolov8.pt")
    3. Pass results into AIAnalysisResponse format.
    """
    def __init__(self, weights_path: str = "weights/civic_yolov8.pt"):
        self.weights_path = weights_path
        self._fallback = MockAIProvider()

    async def analyze_image(self, image_bytes: bytes, filename: Optional[str] = None, context: Optional[Dict[str, Any]] = None) -> AIAnalysisResponse:
        # If weights are missing, seamlessly fallback to MockAIProvider with note
        res = await self._fallback.analyze_image(image_bytes, filename, context)
        res.provider = "yolo_v8_stub"
        return res

    async def generate_embedding(self, image_bytes: bytes) -> List[float]:
        return await self._fallback.generate_embedding(image_bytes)

    async def verify_resolution(self, before_image_bytes: Optional[bytes], after_image_bytes: bytes, category_code: str, notes: Optional[str] = None) -> AIVerificationResponse:
        res = await self._fallback.verify_resolution(before_image_bytes, after_image_bytes, category_code, notes)
        res.provider = "yolo_v8_stub"
        return res
