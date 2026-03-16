# 🗺️ ROADMAP DETALLADO - 12 SEMANAS

## 📅 OVERVIEW

**Objetivo:** Modernizar completo el ecosistema CRM Leads  
**Duración:** 12 semanas  
**Stack Nuevo:**
- Backend: Flask → **FastAPI** + SQLAlchemy 2.0 + Pydantic v2
- Frontend: React → **React 19 + TypeScript + Vite 5**
- Database: SQLite → **PostgreSQL 15**
- Cache/Queues: → **Redis 7 + Celery 5**
- Infrastructure: → **Docker + docker-compose**
- Monitoring: → **Prometheus + Grafana**

---

## 📊 PROGRESO GENERAL

| Fase | Semana | Estado | Completado |
|------|--------|--------|------------|
| FASE 1: Backend FastAPI + Seguridad | Sem 1-2 | 🟡 En progreso | 70% |
| FASE 2: Frontend TypeScript | Sem 3-4 | ⏳ Pendiente | 0% |
| FASE 3: PostgreSQL + Redis | Sem 5-6 | ⏳ Pendiente | 0% |
| FASE 4: Docker + Monitoreo | Sem 7 | ⏳ Pendiente | 0% |
| FASE 5: Tests + CI/CD | Sem 8 | ⏳ Pendiente | 0% |
| FASE 6: Expansión Completa | Sem 9-12 | ⏳ Pendiente | 0% |

**Progreso Total:** 8.3% (1 de 12 semanas)

---

## 📅 FASE 1: BACKEND FASTAPI + SEGURIDAD (Semana 1-2)

### ✅ SEMANA 1: Migración a FastAPI

**LUNES - MARTES: Setup Inicial**
- [x] Crear estructura de directorios backend-fastapi
- [x] Configurar pyproject.toml con Poetry
- [x] Crear app/config.py (Pydantic Settings)
- [x] Crear app/database.py (Async SQLAlchemy)
- [x] Crear app/main.py (FastAPI app)

**MIÉRCOLES - JUEVES: Migrar Rutas y Modelos**
- [x] Crear app/models.py (14 modelos completos)
- [x] Crear app/schemas.py (50+ Pydantic schemas)
- [x] Migrar router auth.py (registro, login, perfil)
- [x] Migrar router leads.py (CRUD + filtros)
- [x] Migrar router plugins.py (sistema de plugins)
- [x] Migrar router settings.py (configuración global)
- [x] Implementar async/await en todas las operaciones DB
- [x] Migrar autenticación JWT → FastAPI Security

**VIERNES: Testing Inicial**
- [x] Tests unitarios para routers (test_auth.py)
- [x] Tests de integración básicos (conftest.py)
- [x] Verificar equivalencia con Flask API
- [x] Crear README.md completo
- [x] Crear Makefile
- [x] Crear .env.example

### 🟡 SEMANA 2: Seguridad Crítica (En Progreso)

**LUNES - MARTES: Variables de Entorno y Cifrado**
- [x] Mover todas las claves a `.env` (no hardcodear)
- [x] Implementar AES-256-GCM con HMAC
- [x] Implementar key rotation automática (pending)
- [x] Forzar generación de JWT_SECRET_KEY
- [x] Crear app/utils/encryption.py
- [x] Crear app/utils/auth.py
- [x] Crear app/utils/security.py (CSP, headers)

**MIÉRCOLES: Rate Limiting y Validación**
- [x] Implementar slowapi para rate limiting
- [x] Validación de inputs con Pydantic v2
- [ ] ⏳ Sanitización de HTML (bleach)
- [x] CORS whitelist (no wildcard)
- [ ] ⏳ Implementar rate limiting por endpoint

**JUEVES - VIERNES: Seguridad Avanzada**
- [ ] ⏳ Implementar refresh tokens
- [ ] ⏳ Implementar password reset con tokens
- [ ] ⏳ Implementar email verification
- [ ] ⏳ Implementar 2FA (Two-Factor Authentication)
- [ ] ⏳ Implementar IP whitelisting (opcional)

---

## 📅 FASE 2: FRONTEND TYPESCRIPT (Semana 3-4)

### ⏳ SEMANA 3: Setup TypeScript

**LUNES - MARTES: Migración**
- [ ] Crear estructura frontend-ts/
- [ ] npm create vite@latest . --template react-ts
- [ ] Configurar TypeScript (tsconfig.json)
- [ ] Instalar dependencias principales:
  - [ ] zustand (estado global)
  - [ ] axios (HTTP client)
  - [ ] lucide-react (iconos)
  - [ ] react-router-dom (routing)
  - [ ] tailwindcss (estilos)
- [ ] Configurar Tailwind CSS v4
- [ ] Configurar ESLint + Prettier

**MIÉRCOLES - JUEVES: Type Definitions**
- [ ] Definir interfaces para todas las entidades:
  - [ ] User, Lead, Plugin
  - [ ] Transaction, Notification, Activity
- [ ] Tipar toda la API client (services/api.ts)
- [ ] Tipar componentes existentes
- [ ] Eliminar tipos `any`
- [ ] Crear src/types/index.ts con todas las interfaces

**VIERNES: Validación**
- [ ] Tests de TypeScript (tsc --noEmit)
- [ ] Verificar build sin errores (npm run build)
- [ ] Performance benchmarks
- [ ] Linting con ESLint

### ⏳ SEMANA 4: Descomposición y Zustand

**LUNES - MARTES: Descomponer App.jsx**
- [ ] Crear src/components/features/Leads/
  - [ ] LeadsList.tsx
  - [ ] LeadCard.tsx
  - [ ] FiltersPanel.tsx
  - [ ] Pagination.tsx
- [ ] Crear src/components/features/Detail/
  - [ ] BusinessDetail.tsx
  - [ ] HeroSection.tsx
  - [ ] TabsNavigation.tsx
  - [ ] DiagnosticsTab.tsx
  - [ ] ProjectTab.tsx
  - [ ] ManagementTab.tsx
  - [ ] OutreachTab.tsx
  - [ ] ReviewsTab.tsx
  - [ ] CompetitorsTab.tsx
  - [ ] DetailsTab.tsx
- [ ] Crear src/components/features/Dashboard/
  - [ ] Dashboard.tsx
  - [ ] MetricsGrid.tsx
  - [ ] ActivityFeed.tsx
- [ ] Crear src/components/layouts/Sidebar/
  - [ ] Sidebar.tsx
  - [ ] SidebarMenuItem.tsx

**MIÉRCOLES: Implementar Zustand**
- [ ] Crear src/stores/useAppStore.ts
  - [ ] Estado de leads
  - [ ] Estado de filtros
  - [ ] Estado de UI
  - [ ] Acciones (setters, update, etc.)
- [ ] Migrar estado de App.jsx a store
- [ ] Eliminar props drilling
- [ ] Implementar persistencia en localStorage (opcional)

**JUEVES - VIERNES: React Router**
- [ ] Implementar rutas para todas las vistas
  - [ ] / → Dashboard
  - [ ] /leads → LeadsList
  - [ ] /leads/:id → BusinessDetail
  - [ ] /vault → Vault
  - [ ] /marketplace → Marketplace
  - [ ] /settings → Settings
  - [ ] /plugins → Plugins
  - [ ] /plugins/seo → SEOWorkspace
- [ ] Habilitar deep linking
- [ ] Manejo de 404
- [ ] Lazy loading de componentes (React.lazy)
- [ ] Implementar skeleton loaders

---

## 📅 FASE 3: POSTGRESQL + REDIS (Semana 5-6)

### ⏳ SEMANA 5: PostgreSQL y Migraciones

**LUNES: Setup PostgreSQL**
- [ ] Crear docker-compose.yml con servicio postgres
  - [ ] PostgreSQL 15-alpine
  - [ ] Volumenes persistentes
  - [ ] Environment variables
- [ ] Configurar DATABASE_URL en .env
- [ ] Configurar connection pooling en config.py
- [ ] Test de conexión a PostgreSQL

**MARTES: Alembic Setup**
- [ ] Inicializar Alembic: `alembic init alembic`
- [ ] Configurar alembic.ini
- [ ] Crear primera migración: `alembic revision --autogenerate -m "Initial migration"`
- [ ] Revisar scripts de migración generados
- [ ] Aplicar migración: `alembic upgrade head`

**MIÉRCOLES - JUEVES: Migrar Datos**
- [ ] Script de migración SQLite → PostgreSQL
- [ ] Exportar datos de SQLite
- [ ] Transformar datos a formato PostgreSQL
- [ ] Importar datos a PostgreSQL
- [ ] Validar integridad de datos
- [ ] Backups antes y después

**VIERNES: Performance**
- [ ] Crear índices explícitos:
  - [ ] idx_prospecto_ciudad
  - [ ] idx_prospecto_categoria
  - [ ] idx_prospecto_score
  - [ ] idx_prospecto_coords (GiST para geoespacial)
- [ ] Configurar connection pooling
- [ ] Optimizar queries con EXPLAIN ANALYZE
- [ ] Implementar database health check

### ⏳ SEMANA 6: Redis y Celery

**LUNES: Setup Redis**
- [ ] Crear servicio redis en docker-compose.yml
  - [ ] Redis 7-alpine
  - [ ] Volumenes persistentes
  - [ ] Configuración de memoria
- [ ] Configurar REDIS_URL en .env
- [ ] Test de conexión a Redis

**MARTES: Implementar Caché**
- [ ] Crear app/utils/cache.py
- [ ] Implementar decorator `@cache_result(ttl=...)`
- [ ] Integrar caché en endpoints de leads (GET /leads)
- [ ] Integrar caché en endpoints de plugins (GET /plugins)
- [ ] Implementar invalidación de caché en POST/PUT/DELETE
- [ ] Configurar TTL por tipo de dato

**MIÉRCOLES - JUEVES: Celery Setup**
- [ ] Crear app/celery_app.py
- [ ] Configurar Celery con Redis como broker
- [ ] Crear tareas async:
  - [ ] audit_lead_async (SEO audit)
  - [ ] generate_pdf_report (PDF generation)
  - [ ] send_email_notification (email)
  - [ ] analyze_lead_with_ai (AI analysis)
- [ ] Migrar auditorías SEO a tareas async
- [ ] Migrar llamadas IA a tareas async
- [ ] Implementar retry con exponential backoff

**VIERNES: Integración**
- [ ] Integrar Flower (monitoreo de Celery)
- [ ] Configurar health checks para Celery
- [ ] Monitorear tareas con Flower UI
- [ ] Documentar flujo de tareas async
- [ ] Tests de integración con Celery

---

## 📅 FASE 4: DOCKER + MONITOREO (Semana 7)

### ⏳ SEMANA 7: Dockerización Completa

**LUNES: Dockerfiles**
- [ ] Crear Dockerfile para backend
  - [ ] Base image: python:3.12-slim
  - [ ] Install Poetry
  - [ ] Copy pyproject.toml
  - [ ] Install dependencies
  - [ ] Copy source code
  - [ ] CMD: uvicorn app.main:app
- [ ] Crear Dockerfile para frontend
  - [ ] Base image: node:20-alpine
  - [ ] Install dependencies
  - [ ] Build for production
  - [ ] Serve with nginx
- [ ] Crear Dockerfile para baker_tool (si aplica)

**MARTES: Docker Compose**
- [ ] Crear docker-compose.yml con todos los servicios:
  - [ ] frontend
  - [ ] backend
  - [ ] postgres
  - [ ] redis
  - [ ] celery
  - [ ] flower
  - [ ] prometheus
  - [ ] grafana
- [ ] Configurar volumes:
  - [ ] postgres_data
  - [ ] redis_data
  - [ ] grafana_data
- [ ] Configurar networks:
  - [ ] crm_network (bridge)
- [ ] Configurar environment variables
- [ ] Test de levantamiento: `docker-compose up -d`

**MIÉRCOLES - JUEVES: Monitoreo**
- [ ] Implementar Prometheus metrics
  - [ ] Crear app/metrics.py
  - [ ] Request count (http_requests_total)
  - [ ] Request duration (http_request_duration_seconds)
  - [ ] Database query duration (db_query_duration_seconds)
  - [ ] Celery task count (celery_tasks_total)
- [ ] Configurar prometheus.yml
  - [ ] Scrape targets: backend, celery
  - [ ] Scrape interval: 15s
- [ ] Configurar Grafana
  - [ ] Datasource: Prometheus
  - [ ] Dashboards:
    - [ ] API Overview
    - [ ] Database Performance
    - [ ] Celery Tasks
    - [ ] System Resources
- [ ] Configurar alerts (opcional)

**VIERNES: Validación**
- [ ] Levantar todo el stack: `docker-compose up`
- [ ] Health checks para cada servicio
- [ ] Logs centralizados (docker-compose logs)
- [ ] Testing de integración end-to-end
- [ ] Documentación de deployment

---

## 📅 FASE 5: TESTING + CI/CD (Semana 8)

### ⏳ SEMANA 8: Suite de Tests

**LUNES - MARTES: Backend Tests**
- [ ] Expandir unit tests para routers (80% coverage mínimo)
  - [ ] test_auth.py (completo)
  - [ ] test_leads.py
  - [ ] test_plugins.py
  - [ ] test_settings.py
- [ ] Tests de integración:
  - [ ] test_integration_flow.py (registro → login → comprar lead)
  - [ ] test_database_queries.py
  - [ ] test_cache.py
  - [ ] test_celery_tasks.py
- [ ] Tests de seguridad:
  - [ ] test_rate_limiting.py
  - [ ] test_encryption.py
  - [ ] test_auth_errors.py

**MIÉRCOLES - JUEVES: Frontend Tests**
- [ ] Configurar Vitest + Testing Library
- [ ] Tests de componentes:
  - [ ] LeadCard.test.tsx
  - [ ] LeadsList.test.tsx
  - [ ] Dashboard.test.tsx
  - [ ] FiltersPanel.test.tsx
  - [ ] Sidebar.test.tsx
- [ ] Tests de integración:
  - [ ] test_api_client.ts
  - [ ] test_auth_flow.ts
  - [ ] test_leads_flow.ts
- [ ] Tests E2E con Playwright:
  - [ ] test_e2e_login.spec.ts
  - [ ] test_e2e_leads.spec.ts
  - [ ] test_e2e_purchases.spec.ts

**VIERNES: CI/CD Setup**
- [ ] Configurar GitHub Actions workflow
  - [ ] Trigger: push, pull_request
  - [ ] Job: Test Backend
    - [ ] Checkout code
    - [ ] Setup Python
    - [ ] Install dependencies (Poetry)
    - [ ] Run tests (pytest)
    - [ ] Run linting (ruff, black)
    - [ ] Run type checking (mypy)
  - [ ] Job: Test Frontend
    - [ ] Checkout code
    - [ ] Setup Node.js
    - [ ] Install dependencies (npm install)
    - [ ] Run tests (vitest)
    - [ ] Run linting (ESLint)
    - [ ] Build frontend (npm run build)
  - [ ] Job: Docker Build
    - [ ] Build Docker images
    - [ ] Push to registry (opcional)
- [ ] Configurar pre-commit hooks:
  - [ ] Husky
  - [ ] lint-staged
  - [ ] commitlint

---

## 📅 FASE 6: EXPANSIÓN COMPLETA (Semana 9-12)

### ⏳ SEMANA 9-10: Funcionalidades Faltantes del Diseño

**LUNES - MARTES (Sem 9): CRUD Completo**
- [ ] Crear negocio manual (modal form)
  - [ ] Backend: POST /leads con validación completa
  - [ ] Frontend: CreateLeadModal.tsx
- [ ] Editar negocio
  - [ ] Backend: PUT /leads/:id
  - [ ] Frontend: EditLeadModal.tsx
- [ ] Eliminar negocio (con confirmación)
  - [ ] Backend: DELETE /leads/:id
  - [ ] Frontend: ConfirmDialog.tsx
- [ ] Selección múltiple de leads
  - [ ] Frontend: Checkbox en LeadCard
  - [ ] Frontend: BulkActions.tsx
  - [ ] Backend: DELETE /leads (bulk)

**MIÉRCOLES - JUEVES (Sem 9): Pipeline CRM**
- [ ] Implementar estados de pipeline:
  - [ ] Nuevo → Contactado → Reunión → Ganado/Perdido
  - [ ] Backend: PATCH /leads/:id/estado_crm
  - [ ] Frontend: PipelineView.tsx
- [ ] Notas de CRM por lead
  - [ ] Backend: POST/GET /leads/:id/notas
  - [ ] Frontend: NotesPanel.tsx
  - [ ] Categorías de notas
- [ ] Historial de cambios
  - [ ] Backend: GET /leads/:id/historial
  - [ ] Frontend: ActivityTimeline.tsx

**VIERNES (Sem 9): Exportación**
- [ ] Implementar exportación de datos
  - [ ] Backend: GET /export?format=csv|excel|json
  - [ ] Frontend: ExportButton.tsx
- [ ] Implementar importación de datos
  - [ ] Backend: POST /import
  - [ ] Frontend: ImportWizard.tsx (mejorado)

**LUNES - MARTES (Sem 10): Funcionalidades Avanzadas**
- [ ] Generación de PDFs
  - [ ] Backend: Celery task para generar PDFs
  - [ ] Librerías: reportlab / pdfkit
  - [ ] Frontend: DownloadPDFButton.tsx
- [ ] Badge ADS en tarjetas
  - [ ] Backend: Campo is_spending_on_ads
  - [ ] Frontend: Badge en LeadCard
- [ ] Indicador de historial de cambios
  - [ ] Backend: Campo updated_at
  - [ ] Frontend: Icono de historial
- [ ] Filtros avanzados
  - [ ] Frontend: AdvancedFilters.tsx
  - [ ] Filtros: sector, ubicación, CRM pipeline
  - [ ] Filtros combinados con AND/OR

**MIÉRCOLES - JUEVES (Sem 10): Integración Plugins**
- [ ] Sistema de versionado de plugins
  - [ ] Backend: Campo version en Plugin model
  - [ ] API: GET /plugins/versions
- [ ] Sandboxing de plugins (opcional)
  - [ ] Investigar: pluginpanda / importlib
- [ ] API documentation para developers
  - [ ] Crear docs/plugins/developers.md
  - [ ] Ejemplos de plugins
- [ ] Crear 2 plugins nuevos:
  - [ ] Outreach Pro (emails personalizados)
  - [ ] Analytics (dashboard de métricas)

### ⏳ SEMANA 11: UX/UI Mejorada

**LUNES - MARTES: Componentes UI Reutilizables**
- [ ] Crear src/components/ui/:
  - [ ] Button.tsx (primary, secondary, danger)
  - [ ] Input.tsx (text, number, date)
  - [ ] Select.tsx (dropdown)
  - [ ] Modal.tsx (reusable modal)
  - [ ] Toast.tsx (notifications)
  - [ ] Badge.tsx (status indicators)
  - [ ] Card.tsx (content card)
  - [ ] Table.tsx (data table)
- [ ] Implementar Storybook para documentar componentes
- [ ] Tests de componentes (visual regression)

**MIÉRCOLES - JUEVES: Feedback y Loading States**
- [ ] Implementar skeleton loaders:
  - [ ] LeadCardSkeleton.tsx
  - [ ] DashboardSkeleton.tsx
  - [ ] DetailSkeleton.tsx
- [ ] Implementar optimistic updates:
  - [ ] Actualizar UI antes de respuesta del servidor
  - [ ] Rollback si hay error
- [ ] Implementar toast notifications:
  - [ ] Librería: sonner / react-hot-toast
  - [ ] Integrar con todos los actions
- [ ] Implementar Error Boundaries:
  - [ ] ErrorBoundary.tsx
  - [ ] Fallback UI

**VIERNES: Accesibilidad**
- [ ] Agregar ARIA labels completos
  - [ ] aria-label en botones sin texto
  - [ ] aria-describedby en formularios
- [ ] Implementar keyboard navigation
  - [ ] Tab index
  - [ ] Focus management en modales
  - [ ] Atajos de teclado
- [ ] Screen reader announcements
  - [ ] Live regions para updates dinámicos
- [ ] WCAG 2.1 AA compliance

### ⏳ SEMANA 12: Funcionalidades Avanzadas + Polish

**LUNES - MARTES: Funcionalidades Avanzadas**
- [ ] Notificaciones en tiempo real
  - [ ] Backend: WebSocket endpoints (FastAPI WebSocket)
  - [ ] Frontend: WebSocket client
  - [ ] Eventos: lead_imported, notification, task_completed
- [ ] Dashboard con métricas clicables
  - [ ] Al clicar métrica, filtrar lista de leads
  - [ ] Animaciones de transición
- [ ] Búsqueda avanzada
  - [ ] Filtros combinados con AND/OR
  - [ ] Búsqueda por múltiples campos
  - [ ] Guardar búsquedas frecuentes
- [ ] Modo oscuro
  - [ ] Implementar Tailwind dark mode
  - [ ] Persistir preferencia en localStorage
  - [ ] Toggle en Settings

**MIÉRCOLES - JUEVES: Plugins Avanzados**
- [ ] Sistema de prompts versionados
  - [ ] Backend: Version field en SEOPrompt
  - [ ] API: GET/Prompts/versions
- [ ] Validación de respuesta JSON de IA
  - [ ] Retry con parsing alternativo
  - [ ] Fallback a respuesta cruda
- [ ] Retry strategy con exponential backoff
  - [ ] Configurar en Celery
  - [ ] Max retries: 3
- [ ] Fallback providers (OpenAI, Anthropic)
  - [ ] Implementar strategy pattern
  - [ ] Configurar en app/config.py

**VIERNES: Documentación y Deploy**
- [ ] Documentación de API completa
  - [ ] OpenAPI/Swagger (automático con FastAPI)
  - [ ] Documentar todos los endpoints
  - [ ] Agregar ejemplos de request/response
- [ ] README actualizado
  - [ ] Stack tecnológico
  - [ ] Instrucciones de instalación
  - [ ] Guía de desarrollo
- [ ] Guía de setup para developers
  - [ ] Requisitos previos
  - [ ] Pasos de configuración
  - [ ] Troubleshooting común
- [ ] Preparación para producción
  - [ ] Environment checklist
  - [ ] Backup plan
  - [ ] Monitoring setup
  - [ ] Deployment procedure

---

## 🎯 DELIVERABLES FINALES

### ✅ Stack Modernizado
- [ ] Backend: FastAPI + SQLAlchemy 2.0 + Pydantic v2
- [ ] Frontend: React 19 + TypeScript + Vite 5
- [ ] Database: PostgreSQL 15 + Alembic migrations
- [ ] Cache/Queues: Redis 7 + Celery 5
- [ ] Infrastructure: Docker + docker-compose
- [ ] Monitoring: Prometheus + Grafana

### ✅ Funcionalidades 100% Completas
- [ ] CRUD completo de negocios
- [ ] Pipeline CRM completo
- [ ] Selección múltiple
- [ ] Exportación (CSV/Excel/JSON)
- [ ] PDF generation
- [ ] Notificaciones en tiempo real
- [ ] Modo oscuro
- [ ] Dashboard interactivo
- [ ] Sistema de plugins robusto

### ✅ Calidad
- [ ] Suite de tests completa (80% coverage)
- [ ] CI/CD automatizado
- [ ] Security hardened
- [ ] Performance optimizado
- [ ] Accessibility compliant (WCAG 2.1 AA)
- [ ] Documentación completa

---

## 📞 Cómo Continuar

Si el contexto se agota o necesitas reanudar el proyecto:

1. **Lee DEVELOPMENT_GUIDE.md** - Guía de continuidad
2. **Revisa este archivo** - Ver progreso actual
3. **Ejecuta el backend** - `cd backend-fastapi && make dev`
4. **Continúa con la siguiente tarea** - Revisa el checklist de tu fase actual

**Para continuar en nueva sesión, di:**
```
"Quiero continuar con el proyecto CRM Leads. Estoy en FASE [X] SEMANA [Y]. Revisa DEVELOPMENT_GUIDE.md y ROADMAP.md para ver el progreso."
```

---

## ✨ ¡Buen trabajo! 🚀

**Fase actual:** FASE 1 - Semana 2 (Seguridad adicional)  
**Próxima tarea:** Implementar token refresh mechanism