from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # API Settings
    API_TITLE: str = "Fortune AI API"
    API_VERSION: str = "v1"
    API_DESCRIPTION: str = "AI-powered Fortune Telling Application"
    
    # Server Settings
    DEBUG: bool = False
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # Gemini API Settings
    GEMINI_API_KEY: str
    
    # Firebase Settings
    FIREBASE_SERVICE_ACCOUNT_JSON: str
    
    # CORS Settings
    ALLOWED_ORIGINS: list = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ]
    
    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
