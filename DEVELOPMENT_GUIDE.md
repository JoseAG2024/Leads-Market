# 📋 GUÍA DE CONTINUIDAD DEL DESARROLLO

## 🚀 Estado Actual del Proyecto

**Fecha:** 2026-01-21  
**Fase actual:** FASE 1 - Semana 1 completada, Semana 2 en progreso  
**Progreso general:** 8.3% (1 de 12 semanas)

### ✅ Completado

- ✅ **Backend FastAPI migrado** (100%)
  - Estructura de directorios creada
  - 34 endpoints implementados
  - 4 routers completos (auth, leads, plugins, settings)
  - 14 modelos de base de datos
  - 50+ schemas Pydantic
  - Autenticación JWT
  - Rate limiting con SlowAPI
  - AES-256-GCM + HMAC encryption
  - Prometheus metrics
  - Health checks

### 🟡 En Progreso

- 🟡 **Seguridad crítica adicional** (70%)
  - ⏳ Token refresh mechanism
  - ⏳ Password reset con tokens
  - ⏳ Email verification
  - ⏳ 2FA (Two-Factor Authentication)

### ⏳ Pendiente

- ⏳ FASE 2: Frontend TypeScript (0%)
- ⏳ FASE 3: PostgreSQL + Redis (0%)
- ⏳ FASE 4: Docker + Monitoreo (0%)
- ⏳ FASE 5: Tests + CI/CD (0%)
- ⏳ FASE 6: Expansión completa (0%)

---

## 📁 Estructura del Proyecto

```
/storage/emulated/0/dl/crm-leads-ecosystem/
├── backend/                # Backend Flask original (DEPRECATED)
├── backend-fastapi/        # ✅ Backend FastAPI NUEVO (ACTIVO)
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── routers/
│   │   └── utils/
│   ├── alembic/
│   ├── tests/
│   ├── pyproject.toml
│   ├── .env.example
│   └── README.md
├── frontend/               # Frontend original (REACT JS)
├── frontend-ts/            # ⏳ Frontend TypeScript NUEVO (PENDIENTE)
├── baker_tool/             # Scraping tool
├── docs/                   # Documentación
├── DEVELOPMENT_GUIDE.md    # Este archivo
└── ROADMAP.md              # Plan detallado
```

---

## 🔄 Cómo Continuar el Desarrollo

### Paso 1: Verificar Estado del Proyecto

```bash
# Navegar al directorio del proyecto
cd /storage/emulated/0/dl/crm-leads-ecosystem

# Verificar estructura actual
ls -la

# Verificar backend FastAPI
cd backend-fastapi
ls -la app/

# Verificar si Poetry está instalado
poetry --version

# Verificar dependencias instaladas
poetry show
```

### Paso 2: Iniciar el Backend FastAPI

```bash
cd /storage/emplemented/0/dl/crm-leads-ecosystem/backend-fastapi

# Instalar Poetry si no está instalado
pip install poetry

# Instalar dependencias
poetry install

# Verificar variables de entorno
cat .env

# Iniciar servidor en modo desarrollo
poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 5000

# En otra terminal, verificar que está funcionando
curl http://localhost:5000/health
curl http://localhost:5000/docs
```

### Paso 3: Probar el Backend

```bash
# Registrar un usuario
curl -X POST http://localhost:5000/api/v1/auth/registro \
  -H "Content-Type: application/json" \
  -d '{
    "nombre_usuario": "testuser",
    "correo": "test@example.com",
    "contrasena": "Test1234!"
  }'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "nombre_usuario": "testuser",
    "contrasena": "Test1234!"
  }'

# Obtener leads (requiere token)
TOKEN="tu_token_aqui"
curl -X GET http://localhost:5000/api/v1/leads \
  -H "Authorization: Bearer $TOKEN"
```

### Paso 4: Continuar con la Fase Actual

**Opción A: Completar FASE 1 Semana 2 (Seguridad adicional)**
- Token refresh mechanism
- Password reset con tokens
- Email verification
- 2FA (Two-Factor Authentication)

**Opción B: Pasar a FASE 2 (Frontend TypeScript)**
- Migrar React a TypeScript
- Implementar Zustand para estado global
- Descomponer App.jsx

**Opción C: Comenzar desde cualquier fase específica**
- Revisar el plan detallado en ROADMAP.md
- Implementar las tareas pendientes

---

## 🛠️ Comandos Útiles

### Backend FastAPI

```bash
# Desarrollo
poetry run uvicorn app.main:app --reload

# Producción
poetry run uvicorn app.main:app --host 0.0.0.0 --port 5000 --workers 4

# Tests
poetry run pytest

# Tests con coverage
poetry run pytest --cov=app --cov-report=html

# Migraciones
alembic revision --autogenerate -m "Descripción"
alembic upgrade head
alembic downgrade -1
alembic history

# Linting
poetry run ruff check app/
poetry run black app/

# Type checking
poetry run mypy app/

# Shell Python
poetry run python
```

### Makefile

```bash
cd /storage/emulated/0/dl/crm-leads-ecosystem/backend-fastapi

# Ver todos los comandos disponibles
make help

# Desarrollo
make dev

# Producción
make prod

# Tests
make test

# Migraciones
make db-migration
make db-upgrade
make db-downgrade

# Linting
make lint
make format

# Limpieza
make clean
```

---

## ⚠️ En Caso de Error

### Error: "Poetry not found"

```bash
pip install poetry

# Verificar instalación
poetry --version
```

### Error: "Module not found"

```bash
# Reinstalar dependencias
poetry install

# Limpiar caché de Poetry
poetry cache clear --all
poetry install
```

### Error: "Database connection failed"

```bash
# Verificar configuración en .env
cat .env | grep DATABASE_URL

# Para SQLite, verificar que el archivo se cree automáticamente
# Para PostgreSQL, verificar que PostgreSQL esté corriendo
docker ps | grep postgres

# Probar conexión
poetry run python -c "from app.database import engine; print('OK')"
```

### Error: "ImportError: cannot import name..."

```bash
# Verificar que todos los archivos __init__.py existen
find app/ -name "__init__.py"

# Si faltan, crearlos
touch app/services/__init__.py
touch app/utils/__init__.py
```

### Error: "Port 5000 already in use"

```bash
# Buscar proceso usando el puerto
lsof -i :5000

# Matar el proceso
kill -9 <PID>

# O usar otro puerto
poetry run uvicorn app.main:app --port 5001
```

### Error: "Context limit reached" o "Contexto agotado"

```bash
# Guardar progreso actual
echo "Último trabajo: Descripción" >> PROGRESO.md

# Guardar estado del proyecto
git add .
git commit -m "Checkpoint: trabajo en progreso"
git push

# Continuar en nueva sesión de conversación
# Referirse a este archivo y a PROGRESO.md
```

---

## 📋 Checklist de Progreso

### FASE 1: Backend FastAPI + Seguridad (Sem 1-2)

- [x] Crear estructura de directorios backend-fastapi
- [x] Configurar pyproject.toml con Poetry
- [x] Implementar app/config.py (Pydantic Settings)
- [x] Implementar app/database.py (Async SQLAlchemy)
- [x] Implementar app/models.py (14 modelos)
- [x] Implementar app/schemas.py (50+ schemas)
- [x] Migrar router auth.py (registro, login, perfil)
- [x] Migrar router leads.py (CRUD + filtros)
- [x] Migrar router plugins.py (sistema de plugins)
- [x] Migrar router settings.py (configuración global)
- [x] Implementar app/utils/auth.py (JWT, bcrypt)
- [x] Implementar app/utils/encryption.py (AES-256-GCM)
- [x] Implementar app/utils/security.py (CSP, headers)
- [x] Implementar rate limiting (SlowAPI)
- [x] Implementar Prometheus metrics
- [x] Crear tests básicos
- [x] Crear README.md completo
- [x] Crear Makefile
- [x] Crear .env.example
- [ ] ⏳ Implementar token refresh mechanism
- [ ] ⏳ Implementar password reset con tokens
- [ ] ⏳ Implementar email verification
- [ ] ⏳ Implementar 2FA (Two-Factor Authentication)

### FASE 2: Frontend TypeScript (Sem 3-4)

- [ ] Crear estructura frontend-ts/
- [ ] Configurar TypeScript + Vite
- [ ] Migrar componentes a TypeScript
- [ ] Implementar Zustand para estado global
- [ ] Descomponer App.jsx
- [ ] Implementar React Router
- [ ] Crear componentes UI reutilizables
- [ ] Implementar hooks custom
- [ ] Tipar API client
- [ ] Tests de componentes

### FASE 3: PostgreSQL + Redis (Sem 5-6)

- [ ] Configurar PostgreSQL en Docker
- [ ] Implementar Alembic migrations
- [ ] Migrar datos de SQLite a PostgreSQL
- [ ] Crear índices en DB
- [ ] Configurar Redis
- [ ] Implementar caché con Redis
- [ ] Configurar Celery
- [ ] Migrar tareas async a Celery
- [ ] Implementar Flower para monitoreo

### FASE 4: Docker + Monitoreo (Sem 7)

- [ ] Crear Dockerfile backend
- [ ] Crear Dockerfile frontend
- [ ] Crear docker-compose.yml
- [ ] Configurar Prometheus
- [ ] Configurar Grafana
- [ ] Implementar dashboards
- [ ] Configurar logs centralizados
- [ ] Implementar health checks

### FASE 5: Tests + CI/CD (Sem 8)

- [ ] Expandir suite de tests (80% coverage)
- [ ] Tests de integración
- [ ] Tests E2E con Playwright
- [ ] Configurar GitHub Actions
- [ ] Automatizar tests en PRs
- [ ] Configurar linting pre-commit
- [ ] Configurar deployment automatizado

### FASE 6: Expansión Completa (Sem 9-12)

- [ ] Implementar CRUD completo de negocios
- [ ] Implementar selección múltiple
- [ ] Implementar pipeline CRM
- [ ] Implementar notas de CRM
- [ ] Implementar exportación de datos
- [ ] Implementar generación de PDFs
- [ ] Implementar notificaciones en tiempo real
- [ ] Implementar modo oscuro
- [ ] Implementar plugins adicionales
- [ ] Documentación completa

---

## 📞 Cómo Reanudar en Nueva Sesión

### Método 1: Usar esta guía

```bash
# 1. Navegar al proyecto
cd /storage/emplemented/0/dl/crm-leads-ecosystem

# 2. Leer esta guía
cat DEVELOPMENT_GUIDE.md

# 3. Verificar progreso
cat PROGRESO.md  # Si existe

# 4. Iniciar backend
cd backend-fastapi
poetry run uvicorn app.main:app --reload

# 5. Continuar con la siguiente tarea pendiente
```

### Método 2: Usar Git para checkpoints

```bash
# Guardar checkpoint
git add .
git commit -m "Checkpoint: fase en progreso"
git push

# Reanudar desde checkpoint
git pull
git log --oneline | head -5  # Ver commits recientes
git checkout <commit-hash>  # Restaurar si es necesario
```

### Método 3: Usar archivo de notas

```bash
# Crear archivo de notas
echo "$(date): Trabajando en [TAREA ESPECÍFICA]" >> NOTAS.md

# Ver notas anteriores
cat NOTAS.md

# Continuar desde última nota
```

---

## 🎯 Próximos Pasos Inmediatos

### Opción A: Completar FASE 1 (Seguridad adicional)

```bash
cd /storage/emplemented/0/dl/crm-leads-ecosystem/backend-fastapi

# Implementar token refresh
# Crear archivo: app/utils/token_refresh.py
# Modificar: app/routers/auth.py

# Implementar password reset
# Crear archivos:
# - app/services/password_reset.py
# - app/routers/password_reset.py

# Implementar email verification
# Crear archivos:
# - app/services/email_verification.py
# - app/routers/email_verification.py
```

### Opción B: Iniciar FASE 2 (Frontend TypeScript)

```bash
cd /storage/emplemented/0/dl/crm-leads-ecosystem

# Crear estructura frontend-ts
mkdir -p frontend-ts/{src/{types,components,stores,services,hooks,router,lib},public}

# Inicializar proyecto
cd frontend-ts
npm create vite@latest . -- --template react-ts
npm install

# Agregar dependencias
npm install zustand axios lucide-react react-router-dom
npm install -D @types/node tailwindcss postcss autoprefixer

# Configurar TypeScript
# Migrar componentes de frontend/ a frontend-ts/src/
```

### Opción C: Solicitar ayuda al asistente

**Cuando inicies una nueva sesión, di:**

```
"Quiero continuar con el proyecto CRM Leads Ecosystem. Estoy en FASE 1 Semana 2. Revisa el archivo DEVELOPMENT_GUIDE.md y ROADMAP.md para ver el progreso actual."
```

**O si hay un error específico:**

```
"Estoy trabajando en el proyecto CRM Leads y estoy teniendo el siguiente error: [ERROR]. Quiero continuar en [FASE X SEMANA Y]."
```

---

## 📚 Archivos de Referencia

- `DEVELOPMENT_GUIDE.md` - Esta guía
- `ROADMAP.md` - Plan detallado de 12 semanas
- `backend-fastapi/README.md` - Documentación del backend
- `backend-fastapi/.env.example` - Template de variables de entorno
- `backend-fastapi/Makefile` - Comandos útiles
- `NOTAS.md` - Tus notas personales (crear si no existe)
- `PROGRESO.md` - Estado actual (crear si no existe)

---

## 💡 Consejos para Continuidad

1. **Siempre guarda tu trabajo** antes de finalizar una sesión
2. **Usa commits descriptivos** para hacer rollback fácil
3. **Actualiza este archivo** cuando completes una fase
4. **Usa el checklist** para trackear progreso
5. **Prueba el backend** frecuentemente con `make dev`
6. **Lee los logs** en caso de error: `poetry run uvicorn app.main:app --log-level debug`
7. **Usa los tests** para verificar cambios: `make test`

---

## 🔗 Enlaces Útiles

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [SQLAlchemy 2.0](https://docs.sqlalchemy.org/en/20/)
- [Pydantic v2](https://docs.pydantic.dev/latest/)
- [Poetry](https://python-poetry.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Zustand](https://zustand-demo.pmnd.rs/)

---

## ✨ ¡Continúa el desarrollo!

**Fase actual:** FASE 1 - Semana 2  
**Próxima tarea:** Implementar token refresh mechanism  

**Para continuar:**
1. Ejecuta `make dev` en `backend-fastapi/`
2. Revisa el checklist en la sección "Checklist de Progreso"
3. Continúa con la siguiente tarea sin marcar
4. Guarda tu trabajo con `git commit` cuando termines

**¡Buena suerte! 🚀**