from fastapi.testclient import TestClient
from main import app
from app.core.database import engine, Base, SessionLocal
from app.models.user_model import User

client = TestClient(app)

def test_database_connection():
    """Kiểm tra có kết nối được MySQL hay không"""
    with engine.connect() as conn:
        result = conn.execute("SELECT 1")
        assert result.scalar() == 1

def test_signup_and_login_real_db():
    """Kiểm tra signup/login trực tiếp trên DB thật"""
    payload = {
        "username": "real_user",
        "fullname": "Real User",
        "email": "real_user@example.com",
        "password": "123456"
    }
    res_signup = client.post("/auth/signup", json=payload)
    assert res_signup.status_code in [200, 400]

    res_login = client.post("/auth/login", json={
        "email": "real_user@example.com",
        "password": "123456"
    })
    assert res_login.status_code == 200
    token = res_login.json()["access_token"]

    headers = {"Authorization": f"Bearer {token}"}
    res_me = client.get("/auth/me", headers=headers)
    assert res_me.status_code == 200
    assert res_me.json()["email"] == "real_user@example.com"
