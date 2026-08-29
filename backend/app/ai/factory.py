from app.core.config import settings
from app.ai.base import AIProvider
from app.ai.providers.mock import MockAIProvider
from app.ai.providers.yolo import YOLOProvider
from app.ai.providers.vision import VisionAIProvider

def get_ai_provider() -> AIProvider:
    provider_name = settings.AI_PROVIDER.lower()
    if provider_name == "yolo":
        return YOLOProvider()
    elif provider_name == "vision":
        return VisionAIProvider()
    return MockAIProvider()

# Global singleton
ai_provider = get_ai_provider()
