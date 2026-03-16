# Spec: SEO & Real-time Enrichment Plugin

## Visión General
Este plugin transforma la ficha base del lead en un centro de comando estratégico. Utiliza una arquitectura de multi-agentes para generar auditorías técnicas, visuales y de contenido, además de integrar datos de competencia en tiempo real.

## Funcionalidades Clave
1. **Multi-Agente AI:** Implementación de 8 perfiles de agentes (Técnico, Visual, GBP, Contenido, Territorio, Reporte, Web Brief, Cold Email).
2. **Enriquecimiento en Tiempo Real:** Interfaz para disparar análisis on-demand usando Google Gemini o OpenRouter (DeepSeek).
3. **Ficha de Lead Pro:** 
    - Tarjetas de "Puntos de Dolor" con prioridad.
    - Sistema de Checklists manuales generadas por IA.
    - Vista de Competencia (Radio de 5km).
4. **Configuración de IA:** Panel para gestionar API Keys y Prompts personalizados para cada agente.

## Arquitectura Técnica
- **Backend:** 
    - Nuevo modelo `PluginSEO` para persistir auditorías.
    - Servicio `AIAgentService` para gestionar los 8 prompts.
- **Frontend:** 
    - Componente `SEOAuditTab.jsx`.
    - Integración en `App.jsx` mediante el sistema de pestañas dinámicas.

## Estética (Core Style)
- **Fondo:** `#FFFFFF` (Blanco).
- **Tipografía:** `Slate-900` para títulos, `Slate-500` para cuerpo.
- **Acentos:** `Sky-600` para acciones principales.
- **Bordes:** `rounded-[40px]` para contenedores grandes, `rounded-2xl` para tarjetas.
