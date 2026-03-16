# Plan: Plugin SEO Pro

Este plan detalla la construcción del plugin SEO avanzado con soporte para submenús, auditoría masiva y monetización BYOK.

- [ ] **Fase 1: Infraestructura de Menús y Plugins**
    - [x] **Task:** Ampliar el modelo de Plugin y el PluginService para soportar submenús dinámicos.
    - [x] **Task:** Implementar el Hook on_plugin_render_menu en el Sidebar del Frontend.
    - [x] **Task:** Crear la estructura de archivos base del Plugin SEO Pro y registrar sus metadatos iniciales.
    - [x] Task: Conductor - User Manual Verification 'Fase 1: Menús' (Protocol in workflow.md)

- [ ] **Fase 2: Panel de Trabajo y Listados**
    - [x] **Task:** Crear el endpoint `/api/plugins/seo/my-leads` que devuelva solo los leads comprados por el usuario.
    - [x] **Task:** Diseñar el componente `SEOWorkspace.jsx` con la tabla de gestión de auditorías.
    - [x] **Task:** Implementar la navegación entre submenús (Dashboard, Historial, Ajustes).
    - [x] **Task:** Conductor - User Manual Verification 'Fase 2: Panel de Trabajo' (Protocol in workflow.md)

- [ ] **Fase 3: Motor de Auditoría y BYOK**
    - [ ] **Task:** Implementar el servicio `SEOAuditor` con soporte para `asyncio` y concurrencia limitada.
    - [ ] **Task:** Crear la lógica de "BYOK" (Ahorro de créditos si hay API Key propia).
    - [ ] **Task:** Implementar el procesamiento masivo de auditorías (Bulk Audit).
    - [ ] **Task:** Conductor - User Manual Verification 'Fase 3: Motor de Auditoría' (Protocol in workflow.md)

- [ ] **Fase 4: Reportes PDF y Finalización**
    - [ ] **Task:** Integrar `ReportLab` para la generación dinámica de reportes SEO en formato PDF.
    - [ ] **Task:** Crear la vista de "Historial de Reportes" para descarga masiva.
    - [ ] **Task:** Pulir la UI/UX y asegurar que el "SEO Score" se vea en todo el sistema mediante el hook `get_lead_topping`.
    - [ ] **Task:** Conductor - User Manual Verification 'Fase 4: Reportes y Cierre' (Protocol in workflow.md)
