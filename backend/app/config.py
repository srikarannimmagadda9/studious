import os
from dotenv import load_dotenv

load_dotenv()

# Locally, settings can come from .env; Render supplies the same values as env vars.
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./studious.db")
# Render/Railway sometimes give "postgres://", which SQLAlchemy 2 rejects
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-insecure-key")
ADMIN_KEY = os.getenv("ADMIN_KEY", "")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "720"))
CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:5173").split(",") if o.strip()]
