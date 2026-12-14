# Studious

We built Studious to make it easier to decide what to work on, stay focused, and see progress over time. It brings a task matrix, focus timer, short breaks, study sounds, and stats together in one place.

## What’s inside

- An Eisenhower matrix for sorting tasks by urgency and importance
- 25-minute focus sessions, a 10-second demo, and an untracked 5-minute break
- Early session completion that saves the time studied
- Progress, streaks, and study-time stats
- Browser-generated ambient sounds and binaural beats
- A light/dark theme and an admin-only view of registered users

## Run locally on Windows

Start the backend in one PowerShell window:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env # Skip if you already have a .env
```

Set private `SECRET_KEY` and `ADMIN_KEY` values in `backend/.env`, then run:

```powershell
uvicorn app.main:app --reload
```

The API is at <http://localhost:8000>, and its health check is at <http://localhost:8000/api/health>.

In a second PowerShell window, start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. To run the backend tests, use `python -m pytest` from `backend/`. For the frontend, run `npm run lint` and `npm run build` from `frontend/`.

## Deploy

The Render Blueprint in `render.yaml` sets up the web service and PostgreSQL database together. Connect the GitHub repo to Render using **New → Blueprint** and apply the configuration. Add a private `ADMIN_KEY` in the service environment settings; Render’s **Generate** control can create one. Never commit `.env` or share either key.

The free web service may sleep when idle, and database plans have their own limits. Check the current plan details before storing anything important. Tables are created when the app starts; this project does not currently run database migrations.

## API fields

These names are shared by the frontend and backend:

| Record | Fields |
|---|---|
| User | `id, name, email` (login uses **email** and password) |
| Task | `id, title, quadrant, is_done, due_date ("YYYY-MM-DD" or null), created_at` |
| Quadrant values | `do_first`, `schedule`, `quick_wins`, `eliminate` |
| Session | `id, task_id (or null), duration_minutes, completed_at` |

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/auth/signup` | `{name, email, password}` (8–72 characters) | `{access_token, user}` |
| POST | `/api/auth/login` | `{email, password}` | `{access_token, user}` |
| GET | `/api/auth/me` | — | user |
| GET / POST | `/api/tasks` | POST: `{title, quadrant?, due_date?}` | tasks / task |
| PATCH / DELETE | `/api/tasks/{id}` | PATCH: any of `title, quadrant, is_done, due_date` | task / 204 |
| GET / POST | `/api/sessions` | POST: `{task_id?, duration_minutes?, completed_at?}` | sessions / session |
| GET | `/api/health` | — | `{status: "ok"}` |

All routes other than signup, login, and health require `Authorization: Bearer <token>`. Task and session queries are scoped to the signed-in user.
