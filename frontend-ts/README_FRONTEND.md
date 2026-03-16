# CRM Leads Ecosystem - Frontend TypeScript

Frontend de la aplicación CRM Leads Ecosystem construido con React 18, TypeScript, Vite y Tailwind CSS v4.

## 🚀 Stack Tecnológico

- **Framework:** React 18.3
- **Lenguaje:** TypeScript 5.6
- **Bundler:** Vite 6
- **Routing:** React Router DOM 6
- **State Management:** Zustand 5
- **HTTP Client:** Axios
- **Estilos:** Tailwind CSS v4
- **Iconos:** Lucide React

## 📁 Estructura del Proyecto

```
frontend-ts/
├── src/
│   ├── components/
│   │   ├── features/       # Componentes de funcionalidades principales
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── LeadsList.tsx
│   │   │   ├── BusinessDetail.tsx
│   │   │   ├── Settings.tsx
│   │   │   ├── Marketplace.tsx
│   │   │   ├── Vault.tsx
│   │   │   ├── Profile.tsx
│   │   │   ├── Recharge.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── ImportWizard.tsx
│   │   └── ui/             # Componentes UI reutilizables
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── Modal.tsx
│   │       ├── Skeleton.tsx
│   │       ├── EmptyState.tsx
│   │       ├── Toast.tsx
│   │       └── FilterModal.tsx
│   ├── hooks/               # Custom hooks
│   │   ├── useApi.ts
│   │   ├── useLeadFilters.ts
│   │   ├── useLeadActions.ts
│   │   ├── useNotifications.ts
│   │   ├── usePlugins.ts
│   │   ├── useLocalStorage.ts
│   │   ├── useDebounce.ts
│   │   └── useWindow.ts
│   ├── stores/              # Zustand stores
│   │   ├── useAppStore.ts
│   │   └── useToastStore.ts
│   ├── services/            # API services
│   │   └── api.ts
│   ├── types/               # TypeScript types
│   │   ├── auth.ts
│   │   ├── lead.ts
│   │   ├── plugin.ts
│   │   └── index.ts
│   ├── App.tsx              # Componente principal
│   ├── main.tsx             # Entry point
│   └── index.css            # Estilos globales
├── public/                  # Archivos estáticos
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── tailwind.config.ts
└── postcss.config.js
```

## 🔧 Instalación

### Requisitos Previos

- Node.js 18+
- npm o yarn

### Pasos de Instalación

1. **Instalar dependencias:**

```bash
npm install
```

2. **Configurar variables de entorno:**

Crea un archivo `.env` en la raíz del proyecto:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

3. **Iniciar servidor de desarrollo:**

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 📦 Scripts Disponibles

```bash
# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Previsualizar build de producción
npm run preview

# Ejecutar linter
npm run lint
```

## 🎨 Componentes Principales

### Authentication
- **Login**: Formulario de inicio de sesión
- **Register**: Formulario de registro

### Main App
- **Dashboard**: Panel de control con estadísticas
- **LeadsList**: Lista de leads con filtros y paginación
- **BusinessDetail**: Vista detallada de un lead

### Features
- **Settings**: Configuración de usuario (notificaciones, seguridad, apariencia)
- **Marketplace**: Mercado de plugins
- **Vault**: Historial de transacciones
- **Profile**: Perfil de usuario
- **Recharge**: Recarga de créditos
- **ImportWizard**: Asistente de importación de leads
- **Sidebar**: Navegación principal

### UI Components
- **Button**: Botón con múltiples variantes
- **Input**: Campo de entrada con validación
- **Modal**: Modal/dialogo reutilizable
- **Skeleton**: Esqueletos de carga
- **EmptyState**: Estado vacío
- **Toast**: Notificaciones toast
- **FilterModal**: Modal de filtros

## 🔌 Custom Hooks

- **useApi**: Hook principal para llamadas a la API
- **useLeadFilters**: Gestión de filtros de leads
- **useLeadActions**: Acciones CRUD sobre leads
- **useNotifications**: Gestión de notificaciones
- **usePlugins**: Gestión de plugins
- **useLocalStorage**: Hook para localStorage
- **useDebounce**: Debouncing de valores y callbacks
- **useWindow**: Hooks para window size y media queries

## 🗂️ State Management

### useAppStore
Store principal de Zustand que gestiona:
- Estado de autenticación
- Leads y filtros
- Plugins activos
- Notificaciones
- Estado UI (sidebar, dark mode, modales)

### useToastStore
Store para notificaciones toast con persistencia.

## 🌙 Modo Oscuro

La aplicación soporta modo oscuro. El tema se guarda en localStorage y se aplica automáticamente.

Para activar el modo oscuro manualmente:

```javascript
const { toggleDarkMode } = useAppStore((state) => state.actions)
toggleDarkMode()
```

## 🎯 Tipos de TypeScript

Los tipos están definidos en `src/types/`:

- **auth.ts**: User, AuthTokens, LoginCredentials, etc.
- **lead.ts**: Lead, LeadCreate, LeadUpdate, LeadFilters, etc.
- **plugin.ts**: Plugin, PluginPurchase, Transaction, etc.

## 🌐 API Endpoints

La aplicación se conecta al backend FastAPI:

- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/registro` - Registro
- `GET /api/v1/leads` - Listar leads
- `POST /api/v1/leads` - Crear lead
- `GET /api/v1/leads/:id` - Obtener lead
- `PUT /api/v1/leads/:id` - Actualizar lead
- `DELETE /api/v1/leads/:id` - Eliminar lead
- `GET /api/v1/plugins` - Listar plugins
- `POST /api/v1/plugins/adquirir/:id` - Comprar plugin
- `GET /api/v1/dashboard/stats` - Estadísticas del dashboard

## 🔐 Autenticación

La aplicación usa JWT tokens con refresh token:

1. Access token (expira en 30 minutos)
2. Refresh token (expira en 7 días)

Los tokens se guardan en localStorage y se renuevan automáticamente cuando el access token expira.

## 🧪 Testing (Futuro)

```bash
# Ejecutar tests
npm run test

# Tests con coverage
npm run test:coverage
```

## 📝 Build de Producción

```bash
# Compilar
npm run build

# El build se genera en la carpeta `dist`
```

## 🐛 Solución de Problemas

### Error: Module not found
Verifica que todas las dependencias estén instaladas:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Error: TypeScript errors
Verifica que el compilador de TypeScript esté configurado correctamente en `tsconfig.json`

### Error: Tailwind no funciona
Asegúrate de que `postcss.config.js` tenga la configuración correcta para Tailwind v4

## 📄 Licencia

Copyright (c) 2026 CRM Leads Ecosystem
