import os
import uuid
import aiofiles
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional
from app.ai.factory import ai_provider
from app.schemas.schemas import AIAnalysisResponse, AIVerificationRequest, AIVerificationResponse
from app.core.config import settings

router = APIRouter()

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

@router.post("/analyze-image", response_model=AIAnalysisResponse)
async def analyze_image(
    file: Optional[UploadFile] = File(None),
    image_url: Optional[str] = Form(None)
):
    image_bytes = b""
    filename = "image.jpg"
    
    if file:
        filename = file.filename
        image_bytes = await file.read()
    elif image_url:
        filename = os.path.basename(image_url)
        image_bytes = filename.encode("utf-8")
    else:
        # Generate default sample analysis
        image_bytes = b"default_civic_issue"
        filename = "pothole_sample.jpg"

    analysis = await ai_provider.analyze_image(
        image_bytes=image_bytes,
        filename=filename
    )
    return analysis

@router.post("/verify-resolution", response_model=AIVerificationResponse)
async def verify_resolution(
    req: AIVerificationRequest
):
    verification = await ai_provider.verify_resolution(
        before_image_bytes=b"before_evidence",
        after_image_bytes=b"after_evidence",
        category_code="pothole",
        notes="Resolution work completed."
    )
    verification.incident_id = req.incident_id
    return verification

@router.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    # Validate extension
    allowed = [".jpg", ".jpeg", ".png", ".webp", ".avif"]
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail="Invalid image file format. Use JPG, PNG, or WebP.")

    filename = f"{uuid.uuid4().hex}{ext}"
    filepath = os.path.join(settings.UPLOAD_DIR, filename)

    async with aiofiles.open(filepath, "wb") as out_file:
        content = await file.read()
        await out_file.write(content)

    return {
        "filename": filename,
        "url": f"/uploads/{filename}",
        "size": len(content)
    }
