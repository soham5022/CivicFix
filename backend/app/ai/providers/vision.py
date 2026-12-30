"""Local photo features and optional Ollama vision inference.

A model can suggest a category. A human reviews all resolutions.
"""
import base64
import io
import math
import os
import httpx
from fastapi import HTTPException
from PIL import Image, ImageOps, ImageStat
from app.ai.base import AIProvider
from app.core.engines import DEPARTMENT_ROUTING_MAP, SeverityEngine, RoutingEngine
from app.core.status import VerificationStatus
from app.schemas.schemas import AIAnalysisResponse, AIVerificationResponse


def photo(raw):
    if not raw or len(raw) > 10 * 1024 * 1024:
        raise HTTPException(422, 'Choose an image up to 10 MB')
    try:
        with Image.open(io.BytesIO(raw), formats=['JPEG', 'PNG', 'WEBP']) as source:
            if source.width * source.height > 16000000:
                raise HTTPException(422, 'Use a photo under 16 megapixels')
            image = ImageOps.exif_transpose(source).convert('RGB')
            image.thumbnail((960, 960))
            return image
    except (OSError, ValueError, Image.DecompressionBombError) as error:
        raise HTTPException(422, 'Cannot decode JPG, PNG or WebP') from error


class VisionAIProvider(AIProvider):
    async def suggest(self, image):
        model = os.getenv('CIVICFIX_OLLAMA_MODEL')
        if not model:
            return 'other'
        buf = io.BytesIO()
        image.save(buf, 'JPEG')
        labels = list(DEPARTMENT_ROUTING_MAP)
        try:
            async with httpx.AsyncClient(timeout=40, trust_env=False) as client:
                response = await client.post('http://127.0.0.1:11434/api/generate', json={
                    'model': model, 'stream': False, 'options': {'temperature': 0},
                    'prompt': 'Choose the visible civic issue. Reply with exactly one code. Use other if uncertain. '+', '.join(labels),
                    'images': [base64.b64encode(buf.getvalue()).decode('ascii')]
                })
                response.raise_for_status()
                code = str(response.json().get('response', '')).strip().lower()
                return code if code in labels else 'other'
        except (httpx.HTTPError, ValueError, AttributeError):
            return 'other'

    async def analyze_image(self, image_bytes, filename=None, context=None):
        image = photo(image_bytes)
        stats = ImageStat.Stat(image.convert('L'))
        flags = []
        if stats.mean[0] < 40 or stats.mean[0] > 225:
            flags.append('Review exposure')
        if stats.stddev[0] < 15:
            flags.append('Low contrast')
        code = await self.suggest(image)
        severity = SeverityEngine.calculate_severity(code)
        return AIAnalysisResponse(
            category=code.replace('_', ' ').title(), confidence=0,
            severity=severity['severity'], severity_score=severity['severity_score'],
            explanation=f'Image preview {image.width} × {image.height}. Mean brightness {stats.mean[0]:.1f}, contrast {stats.stddev[0]:.1f}. '
                        'Manual confirmation required. Confidence unavailable. Priority is the default for this category.',
            provider='local_pixels' if code == 'other' else 'ollama_vision',
            damage_indicators=flags,
            suggested_department=RoutingEngine.recommend_department(code)
        )

    async def generate_embedding(self, image_bytes):
        grid = photo(image_bytes).resize((8, 8), Image.Resampling.BOX)
        return [value / 255 for value in grid.tobytes()]

    async def verify_resolution(self, before_image_bytes, after_image_bytes, category_code, notes=None):
        new = await self.generate_embedding(after_image_bytes)
        similarity = 0
        if before_image_bytes:
            old = await self.generate_embedding(before_image_bytes)
            similarity = 1 - math.dist(new, old) / math.sqrt(len(new))
        return AIVerificationResponse(
            incident_id='', verification_status=VerificationStatus.UNCERTAIN,
            confidence=0, similarity_score=round(similarity, 4), provider='local_pixels',
            explanation='Compare the before and after photos manually. Grid similarity alone cannot establish a repair.'
        )
