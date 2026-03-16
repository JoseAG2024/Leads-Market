# Integration Guide for CRM Leads Ecosystem

This guide explains how to integrate the frontend and backend applications.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser (Client)                        │
│                    React + TypeScript                       │
│                      Port: 5173                            │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ HTTP/HTTPS
                        │ JWT Authentication
                        │
┌───────────────────────▼─────────────────────────────────────┐
│                   Backend Server                             │
│                    FastAPI                                   │
│                      Port: 5000                             │
├─────────────────────────────────────────────────────────────┤
│  Routes:                                                  │
│  - /api/v1/auth/* (Authentication)                        │
│  - /api/v1/leads/* (Leads CRUD)                            │
│  - /api/v1/plugins/* (Plugins)                             │
│  - /api/v1/settings/* (Settings)                           │
│  - /api/v1/dashboard/* (Dashboard stats)                    │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ PostgreSQL (asyncpg)
                        │ Redis (aioredis)
├───────────────────────┼─────────────────────────────────────┤
│                       │                                     │
┌───────────────────────▼──────┐  ┌──────────────────────────┐
│       PostgreSQL              │  │         Redis            │
│         Port: 5432             │  │         Port: 6379        │
└────────────────────────────────┘  └──────────────────────────┘
```

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)

### Using Docker Compose (Recommended)

1. **Clone the repository and navigate to the project:**
```bash
cd crm-leads-ecosystem
```

2. **Start all services:**
```bash
./dev.sh start
```

This will start:
- Backend API: http://localhost:5000
- Frontend: http://localhost:5173
- PostgreSQL: localhost:5432
- Redis: localhost:6379
- Grafana: http://localhost:3000
- Prometheus: http://localhost:9090

3. **Access the application:**
- Open http://localhost:5173 in your browser
- Register a new account or login

### Using the Development Script

The `dev.sh` script provides convenient commands for development:

```bash
# Start all services
./dev.sh start

# Stop all services
./dev.sh stop

# Restart services
./dev.sh restart

# View logs
./dev.sh logs [service_name]

# View status
./dev.sh status

# Run migrations
./dev.sh migrate

# Run tests
./dev.sh test [service_name]
```

## Local Development (Without Docker)

### Backend Development

1. **Install dependencies:**
```bash
cd backend-fastapi
poetry install
```

2. **Set up environment variables:**
```bash
cp .env.example .env
# Edit .env with your settings
```

3. **Run database migrations:**
```bash
poetry run alembic upgrade head
```

4. **Start the backend:**
```bash
poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 5000
```

### Frontend Development

1. **Install dependencies:**
```bash
cd frontend-ts
npm install
```

2. **Set up environment variables:**
```bash
echo "VITE_API_BASE_URL=http://localhost:5000/api/v1" > .env
```

3. **Start the frontend:**
```bash
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/v1/auth/registro` - Register a new user
- `POST /api/v1/auth/login` - Login and get tokens
- `GET /api/v1/auth/me` - Get current user info
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout and revoke tokens

### Leads

- `GET /api/v1/leads` - List leads (with pagination and filters)
- `GET /api/v1/leads/:id` - Get lead details
- `POST /api/v1/leads` - Create new lead
- `PUT /api/v1/leads/:id` - Update lead
- `DELETE /api/v1/leads/:id` - Delete lead
- `GET /api/v1/dashboard/stats` - Get dashboard statistics

### Plugins

- `GET /api/v1/plugins` - List available plugins
- `POST /api/v1/plugins/adquirir/:id` - Purchase plugin
- `GET /api/v1/plugins/menus` - Get plugin menus
- `GET /api/v1/plugins/notificaciones` - Get notifications

### Settings

- `GET /api/v1/settings/public` - Get public settings
- `GET /api/v1/settings/global` - Get global settings
- `POST /api/v1/settings/global` - Update global settings

## Authentication Flow

1. **User Registration:**
   ```
   POST /api/v1/auth/registro
   → Returns access_token + refresh_token + user data
   → Frontend stores tokens in localStorage
   ```

2. **Login:**
   ```
   POST /api/v1/auth/login
   → Returns access_token + refresh_token + user data
   → Frontend stores tokens in localStorage
   ```

3. **Access Protected Endpoint:**
   ```
   GET /api/v1/leads
   Headers: Authorization: Bearer <access_token>
   → Returns data or 401 if token is invalid
   ```

4. **Token Refresh (Automatic):**
   ```
   POST /api/v1/auth/refresh
   Body: { "refresh_token": "<refresh_token>" }
   → Returns new access_token
   → Frontend updates stored token
   ```

## Error Handling

### HTTP Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `422 Unprocessable Entity` - Validation error
- `500 Internal Server Error` - Server error

### Frontend Error Handling

The frontend uses the `useApi` hook which automatically:
- Intercepts 401 responses and redirects to login
- Shows toast notifications for errors
- Refreshes tokens automatically on expiration

## Testing

### Backend Integration Tests

Run the integration tests to verify API functionality:

```bash
cd backend-fastapi
poetry run pytest tests/integration/test_api_integration.py -v
```

### Frontend E2E Tests (Future)

```bash
cd frontend-ts
npm run test:e2e
```

## Troubleshooting

### Backend Not Starting

1. Check if PostgreSQL is running:
```bash
docker ps | grep postgres
```

2. Check backend logs:
```bash
./dev.sh logs backend
```

3. Verify DATABASE_URL in .env

### Frontend Not Connecting to Backend

1. Check if backend is running:
```bash
curl http://localhost:5000/api/v1/health
```

2. Check VITE_API_BASE_URL in frontend .env

3. Check browser console for CORS errors

### Database Connection Issues

1. Verify PostgreSQL credentials in docker-compose.yml
2. Run database migrations:
```bash
./dev.sh migrate
```

3. Check PostgreSQL logs:
```bash
./dev.sh logs postgres
```

## Monitoring

### Prometheus Metrics

Access metrics at http://localhost:9090

Key metrics:
- `http_requests_total` - Total HTTP requests
- `http_request_duration_seconds` - Request duration
- `database_connections_active` - Active DB connections

### Grafana Dashboard

Access Grafana at http://localhost:3000
- Default credentials: admin/admin
- Pre-configured dashboards for API metrics

## Deployment

### Production Configuration

1. Update environment variables:
   - Set strong passwords
   - Use production URLs
   - Enable SSL/TLS

2. Build and deploy:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

3. Run database migrations:
```bash
./dev.sh migrate
```

## Security Notes

- All API requests use HTTPS in production
- JWT tokens are stored in localStorage (consider HttpOnly cookies)
- Rate limiting is enabled (100 requests/minute)
- CORS is restricted to specific origins
- Database credentials are stored in environment variables

## Support

For issues or questions:
1. Check logs: `./dev.sh logs [service]`
2. Review this guide
3. Check API docs: http://localhost:5000/docs
4. Open an issue on GitHub
