from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import JSONResponse
import logging
from app.schemas.request import FortuneRequest
from app.schemas.response import FortuneResponse, ErrorResponse
from app.services.llm_service import LLMService
from app.services.firebase_service import FirebaseService
from app.dependencies import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/fortune", tags=["fortune"])


@router.post("/", response_model=FortuneResponse)
async def generate_fortune(
    request: FortuneRequest,
    user: dict = Depends(get_current_user),
):
    """
    Generate a fortune for the authenticated user based on their information.

    Args:
        request: FortuneRequest containing name, date_of_birth, and question
        user: Decoded Firebase token (login required)

    Returns:
        FortuneResponse with fortune predictions
    """
    try:
        # Generate fortune using LLM
        llm_service = LLMService()
        fortune_data = llm_service.generate_fortune(
            name=request.name,
            date_of_birth=request.date_of_birth.isoformat(),
            question=request.question
        )

        # Save to Firebase (tagged with the user's uid when authenticated)
        try:
            doc_id = FirebaseService.save_fortune(
                name=request.name,
                date_of_birth=request.date_of_birth.isoformat(),
                question=request.question,
                response=fortune_data,
                uid=user["uid"],
            )
            logger.info(f"Fortune saved with ID: {doc_id}")
        except Exception as e:
            logger.error(f"Warning: Failed to save fortune to Firebase: {str(e)}")
            # Continue anyway - don't fail the request if Firebase fails
        
        return FortuneResponse(**fortune_data)
        
    except ValueError as e:
        logger.error(f"Validation error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error generating fortune: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to generate fortune")
