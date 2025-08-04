import os
import redis
import logging
import json
import hashlib
from typing import Any, Optional

logger = logging.getLogger(__name__)

class RedisTTLCache:
    """
    A robust, shared cache using Redis with a Time-To-Live (TTL) for each entry.
    This ensures that all Celery workers and web server instances share the same cache.
    """
    
    def __init__(self):
        self._instance: Optional[redis.Redis] = None
    
    def _get_client(self) -> redis.Redis:
        """Establishes a connection to Redis, reusing it as a singleton."""
        if self._instance is None:
            try:
                redis_url = os.getenv('REDIS_URL', 'redis://localhost:6379/0')
                sanitized_url = redis_url.split('@')[-1] if '@' in redis_url else redis_url
                self._instance = redis.from_url(redis_url, decode_responses=True)
                self._instance.ping()
                logger.info(f"Redis cache client connected successfully to {sanitized_url}.")
            except Exception as e:
                logger.critical(f"Could not connect to Redis for caching. Caching will be disabled. Error: {e}")
                class DummyRedis:
                    def get(self, *args, **kwargs): return None
                    def setex(self, *args, **kwargs): pass
                self._instance = DummyRedis()
        return self._instance
    
    def get(self, key: str) -> Optional[Any]:
        """
        Retrieves an item from the Redis cache if it exists.
        The value is deserialized from JSON.
        """
        client = self._get_client()
        try:
            cached_value = client.get(key)
            if cached_value:
                logger.info(f"CACHE HIT for key: {key[:100]}...")
                return json.loads(cached_value)
            else:
                logger.info(f"CACHE MISS for key: {key[:100]}...")
                return None
        except Exception as e:
            logger.error(f"Redis GET failed for key {key[:100]}...: {e}")
            return None

    def set(self, key: str, value: Any, ttl_seconds: int = 3600):
        """
        Saves an item to the Redis cache with a specific TTL.
        The value is serialized to JSON.
        """
        client = self._get_client()
        try:
            serialized_value = json.dumps(value)
            client.setex(key, ttl_seconds, serialized_value)
            logger.info(f"CACHE SET for key: {key[:100]}... with TTL: {ttl_seconds}s")
        except TypeError as e:
            logger.error(f"JSON serialization failed for key {key[:100]}...: {e}")
        except Exception as e:
            logger.error(f"Redis SET failed for key {key[:100]}...: {e}")

# This is the shared instance that will be imported by other modules
seer_cache = RedisTTLCache()

def generate_cache_key(operation: str, **kwargs: Any) -> str:
    """
    Creates a consistent, unique cache key from an operation name and its parameters.
    This ensures that the same call with the same arguments hits the same cache entry.
    Uses SHA256 for a secure and collision-resistant hash.
    """
    # Use json.dumps for deterministic serialization of parameters
    key_data = json.dumps({
        'operation': operation,
        'params': sorted(kwargs.items()) # Sort for consistency
    }, sort_keys=True)
    
    return hashlib.sha256(key_data.encode()).hexdigest()