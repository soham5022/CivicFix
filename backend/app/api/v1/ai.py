import os
import uuid
from pathlib import Path
from app.ai.providers.vision import VisionAIProvider

def local_photo(url):
    name = os.path.basename(url)
    root = Path(settings.UPLOAD_DIR).resolve()
    path = (root / name).resolve()
    if url != '/uploads/' + name or path.parent != root or not path.is_file() or path.stat().st_size > 10 * 1024 * 1024:
        raise HTTPException(422, "Use a photo from the local upload endpoint")
    return path.read_bytes()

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
        image_bytes = await file.read(10 * 1024 * 1024 + 1)
    elif image_url:
        filename = os.path.basename(image_url)
        image_bytes = local_photo(image_url) if image_url.startswith("/uploads/") else filename.encode("utf-8")
    else:
        # Generate default sample analysis
        image_bytes = b"default_civic_issue"
        filename = "pothole_sample.jpg"

    # Sample scenarios retain the original guided demo.
    if file or (image_url and image_url.startswith("/uploads/")):
        return await VisionAIProvider().analyze_image(image_bytes, filename)
    analysis = await ai_provider.analyze_image(
        image_bytes=image_bytes,
        filename=filename
    )
    return analysis

@router.post("/verify-resolution", response_model=AIVerificationResponse)
async def verify_resolution(
    req: AIVerificationRequest
):
    verification = await VisionAIProvider().verify_resolution(
        before_image_bytes=local_photo(req.before_image_url) if req.before_image_url else None,
        after_image_bytes=local_photo(req.after_image_url),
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
