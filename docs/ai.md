# CivicFix AI Provider Architecture & Integration Guide

CivicFix is designed with a **pluggable AI Provider contract**, enabling the entire application to run seamlessly in development/demo mode with zero external ML dependencies, while allowing real computer vision models (YOLO, CLIP, Multimodal LLMs) to be dropped in without changing frontend contracts.

---

## 1. Provider Interface Contract

All AI implementations implement the `AIProvider` abstract class:

```python
class AIProvider(ABC):
    @abstractmethod
    async def analyze_image(
        self, image_bytes: bytes, filename: Optional[str] = None, context: Optional[Dict[str, Any]] = None
    ) -> AIAnalysisResponse:
        pass

    @abstractmethod
    async def generate_embedding(self, image_bytes: bytes) -> List[float]:
        pass

    @abstractmethod
    async def verify_resolution(
        self, before_image_bytes: Optional[bytes], after_image_bytes: bytes, category_code: str, notes: Optional[str] = None
    ) -> AIVerificationResponse:
        pass
```

---

## 2. Replacing Mock AI with Real ML Models

### Option A: Integrating Ultralytics YOLOv8/v9
1. Install dependencies:
   ```bash
   pip install ultralytics torch torchvision
   ```
2. Train/Download weights for civic classes (pothole, crack, garbage, drain, streetlight) to `weights/civic_yolov8.pt`.
3. Update `backend/app/ai/providers/yolo.py`:
   ```python
   from ultralytics import YOLO

   class YOLOProvider(AIProvider):
       def __init__(self, weights_path: str = "weights/civic_yolov8.pt"):
           self.model = YOLO(weights_path)

       async def analyze_image(self, image_bytes: bytes, filename: str = None, context = None):
           results = self.model.predict(source=image_bytes, conf=0.25)
           # Extract boxes, class labels, and confidence
           boxes = []
           for box in results[0].boxes:
               coords = box.xyxyn[0].tolist() # [xmin, ymin, xmax, ymax]
               boxes.append(BoundingBox(
                   box_2d=[coords[1]*1000, coords[0]*1000, coords[3]*1000, coords[2]*1000],
                   label=self.model.names[int(box.cls[0])],
                   confidence=float(box.conf[0])
               ))
           return AIAnalysisResponse(...)
   ```
4. Set environment variable:
   ```env
   AI_PROVIDER=yolo
   ```

### Option B: Integrating Multimodal LLMs (Gemini / GPT-4o Vision)
1. Provide system prompt to return structured JSON adhering to `AIAnalysisResponse`.
2. Set environment variable:
   ```env
   AI_PROVIDER=vision
   GEMINI_API_KEY=your_api_key
   ```
