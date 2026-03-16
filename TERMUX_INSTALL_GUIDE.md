# 🐱 CRM Leads Ecosystem - Guía de Instalación en Termux/Android

## 📱 Entorno Detectado

- **Dispositivo:** Android
- **Terminal:** Termux (proot)
- **Python:** 3.12.12 ✅
- **Node.js:** v25.3.0 ✅
- **PostgreSQL:** 18.1 ✅

## ⚠️ Limitaciones del Entorno

1. **Docker NO está disponible** (requiere kernel modificado)
2. **Redis NO está instalado** (necesita instalación)
3. **Some system commands may have limitations**

## 🚀 Guía de Instalación Paso a Paso

### Paso 1: Instalar Redis

```bash
# En Termux (no proot):
pkg install redis

# En proot (Debian/Ubuntu):
apt-get update && apt-get install redis-server
```

**Iniciar Redis:**
```bash
# Verificar si está corriendo
redis-cli ping
# Debe responder: PONG

# Si no responde, iniciar:
redis-server --daemonize yes

# Verificar nuevamente
redis-cli ping
```

### Paso 2: Configurar PostgreSQL

```bash
# Verificar estado de PostgreSQL
pg_isready

# Si no está corriendo, iniciar el servicio
# En Termux:
pg_ctl -D ~/.local/share/postgresql start

# O crear un nuevo cluster:
initdb -D ~/.local/share/postgresql
pg_ctl -D ~/.local/share/postgresql -l ~/.local/share/postgresql/logfile start

# Crear base de datos de prueba
createdb crm_leads_test

# Verificar conexión
psql -d crm_leads_test -c "SELECT 1;"
```

### Paso 3: Instalar Poetry (Gestor de Python)

```bash
# Instalar Poetry
pip install poetry

# Verificar instalación
poetry --version
# Debe mostrar: Poetry version X.X.X

# Configurar Poetry para usar el entorno del sistema
poetry config virtualenvs.create false
```

### Paso 4: Clonar y Configurar Backend

```bash
# Navegar al directorio del proyecto
cd /storage/emulated/0/dl/crm-leads-ecosystem

# Ir al directorio del backend
cd backend-fastapi

# Copiar archivo de entorno
cp .env.example .env

# Editar .env con tus configuraciones
nano .env

# Contenido básico del .env:
# ========================================
# DATABASE_URL=postgresql://crm_user:crm_password@localhost:5432/crm_leads
# REDIS_URL=redis://localhost:6379/0
# SECRET_KEY=tu-secreto-aqui
# JWT_ALGORITHM=HS256
# ACCESS_TOKEN_EXPIRE_MINUTES=30
# REFRESH_TOKEN_EXPIRE_DAYS=7
# ENCRYPTION_KEY=tu-clave-de-cifrado-aqui
# ========================================

# Instalar dependencias del backend
poetry install

# Ejecutar migraciones de base de datos
poetry run alembic upgrade head

# Verificar que el backend compila
poetry run python -c "from app.main import app; print('Backend OK')"
```

### Paso 5: Configurar y Probar Backend

```bash
# En el directorio backend-fastapi

# Opción A: Ejecutar con reload (desarrollo)
poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 5000

# Opción B: Ejecutar en segundo plano
poetry run uvicorn app.main:app --host 0.0.0.0 --port 5000 > /dev/null 2>&1 &

# Verificar que el backend funciona
curl http://localhost:5000/health
# Debe responder: {"status":"healthy","version":"2.0.0"}
```

### Paso 6: Instalar Dependencias del Frontend

```bash
# Ir al directorio del frontend
cd /storage/emulated/0/dl/crm-leads-ecosystem/frontend-ts

# Instalar dependencias npm
npm install

# Verificar que todo se instaló
npm list --depth=0

# Crear archivo .env
echo "VITE_API_BASE_URL=http://localhost:5000/api/v1" > .env

# Compilar para verificar (esto también verifica types)
npm run build

# Si el build falla, puede ser por versiones de dependencias
# Verificar que el código fuente está bien:
npm run lint
```

### Paso 7: Iniciar Frontend (Development Mode)

```bash
# En el directorio frontend-ts

# Iniciar servidor de desarrollo
npm run dev

# El frontend estará disponible en http://localhost:5173
```

### Paso 8: Probar el Sistema Completo

#### 8.1 Verificar Servicios

```bash
# Verificar que todos los servicios están corriendo

# 1. PostgreSQL
pg_isready

# 2. Redis
redis-cli ping

# 3. Backend
curl http://localhost:5000/health

# 4. Frontend (desde navegador)
# Ir a http://localhost:5173
```

#### 8.2 Probar API con curl

```bash
# Registrar un usuario
curl -X POST http://localhost:5000/api/v1/auth/registro \
  -H "Content-Type: application/json" \
  -d '{
    "nombre_usuario": "testuser",
    "correo": "test@example.com",
    "contrasena": "password123"
  }'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "nombre_usuario": "testuser",
    "contrasena": "password123"
  }'

# Obtener perfil (reemplazar TOKEN con el token del login)
curl http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer TOKEN"
```

#### 8.3 Ejecutar Tests

```bash
# En el directorio backend-fastapi

# Ejecutar tests unitarios
poetry run pytest tests/unit -v

# Ejecutar tests de integración
poetry run pytest tests/integration -v

# Ejecutar todos los tests
poetry run pytest tests/ -v

# Ejecutar tests con coverage
poetry run pytest tests/ --cov=app --cov-report=term-missing
```

## 🔧 Solución de Problemas Comunes

### Problema 1: PostgreSQL no inicia

```bash
# Verificar logs
tail -50 ~/.local/share/postgresql/logfile

# Reiniciar PostgreSQL
pg_ctl -D ~/.local/share/postgresql restart

# Verificar puerto
netstat -tlnp | grep 5432
```

### Problema 2: Redis no está instalado

```bash
# En Termux (no proot):
pkg install redis
redis-server --daemonize yes

# En proot (Debian/Ubuntu):
apt-get install redis-server
systemctl start redis
# O manualmente:
redis-server --daemonize yes
```

### Problema 3: Poetry no encuentra Python

```bash
# Verificar instalación de Python
python3 --version

# Recargar configuración de Poetry
poetry env use python3.12

# Recrear entorno virtual
poetry env remove python3.12
poetry env use python3.12
poetry install
```

### Problema 4: npm install falla

```bash
# Limpiar cache de npm
npm cache clean --force

# Eliminar node_modules y reinstallar
rm -rf node_modules package-lock.json
npm install

# Si sigue fallando, verificar versión de Node
node --version
npm --version
```

### Problema 5: Puerto 5000 ya está en uso

```bash
# Verificar qué está usando el puerto
netstat -tlnp | grep 5000

# Matar el proceso
kill -9 <PID>

# O usar otro puerto
poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Problema 6: Error de conexión a base de datos

```bash
# Verificar que PostgreSQL está corriendo
pg_isready

# Verificar credenciales en .env
cat .env | grep DATABASE_URL

# Probar conexión directamente
psql -d crm_leads -U crm_user -h localhost

# Recrear base de datos
dropdb crm_leads
createdb crm_leads
poetry run alembic upgrade head
```

## 📋 Comandos Resumen

```bash
# ==== 1. Iniciar Redis ====
redis-server --daemonize yes
redis-cli ping  # Debe decir PONG

# ==== 2. Iniciar PostgreSQL ====
pg_ctl -D ~/.local/share/postgresql start

# ==== 3. Iniciar Backend ====
cd /storage/emulated/0/dl/crm-leads-ecosystem/backend-fastapi
poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 5000 &

# ==== 4. Iniciar Frontend ====
cd /storage/emulated/0/dl/crm-leads-ecosystem/frontend-ts
npm run dev

# ==== 5. Verificar ====
curl http://localhost:5000/health
# Ir a http://localhost:5173 en el navegador

# ==== 6. Ejecutar Tests ====
cd /storage/emulated/0/dl/crm-leads-ecosystem/backend-fastapi
poetry run pytest tests/ -v
```

## 🎯 Flujo de Uso Típico

```bash
# 1. Abrir Termux
# 2. Iniciar servicios (si no están corriendo)
redis-server --daemonize yes
pg_ctl -D ~/.local/share/postgresql start

# 3. Iniciar backend
cd /storage/emulated/0/dl/crm-leads-ecosystem/backend-fastapi
poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 5000 &

# 4. Iniciar frontend
cd /storage/emulated/0/dl/crm-leads-ecosystem/frontend-ts
npm run dev

# 5. Abrir navegador en http://localhost:5173
# 6. Registrarse y usar la aplicación

# Para tests:
cd /storage/emulated/0/dl/crm-leads-ecosystem/backend-fastapi
poetry run pytest tests/ -v --cov=app
```

## 📞 Links de Acceso

| Servicio | URL | Descripción |
|----------|-----|-------------|
| Frontend | http://localhost:5173 | Aplicación web |
| Backend API | http://localhost:5000 | API REST |
| API Docs | http://localhost:5000/docs | Swagger UI |
| Health | http://localhost:5000/health | Estado del servidor |

## ⚡ Comandos Rápidos de Verificación

```bash
# Verificar todos los servicios
echo "=== Redis ===" && redis-cli ping
echo "=== PostgreSQL ===" && pg_isready
echo "=== Backend ===" && curl -s http://localhost:5000/health
echo "=== Frontend ===" && echo "Verificar en navegador: http://localhost:5173"
```

## 🆘 Si Algo No Funciona

1. **Revisar logs del backend:**
   ```bash
   poetry run uvicorn app.main:app --reload 2>&1 | tail -50
   ```

2. **Revisar logs de Redis:**
   ```bash
   redis-cli monitor
   ```

3. **Revisar logs de PostgreSQL:**
   ```bash
   tail -100 ~/.local/share/postgresql/logfile
   ```

4. **Verificar variables de entorno:**
   ```bash
   cat backend-fastapi/.env
   ```

5. **Reiniciar todos los servicios:**
   ```bash
   redis-cli shutdown 2>/dev/null
   pg_ctl -D ~/.local/share/postgresql stop 2>/dev/null
   # Luego iniciarlos de nuevo según los pasos anteriores
   ```

## ✅ Checklist Final

- [ ] Redis instalado y funcionando (`redis-cli ping` → PONG)
- [ ] PostgreSQL instalado y funcionando (`pg_isready` → accepting connections)
- [ ] Poetry instalado (`poetry --version`)
- [ ] Dependencias backend instaladas (`poetry install`)
- [ ] Migraciones ejecutadas (`poetry run alembic upgrade head`)
- [ ] Backend funcionando (`curl http://localhost:5000/health`)
- [ ] Dependencias frontend instaladas (`npm install`)
- [ ] Frontend funcionando (`npm run dev`)
- [ ] Tests pasando (`poetry run pytest tests/ -v`)

¡El sistema está listo para usar! 🎉
