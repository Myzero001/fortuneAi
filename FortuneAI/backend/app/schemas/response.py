from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class FortuneResponse(BaseModel):
    """Response model containing fortune telling results."""
    summary: str = Field(..., description="Overall summary of the fortune")
    career_outlook: str = Field(..., description="Career related prediction")
    financial_outlook: str = Field(..., description="Financial related prediction")
    relationship_outlook: str = Field(..., description="Relationship related prediction")
    general_advice: str = Field(..., description="General advice for the user")

    class Config:
        json_schema_extra = {
            "example": {
                "summary": "Your future looks promising...",
                "career_outlook": "You will face new opportunities...",
                "financial_outlook": "Financial stability is on the horizon...",
                "relationship_outlook": "Your relationships will strengthen...",
                "general_advice": "Focus on personal growth..."
            }
        }


class HistoryItemResponse(BaseModel):
    """Response model for history list item."""
    id: str
    name: str
    date_of_birth: str
    question: str
    created_at: datetime


class HistoryDetailResponse(BaseModel):
    """Response model for history detail."""
    id: str
    name: str
    date_of_birth: str
    question: str
    response: FortuneResponse
    created_at: datetime


class ErrorResponse(BaseModel):
    """Error response model."""
    success: bool = False
    message: str


class SuccessResponse(BaseModel):
    """Generic success response model."""
    success: bool = True
    data: Optional[dict] = None
