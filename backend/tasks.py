import logging
import asyncio
from typing import Dict, Any, Optional

from backend.celery_app import celery_app
from backend.engine import SagaEngine

_engine_instance: Optional[SagaEngine] = None
logger = logging.getLogger(__name__)

def get_engine() -> SagaEngine:
    """A rite to summon the SagaEngine within the sacred realm of a Celery worker."""
    global _engine_instance
    if _engine_instance is None:
        _engine_instance = SagaEngine()
    return _engine_instance

def run_async(coro) -> Any:
    """A sacred vessel to run an asynchronous coroutine within a synchronous realm."""
    try:
        loop = asyncio.get_running_loop()
        # If we're in an async context, we can't use run_until_complete
        # This should ideally be handled differently in production
        raise RuntimeError("Cannot run async coroutine in existing event loop")
    except RuntimeError as e:
        if "no running event loop" in str(e).lower():
            # No event loop running, safe to create and run
            return asyncio.run(coro)
        else:
            # Re-raise if it's a different RuntimeError
            raise

def push_update_to_client(task_id: str, status: str, message: str, data: Any = None) -> None:
    """
    A placeholder for a future real-time update system (e.g., WebSockets).
    For now, it will simply log the action, but it establishes the pattern.
    
    In a real implementation, this would publish a message to a Redis Pub/Sub channel
    that the user's browser would be subscribed to via a WebSocket connection.
    """
    log_message = f"REAL-TIME UPDATE (Task ID: {task_id}): Status={status}, Message='{message}'"
    logger.info(log_message)

def execute_prophecy_task(task_instance: Any, prophecy_coroutine: Any, task_name: str, **kwargs) -> Any:
    """
    A standardized executor for all prophecy tasks to reduce code duplication
    and implement consistent real-time update hooks.
    """
    task_id = task_instance.request.id
    push_update_to_client(task_id, "STARTED", f"The {task_name} prophecy has begun...")
    
    engine = get_engine()
    
    try:
        push_update_to_client(task_id, "RUNNING", f"The Seers are gathering intelligence for the {task_name} prophecy...")
        
        # This is where the actual work is done by calling the passed coroutine
        result = run_async(prophecy_coroutine(engine, **kwargs))
        
        push_update_to_client(task_id, "SUCCESS", f"The {task_name} prophecy is complete.", data=result)
        return result
    except Exception as e:
        logger.error(f"Error during {task_name} prophecy (Task ID: {task_id}): {e}", exc_info=True)
        push_update_to_client(task_id, "FAILURE", f"A shadow has fallen upon the {task_name} prophecy.", data=str(e))
        # Re-raise the exception to let Celery know the task failed
        raise

@celery_app.task(bind=True)
def prophesy_grand_strategy_task(self, **kwargs: Dict[str, Any]) -> Dict[str, Any]:
    return execute_prophecy_task(
        self, 
        lambda engine, **kw: engine.grand_strategy_stack.prophesy(**kw),
        "Grand Strategy", 
        **kwargs
    )

@celery_app.task(bind=True)
def prophesy_new_venture_visions_task(self, **kwargs: Dict[str, Any]) -> Dict[str, Any]:
    return execute_prophecy_task(
        self, 
        lambda engine, **kw: engine.new_ventures_stack.prophesy_visions(**kw),
        "New Venture Visions", 
        **kwargs
    )

@celery_app.task(bind=True)
def prophesy_venture_blueprint_task(self, **kwargs: Dict[str, Any]) -> Dict[str, Any]:
    return execute_prophecy_task(
        self, 
        lambda engine, **kw: engine.new_ventures_stack.prophesy_blueprint(**kw),
        "Venture Blueprint", 
        **kwargs
    )

@celery_app.task(bind=True)
def prophesy_marketing_angles_task(self, **kwargs: Dict[str, Any]) -> Dict[str, Any]:
    return execute_prophecy_task(
        self, 
        lambda engine, **kw: engine.marketing_saga_stack.prophesy_angles(**kw),
        "Marketing Angles", 
        **kwargs
    )

@celery_app.task(bind=True)
def prophesy_marketing_asset_task(self, **kwargs: Dict[str, Any]) -> Dict[str, Any]:
    return execute_prophecy_task(
        self, 
        lambda engine, **kw: engine.marketing_saga_stack.prophesy_asset(**kw),
        "Marketing Asset", 
        **kwargs
    )

@celery_app.task(bind=True)
def prophesy_pod_opportunities_task(self, **kwargs: Dict[str, Any]) -> Dict[str, Any]:
    return execute_prophecy_task(
        self, 
        lambda engine, **kw: engine.pod_saga_stack.prophesy_opportunities(**kw),
        "POD Opportunities", 
        **kwargs
    )

@celery_app.task(bind=True)
def prophesy_pod_package_task(self, **kwargs: Dict[str, Any]) -> Dict[str, Any]:
    return execute_prophecy_task(
        self, 
        lambda engine, **kw: engine.pod_saga_stack.prophesy_package(**kw),
        "POD Package", 
        **kwargs
    )

@celery_app.task(bind=True)
def prophesy_commerce_saga_task(self, **kwargs: Dict[str, Any]) -> Dict[str, Any]:
    return execute_prophecy_task(
        self, 
        lambda engine, **kw: engine.commerce_saga_stack.prophesy(**kw),
        "Commerce Saga", 
        **kwargs
    )

@celery_app.task(bind=True)
def prophesy_content_saga_task(self, **kwargs: Dict[str, Any]) -> Dict[str, Any]:
    return execute_prophecy_task(
        self, 
        lambda engine, **kw: engine.content_saga_stack.prophesy(**kw),
        "Content Saga", 
        **kwargs
    )