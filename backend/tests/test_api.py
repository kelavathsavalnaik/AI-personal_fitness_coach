import pytest
from fastapi.testclient import TestClient
from ..app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_user_registration():
    payload = {
        "name": "Sarah Connor",
        "email": "sarah.connor@test.com",
        "password": "ResistancePassword2026!"
    }
    response = client.post("/api/auth/register", json=payload)
    # 201 or 409 if already registered
    assert response.status_code in [201, 409]

def test_user_login_invalid():
    payload = {
        "email": "nonexistent@fitness.test",
        "password": "WrongPassword123!"
    }
    response = client.post("/api/auth/login", json=payload)
    assert response.status_code == 401

def test_logout():
    response = client.post("/api/auth/logout")
    assert response.status_code == 200
    assert "Successfully logged out" in response.json()["message"]
