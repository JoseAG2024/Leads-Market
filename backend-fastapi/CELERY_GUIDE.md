# Celery Guide for CRM Leads Ecosystem

This guide explains how to use Celery for async task processing in CRM Leads Ecosystem.

## Overview

Celery is used for:
- Sending emails asynchronously
- Processing leads in the background
- Sending notifications
- Maintenance tasks (cleanup, backups)
- Scheduled periodic tasks

## Architecture

```
┌─────────────────────────────────────────────────────┐
│              FastAPI Application                 │
│                                                   │
│  ┌─────────────────────────────────────────────┐   │
│  │  API Endpoints                            │   │
│  │  - POST /auth/registro                   │   │
│  │  - POST /leads                           │   │
│  │  - POST /plugins/adquirir                  │   │
│  └──────────┬──────────────────────────────────┘   │
│             │                                       │
│             │ Send tasks to Redis                   │
│             ▼                                       │
│  ┌─────────────────────────────────────────────┐   │
│  │         Redis Broker                       │   │
│  │     (Message Queue)                       │   │
│  └──────────┬──────────────────────────────────┘   │
│             │                                       │
│             │ Consume tasks                        │
│             ▼                                       │
│  ┌─────────────────────────────────────────────┐   │
│  │      Celery Workers                       │   │
│  │                                           │   │
│  │  Queue: default  ──► Notifications       │   │
│  │  Queue: emails    ──► Email Tasks        │   │
│  │  Queue: leads     ──► Lead Processing    │   │
│  │                                           │   │
│  │  Periodic Tasks (Celery Beat)             │   │
│  │  - Cleanup expired tokens (daily)          │   │
│  │  - Send daily summaries (daily)           │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

## Task Queues

### default queue
General purpose tasks:
- Notifications
- Maintenance tasks
- Cleanup operations

### emails queue
Email-related tasks:
- Welcome emails
- Email verification
- Password reset
- Purchase notifications
- Daily summaries

### leads queue
Lead processing tasks:
- Lead enrichment
- Score updates
- Batch updates
- CSV import/export

## Available Tasks

### Email Tasks

#### send_welcome_email
Send welcome email to new user.

```python
from app.tasks.email_tasks import send_welcome_email

result = send_welcome_email.delay(
    user_email="user@example.com",
    username="newuser"
)
```

#### send_email_verification
Send email verification with token.

```python
result = send_email_verification.delay(
    user_email="user@example.com",
    verification_token="abc123xyz"
)
```

#### send_password_reset_email
Send password reset email.

```python
result = send_password_reset_email.delay(
    user_email="user@example.com",
    reset_token="reset_token_123"
)
```

### Lead Tasks

#### enrich_lead_data
Enrich lead with additional information.

```python
from app.tasks.lead_tasks import enrich_lead_data

result = enrich_lead_data.delay(lead_id=1)
```

#### update_lead_score
Recalculate lead AI score.

```python
result = update_lead_score.delay(lead_id=1)
```

### Notification Tasks

#### send_notification
Send notification to user.

```python
from app.tasks.notification_tasks import send_notification

result = send_notification.delay(
    user_id=1,
    title="New Notification",
    message="You have a new message",
    tipo="info"
)
```

### Maintenance Tasks

#### cleanup_expired_tokens
Cleanup expired tokens.

```python
from app.tasks.maintenance_tasks import cleanup_expired_tokens

result = cleanup_expired_tokens.delay()
```

## Running Celery

### Using Docker Compose

```bash
# Start all services including Celery
./dev.sh start

# This starts:
# - backend (FastAPI)
# - celery-worker
# - celery-beat (scheduler)
# - flower (Celery monitor)
```

### Running Locally

#### Start Worker
```bash
cd backend-fastapi

# Start Celery worker
celery -A app.celery_app:celery_app worker --loglevel=info

# Start worker with specific queue
celery -A app.celery_app:celery_app worker -Q emails --loglevel=info

# Start worker with concurrency
celery -A app.celery_app:celery_app worker -c 4 --loglevel=info
```

#### Start Beat (Scheduler)
```bash
# Start Celery Beat scheduler
celery -A app.celery_app:celery_app beat --loglevel=info

# Start both worker and beat
celery -A app.celery_app:celery_app worker --beat --loglevel=info
```

#### Using Script
```bash
# Using the provided script
./celery_worker.sh --concurrency 4 --queues default,emails,leads
```

## Monitoring

### Flower Web UI

Flower is a web-based tool for monitoring Celery.

**Access:** http://localhost:5555

**Features:**
- View active tasks
- View task history
- Monitor workers
- View task queues
- Execute tasks manually

### Command Line

#### Inspect Celery
```bash
# Show active tasks
celery -A app.celery_app:celery_app inspect active

# Show registered tasks
celery -A app.celery_app:celery_app inspect registered

# Show scheduled tasks
celery -A app.celery_app:celery_app inspect scheduled

# Show queue stats
celery -A app.celery_app:celery_app inspect stats
```

#### Purge Queue
```bash
# Remove all tasks from queue
celery -A app.celery_app:celery_app purge
```

## Scheduled Tasks

### Periodic Tasks Configuration

Located in `app/celery_app.py`:

```python
celery_app.conf.beat_schedule = {
    # Run daily at 00:00 UTC
    "cleanup-expired-tokens-daily": {
        "task": "app.tasks.maintenance_tasks.cleanup_expired_tokens",
        "schedule": crontab(hour=0, minute=0),
    },
    # Run daily at 01:00 UTC
    "send-daily-summary-daily": {
        "task": "app.tasks.notification_tasks.send_daily_summary",
        "schedule": crontab(hour=1, minute=0),
    },
}
```

### Crontab Format

```python
crontab(minute=0, hour=0)  # Daily at 00:00
crontab(minute=0, hour='*/6')  # Every 6 hours
crontab(minute='*/15')  # Every 15 minutes
```

## Task Results

### Getting Results

```python
from app.tasks.email_tasks import send_welcome_email

# Send task
result = send_welcome_email.delay("user@example.com", "username")

# Check if ready
if result.ready():
    if result.successful():
        print(f"Task succeeded: {result.result}")
    else:
        print(f"Task failed: {result.result}")
else:
    print("Task is still running...")
```

### Task States

- **PENDING**: Task waiting to be executed
- **STARTED**: Task has been started
- **SUCCESS**: Task completed successfully
- **FAILURE**: Task failed
- **RETRY**: Task is being retried
- **REVOKED**: Task was revoked

## Error Handling

### Task Retry Configuration

```python
@celery_app.task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,
    queue="emails",
)
def send_welcome_email(self, user_email: str, username: str):
    try:
        # Task logic
        pass
    except Exception as exc:
        # Log error and retry
        logger.error(f"Failed to send welcome email: {exc}")
        raise self.retry(exc=exc, countdown=60)
```

## Best Practices

### 1. Keep Tasks Simple
- Avoid heavy computation in tasks
- Use multiple small tasks instead of one large task
- Break down complex operations

### 2. Use Appropriate Queues
- Separate task types by queue
- Prevent one task type from blocking others
- Use queue priorities if needed

### 3. Handle Errors Gracefully
- Always implement error handling
- Use retry with exponential backoff
- Log all errors

### 4. Set Timeouts
```python
@celery_app.task(
    bind=True,
    soft_time_limit=300,  # 5 minutes
    time_limit=360,  # 6 minutes
)
def long_running_task(self):
    # Task logic
    pass
```

### 5. Use Idempotent Tasks
- Tasks should be safe to run multiple times
- Check if work is already done
- Use database transactions

## Troubleshooting

### Worker Not Starting

```bash
# Check Redis connection
redis-cli ping

# Check Celery configuration
celery -A app.celery_app:celery_app inspect ping
```

### Tasks Not Executing

```bash
# Check registered tasks
celery -A app.celery_app:celery_app inspect registered

# Check active queues
celery -A app.celery_app:celery_app inspect active_queues
```

### Memory Issues

```bash
# Reduce worker concurrency
./celery_worker.sh --concurrency 2

# Use --max-tasks-per-child
celery -A app.celery_app:celery_app worker --max-tasks-per-child=1000
```

## Production Considerations

1. **Worker Configuration:**
   - Use multiple workers with separate queues
   - Set appropriate concurrency based on CPU
   - Use supervisord or systemd for process management

2. **Monitoring:**
   - Enable Flower for monitoring
   - Set up alerts for failed tasks
   - Monitor queue lengths

3. **Scaling:**
   - Add more workers as load increases
   - Use separate servers for workers
   - Consider using RabbitMQ for higher loads

4. **Reliability:**
   - Use result backend for critical tasks
   - Enable task ACK late for long tasks
   - Implement dead letter queues
