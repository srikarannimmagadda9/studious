import secrets

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import ADMIN_KEY
from ..database import get_db
from ..deps import get_current_user
from ..models import User
from ..schemas import AdminUserOut

router = APIRouter(prefix="/api/admin", tags=["admin"])


# A normal login is required too, so the admin key is never the only gate.
def verify_admin_key(x_admin_key: str = Header(default="", alias="X-Admin-Key")) -> None:
    if not ADMIN_KEY:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "Admin access is not configured",
        )
    if not secrets.compare_digest(x_admin_key, ADMIN_KEY):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Invalid admin key")


@router.get("/users", response_model=list[AdminUserOut])
def list_users(
    _user: User = Depends(get_current_user),
    _: None = Depends(verify_admin_key),
    db: Session = Depends(get_db),
):
    # AdminUserOut intentionally leaves out password hashes and other auth details.
    return db.scalars(select(User).order_by(User.created_at.desc())).all()
