"""Reusable FastAPI dependencies (Firebase authentication)."""
from typing import Optional
from fastapi import Header, HTTPException
from firebase_admin import auth as firebase_auth
import logging

from app.services.firebase_service import FirebaseService

logger = logging.getLogger(__name__)


def _extract_bearer_token(authorization: Optional[str]) -> Optional[str]:
    """Pull the raw token out of an 'Authorization: Bearer <token>' header."""
    if not authorization:
        return None
    parts = authorization.split()
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1]
    return None


def _verify_token(token: str) -> dict:
    """Verify a Firebase ID token, returning its decoded claims (incl. 'uid')."""
    # Ensure the Firebase Admin app is initialized before verifying.
    FirebaseService.get_db()
    return firebase_auth.verify_id_token(token)


async def get_current_user(authorization: Optional[str] = Header(default=None)) -> dict:
    """Require a valid Firebase ID token. Returns decoded claims, or 401."""
    token = _extract_bearer_token(authorization)
    if not token:
        raise HTTPException(status_code=401, detail="Missing authentication token")
    try:
        return _verify_token(token)
    except HTTPException:
        raise
    except Exception as e:
        logger.warning(f"Token verification failed: {str(e)}")
        raise HTTPException(status_code=401, detail="Invalid or expired token")
