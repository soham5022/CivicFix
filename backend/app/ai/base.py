from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
from app.schemas.schemas import AIAnalysisResponse, AIVerificationResponse

class AIProvider(ABC):
    """Abstract interface for CivicFix AI intelligence providers."""

    @abstractmethod
    async def analyze_image(
        self,
        image_bytes: bytes,
        filename: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> AIAnalysisResponse:
        """Analyze a citizen report image to detect category, severity, bounding boxes, and explanation."""
        pass

    @abstractmethod
    async def generate_embedding(
        self,
        image_bytes: bytes
    ) -> List[float]:
        """Generate vector embedding for duplicate image similarity."""
        pass

    @abstractmethod
    async def verify_resolution(
        self,
        before_image_bytes: Optional[bytes],
        after_image_bytes: bytes,
        category_code: str,
        notes: Optional[str] = None
    ) -> AIVerificationResponse:
        """Compare before and after evidence photos to verify whether the civic problem is resolved."""
        pass
