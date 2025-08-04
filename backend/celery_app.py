import os
from celery import Celery
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Get Redis URL from environment variable, default to localhost
REDIS_URL = os.getenv('REDIS_URL', 'redis://localhost:6379/0')

# Configure Celery app with Redis as broker and backend
celery_app = Celery(
    'backend',
    broker=REDIS_URL,
    backend=REDIS_URL,
    include=['backend.tasks']
)

celery_app.conf.update(
    task_track_started=True,
    broker_connection_retry_on_startup=True,
    result_expires=3600,  # Results expire after 1 hour
)

if __name__ == '__main__':
    celery_app.start()