from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional

class BaseAIProvider(ABC):
    """Abstract AI Provider interface for CivicFix Vision Intelligence."""

    @abstractmethod
    async def analyze_image(
        self, image_bytes: bytes, filename: Optional[str] = None, context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Analyze image and return category, confidence, severity, detections, explanation."""
        pass

    @abstractmethod
    async def generate_embedding(self, image_bytes: bytes) -> List[float]:
        """Generate vector embedding for duplicate image similarity."""
        pass

    @abstractmethod
    async def verify_resolution(
        self, before_image_bytes: Optional[bytes], after_image_bytes: bytes, category_code: str, notes: Optional[str] = None
    ) -> Dict[str, Any]:
        """Verify before and after evidence for resolution confirmation."""
        pass
