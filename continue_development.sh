#!/bin/bash

# 🚀 SCRIPT DE CONTINUIDAD - CRM LEADS ECOSYSTEM
# 
# Este script facilita reanudar el desarrollo del proyecto
# en caso de que el contexto se agote o haya un error.
#
# Uso: ./continue_development.sh

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Directorio base
BASE_DIR="/storage/emplemented/0/dl/crm-leads-ecosystem"
BACKEND_DIR="$BASE_DIR/backend-fastapi"

echo -e "${BLUE}🔍 CRM Leads Ecosystem - Script de Continuidad${NC}"
echo "================================================"
echo ""

# Verificar que estamos en el directorio correcto
if [ ! -d "$BASE_DIR" ]; then
    echo -e "${RED}❌ Error: El directorio del proyecto no existe: $BASE_DIR${NC}"
    echo "Por favor, verifica la ubicación del proyecto."
    exit 1
fi

echo -e "${GREEN}✅ Directorio del proyecto encontrado${NC}"
echo ""

# 1. Mostrar progreso actual
echo -e "${BLUE}📊 Progreso Actual:${NC}"
echo "-------------------"
if [ -f "$BASE_DIR/PROGRESO.md" ]; then
    head -n 30 "$BASE_DIR/PROGRESO.md"
else
    echo -e "${YELLOW}⚠️  Archivo PROGRESO.md no encontrado${NC}"
fi
echo ""

# 2. Verificar estructura del proyecto
echo -e "${BLUE}📁 Estructura del Proyecto:${NC}"
echo "------------------------------"
ls -la "$BASE_DIR"
echo ""

# 3. Verificar backend
echo -e "${BLUE}🔧 Estado del Backend FastAPI:${NC}"
echo "--------------------------------"
if [ -d "$BACKEND_DIR" ]; then
    echo -e "${GREEN}✅ Backend FastAPI encontrado${NC}"
    ls -la "$BACKEND_DIR/app/" | head -10
else
    echo -e "${YELLOW}⚠️  Backend FastAPI no encontrado${NC}"
fi
echo ""

# 4. Verificar dependencias
echo -e "${BLUE}📦 Dependencias:${NC}"
echo "-----------------"
if command -v poetry &> /dev/null; then
    echo -e "${GREEN}✅ Poetry instalado: $(poetry --version)${NC}"
    cd "$BACKEND_DIR"
    if [ -f "poetry.lock" ]; then
        echo -e "${GREEN}✅ poetry.lock encontrado${NC}"
    else
        echo -e "${YELLOW}⚠️  poetry.lock no encontrado, ejecuta: poetry install${NC}"
    fi
else
    echo -e "${RED}❌ Poetry no instalado${NC}"
    echo "Para instalar: pip install poetry"
fi
echo ""

# 5. Opciones de acción
echo -e "${BLUE}🎯 Opciones de Acción:${NC}"
echo "----------------------"
echo ""
echo "1. Iniciar Backend FastAPI (dev)"
echo "2. Verificar tests del backend"
echo "3. Verificar documentación del backend"
echo "4. Verificar variables de entorno"
echo "5. Mostrar guía de continuidad"
echo "6. Mostrar roadmap detallado"
echo "7. Crear checkpoint de Git"
echo "8. Salir"
echo ""
read -p "Selecciona una opción [1-8]: " option
echo ""

case $option in
    1)
        echo -e "${BLUE}🚀 Iniciando Backend FastAPI...${NC}"
        cd "$BACKEND_DIR"
        
        # Verificar si poetry está instalado
        if ! command -v poetry &> /dev/null; then
            echo -e "${YELLOW}⚠️  Poetry no encontrado, intentando instalar...${NC}"
            pip install poetry
        fi
        
        # Verificar si las dependencias están instaladas
        if [ ! -f "poetry.lock" ]; then
            echo -e "${YELLOW}⚠️  Dependencias no instaladas, ejecutando poetry install...${NC}"
            poetry install
        fi
        
        # Iniciar servidor
        echo -e "${GREEN}✅ Iniciando servidor en http://localhost:5000${NC}"
        echo -e "${GREEN}📚 API Docs: http://localhost:5000/docs${NC}"
        echo -e "${GREEN}📊 Health Check: http://localhost:5000/health${NC}"
        echo ""
        poetry run uvicorn app.main:app --reload --host 0.0.0.0 --port 5000
        ;;
        
    2)
        echo -e "${BLUE}🧪 Ejecutando tests del backend...${NC}"
        cd "$BACKEND_DIR"
        poetry run pytest -v
        ;;
        
    3)
        echo -e "${BLUE}📖 Documentación del Backend:${NC}"
        if [ -f "$BACKEND_DIR/README.md" ]; then
            cat "$BACKEND_DIR/README.md"
        else
            echo -e "${YELLOW}⚠️  README.md no encontrado${NC}"
        fi
        ;;
        
    4)
        echo -e "${BLUE}🔐 Variables de Entorno:${NC}"
        cd "$BACKEND_DIR"
        if [ -f ".env" ]; then
            echo -e "${GREEN}✅ Archivo .env encontrado${NC}"
            echo ""
            cat .env | sed 's/=.*/=***/'  # Ocultar valores sensibles
        else
            echo -e "${YELLOW}⚠️  Archivo .env no encontrado${NC}"
            echo "Copia el template: cp .env.example .env"
        fi
        ;;
        
    5)
        echo -e "${BLUE}📋 Guía de Continuidad:${NC}"
        if [ -f "$BASE_DIR/DEVELOPMENT_GUIDE.md" ]; then
            cat "$BASE_DIR/DEVELOPMENT_GUIDE.md"
        else
            echo -e "${YELLOW}⚠️  DEVELOPMENT_GUIDE.md no encontrado${NC}"
        fi
        ;;
        
    6)
        echo -e "${BLUE}🗺️ Roadmap Detallado:${NC}"
        if [ -f "$BASE_DIR/ROADMAP.md" ]; then
            head -n 100 "$BASE_DIR/ROADMAP.md"
        else
            echo -e "${YELLOW}⚠️  ROADMAP.md no encontrado${NC}"
        fi
        ;;
        
    7)
        echo -e "${BLUE}💾 Creando Checkpoint de Git...${NC}"
        cd "$BASE_DIR"
        
        # Inicializar git si no existe
        if [ ! -d ".git" ]; then
            echo -e "${YELLOW}⚠️  Git no inicializado, inicializando...${NC}"
            git init
        fi
        
        # Verificar si hay cambios
        if git diff --quiet && git diff --cached --quiet; then
            echo -e "${YELLOW}⚠️  No hay cambios para commitear${NC}"
        else
            git add .
            git status
            echo ""
            read -p "Mensaje del commit: " commit_msg
            if [ -z "$commit_msg" ]; then
                commit_msg="Checkpoint: desarrollo en progreso"
            fi
            git commit -m "$commit_msg"
            echo -e "${GREEN}✅ Checkpoint creado exitosamente${NC}"
            echo -e "${YELLOW}ℹ️  Para push: git push origin main${NC}"
        fi
        ;;
        
    8)
        echo -e "${BLUE}👋 Saliendo...${NC}"
        echo "¡Hasta luego! 🚀"
        exit 0
        ;;
        
    *)
        echo -e "${RED}❌ Opción inválida${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}✅ Completado${NC}"
echo ""
echo "Para continuar en una nueva sesión, usa:"
echo "  cd /storage/emplemented/0/dl/crm-leads-ecosystem"
echo "  ./continue_development.sh"
echo ""
echo "O revisa las guías:"
echo "  cat DEVELOPMENT_GUIDE.md"
echo "  cat PROGRESO.md"
echo ""
echo -e "${BLUE}¡Buena suerte con el desarrollo! 🚀${NC}"