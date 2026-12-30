import asyncio
import io
import pytest
from fastapi import HTTPException
from PIL import Image
from app.ai.providers.vision import VisionAIProvider


def sample(color):
    buf = io.BytesIO()
    Image.new("RGB", (16, 16), color).save(buf, 'PNG')
    return buf.getvalue()


def test_renaming_does_not_change_measurements(monkeypatch):
    monkeypatch.delenv("CIVICFIX_OLLAMA_MODEL", raising=False)
    vision = VisionAIProvider()
    data = sample('black')
    first = asyncio.run(vision.analyze_image(data, "pothole.jpg"))
    second = asyncio.run(vision.analyze_image(data, "tree.jpg"))
    assert first == second and first.category == "Other"
    assert 'Low contrast' in first.damage_indicators


def test_comparison_requires_review():
    vision = VisionAIProvider()
    compare = lambda a,b: asyncio.run(vision.verify_resolution(sample(a),sample(b),'pothole'))
    assert compare('red','red').similarity_score == 1
    result = compare('black','white')
    assert result.similarity_score == 0 and result.verification_status == "UNCERTAIN"


def test_invalid_photo():
    with pytest.raises(HTTPException):
        asyncio.run(VisionAIProvider().analyze_image(b"invalid"))


def test_file_upload_dispatches_to_pixels(monkeypatch):
    from fastapi.testclient import TestClient
    from main import app
    monkeypatch.delenv("CIVICFIX_OLLAMA_MODEL", raising=False)
    client = TestClient(app)
    path = '/api/v1/ai/analyze-image'
    response = client.post(path, files={'file':('tree.png', sample('red'), 'image/png')})
    assert response.status_code == 200
    assert response.json()['provider'] == 'local_pixels'
    assert client.post(path, files={'file':('tree.png', b'bad', 'image/png')}).status_code == 422
