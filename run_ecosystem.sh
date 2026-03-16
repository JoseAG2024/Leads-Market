#!/bin/bash

# --- CONFIGURACIÓN ---
export APP_ENCRYPTION_KEY="super-secret-key-32-chars-length!!"
export FACTORY_API_KEY="reparto-seguro-2026"
export PYTHONPATH=$PYTHONPATH:$(pwd)/backend:$(pwd)

# --- DETECTAR LOG DETALLADO ---
if [[ "$1" == "-log_detallado" ]]; then
    export DETAILED_LOG=1
    echo "🔍 MODO LOG DETALLADO ACTIVADO"
else
    export DETAILED_LOG=0
fi

# Limpiar logs anteriores
echo "" > backend_out.log
echo "" > baker_out.log
echo "" > frontend_out.log

echo "🚀 INICIANDO ECOSISTEMA CRMMAPS..."
echo "---------------------------------------"

# 1. Iniciar Backend CRM (Puerto 5000)
echo "📦 [1/3] Arrancando Vitrina (Backend)..."
python backend/app/main.py > backend_out.log 2>&1 &
BACKEND_PID=$!

# 2. Iniciar Baker Tool (Puerto 8000)
echo "🔥 [2/3] Arrancando Fábrica (Baker Tool)..."
python -m uvicorn baker_tool.main:app --port 8000 --host 0.0.0.0 > baker_out.log 2>&1 &
BAKER_PID=$!

# 3. Iniciar Frontend (Puerto 5173)
echo "💻 [3/3] Arrancando Interfaz (Frontend)..."
cd frontend
npm run dev > ../frontend_out.log 2>&1 &
FRONTEND_PID=$!
cd ..

sleep 5

echo "---------------------------------------"
echo "✅ ¡TODO EN MARCHA!"
echo ""
echo "🔗 Vitrina API:  http://localhost:5000"
echo "🔗 Baker Tool:   http://localhost:8000"
echo "🔗 Frontend:     http://localhost:5173"
echo ""
echo "📝 Logs disponibles en: backend_out.log, baker_out.log, frontend_out.log"
echo "🛑 Usa './stop_ecosystem.sh' para detener los procesos."
echo "---------------------------------------"

# Crear script de parada automática
cat > stop_ecosystem.sh <<EOF
#!/bin/bash
echo "🛑 Deteniendo procesos del ecosistema..."
kill $BACKEND_PID $BAKER_PID $FRONTEND_PID 2>/dev/null
pkill -f "uvicorn baker_tool.main:app"
pkill -f "vite"
echo "✅ Procesos detenidos."
EOF
chmod +x stop_ecosystem.sh