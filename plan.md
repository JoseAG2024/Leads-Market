# Plan de Refactorización: Core Agnóstico + Micro-plugins

## 1. Estructura del Core (Agnóstico)
El Core se encargará únicamente de la gestión de infraestructura, usuarios y datos crudos. No tendrá conocimiento de "Marketing" o "SEO".

### Tablas del Core:
- **Users**: ID, username, email, password_hash, created_at.
- **Puntos (Credits)**: ID, user_id, balance, last_transaction.
- **Leads_Raw**: ID, source_id (place_id), raw_data (JSONB), created_at, updated_at.
- **Plugins_Registry**: ID, name, endpoint_url, hooks (JSON), active (bool).
- **Leads_Metadata**: ID, lead_id, plugin_id, data (JSONB) -> *Aquí es donde los plugins guardarán sus análisis*.

## 2. Mapa de Desacoplamiento (Plugin Marketing/SEO)
- El Core expondrá una API de "Leads".
- El Plugin de Marketing se registrará en el Core para manejar los hooks de `on_lead_imported` y `render_lead_detail`.
- La lógica de `Scoring Brain` y `Diagnosis` se moverá a un servicio que consumirá los `Leads_Raw` y guardará los resultados en `Leads_Metadata`.

## 3. Estrategia de UI (Responsiva & Mobile First)
- **Footer Fijo**: Componente persistente en la parte inferior para navegación global (Leads, Estadísticas, Perfil).
- **Layout Dinámico**: Contenedor principal con `pb-20` para evitar solapamiento con el footer.
- **Módulo de Filtros**: Drawer lateral o Modal superior para filtros avanzados, manteniendo la búsqueda simple en el header.
- **Ajustes**: Reparación del menú para configuración de API Keys (IA) y gestión de Plugins.

## 4. Fase de Ejecución
1. **Migración DB**: Limpiar `Business` y crear tablas de infraestructura.
2. **Backend**: Implementar sistema de metadatos para plugins.
3. **Frontend**: Refactorizar `BusinessDetail` para renderizar componentes basados en la respuesta del "Plugin Registry".
4. **Filtros**: Implementar `AdvancedFilters.jsx`.
