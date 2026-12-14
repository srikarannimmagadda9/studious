"""Cover account auth, token protection, admin gating, and response fields."""
import os
os.environ["DATABASE_URL"] = "sqlite:///./test.db"

from fastapi.testclient import TestClient
from sqlalchemy import inspect, select

from app.database import Base, SessionLocal, engine
from app.main import app
from app.routers import admin
from app.models import User

Base.metadata.drop_all(bind=engine)


def test_flow():
    with TestClient(app) as c:
        assert c.get("/api/health").json() == {"status": "ok"}
        r = c.post("/api/auth/signup", json={"name": "Hemant", "email": "H@Example.com", "password": "password123"})
        assert r.status_code == 201, r.text
        token = r.json()["access_token"]
        assert c.post("/api/auth/signup", json={"name": "X", "email": "h@example.com", "password": "password123"}).status_code == 409
        assert c.post("/api/auth/signup", json={"name": "X", "email": "a@b.com", "password": "short"}).status_code == 422
        assert c.post("/api/auth/login", json={"email": "h@example.com", "password": "wrong-pass"}).status_code == 401
        r = c.post("/api/auth/login", json={"email": "h@example.com", "password": "password123"})
        assert r.status_code == 200
        me = c.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert me.status_code == 200 and me.json()["email"] == "h@example.com"
        assert c.get("/api/auth/me").status_code == 401
        assert c.get("/api/auth/me", headers={"Authorization": "Bearer junk"}).status_code == 401
        # CORS preflight for React dev server
        p = c.options("/api/auth/login", headers={"Origin": "http://localhost:3000", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type,authorization"})
        assert p.headers["access-control-allow-origin"] == "http://localhost:3000"

    with SessionLocal() as db:
        u = db.scalar(select(User))
        assert u.password_hash.startswith("$2") and "password123" not in u.password_hash
    assert set(inspect(engine).get_table_names()) >= {"users", "tasks", "pomodoro_sessions"}


def test_admin_users_requires_auth_and_admin_key(monkeypatch):
    monkeypatch.setattr(admin, "ADMIN_KEY", "test-admin-key")

    with TestClient(app) as c:
        signup = c.post(
            "/api/auth/signup",
            json={"name": "Admin Test User", "email": "admin-test@example.com", "password": "password123"},
        )
        assert signup.status_code == 201
        token = signup.json()["access_token"]
        auth_headers = {"Authorization": f"Bearer {token}"}

        assert c.get("/api/admin/users").status_code == 401
        assert c.get("/api/admin/users", headers=auth_headers).status_code == 403

        headers = {**auth_headers, "X-Admin-Key": "test-admin-key"}
        response = c.get("/api/admin/users", headers=headers)
        assert response.status_code == 200, response.text
        assert {"name", "email", "created_at"} <= set(response.json()[0])
        assert "password_hash" not in response.json()[0]


def test_admin_users_report_unconfigured_key(monkeypatch):
    monkeypatch.setattr(admin, "ADMIN_KEY", "")

    with TestClient(app) as c:
        signup = c.post(
            "/api/auth/signup",
            json={"name": "Admin Config Test", "email": "admin-config@example.com", "password": "password123"},
        )
        token = signup.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}", "X-Admin-Key": "unused"}
        response = c.get("/api/admin/users", headers=headers)
        assert response.status_code == 503
