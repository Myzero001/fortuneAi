import google.generativeai as genai
import json
import logging
from app.config.settings import settings

logger = logging.getLogger(__name__)


class LLMService:
    """Service for interacting with Google Gemini API."""
    
    def __init__(self):
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel('gemini-2.5-flash')
    
    def generate_fortune(self, name: str, date_of_birth: str, question: str) -> dict:
        """
        Generate fortune using Gemini API.
        
        Args:
            name: User's full name
            date_of_birth: User's date of birth (YYYY-MM-DD format)
            question: User's fortune telling question
            
        Returns:
            Dictionary containing fortune predictions
            
        Raises:
            ValueError: If the response is invalid JSON
            Exception: If API call fails
        """
        try:
            prompt = self._build_prompt(name, date_of_birth, question)
            response = self.model.generate_content(prompt)
            
            # Extract and parse the response
            response_text = response.text.strip()
            
            # Remove markdown code blocks if present
            if response_text.startswith('```json'):
                response_text = response_text[7:]  # Remove ```json
            if response_text.startswith('```'):
                response_text = response_text[3:]  # Remove ```
            if response_text.endswith('```'):
                response_text = response_text[:-3]  # Remove ```
            
            response_text = response_text.strip()
            
            fortune_data = json.loads(response_text)
            
            # Validate required fields
            required_fields = ['summary', 'career_outlook', 'financial_outlook', 
                             'relationship_outlook', 'general_advice']
            for field in required_fields:
                if field not in fortune_data:
                    raise ValueError(f"Missing required field: {field}")
            
            return fortune_data
            
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse Gemini response as JSON: {str(e)}")
            raise ValueError("Invalid JSON response from AI model")
        except Exception as e:
            logger.error(f"Error calling Gemini API: {str(e)}")
            raise
    
    @staticmethod
    def _build_prompt(name: str, date_of_birth: str, question: str) -> str:
        """Build the prompt for Gemini API."""
        prompt = f"""You are a professional fortune teller.

Analyze the user's information and provide a positive and realistic fortune prediction.

User Information:
Name: {name}
Date Of Birth: {date_of_birth}
Question: {question}

Return ONLY valid JSON with no markdown formatting:

{{
"summary": "",
"career_outlook": "",
"financial_outlook": "",
"relationship_outlook": "",
"general_advice": ""
}}

Do not return markdown.
Do not return code blocks.
Do not add any text before or after the JSON."""
        return prompt
