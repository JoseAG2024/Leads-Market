"""
Celery Configuration and Tasks for CRM Leads Ecosystem
Handles async tasks like email sending, data processing, etc.
"""

from celery import Celery
from celery.schedules import crontab
from app.config import settings
import logging

# Configure Celery
celery_app = Celery(
    "crm_leads",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=[
        "app.tasks.email_tasks",
        "app.tasks.lead_tasks",
        "app.tasks.notification_tasks",
    ]
)

# Celery configuration
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=30 * 60,  # 30 minutes
    task_soft_time_limit=25 * 60,  # 25 minutes
    worker_prefetch_multiplier=4,
    worker_max_tasks_per_child=1000,
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    task_default_queue="default",
    task_queues={
        "default": {
            "exchange": "default",
            "routing_key": "default",
        },
        "emails": {
            "exchange": "emails",
            "routing_key": "emails",
        },
        "leads": {
            "exchange": "leads",
            "routing_key": "leads",
        },
    },
)

# Configure periodic tasks
celery_app.conf.beat_schedule = {
    # Run daily at 00:00 UTC
    "cleanup-expired-tokens-daily": {
        "task": "app.tasks.auth_tasks.cleanup_expired_tokens",
        "schedule": crontab(hour=0, minute=0),
    },
    # Run daily at 01:00 UTC
    "send-daily-summary-daily": {
        "task": "app.tasks.notification_tasks.send_daily_summary",
        "schedule": crontab(hour=1, minute=0),
    },
    # Run every 6 hours
    "cleanup-old-logs-every-6h": {
        "task": "app.tasks.maintenance_tasks.cleanup_old_logs",
        "schedule": crontab(hour="*/6"),
    },
}

# Logging configuration
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)


@celery_app.task(bind=True)
def debug_task(self):
    """Simple debug task for testing Celery"""
    print(f"Debug task executed: {self.request.id}")
    return f"Task {self.request.id} completed successfully"
