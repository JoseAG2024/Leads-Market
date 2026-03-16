#!/bin/bash

# =============================================================================
# CRM Leads Ecosystem - Auto-Start para Termux/Android
# =============================================================================
# Ejemplo de uso:
#   bash start_termux.sh          # Menú interactivo
#   bash start_termux.sh start    # Iniciar todo
#   bash start_termux.sh stop     # Detener todo
#   bash start_termux.sh status   # Ver estado
# =============================================================================

set -e

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Rutas
PROJECT_DIR="/storage/emulated/0/dl/crm-leads-ecosystem"
BACKEND_DIR="$PROJECT_DIR/backend-fastapi"
FRONTEND_DIR="$PROJECT_DIR/frontend-ts"
BACKEND_PORT=5000
FRONTEND_PORT=5173

# =============================================================================
# Funciones
# =============================================================================

log() { echo -e "${GREEN}[✓]${NC} $1"; }
warn() { echo -e "${YELLOW}[!]${NC} $1"; }
error() { echo -e "${RED}[✗]${NC} $1"; }
info() { echo -e "${BLUE}[i]${NC} $1"; }

# =============================================================================
# Verificar entorno
# =============================================================================

check_env() {
    info "Verificando entorno..."
    
    # Verificar que existe el proyecto
    if [ ! -d "$PROJECT_DIR" ]; then
        error "No se encontró el proyecto en: $PROJECT_DIR"
        error "Asegúrate de que el proyecto está en esa ubicación"
        exit 1
    fi
    
    log "Directorio del proyecto: $PROJECT_DIR"
}

# =============================================================================
# Instalar Redis (si no existe)
# =============================================================================

install_redis() {
    if command -v redis-server &> /dev/null; then
        log "Redis ya está instalado"
        return 0
    fi
    
    warn "Redis no está instalado. Instalando..."
    pkg install redis -y 2>/dev/null || apt-get install redis-server -y 2>/dev/null || {
        error "No se pudo instalar Redis"
        return 1
    }
    log "Redis instalado"
}

# =============================================================================
# Instalar Poetry (si no existe)
# =============================================================================

install_poetry() {
    if command -v poetry &> /dev/null; then
        log "Poetry ya está instalado"
        return 0
    fi
    
    warn "Poetry no está instalado. Instalando..."
    pip install poetry > /dev/null 2>&1 || {
        error "No se pudo instalar Poetry"
        return 1
    }
    poetry config virtualenvs.create false 2>/dev/null || true
    log "Poetry instalado"
}

# =============================================================================
# Iniciar Redis
# =============================================================================

start_redis() {
    if ! command -v redis-server &> /dev/null; then
        warn "Redis no disponible (opcional)"
        return 0
    fi
    
    if redis-cli ping &> /dev/null; then
        log "Redis ya está ejecutándose"
    else
        info "Iniciando Redis..."
        redis-server --daemonize yes
        sleep 2
        
        if redis-cli ping &> /dev/null; then
            log "Redis iniciado"
        else
            warn "No se pudo iniciar Redis (continuando...)"
        fi
    fi
}

# =============================================================================
# Iniciar PostgreSQL
# =============================================================================

start_postgres() {
    if ! command -v pg_ctl &> /dev/null; then
        error "PostgreSQL no está instalado"
        exit 1
    fi
    
    if pg_isready &> /dev/null; then
        log "PostgreSQL ya está ejecutándose"
    else
        info "Iniciando PostgreSQL..."
        
        # Crear cluster si no existe
        if [ ! -d "$HOME/.local/share/postgresql" ]; then
            info "Creando cluster de PostgreSQL..."
            initdb -D ~/.local/share/postgresql > /dev/null 2>&1
        fi
        
        pg_ctl -D ~/.local/share/postgresql -l ~/.local/share/postgresql/logfile start > /dev/null 2>&1
        sleep 3
        
        if pg_isready &> /dev/null; then
            log "PostgreSQL iniciado"
        else
            error "No se pudo iniciar PostgreSQL"
            exit 1
        fi
    fi
}

# =============================================================================
# Configurar Backend
# =============================================================================

setup_backend() {
    cd "$BACKEND_DIR"
    
    # Crear .env si no existe
    if [ ! -f ".env" ] && [ -f ".env.example" ]; then
        info "Creando archivo .env..."
        cp .env.example .env
    fi
    
    # Instalar dependencias
    if [ ! -d ".venv" ]; then
        info "Instalando dependencias del backend..."
        poetry install --no-interaction > /dev/null 2>&1
    fi
    
    # Ejecutar migraciones
    info "Ejecutando migraciones..."
    poetry run alembic upgrade head > /dev/null 2>&1 || true
    
    log "Backend configurado"
}

# =============================================================================
# Iniciar Backend
# =============================================================================

start_backend() {
    cd "$BACKEND_DIR"
    
    # Verificar si ya está corriendo
    if curl -s http://localhost:$BACKEND_PORT/health &> /dev/null; then
        log "Backend ya está ejecutándose en puerto $BACKEND_PORT"
        return 0
    fi
    
    info "Iniciando backend (puerto $BACKEND_PORT)..."
    poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port $BACKEND_PORT > /tmp/backend.log 2>&1 &
    BACKEND_PID=$!
    
    sleep 4
    
    if curl -s http://localhost:$BACKEND_PORT/health &> /dev/null; then
        log "Backend iniciado (PID: $BACKEND_PID)"
    else
        error "No se pudo iniciar el backend"
        warn "Revisa los logs con: cat /tmp/backend.log"
    fi
}

# =============================================================================
# Configurar Frontend
# =============================================================================

setup_frontend() {
    cd "$FRONTEND_DIR"
    
    # Instalar dependencias
    if [ ! -d "node_modules" ]; then
        info "Instalando dependencias del frontend..."
        npm install > /dev/null 2>&1
    fi
    
    # Crear .env si no existe
    if [ ! -f ".env" ]; then
        echo "VITE_API_BASE_URL=http://localhost:$BACKEND_PORT/api/v1" > .env
    fi
    
    log "Frontend configurado"
}

# =============================================================================
# Iniciar Frontend
# =============================================================================

start_frontend() {
    cd "$FRONTEND_DIR"
    
    # Verificar si ya está corriendo
    if curl -s http://localhost:$FRONTEND_PORT &> /dev/null; then
        log "Frontend ya está ejecutándose en puerto $FRONTEND_PORT"
        return 0
    fi
    
    info "Iniciando frontend (puerto $FRONTEND_PORT)..."
    npm run dev > /tmp/frontend.log 2>&1 &
    FRONTEND_PID=$!
    
    sleep 6
    
    if curl -s http://localhost:$FRONTEND_PORT &> /dev/null; then
        log "Frontend iniciado (PID: $FRONTEND_PID)"
    else
        warn "Frontend puede estar iniciando aún..."
    fi
}

# =============================================================================
# Verificar Servicios
# =============================================================================

status() {
    echo ""
    echo "Estado de servicios:"
    echo ""
    
    echo -n "  Redis:       "
    (redis-cli ping &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${YELLOW}⏸ Detenido${NC}"
    
    echo -n "  PostgreSQL:  "
    (pg_isready &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${RED}❌ Detenido${NC}"
    
    echo -n "  Backend:     "
    (curl -s http://localhost:$BACKEND_PORT/health &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${YELLOW}⏸ Detenido${NC}"
    
    echo -n "  Frontend:    "
    (curl -s http://localhost:$FRONTEND_PORT &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${YELLOW}⏸ Detenido${NC}"
    
    echo ""
}

# =============================================================================
# Detener Servicios
# =============================================================================

stop() {
    info "Deteniendo servicios..."
    
    pkill -f 'uvicorn' 2>/dev/null || true
    pkill -f 'npm run dev' 2>/dev/null || true
    redis-cli shutdown 2>/dev/null || true
    pg_ctl -D ~/.local/share/postgresql stop -m fast 2>/dev/null || true
    
    log "Servicios detenidos"
}

# =============================================================================
# Iniciar Todo
# =============================================================================

start() {
    echo ""
    info "Iniciando CRM Leads Ecosystem..."
    echo ""
    
    install_redis
    install_poetry
    start_redis
    start_postgres
    setup_backend
    start_backend
    setup_frontend
    start_frontend
    
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo -e "  ${GREEN}🎉 Sistema Iniciado!${NC}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo -e "  📱 Frontend:   ${BLUE}http://localhost:$FRONTEND_PORT${NC}"
    echo -e "  🔧 Backend:    ${BLUE}http://localhost:$BACKEND_PORT${NC}"
    echo -e "  📚 API Docs:   ${BLUE}http://localhost:$BACKEND_PORT/docs${NC}"
    echo ""
}

# =============================================================================
# Menú Principal
# =============================================================================

menu() {
    echo ""
    echo "╔══════════════════════════════════════════════════════╗"
    echo "║     CRM Leads Ecosystem - Menú de Control           ║"
    echo "╠══════════════════════════════════════════════════════╣"
    echo "║  1) Iniciar sistema completo                        ║"
    echo "║  2) Ver estado de servicios                         ║"
    echo "║  3) Detener todos los servicios                     ║"
    echo "║  0) Salir                                           ║"
    echo "╚══════════════════════════════════════════════════════╝"
    echo ""
    read -p "  Opción: " opt
    
    case $opt in
        1) start ;;
        2) status ;;
        3) stop ;;
        0) exit 0 ;;
        *) error "Opción inválida" ;;
    esac
}

# =============================================================================
# Main
# =============================================================================

# Verificar entorno
check_env

# Ejecutar según argumento
case "$1" in
    start)
        start
        ;;
    stop)
        stop
        ;;
    status)
        status
        ;;
    "")
        menu
        ;;
    *)
        error "Uso: $0 [start|stop|status]"
        exit 1
        ;;
esac
