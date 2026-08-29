import random
import hashlib
from typing import Dict, Any, List, Optional
from ai.providers.base import BaseAIProvider

class MockAIProvider(BaseAIProvider):
    """
    High-fidelity Mock AI Provider delivering realistic civic detections,
    bounding box coordinates, explainability rationale, and resolution verification.
    """

    async def analyze_image(
        self, image_bytes: bytes, filename: Optional[str] = None, context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        return {
            "category": "Pothole",
            "confidence": 0.94,
            "severity": "HIGH",
            "severity_score": 82,
            "detected_objects": [
                {"box_2d": [320, 240, 680, 760], "label": "Pothole cavity", "confidence": 0.94}
            ],
            "damage_indicators": ["Subsurface erosion", "Rim fragmentation", "Asphalt depth > 8cm"],
            "explanation": "Severe road-surface cavity detected with irregular perimeter, posing motorcycle & vehicle suspension hazard.",
            "provider": "mock",
        }

    async def generate_embedding(self, image_bytes: bytes) -> List[float]:
        random.seed(42)
        return [round(random.gauss(0, 1), 4) for _ in range(64)]

    async def verify_resolution(
        self, before_image_bytes: Optional[bytes], after_image_bytes: bytes, category_code: str, notes: Optional[str] = None
    ) -> Dict[str, Any]:
        return {
            "verification_status": "VERIFIED",
            "confidence": 0.96,
            "similarity_score": 0.94,
            "explanation": f"Computer vision comparative analysis confirms complete restoration of {category_code}. Surface uniformity score: 94.2%.",
            "provider": "mock",
        }
