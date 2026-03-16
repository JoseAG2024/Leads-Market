# Spec: Baker Tool (La Factoría de Datos e IA)

## 1. Visión General
El Baker Tool es una herramienta independiente encargada de transformar datos brutos (granos) en prospectos enriquecidos y puntuados (pan horneado). Opera fuera del Core CRM para no afectar el rendimiento de la vitrina.

## 2. Arquitectura Técnica
- **Motor:** Python con `asyncio` para I/O intensivo (IA y Red).
- **Control de Flujo:** `asyncio.Semaphore` para limitar el número de llamadas simultáneas a la IA.
- **Persistencia:** SQLite local para el almacenamiento temporal de lotes en proceso.
- **Interfaz:** FastAPI (Backend) + React (Frontend - Wizard minimalista).

## 3. Pipeline de Datos
1. **Ingesta:** Carga de archivos XLSX/CSV.
2. **Normalización:** Mapeo de columnas según el origen (Botasaurus, LinkedIn, etc.).
3. **Enriquecimiento:** Llamada a la IA pasando variables seleccionables.
4. **Scoring:** La IA asigna un valor del 1 al 100 basado en la calidad del dato.
5. **Reparto:** Envío del lote procesado al endpoint `/api/factory/receive` del Core CRM.

## 4. Requisitos de IA
- Debe soportar **Gemini CLI** (llamadas por comando de consola) y **APIs** (HTTP).
- El prompt de IA debe ser configurable y recibir solo las variables deseadas por el usuario.
