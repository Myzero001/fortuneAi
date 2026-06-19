from fastapi import APIRouter, HTTPException, Query, Depends
from datetime import datetime
import logging
from app.schemas.response import HistoryItemResponse, HistoryDetailResponse
from app.services.firebase_service import FirebaseService
from app.dependencies import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/history", tags=["history"])


@router.get("/", response_model=list[HistoryItemResponse])
async def get_history(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    user: dict = Depends(get_current_user),
):
    """
    Get fortune history for the authenticated user.

    Args:
        limit: Number of records to fetch (max 100)
        offset: Starting offset for pagination
        user: Decoded Firebase token (required)

    Returns:
        List of history items belonging to the user
    """
    try:
        history = FirebaseService.get_history(limit=limit, offset=offset, uid=user["uid"])
        
        # Convert timestamps to ISO format
        for item in history:
            if isinstance(item.get('created_at'), datetime):
                item['created_at'] = item['created_at'].isoformat()
        
        return history
        
    except Exception as e:
        logger.error(f"Error fetching history: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch history")


@router.get("/{fortune_id}", response_model=HistoryDetailResponse)
async def get_fortune_detail(
    fortune_id: str,
    user: dict = Depends(get_current_user),
):
    """
    Get detailed information about a specific fortune (must belong to the user).

    Args:
        fortune_id: ID of the fortune record
        user: Decoded Firebase token (required)

    Returns:
        Detailed fortune information
    """
    try:
        detail = FirebaseService.get_fortune_detail(fortune_id, uid=user["uid"])
        
        # Convert timestamp to ISO format
        if isinstance(detail.get('created_at'), datetime):
            detail['created_at'] = detail['created_at'].isoformat()
        
        return detail
        
    except ValueError as e:
        logger.error(f"Fortune not found: {str(e)}")
        raise HTTPException(status_code=404, detail="Fortune not found")
    except Exception as e:
        logger.error(f"Error fetching fortune detail: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch fortune detail")
