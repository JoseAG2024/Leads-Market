"""
Integration of Celery tasks with API endpoints
This file shows how to trigger Celery tasks from FastAPI endpoints
"""

from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.tasks.email_tasks import (
    send_welcome_email,
    send_email_verification,
    send_password_reset_email,
    send_lead_purchase_notification,
    send_plugin_purchase_notification,
)
from app.tasks.lead_tasks import (
    enrich_lead_data,
    update_lead_score,
    batch_update_leads,
)
from app.tasks.notification_tasks import (
    send_notification,
    send_lead_opportunity_notification,
)
from app.celery_app import debug_task

router = APIRouter()


@router.post("/tasks/debug")
async def run_debug_task():
    """
    Run debug task for testing Celery
    """
    result = debug_task.delay()
    
    return {
        "status": "Task submitted",
        "task_id": result.id,
        "result": result.get()
    }


@router.post("/tasks/email/welcome")
async def trigger_welcome_email(
    user_email: str,
    username: str,
    background_tasks: BackgroundTasks
):
    """
    Trigger welcome email task
    """
    result = send_welcome_email.delay(
        user_email=user_email,
        username=username
    )
    
    return {
        "status": "Welcome email queued",
        "task_id": result.id,
    }


@router.post("/tasks/email/verification")
async def trigger_verification_email(
    user_email: str,
    verification_token: str,
):
    """
    Trigger email verification task
    """
    result = send_email_verification.delay(
        user_email=user_email,
        verification_token=verification_token
    )
    
    return {
        "status": "Verification email queued",
        "task_id": result.id,
    }


@router.post("/tasks/leads/enrich/{lead_id}")
async def trigger_lead_enrichment(
    lead_id: int,
):
    """
    Trigger lead enrichment task
    """
    result = enrich_lead_data.delay(lead_id=lead_id)
    
    return {
        "status": "Lead enrichment queued",
        "task_id": result.id,
        "lead_id": lead_id,
    }


@router.post("/tasks/leads/score/{lead_id}")
async def trigger_lead_score_update(
    lead_id: int,
):
    """
    Trigger lead score update task
    """
    result = update_lead_score.delay(lead_id=lead_id)
    
    return {
        "status": "Lead score update queued",
        "task_id": result.id,
        "lead_id": lead_id,
    }


@router.post("/tasks/leads/batch-update")
async def trigger_batch_lead_update(
    lead_ids: list,
    update_data: dict,
):
    """
    Trigger batch lead update task
    """
    result = batch_update_leads.delay(
        lead_ids=lead_ids,
        update_data=update_data
    )
    
    return {
        "status": "Batch update queued",
        "task_id": result.id,
        "lead_count": len(lead_ids),
    }


@router.post("/tasks/notification/send")
async def trigger_notification(
    user_id: int,
    title: str,
    message: str,
    tipo: str = "info",
):
    """
    Trigger notification task
    """
    result = send_notification.delay(
        user_id=user_id,
        title=title,
        message=message,
        tipo=tipo
    )
    
    return {
        "status": "Notification queued",
        "task_id": result.id,
        "user_id": user_id,
    }


@router.post("/tasks/leads/opportunity/{lead_id}")
async def trigger_lead_opportunity(
    lead_id: int,
    lead_name: str,
    score: int,
    user_id: int,
):
    """
    Trigger lead opportunity notification
    """
    result = send_lead_opportunity_notification.delay(
        user_id=user_id,
        lead_id=lead_id,
        lead_name=lead_name,
        score=score
    )
    
    return {
        "status": "Lead opportunity notification queued",
        "task_id": result.id,
    }


@router.get("/tasks/{task_id}")
async def get_task_status(task_id: str):
    """
    Get status of a Celery task
    """
    from app.celery_app import celery_app
    
    result = celery_app.AsyncResult(task_id)
    
    return {
        "task_id": task_id,
        "status": result.status,
        "result": result.result if result.ready() else None,
        "ready": result.ready(),
        "successful": result.successful() if result.ready() else None,
    }


@router.post("/tasks/leads/import/csv")
async def trigger_lead_import(
    user_id: int,
    file_url: str,
):
    """
    Trigger CSV import task
    """
    from app.tasks.lead_tasks import import_leads_from_csv
    
    result = import_leads_from_csv.delay(
        user_id=user_id,
        file_url=file_url
    )
    
    return {
        "status": "CSV import queued",
        "task_id": result.id,
        "user_id": user_id,
    }


@router.post("/tasks/leads/export/csv")
async def trigger_lead_export(
    user_id: int,
    filters: dict = None,
):
    """
    Trigger CSV export task
    """
    from app.tasks.lead_tasks import export_leads_to_csv
    
    result = export_leads_to_csv.delay(
        user_id=user_id,
        filters=filters or {}
    )
    
    return {
        "status": "CSV export queued",
        "task_id": result.id,
        "user_id": user_id,
    }
