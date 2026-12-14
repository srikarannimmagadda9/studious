# Studious

A study dashboard: **Eisenhower matrix** + **Pomodoro timer with 5-minute breaks** (focus sessions saved per task) + **completion bar**
+ **stats page** + **study sounds** (binaural beats and ambient noise) + **dark mode** + **public landing page**. React + FastAPI + SQL database.

```
frontend/   React (Vite)         backend/   FastAPI + SQLAlchemy (SQLite locally, Postgres on Render)
Dockerfile  builds both into one container      render.yaml  Render Blueprint (service + database)
```

## Run it locally (two terminals)

**Backend**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then set SECRET_KEY to a long random string
uvicorn app.main:app --reload      # http://localhost:8000  (API docs: /docs)
```
**Frontend**
```bash
cd frontend
npm install
npm run dev                        # http://localhost:5173  (forwards /api to port 8000)
```
Tests: `cd backend && pytest` · Lint/build: `cd frontend && npm run lint && npm run build`

## Deploy (Render)
1. Push the repo to GitHub (check `.env` is NOT in it).
2. In Render, create a Blueprint from this repo. It builds the Dockerfile and creates the web service and Postgres database together.
3. Open `https://<your-service>.onrender.com/api/health` (should say ok), then the site itself.

The Render free web service may sleep after inactivity. Open the site a few minutes before the demo to wake it. Check Render's current free database limits and expiry before storing anything important.
The tables are created automatically on startup. There are no migrations: if you change `models.py`
after tables exist, delete the database (or its tables) so they are recreated.

## Shared naming (frontend and backend must match; change both or neither)
| Thing | Fields |
|---|---|
| User | `id, name, email` (login uses **email** + password) |
| Task | `id, title, quadrant, is_done, due_date ("YYYY-MM-DD" or null), created_at` |
| Quadrant values | `do_first`, `schedule`, `quick_wins`, `eliminate` |
| Session | `id, task_id (or null), duration_minutes, completed_at (ISO time)` |

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/auth/signup` | `{name, email, password}` (8-72 chars) | `{access_token, user}` |
| POST | `/api/auth/login` | `{email, password}` | `{access_token, user}` |
| GET | `/api/auth/me` | - | user |
| GET / POST | `/api/tasks` | POST: `{title, quadrant?, due_date?}` | tasks / task |
| PATCH / DELETE | `/api/tasks/{id}` | PATCH: any of `title, quadrant, is_done, due_date` | task / 204 |
| GET / POST | `/api/sessions` | POST: `{task_id?, duration_minutes?, completed_at?}` | sessions / session |
| GET | `/api/health` | - | `{status: "ok"}` |

All routes except signup, login and health need `Authorization: Bearer <token>`, and every query is filtered by
the logged-in user. Passwords are hashed and salted with bcrypt. The frontend keeps the token in `localStorage`.

## Admin page
The Admin page requires a signed-in account and a private `ADMIN_KEY` configured in the backend environment.
Set it in `backend/.env` locally; on Render, add `ADMIN_KEY` in the service's environment settings and use
Render's **Generate** control. Keep the key private. The page lists user names, emails, and join dates only,
and does not expose password hashes.

## Notes
- **Timer demo:** the timer has a "10 sec (demo)" length so a session can be shown saving live. It is saved as a normal 25 minute session. You can also finish a running session early to save the elapsed time in whole minutes, rounded up.
- **Study sounds** are generated in the browser (no audio files). Real mp3s are optional: see `frontend/src/components/MusicPlayer.jsx`.
