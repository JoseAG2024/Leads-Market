#!/bin/bash
echo "🛑 Deteniendo procesos del ecosistema..."
kill 21702 21703 21704 2>/dev/null
pkill -f "uvicorn baker_tool.main:app"
pkill -f "vite"
echo "✅ Procesos detenidos."
