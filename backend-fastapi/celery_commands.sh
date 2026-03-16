# Celery Worker and Beat Commands

# Start Celery Worker
celery -A app.celery_app worker --loglevel=info

# Start Celery Beat (Scheduler)
celery -A app.celery_app beat --loglevel=info

# Start both Worker and Beat
celery -A app.celery_app worker --loglevel=info &
celery -A app.celery_app beat --loglevel=info &

# Monitor Celery
celery -A app.celery_app flower

# List active tasks
celery -A app.celery_app inspect active

# List scheduled tasks
celery -A app.celery_app inspect scheduled

# Purge all tasks
celery -A app.celery_app purge

# Check worker status
celery -A app.celery_app status