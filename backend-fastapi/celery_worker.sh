#!/bin/bash

# Celery Worker - Start script for running Celery workers

set -e

# Default configuration
CELERY_APP="app.celery_app:celery_app"
CELERY_WORKER_NAME="crm-leads-worker"
CELERY_LOG_LEVEL="INFO"
CELERY_CONCURRENCY=4
CELERY_QUEUES="default,emails,leads"

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --app)
            CELERY_APP="$2"
            shift 2
            ;;
        --name)
            CELERY_WORKER_NAME="$2"
            shift 2
            ;;
        --log-level)
            CELERY_LOG_LEVEL="$2"
            shift 2
            ;;
        --concurrency)
            CELERY_CONCURRENCY="$2"
            shift 2
            ;;
        --queues)
            CELERY_QUEUES="$2"
            shift 2
            ;;
        --beat)
            CELERY_BEAT=true
            shift
            ;;
        --help)
            echo "Usage: celery_worker.sh [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  --app NAME           Celery app module (default: app.celery_app:celery_app)"
            echo "  --name NAME           Worker name (default: crm-leads-worker)"
            echo "  --log-level LEVEL     Log level (default: INFO)"
            echo "  --concurrency N       Number of worker processes (default: 4)"
            echo "  --queues QUEUES       Queue names (default: default,emails,leads)"
            echo "  --beat               Also run Celery Beat scheduler"
            echo "  --help               Show this help message"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            exit 1
            ;;
    esac
done

# Export environment variables
export PYTHONPATH="${PYTHONPATH}:/app"

echo "Starting Celery Worker..."
echo "App: $CELERY_APP"
echo "Name: $CELERY_WORKER_NAME"
echo "Log Level: $CELERY_LOG_LEVEL"
echo "Concurrency: $CELERY_CONCURRENCY"
echo "Queues: $CELERY_QUEUES"

# Start Celery worker
if [ "$CELERY_BEAT" = true ]; then
    echo "Also starting Celery Beat scheduler..."
    celery -A "$CELERY_APP" \
        worker \
        --loglevel="$CELERY_LOG_LEVEL" \
        -n "$CELERY_WORKER_NAME" \
        -c "$CELERY_CONCURRENCY" \
        -Q "$CELERY_QUEUES" \
        --beat \
        --scheduler django_celery_beat.schedulers:DatabaseScheduler
else
    celery -A "$CELERY_APP" \
        worker \
        --loglevel="$CELERY_LOG_LEVEL" \
        -n "$CELERY_WORKER_NAME" \
        -c "$CELERY_CONCURRENCY" \
        -Q "$CELERY_QUEUES"
fi
