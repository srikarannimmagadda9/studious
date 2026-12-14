from datetime import timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..models import PomodoroSession, Task, User, utcnow
from ..schemas import SessionCreate, SessionOut

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


# Keep history private to its owner and verify task links before saving.
@router.get("", response_model=list[SessionOut])
def list_sessions(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.scalars(
        select(PomodoroSession).where(PomodoroSession.user_id == user.id).order_by(PomodoroSession.completed_at)
    ).all()


@router.post("", response_model=SessionOut, status_code=status.HTTP_201_CREATED)
def create_session(body: SessionCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if body.task_id is not None:
        owned = db.scalar(select(Task.id).where(Task.id == body.task_id, Task.user_id == user.id))
        if owned is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Task not found")
    completed_at = body.completed_at or utcnow()
    if completed_at.tzinfo is None:
        completed_at = completed_at.replace(tzinfo=timezone.utc)
    session = PomodoroSession(
        user_id=user.id,
        task_id=body.task_id,
        duration_minutes=body.duration_minutes,
        completed_at=completed_at,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session
