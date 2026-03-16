#!/bin/bash

# CRM Leads Ecosystem - Development Script
# Script para facilitar el desarrollo e integración

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_info() {
    echo -e "${BLUE}ℹ ${1}${NC}"
}

print_success() {
    echo -e "${GREEN}✓ ${1}${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ ${1}${NC}"
}

print_error() {
    echo -e "${RED}✗ ${1}${NC}"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker no está instalado. Por favor instala Docker primero."
        exit 1
    fi
    print_success "Docker está instalado"
}

# Check if Docker Compose is installed
check_docker_compose() {
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose no está instalado. Por favor instala Docker Compose primero."
        exit 1
    fi
    print_success "Docker Compose está instalado"
}

# Start all services
start_all() {
    print_info "Iniciando todos los servicios..."
    docker-compose up -d
    print_success "Servicios iniciados"
    print_info "Backend: http://localhost:5000"
    print_info "Frontend: http://localhost:5173"
    print_info "Grafana: http://localhost:3000 (admin/admin)"
    print_info "Prometheus: http://localhost:9090"
}

# Stop all services
stop_all() {
    print_info "Deteniendo todos los servicios..."
    docker-compose down
    print_success "Servicios detenidos"
}

# Restart services
restart_all() {
    stop_all
    start_all
}

# Start only backend
start_backend() {
    print_info "Iniciando backend..."
    docker-compose up -d backend postgres redis
    print_success "Backend iniciado"
}

# Start only frontend
start_frontend() {
    print_info "Iniciando frontend..."
    docker-compose up -d frontend
    print_success "Frontend iniciado"
}

# View logs
view_logs() {
    local service=$1
    if [ -z "$service" ]; then
        docker-compose logs -f
    else
        docker-compose logs -f "$service"
    fi
}

# Install backend dependencies
install_backend() {
    print_info "Instalando dependencias del backend..."
    cd backend-fastapi
    poetry install
    print_success "Dependencias instaladas"
    cd ..
}

# Install frontend dependencies
install_frontend() {
    print_info "Instalando dependencias del frontend..."
    cd frontend-ts
    npm install
    print_success "Dependencias instaladas"
    cd ..
}

# Run backend locally (not in Docker)
run_backend_local() {
    print_info "Iniciando backend localmente..."
    cd backend-fastapi
    poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 5000
}

# Run frontend locally (not in Docker)
run_frontend_local() {
    print_info "Iniciando frontend localmente..."
    cd frontend-ts
    npm run dev
}

# Run database migrations
run_migrations() {
    print_info "Ejecutando migraciones de base de datos..."
    docker-compose exec backend alembic upgrade head
    print_success "Migraciones ejecutadas"
}

# Create new migration
create_migration() {
    local message=$1
    if [ -z "$message" ]; then
        print_error "Por favor proporciona un mensaje para la migración"
        exit 1
    fi
    print_info "Creando migración: $message"
    docker-compose exec backend alembic revision --autogenerate -m "$message"
}

# Rollback migrations
rollback_migration() {
    print_info "Haciendo rollback de la última migración..."
    docker-compose exec backend alembic downgrade -1
    print_success "Rollback completado"
}

# Clean all containers and volumes
clean_all() {
    print_warning "Esto eliminará todos los contenedores, volúmenes y datos."
    read -p "¿Estás seguro? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        docker-compose down -v
        docker system prune -f
        print_success "Limpieza completada"
    else
        print_info "Cancelado"
    fi
}

# Show status
show_status() {
    print_info "Estado de los servicios:"
    docker-compose ps
}

# Run tests
run_tests() {
    local service=$1
    if [ -z "$service" ]; then
        print_info "Ejecutando todos los tests..."
        docker-compose exec backend pytest
    else
        print_info "Ejecutando tests de $service..."
        docker-compose exec "$service" pytest
    fi
}

# Start Celery services
start_celery() {
    print_info "Iniciando servicios Celery..."
    docker-compose up -d celery-worker celery-beat
    print_success "Servicios Celery iniciados"
}

# Stop Celery services
stop_celery() {
    print_info "Deteniendo servicios Celery..."
    docker-compose stop celery-worker celery-beat
    print_success "Servicios Celery detenidos"
}

# Monitor Celery
monitor_celery() {
    print_info "Iniciando monitor Celery (Flower)..."
    docker-compose exec backend celery -A app.celery_app flower --port=5555
}

# Check Celery status
check_celery() {
    print_info "Verificando estado de Celery..."
    docker-compose exec backend celery -A app.celery_app status
}

# Main menu
show_menu() {
    echo ""
    echo "CRM Leads Ecosystem - Menú de Desarrollo"
    echo ""
    echo "Servicios Docker:"
    echo "  1) Iniciar todos los servicios"
    echo "  2) Detener todos los servicios"
    echo "  3) Reiniciar servicios"
    echo "  4) Iniciar solo backend"
    echo "  5) Iniciar solo frontend"
    echo "  6) Ver logs"
    echo "  7) Ver estado"
    echo ""
    echo "Desarrollo Local:"
    echo "  8) Instalar backend (Poetry)"
    echo "  9) Instalar frontend (npm)"
    echo " 10) Ejecutar backend localmente"
    echo " 11) Ejecutar frontend localmente"
    echo ""
    echo "Base de Datos:"
    echo " 12) Ejecutar migraciones"
    echo " 13) Crear migración"
    echo " 14) Rollback migración"
    echo ""
    echo "Tests:"
echo "  15) Ejecutar tests"
        echo ""
        echo "Celery:"
        echo "  16) Iniciar servicios Celery"
        echo "  17) Detener servicios Celery"
        echo "  18) Monitor Celery (Flower)"
        echo "  19) Verificar estado Celery"
        echo ""
        echo "Mantenimiento:"
        echo "  20) Limpiar todo (contenedores + volúmenes)"
        echo "  0) Salir"
    echo ""
    read -p "Selecciona una opción: " choice

    case $choice in
        1) start_all ;;
        2) stop_all ;;
        3) restart_all ;;
        4) start_backend ;;
        5) start_frontend ;;
        6) read -p "Servicio (opcional): " service; view_logs "$service" ;;
        7) show_status ;;
        8) install_backend ;;
        9) install_frontend ;;
        10) run_backend_local ;;
        11) run_frontend_local ;;
        12) run_migrations ;;
        13) read -p "Mensaje de migración: " message; create_migration "$message" ;;
        14) rollback_migration ;;
        15) read -p "Servicio (opcional): " service; run_tests "$service" ;;
        16) clean_all ;;
        0) exit 0 ;;
        *) print_error "Opción inválida" ;;
    esac
}

# Main execution
check_docker
check_docker_compose

if [ $# -eq 0 ]; then
    show_menu
else
    case $1 in
        start) start_all ;;
        stop) stop_all ;;
        restart) restart_all ;;
        logs) view_logs "$2" ;;
        status) show_status ;;
        install-backend) install_backend ;;
        install-frontend) install_frontend ;;
        run-backend) run_backend_local ;;
        run-frontend) run_frontend_local ;;
        migrate) run_migrations ;;
        create-migration) create_migration "$2" ;;
        rollback) rollback_migration ;;
        test) run_tests "$2" ;;
        clean) clean_all ;;
        *) print_error "Comando desconocido: $1"; exit 1 ;;
    esac
fi
