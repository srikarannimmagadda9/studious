"""Exercise task/session flows, validation, and per-user data isolation."""
import os
os.environ["DATABASE_URL"] = "sqlite:///./test.db"

from fastapi.testclient import TestClient

from app.main import app


def signup(c, email, name="Tester"):
    r = c.post("/api/auth/signup", json={"name": name, "email": email, "password": "password123"})
    assert r.status_code == 201, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_tasks_and_sessions_flow():
    with TestClient(app) as c:
        a = signup(c, "tasks-a@example.com")
        b = signup(c, "tasks-b@example.com")

        # auth required
        assert c.get("/api/tasks").status_code == 401
        assert c.get("/api/sessions").status_code == 401

        # create
        r = c.post("/api/tasks", json={"title": "  Unit 3 exam  ", "quadrant": "do_first", "due_date": "2026-12-14"}, headers=a)
        assert r.status_code == 201, r.text
        t = r.json()
        assert t["title"] == "Unit 3 exam" and t["is_done"] is False and t["due_date"] == "2026-12-14"
        assert c.post("/api/tasks", json={"title": "x", "quadrant": "delegate"}, headers=a).status_code == 422
        assert c.post("/api/tasks", json={"title": "   "}, headers=a).status_code == 422

        # update: toggle, move, edit, clear due date
        r = c.patch(f"/api/tasks/{t['id']}", json={"is_done": True, "quadrant": "quick_wins"}, headers=a)
        assert r.status_code == 200 and r.json()["is_done"] is True and r.json()["quadrant"] == "quick_wins"
        r = c.patch(f"/api/tasks/{t['id']}", json={"title": "Final exam", "due_date": None}, headers=a)
        assert r.json()["title"] == "Final exam" and r.json()["due_date"] is None and r.json()["is_done"] is True

        # isolation between users
        assert c.get("/api/tasks", headers=b).json() == []
        assert c.patch(f"/api/tasks/{t['id']}", json={"is_done": False}, headers=b).status_code == 404
        assert c.delete(f"/api/tasks/{t['id']}", headers=b).status_code == 404
        assert c.post("/api/sessions", json={"task_id": t["id"], "duration_minutes": 25}, headers=b).status_code == 404

        # sessions
        r = c.post("/api/sessions", json={"task_id": t["id"], "duration_minutes": 25, "completed_at": "2026-12-13T10:00:00Z"}, headers=a)
        assert r.status_code == 201, r.text
        assert c.post("/api/sessions", json={"duration_minutes": 0}, headers=a).status_code == 422
        r = c.post("/api/sessions", json={}, headers=a)  # no task, default 25 min, server time
        assert r.status_code == 201 and r.json()["task_id"] is None and r.json()["duration_minutes"] == 25
        assert len(c.get("/api/sessions", headers=a).json()) == 2
        assert c.get("/api/sessions", headers=b).json() == []

        # deleting a task keeps its sessions (task_id becomes null)
        assert c.delete(f"/api/tasks/{t['id']}", headers=a).status_code == 204
        assert c.get("/api/tasks", headers=a).json() == []
        sessions = c.get("/api/sessions", headers=a).json()
        assert len(sessions) == 2 and all(s["task_id"] is None for s in sessions)
