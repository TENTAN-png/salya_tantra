from typing import Optional

from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.security import decode_access_token, get_current_user
from app.models.user import User

oauth2_scheme_optional = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_PREFIX}/auth/login",
    auto_error=False,
)


def get_current_user_optional(
    token: Optional[str] = Depends(oauth2_scheme_optional),
    db: Session = Depends(get_db),
) -> Optional[User]:
    """Return the authenticated active User if a valid Bearer token is provided, else None."""
    if not token:
        return None
    try:
        payload = decode_access_token(token)
        subject: Optional[str] = payload.get("sub")
        if subject is None:
            return None
    except JWTError:
        return None

    user: Optional[User] = None
    if subject.isdigit():
        user = db.query(User).filter(User.id == int(subject)).first()
    if user is None:
        user = db.query(User).filter(User.email == subject).first()

    if user is None or not user.is_active:
        return None
    return user


__all__ = ["get_db", "get_current_user", "get_current_user_optional"]
