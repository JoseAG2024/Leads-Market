#!/bin/bash

# =============================================================================
# CRM Leads Ecosystem - Auto-Start Script for Termux/Android
# =============================================================================
# Este script inicia todos los servicios necesarios para probar el sistema
# =============================================================================

set -e  # Exit on error

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuración
PROJECT_DIR="/storage/emulated/0/dl/crm-leads-ecosystem"
BACKEND_DIR="$PROJECT_DIR/backend-fastapi"
FRONTEND_DIR="$PROJECT_DIR/frontend-ts"
BACKEND_PORT=5000
FRONTEND_PORT=5173

# =============================================================================
# Funciones de Output
# =============================================================================

print_step() {
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}📦 $1${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# =============================================================================
# Verificar Prerrequisitos
# =============================================================================

check_prerequisites() {
    print_step "Verificando Prerrequisitos"
    
    local missing=0
    
    # Python
    if command -v python3 &> /dev/null; then
        print_success "Python 3: $(python3 --version)"
    else
        print_error "Python 3 no está instalado"
        missing=1
    fi
    
    # Node.js
    if command -v node &> /dev/null; then
        print_success "Node.js: $(node --version)"
    else
        print_error "Node.js no está instalado"
        missing=1
    fi
    
    # npm
    if command -v npm &> /dev/null; then
        print_success "npm: $(npm --version)"
    else
        print_error "npm no está instalado"
        missing=1
    
    # PostgreSQL
    if command -v psql &> /dev/null; then
        print_success "PostgreSQL: $(psql --version)"
    else
        print_error "PostgreSQL no está instalado"
        missing=1
    fi
    
    # Redis
    if command -v redis-server &> /dev/null; then
        print_success "Redis: $(redis-server --version | head -1)"
    else
        print_warning "Redis no está instalado (opcional)"
    fi
    
    # Poetry
    if command -v poetry &> /dev/null; then
        print_success "Poetry: $(poetry --version)"
    else
        print_warning "Poetry no está instalado (se instalará)"
    fi
    
    if [ $missing -eq 1 ]; then
        print_error "Faltan prerrequisitos esenciales"
        exit 1
    fi
}

# =============================================================================
# Instalar Dependencias Faltantes
# =============================================================================

install_dependencies() {
    print_step "Instalando Dependencias Faltantes"
    
    # Instalar Redis si no existe
    if ! command -v redis-server &> /dev/null; then
        print_info "Instalando Redis..."
        pkg install redis -y 2>/dev/null || apt-get install redis-server -y 2>/dev/null || {
            print_warning "No se pudo instalar Redis, continuando sin él"
        }
    fi
    
    # Instalar Poetry si no existe
    if ! command -v poetry &> /dev/null; then
        print_info "Instalando Poetry..."
        pip install poetry
        poetry config virtualenvs.create false
    fi
}

# =============================================================================
# Iniciar Servicios Base (Redis + PostgreSQL)
# =============================================================================

start_base_services() {
    print_step "Iniciando Servicios Base"
    
    # Iniciar Redis
    if command -v redis-server &> /dev/null; then
        if ! redis-cli ping &> /dev/null; then
            print_info "Iniciando Redis..."
            redis-server --daemonize yes
            sleep 2
            if redis-cli ping &> /dev/null; then
                print_success "Redis iniciado correctamente"
            else
                print_warning "No se pudo iniciar Redis"
            fi
        else
            print_success "Redis ya está ejecutándose"
        fi
    fi
    
    # Iniciar PostgreSQL
    if command -v pg_ctl &> /dev/null; then
        if ! pg_isready &> /dev/null; then
            print_info "Iniciando PostgreSQL..."
            
            # Verificar si existe el directorio de datos
            if [ ! -d "$HOME/.local/share/postgresql" ]; then
                print_info "Creando cluster de PostgreSQL..."
                initdb -D ~/.local/share/postgresql
            fi
            
            pg_ctl -D ~/.local/share/postgresql -l ~/.local/share/postgresql/logfile start
            sleep 3
            
            if pg_isready &> /dev/null; then
                print_success "PostgreSQL iniciado correctamente"
            else
                print_error "No se pudo iniciar PostgreSQL"
                exit 1
            fi
        else
            print_success "PostgreSQL ya está ejecutándose"
        fi
    fi
}

# =============================================================================
# Configurar Backend
# =============================================================================

setup_backend() {
    print_step "Configurando Backend"
    
    cd "$BACKEND_DIR"
    
    # Verificar archivo .env
    if [ ! -f ".env" ]; then
        print_info "Creando archivo .env..."
        if [ -f ".env.example" ]; then
            cp .env.example .env
            print_success "Archivo .env creado"
        else
            print_error "No se encontró .env.example"
            exit 1
        fi
    else
        print_success "Archivo .env ya existe"
    fi
    
    # Instalar dependencias Poetry
    print_info "Instalando dependencias de Python..."
    poetry install --no-interaction
    
    # Ejecutar migraciones
    print_info "Ejecutando migraciones de base de datos..."
    poetry run alembic upgrade head
    
    print_success "Backend configurado correctamente"
}

# =============================================================================
# Iniciar Backend
# =============================================================================

start_backend() {
    print_step "Iniciando Backend"
    
    cd "$BACKEND_DIR"
    
    # Verificar si ya está corriendo
    if curl -s http://localhost:$BACKEND_PORT/health &> /dev/null; then
        print_success "Backend ya está ejecutándose en puerto $BACKEND_PORT"
    else
        print_info "Iniciando backend en puerto $BACKEND_PORT..."
        poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port $BACKEND_PORT > /dev/null 2>&1 &
        BACKEND_PID=$!
        sleep 3
        
        if curl -s http://localhost:$BACKEND_PORT/health &> /dev/null; then
            print_success "Backend iniciado correctamente (PID: $BACKEND_PID)"
        else
            print_error "No se pudo iniciar el backend"
            print_info "Revisa los logs con:"
            echo "  cd $BACKEND_DIR && poetry run uvicorn app.main:app --reload"
            exit 1
        fi
    fi
    
    # Mostrar URLs
    echo ""
    echo -e "${GREEN}📍 Backend disponible en:${NC}"
    echo "   - API: http://localhost:$BACKEND_PORT"
    echo "   - Docs: http://localhost:$BACKEND_PORT/docs"
    echo "   - Health: http://localhost:$BACKEND_PORT/health"
}

# =============================================================================
# Configurar Frontend
# =============================================================================

setup_frontend() {
    print_step "Configurando Frontend"
    
    cd "$FRONTEND_DIR"
    
    # Instalar dependencias npm
    print_info "Instalando dependencias de npm..."
    npm install > /dev/null 2>&1
    
    # Verificar instalación
    if [ -d "node_modules" ]; then
        print_success "Dependencias de frontend instaladas"
    else
        print_error "No se pudieron instalar las dependencias"
        exit 1
    fi
    
    # Verificar .env
    if [ ! -f ".env" ]; then
        echo "VITE_API_BASE_URL=http://localhost:$BACKEND_PORT/api/v1" > .env
        print_success "Archivo .env creado"
    fi
}

# =============================================================================
# Iniciar Frontend
# =============================================================================

start_frontend() {
    print_step "Iniciando Frontend"
    
    cd "$FRONTEND_DIR"
    
    # Verificar si ya está corriendo
    if curl -s http://localhost:$FRONTEND_PORT &> /dev/null; then
        print_success "Frontend ya está ejecutándose en puerto $FRONTEND_PORT"
    else
        print_info "Iniciando frontend en puerto $FRONTEND_PORT..."
        npm run dev > /dev/null 2>&1 &
        FRONTEND_PID=$!
        sleep 5
        
        if curl -s http://localhost:$FRONTEND_PORT &> /dev/null; then
            print_success "Frontend iniciado correctamente (PID: $FRONTEND_PID)"
        else
            print_warning "No se pudo verificar el frontend, pero puede estar iniciando"
        fi
    fi
    
    # Mostrar URLs
    echo ""
    echo -e "${GREEN}📍 Frontend disponible en:${NC}"
    echo "   - App: http://localhost:$FRONTEND_PORT"
}

# =============================================================================
# Probar el Sistema
# =============================================================================

test_system() {
    print_step "Probando el Sistema"
    
    local tests_passed=0
    local tests_failed=0
    
    # Test 1: Backend Health
    echo -n "   Test 1: Backend Health... "
    if curl -s http://localhost:$BACKEND_PORT/health | grep -q "healthy"; then
        print_success "PASS"
        ((tests_passed++))
    else
        print_error "FAIL"
        ((tests_failed++))
    fi
    
    # Test 2: Redis
    echo -n "   Test 2: Redis Connection... "
    if command -v redis-cli &> /dev/null && redis-cli ping &> /dev/null; then
        print_success "PASS"
        ((tests_passed++))
    else
        print_warning "SKIP (Redis no disponible)"
    fi
    
    # Test 3: PostgreSQL
    echo -n "   Test 3: PostgreSQL Connection... "
    if pg_isready &> /dev/null; then
        print_success "PASS"
        ((tests_passed++))
    else
        print_error "FAIL"
        ((tests_failed++))
    fi
    
    # Test 4: Frontend
    echo -n "   Test 4: Frontend Connection... "
    if curl -s http://localhost:$FRONTEND_PORT &> /dev/null; then
        print_success "PASS"
        ((tests_passed++))
    else
        print_warning "SKIP (Frontend puede estar iniciando)"
    fi
    
    echo ""
    echo -e "${BLUE}📊 Resultados: $tests_passed passed, $tests_failed failed${NC}"
}

# =============================================================================
# Mostrar Resumen
# =============================================================================

show_summary() {
    print_step "🎉 Sistema Listo para Usar"
    
    echo ""
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}  🌐 ACCESO AL SISTEMA${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "  📱 Frontend:   ${BLUE}http://localhost:$FRONTEND_PORT${NC}"
    echo -e "  🔧 Backend:    ${BLUE}http://localhost:$BACKEND_PORT${NC}"
    echo -e "  📚 API Docs:   ${BLUE}http://localhost:$BACKEND_PORT/docs${NC}"
    echo -e "  ❤️  Health:    ${BLUE}http://localhost:$BACKEND_PORT/health${NC}"
    echo ""
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "  📋 Próximos pasos:"
    echo "     1. Abre http://localhost:$FRONTEND_PORT en tu navegador"
    echo "     2. Regístrate como nuevo usuario"
    echo "     3. ¡Empieza a usar el CRM!"
    echo ""
    echo -e "${YELLOW}  💡 Para detener los servicios:${NC}"
    echo "     - Detener backend: pkill -f 'uvicorn'"
    echo "     - Detener frontend: pkill -f 'npm run dev'"
    echo "     - Detener Redis: redis-cli shutdown"
    echo "     - Detener PostgreSQL: pg_ctl -D ~/.local/share/postgresql stop"
    echo ""
    echo -e "${GREEN}  🎯 Para ejecutar tests:${NC}"
    echo "     cd $BACKEND_DIR && poetry run pytest tests/ -v"
    echo ""
}

# =============================================================================
# Menú Interactivo (si se ejecuta sin argumentos)
# =============================================================================

show_menu() {
    echo ""
    echo -e "${BLUE}╔══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║           CRM Leads Ecosystem - Auto-Start               ║${NC}"
    echo -e "${BLUE}╠══════════════════════════════════════════════════════════╣${NC}"
    echo -e "${BLUE}║  1) Iniciar todos los servicios                          ║${NC}"
    echo -e "${BLUE}║  2) Verificar estado de servicios                        ║${NC}"
    echo -e "${BLUE}║  3) Ejecutar tests                                       ║${NC}"
    echo -e "${BLUE}║  4) Ver logs del backend                                 ║${NC}"
    echo -e "${BLUE}║  5) Detener todos los servicios                          ║${NC}"
    echo -e "${BLUE}║  6) Reiniciar todos los servicios                        ║${NC}"
    echo -e "${BLUE}║  0) Salir                                                ║${NC}"
    echo -e "${BLUE}╚══════════════════════════════════════════════════════════╝${NC}"
    echo ""
    read -p "  Selecciona una opción: " option
    
    case $option in
        1)
            check_prerequisites
            install_dependencies
            start_base_services
            setup_backend
            start_backend
            setup_frontend
            start_frontend
            test_system
            show_summary
            ;;
        2)
            echo ""
            echo "Estado de servicios:"
            echo -n "  Redis: "
            (redis-cli ping &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${RED}❌ Detenido${NC}"
            echo -n "  PostgreSQL: "
            (pg_isready &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${RED}❌ Detenido${NC}"
            echo -n "  Backend: "
            (curl -s http://localhost:$BACKEND_PORT/health &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${RED}❌ Detenido${NC}"
            echo -n "  Frontend: "
            (curl -s http://localhost:$FRONTEND_PORT &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${RED}❌ Detenido${NC}"
            ;;
        3)
            cd "$BACKEND_DIR"
            poetry run pytest tests/ -v --cov=app --cov-report=term
            ;;
        4)
            cd "$BACKEND_DIR"
            poetry run uvicorn app.main:app --reload
            ;;
        5)
            print_info "Deteniendo servicios..."
            pkill -f 'uvicorn' 2>/dev/null || true
            pkill -f 'npm run dev' 2>/dev/null || true
            redis-cli shutdown 2>/dev/null || true
            pg_ctl -D ~/.local/share/postgresql stop 2>/dev/null || true
            print_success "Servicios detenido"
            ;;
        6)
            $0 stop 2>/dev/null
            $0 start
            ;;
        0)
            echo "¡Hasta luego!"
            exit 0
            ;;
        *)
            print_error "Opción inválida"
            ;;
    esac
}

# =============================================================================
# Función Principal
# =============================================================================

main() {
    # Cambiar al directorio del proyecto
    cd "$PROJECT_DIR"
    
    echo ""
    echo -e "${BLUE}╔══════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║        CRM Leads Ecosystem - Auto-Start Script v1.0              ║${NC}"
    echo -e "${BLUE}║          Para Termux/Android y Linux                             ║${NC}"
    echo -e "${BLUE}╚══════════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    
    # Si se pasa "start" como argumento, iniciar directamente
    if [ "$1" == "start" ]; then
        check_prerequisites
        install_dependencies
        start_base_services
        setup_backend
        start_backend
        setup_frontend
        start_frontend
        test_system
        show_summary
    elif [ "$1" == "stop" ]; then
        print_info "Deteniendo servicios..."
        pkill -f 'uvicorn' 2>/dev/null || true
        pkill -f 'npm run dev' 2>/dev/null || true
        redis-cli shutdown 2>/dev/null || true
        pg_ctl -D ~/.local/share/postgresql stop 2>/dev/null || true
        print_success "Servicios detenido"
    elif [ "$1" == "test" ]; then
        test_system
    elif [ "$1" == "status" ]; then
        echo "Estado de servicios:"
        echo -n "  Redis: "
        (redis-cli ping &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${RED}❌ Detenido${NC}"
        echo -n "  PostgreSQL: "
        (pg_isready &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${RED}❌ Detenido${NC}"
        echo -n "  Backend: "
        (curl -s http://localhost:$BACKEND_PORT/health &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${RED}❌ Detenido${NC}"
        echo -n "  Frontend: "
        (curl -s http://localhost:$FRONTEND_PORT &>/dev/null && echo -e "${GREEN}✅ Corriendo${NC}") || echo -e "${RED}❌ Detenido${NC}"
    elif [ "$1" == "run-tests" ]; then
        cd "$BACKEND_DIR"
        poetry run pytest tests/ -v --cov=app --cov-report=term
    else
        show_menu
    fi
}

# Ejecutar función principal
main "$@"
