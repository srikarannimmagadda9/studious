from contextlib import asynccontextmanager

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from . import models  # noqa: F401  (registers tables)
from .config import CORS_ORIGINS
from .database import Base, engine
from .routers import admin, auth, sessions, tasks


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Make sure the ORM tables exist before the API starts taking requests.
    Base.metadata.create_all(bind=engine)  # creates users, tasks, pomodoro_sessions
    yield


# Wire the shared middleware and route groups into the API.
app = FastAPI(title="Studious API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(tasks.router)
app.include_router(sessions.router)
app.include_router(admin.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


# In production the built React app (frontend/dist, copied to ./static by the Dockerfile)
# is served by this same server, so the site and the API share one URL (no CORS needed).
# Keep this LAST so it never shadows the /api routes.
STATIC_DIR = Path(__file__).resolve().parent.parent / "static"
if STATIC_DIR.is_dir():
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="web")
