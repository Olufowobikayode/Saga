import motor.motor_asyncio
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional
import logging

logger = logging.getLogger(__name__)

class MongoConnector:
    """
    A connector class to manage the connection to the MongoDB Atlas cluster.
    Ensures that the connection is established on startup and closed on shutdown.
    """
    client: Optional[motor.motor_asyncio.AsyncIOMotorClient] = None
    database: Optional[motor.motor_asyncio.AsyncIOMotorDatabase] = None

db_connector = MongoConnector()

async def connect_to_mongo(uri: str, database_name: str):
    """
    Establishes connection to MongoDB Atlas cluster.
    """
    try:
        db_connector.client = motor.motor_asyncio.AsyncIOMotorClient(uri)
        # Verify connection
        await db_connector.client.admin.command('ping')
        logger.info("Connection to the memory scrolls established successfully.")
        # Assign the database to the client object for easy access
        db_connector.database = db_connector.client[database_name]
    except Exception as e:
        logger.critical(f"Failed to connect to the memory scrolls. The Grimoire is sealed. Error: {e}")
        db_connector.client = None
        db_connector.database = None

async def close_mongo_connection():
    """
    Closes the MongoDB connection. This is called once on application shutdown.
    """
    if db_connector.client:
        db_connector.client.close()
        db_connector.client = None
        db_connector.database = None

def get_database() -> motor.motor_asyncio.AsyncIOMotorDatabase:
    """
    A dependency function to get the database instance for use in API endpoints.
    """
    if hasattr(db_connector, 'database') and db_connector.database:
        return db_connector.database
    else:
        # This will happen if the initial connection failed.
        raise RuntimeError("Database connection has not been established.")