import logging

logger = logging.getLogger(__name__)


class PromptService:
    """Service for prompt engineering and building."""
    
    @staticmethod
    def build_fortune_prompt(name: str, date_of_birth: str, question: str) -> str:
        """
        Build the fortune telling prompt.
        
        Args:
            name: User's full name
            date_of_birth: User's date of birth
            question: User's fortune telling question
            
        Returns:
            Formatted prompt for LLM
        """
        prompt = f"""You are a professional fortune teller with 30 years of experience.

Analyze the user's information and provide a positive and realistic fortune prediction.
Be encouraging but honest. Provide practical insights mixed with mystical wisdom.

User Information:
Name: {name}
Date Of Birth: {date_of_birth}
Question: {question}

Provide the fortune in the following JSON format only:
{{
"summary": "A brief overall summary of their fortune (2-3 sentences)",
"career_outlook": "Career-related prediction and opportunities (2-3 sentences)",
"financial_outlook": "Financial prediction and advice (2-3 sentences)",
"relationship_outlook": "Relationship and love life prediction (2-3 sentences)",
"general_advice": "Practical life advice and guidance (2-3 sentences)"
}}

Requirements:
- Return ONLY valid JSON, no markdown
- Make the response positive but realistic
- Each field should be 2-3 sentences
- Do not include any text before or after JSON
- Do not include code blocks or markdown formatting"""
        return prompt
