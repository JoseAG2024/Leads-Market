# Plan: Baker Tool (La Factoría de Datos e IA) [COMPLETADO]

## Fase 1: Arquitectura Base y Motor Async [COMPLETADA]
- [x] Task: Inicializar entorno Baker Tool (FastAPI + SQLite independiente) (7e17b23)
- [x] Task: Implementar Pipeline Asyncio + Semaphore (Control de concurrencia) (7e17b23)
- [x] Task: Sistema de Logs de Proceso (Seguimiento del lote) (32086c2)

## Fase 2: El Granero de Ingesta (Normalización) [COMPLETADA]
- [x] Task: Wizard de Ingesta: Mapeador Botasaurus (Expansión de campos complejos) (32086c2)
- [x] Task: Mapeador Genérico/Personalizado (Interfaz de arrastre de columnas) (32086c2)
- [x] Task: Dashboard de Progreso en tiempo real (32086c2)

## Fase 3: El Horno de IA (Enriquecimiento y Scoring) [COMPLETADA]
- [x] Task: Selector de Variables Dinámico (Configurar qué enviar a la IA) (32086c2)
- [x] Task: Wrapper de IA Agnóstico (API vs Gemini CLI) (32086c2)
- [x] Task: Scoring Engine (IA devuelve score 1-100 y justificación) (32086c2)

## Fase 4: Reparto a la Vitrina [COMPLETADA]
- [x] Task: Exportador Seguro (Inyectar datos horneados al Hook del Core con API Key) (92d88f2)
- [x] Task: Verificación de Integridad post-reparto (92d88f2)