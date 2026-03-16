.PHONY: help dev prod test lint format install db-upgrade db-downgrade db-migration clean

help:  ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install:  ## Install dependencies
	poetry install

dev:  ## Run development server with hot reload
	poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 5000

prod:  ## Run production server
	poetry run uvicorn app.main:app --host 0.0.0.0 --port 5000 --workers 4

test:  ## Run tests
	poetry run pytest

test-coverage:  ## Run tests with coverage
	poetry run pytest --cov=app --cov-report=html

lint:  ## Run linting
	poetry run ruff check app/
	poetry run mypy app/

format:  ## Format code
	poetry run black app/
	poetry run ruff check --fix app/

db-migration:  ## Create new migration
	@read -p "Migration message: " message; \
	alembic revision --autogenerate -m "$$message"

db-upgrade:  ## Apply database migrations
	alembic upgrade head

db-downgrade:  ## Rollback last migration
	alembic downgrade -1

db-history:  ## Show migration history
	alembic history

clean:  ## Clean temporary files
	find . -type d -name __pycache__ -exec rm -rf {} +
	find . -type f -name '*.pyc' -delete
	find . -type f -name '*.pyo' -delete
	rm -rf .pytest_cache htmlcov .coverage

shell:  ## Open Python shell
	poetry run python -c "from app.database import engine, AsyncSessionLocal, Base; print('Database models loaded')"