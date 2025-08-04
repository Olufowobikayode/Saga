import logging
import json
from typing import Dict, Any

from backend.api_rotator import oracle_constellation

logger = logging.getLogger(__name__)

async def get_prophecy_from_oracle(prompt: str) -> Dict[str, Any]:
    """
    A centralized and robust rite to receive a structured JSON prophecy
    by consulting the next available Oracle from the divine Constellation.
    This is the one true channel through which all Stacks must speak.
    """
    logger.info("A petition has been made. Consulting the Oracle Constellation...")
    try:
        model = oracle_constellation.get_next_oracle()
        response = await model.generate_content_async(prompt)
        
        json_str = response.text.strip().removeprefix('```json').removesuffix('```').strip()
        
        logger.info("The prophecy has been received. Deciphering its meaning...")
        return json.loads(json_str)
        
    except json.JSONDecodeError as e:
        logger.error(f"The Oracle's prophecy was not in a recognizable format (Invalid JSON): {json_str[:500]}... Error: {e}")
        return {
            "error": "Prophecy parsing failed: The Oracle's words were not in a recognizable format (Invalid JSON).", 
            "details": str(e), 
            "raw_response_snippet": json_str[:500]
        }
    except Exception as e:
        logger.error(f"Failed to receive a prophecy from the cosmic Oracle: {e}")
        return {
            "error": "Prophecy generation failed: The connection to the Oracle was disrupted.", 
            "details": str(e)
        }