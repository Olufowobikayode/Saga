import asyncio
import json
import logging
import os
from typing import Dict, Any, Optional
import aiohttp
import pandas as pd
from pytrends.request import TrendReq
from concurrent.futures import ThreadPoolExecutor

# ### FIX: Import the caching utilities
from backend.cache import seer_cache, generate_cache_key

logger = logging.getLogger(__name__)

class KeywordRuneKeeper:
    """
    The keeper of keyword runes, an aspect of Saga that deciphers the intent
    of seekers through the APIs of Google Trends and KeywordTool.io.
    This Seer is now enhanced with caching to conserve its power (API calls).
    """
    
    def __init__(self):
        self.keywordtool_api_key = os.environ.get("KEYWORDTOOL_IO_API_KEY")
        self.executor = ThreadPoolExecutor(max_workers=2)
        if not self.keywordtool_api_key:
            logger.warning("The runes of KeywordTool.io are sealed (API key not provided).")

    def __enter__(self):
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        """Cleanup the thread pool executor."""
        if hasattr(self, 'executor'):
            self.executor.shutdown(wait=True)
    
    def close(self):
        """Explicitly close the thread pool executor."""
        if hasattr(self, 'executor'):
            self.executor.shutdown(wait=True)
    
    def __del__(self):
        """Cleanup the thread pool executor as fallback."""
        try:
            if hasattr(self, 'executor'):
                self.executor.shutdown(wait=False)
        except Exception:
            pass  # Ignore errors during cleanup

    async def decipher_from_keywordtool_io(self, keyword: str, country_code: Optional[str] = None, currency: Optional[str] = None) -> Dict:
        """Reads the runes from the KeywordTool.io API."""
        if not self.keywordtool_api_key:
            logger.warning("The runes of KeywordTool.io are sealed (API key not provided).")
            return {}

        base_url = "https://api.keywordtool.io/v2/search/find-keywords"
        params = {
            "apikey": self.keywordtool_api_key,
            "keyword": keyword,
            "metrics": "true",
            "metrics_location": country_code if country_code else "2840",
            "metrics_language": "en",
            "metrics_network": "google",
            "metrics_currency": currency if currency else "USD",
            "output": "json"
        }
        
        cache_key = generate_cache_key("keywordtool", **params)
        cached_data = seer_cache.get(cache_key)
        if cached_data:
            return cached_data

        async with aiohttp.ClientSession() as session:
            try:
                async with session.get(base_url, params=params, timeout=aiohttp.ClientTimeout(total=30)) as response:
                    response.raise_for_status()
                    data = await response.json()
                    seer_cache.set(cache_key, data, ttl_seconds=604800) # Cache for 7 days
                    return data
            except aiohttp.ClientError as e:
                logger.error(f"An error occurred while communing with KeywordTool.io: {e}")
                return {}

    async def decipher_from_google_trends(self, keyword: str, country_code: str = 'US') -> Dict:
        """Reads the runes from Google Trends."""
        cache_key = generate_cache_key("google_trends", keyword=keyword, country_code=country_code)
        cached_data = seer_cache.get(cache_key)
        if cached_data:
            return cached_data

        loop = asyncio.get_running_loop()
        pytrends = TrendReq(hl='en-US', tz=360)
        
        try:
            # Run blocking I/O in a separate thread
            await loop.run_in_executor(
                self.executor, 
                lambda: pytrends.build_payload([keyword], cat=0, timeframe='today 12-m', geo=country_code, gprop='')
            )
            
            related_queries = await loop.run_in_executor(self.executor, pytrends.related_queries)
            interest_over_time = await loop.run_in_executor(self.executor, pytrends.interest_over_time)
            
            # Convert DataFrame to dict for JSON serialization
            result = {
                'related_queries': related_queries,
                'interest_over_time': interest_over_time.to_dict() if not interest_over_time.empty else {}
            }
            
            seer_cache.set(cache_key, result, ttl_seconds=86400) # Cache for 24 hours
            return result
        except Exception as e:
            logger.error(f"An error occurred while communing with Google Trends: {e}")
            return {}