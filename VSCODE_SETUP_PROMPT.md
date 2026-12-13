I'm a student finishing a class project and I'm new to backend work, so please explain each step in one or two plain sentences before you run anything. The project is open in this folder.

PROJECT: "Studious", a study dashboard. React (Vite) front end in `frontend/`, FastAPI + SQLAlchemy back end in `backend/`, SQLite locally and Postgres in production. Read `README.md` first. The code is already written and tested; your job is to help me get it running on my machine and then deployed live.

DO NOT change these names, because the frontend and backend must match: quadrant values `do_first | schedule | quick_wins | eliminate`; task fields `id, title, quadrant, is_done, due_date, created_at`; session fields `id, task_id, duration_minutes, completed_at`; user fields `id, name, email`; login uses email + password. Do not edit code unless something is broken, and tell me before you do.

STEPS (stop and tell me if anything fails, and show the exact error):
1. Check I have Python 3.11+ and Node 20.19+ (or 22+). If not, tell me how to install them for my OS.
2. Backend: create a venv in `backend/`, activate it, `pip install -r requirements.txt`, copy `.env.example` to `.env` and set `SECRET_KEY` to a long random value (`python -c "import secrets; print(secrets.token_urlsafe(48))"`). Run `pytest` (expect all tests to pass). Start the server with `uvicorn app.main:app --reload` and confirm http://localhost:8000/api/health and http://localhost:8000/docs work.
3. Frontend: in a second terminal, `cd frontend`, `npm install`, `npm run dev`, then open http://localhost:5173.
4. Walk me through this checklist in the browser and tell me which items pass: sign up; log out; log in with a wrong password (should show an error); log in correctly; add a task with a due date; check it off; move it with the three-dots menu; pick it in the timer, choose "10 sec (demo)", start, and see "Session saved"; open Stats and see 1 session and 25m; refresh the page and confirm I'm still logged in; play each study sound.
5. Deploy: initialize git, make sure `.env` and `*.db` are NOT committed (check `.gitignore`), push to a new GitHub repo, then deploy on Render using the Blueprint in `render.yaml` (New > Blueprint). Help me watch the build logs. When it is live, check `/api/health` and repeat the checklist on the live URL.
6. Explain how I can read the Render logs and restart the service, and remind me the free tier sleeps so I should open the site a few minutes before the demo.

At the end, summarize what works, what failed, and anything I should do next. Keep secrets out of anything you print or commit.
