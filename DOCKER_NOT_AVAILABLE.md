# Docker Environment Not Available

## Status: ⚠️ Docker is not installed in this environment

The current environment has:
- ✅ Python 3.12
- ✅ Node.js v25
- ✅ PostgreSQL 18
- ❌ Docker
- ❌ Docker Compose
- ❌ Redis

## Alternative: Manual Setup

Since Docker is not available, here's how to set up the services manually:

### 1. Start PostgreSQL

Check if PostgreSQL is running:
```bash
# Check service status
sudo service postgresql status
# or
sudo systemctl status postgresql
```

If not running:
```bash
# Start PostgreSQL
sudo service postgresql start

# Or create a local instance
initdb -D ~/.local/share/postgresql
pg_ctl -D ~/.local/share/postgresql -l ~/.local/share/postgresql/logfile start
```

### 2. Install and Start Redis

```bash
# Install Redis (Termux/Debian)
pkg install redis

# Or (Ubuntu/Debian)
sudo apt-get install redis-server

# Start Redis
redis-server

# Test Redis
redis-cli ping
# Should return: PONG
```

### 3. Start Backend FastAPI

```bash
cd backend-fastapi

# Install dependencies
poetry install

# Set up environment
cp .env.example .env
# Edit .env with your settings

# Run database migrations
poetry run alembic upgrade head

# Start backend
poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 5000
```

Backend will be available at: http://localhost:5000

### 4. Start Celery Worker

```bash
cd backend-fastapi

# Make script executable
chmod +x celery_worker.sh

# Start Celery worker
./celery_worker.sh --concurrency 4 --queues default,emails,leads
```

### 5. Start Celery Beat (Scheduler)

```bash
cd backend-fastapi

# Start Celery Beat
./celery_worker.sh --beat
```

### 6. Start Frontend

```bash
cd frontend-ts

# Install dependencies
npm install

# Start frontend
npm run dev
```

Frontend will be available at: http://localhost:5173

### 7. Start Flower (Celery Monitor)

```bash
cd backend-fastapi

# Start Flower
celery -A app.celery_app:celery_app flower --port=5555
```

Flower will be available at: http://localhost:5555

## Testing the Setup

### 1. Test Backend Health
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{"status": "healthy", "version": "2.0.0"}
```

### 2. Test Database Connection
```bash
cd backend-fastapi

# Run database tests
poetry run pytest tests/integration/test_database.py -v
```

### 3. Test Redis Connection
```bash
redis-cli ping
```

Expected response:
```
PONG
```

### 4. Test API Endpoints
```bash
# Register a new user
curl -X POST http://localhost:5000/api/v1/auth/registro \
  -H "Content-Type: application/json" \
  -d '{
    "nombre_usuario": "testuser",
    "correo": "test@example.com",
    "contrasena": "password123"
  }'
```

### 5. Test Frontend
```bash
# Open browser
# Navigate to: http://localhost:5173
```

## Services Summary

| Service | Command | Port | Status |
|---------|---------|-------|--------|
| PostgreSQL | `sudo service postgresql start` | 5432 | 🟡 Manual setup required |
| Redis | `redis-server` | 6379 | 🟡 Install required |
| Backend | `poetry run uvicorn app.main:app --reload` | 5000 | ✅ Ready to start |
| Frontend | `npm run dev` | 5173 | ✅ Ready to start |
| Celery Worker | `./celery_worker.sh` | - | ✅ Ready to start |
| Celery Beat | `./celery_worker.sh --beat` | - | ✅ Ready to start |
| Flower | `celery -A app.celery_app:celery_app flower` | 5555 | ✅ Ready to start |

## Notes

1. **PostgreSQL**: The environment has PostgreSQL 18 installed, but it may need to be started as a service
2. **Redis**: Needs to be installed separately
3. **Backend**: Can be started with Poetry
4. **Frontend**: Can be started with npm dev
5. **Celery**: Can be started with the provided script

## Docker Alternative (When Available)

If Docker becomes available, simply run:

```bash
# Start all services
./dev.sh start

# This will start:
# - Backend FastAPI
# - Frontend React
# - PostgreSQL
# - Redis
# - Celery Worker
# - Celery Beat
# - Flower
# - Prometheus
# - Grafana
```

## Next Steps

1. Install Redis: `pkg install redis` (or equivalent)
2. Start PostgreSQL: `sudo service postgresql start`
3. Configure `.env` files for both backend and frontend
4. Run database migrations: `poetry run alembic upgrade head`
5. Start services in order: PostgreSQL → Redis → Backend → Celery Worker → Frontend
6. Test each service individually
7. Test integration between services
