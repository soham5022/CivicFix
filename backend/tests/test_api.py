import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["service"] == "CivicFix AI Civic Intelligence API"

def test_login_citizen():
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "citizen@civicfix.org", "password": "demo123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["role"] == "CITIZEN"

def test_login_authority():
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "authority@civicfix.org", "password": "demo123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["role"] == "AUTHORITY"

def test_ai_analyze_image():
    response = client.post(
        "/api/v1/ai/analyze-image",
        data={"image_url": "https://example.com/pothole_crater_sample.jpg"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "category" in data
    assert "confidence" in data
    assert "severity" in data
    assert "severity_score" in data
    assert data["confidence"] >= 0.80

def test_duplicate_check():
    response = client.post(
        "/api/v1/reports/check-duplicates",
        json={
            "category_code": "pothole",
            "lat": 19.0596,
            "lng": 72.8295,
            "description": "Nearby pothole test"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "possible_duplicates_found" in data
    assert "duplicates" in data

def test_incidents_list():
    response = client.get("/api/v1/incidents")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 5
    assert "incident_number" in data[0]

def test_map_issues():
    response = client.get("/api/v1/map/issues")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 5

def test_analytics_overview():
    response = client.get("/api/v1/analytics/overview")
    assert response.status_code == 200
    data = response.json()
    assert "total_reports" in data
    assert "active_incidents" in data
    assert data["total_reports"] > 0
