from pydantic import BaseModel, Field
from datetime import date


class FortuneRequest(BaseModel):
    """Request model for generating fortune."""
    name: str = Field(..., min_length=2, description="User's full name")
    date_of_birth: date = Field(..., description="User's date of birth (YYYY-MM-DD)")
    question: str = Field(..., min_length=5, description="Fortune telling question")

    class Config:
        json_schema_extra = {
            "example": {
                "name": "John Doe",
                "date_of_birth": "1998-05-01",
                "question": "Will I get a promotion this year?"
            }
        }


class HistoryQueryRequest(BaseModel):
    """Request model for querying history."""
    limit: int = Field(default=10, ge=1, le=100)
    offset: int = Field(default=0, ge=0)
