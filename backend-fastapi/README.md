# CRM Leads Backend - FastAPI

Backend API moderno para el ecosistema CRM Leads, migrado de Flask a FastAPI con soporte async completo.

## Stack Tecnológico

- **FastAPI 0.115** - Framework web asíncrono de alto rendimiento
- **SQLAlchemy 2.0** - ORM con soporte async nativo
- **Alembic** - Migraciones de base de datos
- **PostgreSQL/SQLite** - Base de datos (PostgreSQL recomendado para producción)
- **Redis** - Caché y colas de tareas
- **Celery** - Tareas asíncronas en background
- **Pydantic v2** - Validación de datos
- **SlowAPI** - Rate limiting
- **Prometheus** - Métricas y monitoreo

## Estructura del Proyecto

```
backend-fastapi/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app
│   ├── config.py            # Pydantic Settings
│   ├── database.py          # Async SQLAlchemy
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   ├── routers/             # API endpoints
│   │   ├── auth.py         # Authentication
│   │   ├── leads.py        # Leads CRUD
│   │   ├── plugins.py      # Plugins system
│   │   └── settings.py     # Global settings
│   ├── services/            # Business logic
│   └── utils/               # Utilities
│       ├── auth.py         # JWT, password hashing
│       ├── encryption.py   # AES-256-GCM
│       └── security.py     # CSP, headers
├── alembic/                # Migrations
├── tests/                  # Test suite
├── pyproject.toml          # Poetry dependencies
├── .env.example            # Environment template
└── README.md               # This file
```

## Configuración

### Requisitos Previos

- Python 3.12+
- PostgreSQL 15 (opcional, SQLite por defecto)
- Redis 7 (opcional, requerido para Celery)

### Instalación

```bash
# Instalar Poetry
pip install poetry

# Clonar repositorio
git clone <repo-url>
cd backend-fastapi

# Instalar dependencias
poetry install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus valores
```

### Variables de Entorno

Edita `.env` con las siguientes configuraciones críticas:

```bash
# Security (¡OBLIGATORIO CAMBIAR EN PRODUCCIÓN!)
SECRET_KEY=<generar-secure-random-string-32-chars>
ENCRYPTION_KEY=<generar-hex-string-64-chars>
FACTORY_API_KEY=<generar-secure-random-string>

# Database (opcional para SQLite)
DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/crm_leads

# Redis (opcional para caché)
REDIS_URL=redis://localhost:6379/0
```

### Generar Claves Seguras

```bash
# SECRET_KEY
python -c "import secrets; print(secrets.token_urlsafe(32))"

# ENCRYPTION_KEY
python -c "import secrets; print(secrets.token_hex(32))"

# FACTORY_API_KEY
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

## Ejecución

### Desarrollo

```bash
# Iniciar servidor con hot reload
poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 5000

# O usando make
make dev
```

### Producción

```bash
# Iniciar servidor
poetry run uvicorn app.main:app --host 0.0.0.0 --port 5000 --workers 4

# Con worker processes
make prod
```

### Migraciones

```bash
# Crear migración inicial
alembic revision --autogenerate -m "Initial migration"

# Aplicar migraciones
alembic upgrade head

# Revertir última migración
alembic downgrade -1

# Ver historial
alembic history
```

## API Endpoints

### Authentication

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/v1/auth/registro` | Registro de usuario |
| POST | `/api/v1/auth/login` | Login (JWT token) |
| GET | `/api/v1/auth/me` | Perfil de usuario actual |

### Leads

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/leads` | Listar leads (paginación, filtros) |
| GET | `/api/v1/leads/{id}` | Detalle de lead |
| POST | `/api/v1/leads` | Crear lead |
| PUT | `/api/v1/leads/{id}` | Actualizar lead |
| DELETE | `/api/v1/leads/{id}` | Eliminar lead |
| POST | `/api/v1/leads/{id}/comprar` | Comprar lead |
| GET | `/api/v1/leads/dashboard/stats` | Estadísticas del dashboard |

### Plugins

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/plugins` | Listar plugins disponibles |
| POST | `/api/v1/plugins/adquirir/{id}` | Comprar plugin |
| GET | `/api/v1/plugins/menus` | Menús de plugins activos |
| GET | `/api/v1/plugins/notificaciones` | Notificaciones del usuario |
| GET | `/api/v1/plugins/billetera/historial` | Historial de transacciones |
| POST | `/api/v1/plugins/crm/interacciones` | Crear interacción CRM |

### Settings

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/settings/public` | Configuración pública |
| GET | `/api/v1/settings/global` | Configuración global (admin) |
| POST | `/api/v1/settings/global` | Actualizar config global (admin) |
| GET | `/api/v1/settings/ai` | Configuración IA (admin) |
| POST | `/api/v1/settings/ai` | Actualizar config IA (admin) |

## Seguridad

### Implementada

- ✅ AES-256-GCM con HMAC para cifrado de datos sensibles
- ✅ JWT tokens con expiración
- ✅ Rate limiting con SlowAPI
- ✅ CSP headers y security headers
- ✅ Validación de inputs con Pydantic v2
- ✅ Hashing de contraseñas con bcrypt

### Pendiente de implementar

- ⏳ Token refresh mechanism
- ⏳ Password reset con tokens
- ⏳ Email verification
- ⏳ 2FA (Two-Factor Authentication)

## Testing

```bash
# Ejecutar tests
poetry run pytest

# Con coverage
poetry run pytest --cov=app --cov-report=html

# Tests específicos
poetry run pytest tests/test_auth.py
```

## Monitoreo

### Métricas Prometheus

Las métricas están disponibles en `/metrics`:

- `http_requests_total` - Total de requests HTTP
- `http_request_duration_seconds` - Duración de requests
- `database_query_duration_seconds` - Duración de queries DB

### Health Checks

- `/health` - Estado de la aplicación
- `/ready` - Disponibilidad del servicio

## Docker

```bash
# Construir imagen
docker build -t crm-leads-backend .

# Ejecutar contenedor
docker run -p 5000:5000 --env-file .env crm-leads-backend
```

## Contribución

1. Fork el repositorio
2. Crear branch para tu feature (`git checkout -b feature/amazing-feature`)
3. Commit tus cambios (`git commit -m 'Add amazing feature'`)
4. Push al branch (`git push origin feature/amazing-feature`)
5. Abrir Pull Request

## License

MIT License - Ver archivo LICENSE para detalles