# Spec: Plugin SEO Pro (Advanced SEO Agency Tool)

## 1. Visión General
El Plugin SEO Pro transforma el CRM en una herramienta de auditoría consultiva para agencias. Permite generar diagnósticos técnicos y locales automáticos, exportables en PDF, con un modelo de monetización flexible basado en créditos o API Keys propias del usuario (BYOK).

## 2. Requerimientos Funcionales

### 2.1 Interfaz y Navegación
- **Sidebar Dinámico:** El plugin debe inyectar un menú principal "SEO Pro" con submenús:
    - **Panel de Trabajo:** Gestión de leads comprados.
    - **Historial:** Archivo de reportes PDF generados.
    - **Ajustes de IA:** Configuración de modelos y BYOK.
- **Vista de Detalle:** Pestaña "SEO Pro" en la ficha de cada lead para acceso rápido.

### 2.2 Motor de Auditoría
- **Análisis On-Page:** Etiquetas (H1-H6), Meta-tags, Imágenes, Velocidad.
- **Análisis SEO Local:** Estado en Google Maps, Sentimiento de Reseñas, Frecuencia de Actualización.
- **Auditoría Masiva:** Capacidad de procesar lotes de leads usando `asyncio + Semaphore` para controlar la concurrencia.

### 2.3 Sistema BYOK y Monetización
- **Modelo Híbrido:**
    - Renta del plugin (Créditos iniciales).
    - Cobro por auditoría/reporte (si usa la infraestructura de la plataforma).
    - Costo cero por ejecución si el usuario provee su propia API Key (Gemini/OpenAI).
- **Consumo de Créditos:** Deducción automática del monedero del usuario al realizar auditorías sin BYOK.

### 2.4 Generación de Reportes
- **Formato:** PDF profesional usando `ReportLab`.
- **Contenido:** Resumen ejecutivo, detalles técnicos, puntuación de salud SEO y hoja de ruta de mejoras sugerida por la IA.

## 3. Especificaciones Técnicas

### 3.1 Backend
- **Plugin Service Extension:** Ampliar el servicio de hooks para soportar la definición de submenús en el objeto de configuración del plugin.
- **Audit Engine:** Implementar una clase `SEOAuditor` que orqueste las llamadas a la IA y el scraping básico del sitio web del lead.
- **Security:** Validar que el usuario posea el lead (en la Bóveda) antes de permitir auditorías avanzadas.

### 3.2 Frontend
- **Dynamic Sidebar Component:** Refactorizar el Sidebar de `App.jsx` para iterar sobre `activePlugins.config.menu_item`.
- **SEO Workspace:** Tabla interactiva con estados de auditoría en tiempo real (Pendiente, Procesando, Completado).

## 4. Hooks Requeridos
- `on_plugin_render_menu`: Para inyectar el menú y submenús en el Sidebar.
- `on_lead_detail_tab`: Para añadir la pestaña de diagnóstico SEO.
- `get_lead_topping`: Para inyectar el "SEO Score" en las listas globales.
