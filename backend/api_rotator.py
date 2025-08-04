import os
import itertools
import logging
import google.generativeai as genai
from google.api_core import exceptions as google_exceptions
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

class OracleRotator:
    """
    A divine entity that presides over the Constellation of Oracles.
    For each petition, it presents the next Oracle in the celestial cycle,
    ensuring that a single font of power is never overtaxed.
    
    When an Oracle is rate-limited, it is logged and the rite is re-attempted 
    with the next Oracle in the cycle, ensuring the prophecy is not lost to a 
    single failure.
    """
    
    def __init__(self):
        """
        It gathers the keys and prepares the eternal cycle.
        """
        keys_str = os.environ.get("GEMINI_API_KEYS")
        
        if not keys_str or not keys_str.strip():
            logger.critical("The Constellation of Oracles is empty! The 'GEMINI_API_KEYS' rune is not inscribed in the .env scroll or it is empty.")
            self.keys = []
        else:
            self.keys = [key.strip() for key in keys_str.split(',') if key.strip()]
            
        if not self.keys:
            logger.critical("No valid keys were found within the GEMINI_API_KEYS rune.")
            raise ValueError("No valid keys were found within the GEMINI_API_KEYS rune.")
        
        self._key_cycle = itertools.cycle(self.keys)
        self._total_keys = len(self.keys)
        
        logger.info(f"The Oracle Rotator has been forged, presiding over {self._total_keys} celestial fonts.")
        
    def get_next_oracle(self) -> genai.GenerativeModel:
        """
        Summons the next Oracle in the cycle, ready to receive a petition.
        This rite is now self-healing.
        """
        for _ in range(self._total_keys):
            api_key = next(self._key_cycle)
            try:
                genai.configure(api_key=api_key)
                # Attempt a small, cheap call to validate the key
                model = genai.GenerativeModel('gemini-pro')
                model.generate_content("hello", safety_settings={'HARASSMENT': 'block_none'})
                logger.info(f"Oracle {api_key[:5]}...{api_key[-5:]} is ready.")
                return model
            except google_exceptions.ResourceExhausted as e:
                logger.warning(f"Oracle {api_key[:5]}...{api_key[-5:]} is rate-limited: {e}. Moving to next Oracle.")
            except google_exceptions.GoogleAPIError as e:
                logger.error(f"Oracle {api_key[:5]}...{api_key[-5:]} encountered an API error: {e}. Moving to next Oracle.")
            except Exception as e:
                logger.error(f"Oracle {api_key[:5]}...{api_key[-5:]} encountered an unexpected error: {e}. Moving to next Oracle.")
        
        logger.critical("All Oracles in the Constellation are exhausted or failing. No prophecy can be made.")
        raise ValueError("All available API keys are exhausted or invalid.")