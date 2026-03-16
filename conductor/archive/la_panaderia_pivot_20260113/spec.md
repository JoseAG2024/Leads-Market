# Spec: Ecosistema "La Panadería" (Core + Plugins)

## 1. Visión General
El sistema evoluciona hacia una arquitectura desacoplada donde la "Fábrica de Leads" (Ingesta + IA) opera de forma independiente pero interconectada con el "Core CRM" (La Tienda/Mostrador). Los Plugins actúan como "Especialidades" que añaden valor a los leads base.

## 2. Componentes Arquitectónicos

### A. El Molino (Capa de Ingesta)
- **Función:** Recolectar datos brutos de proveedores externos (Botasaurus, APIs).
- **Autoridad de Identidad:** CRITICAL: El ID único de cada lead (`id_externo`) es generado por la Fábrica, NO por el Core. El Core acepta y registra este ID como la clave de referencia universal.
- **Salida:** Datos normalizados con ID único asignado.

### B. El Horno (Motor de Enriquecimiento Core)
- **Función:** Aplicar lógica de IA básica (Gemini CLI) para validar y calificar leads.
- **Salida:** Leads "horneados" con estatus Premium.

### C. El Reparto (Puente API/DB)
- **Función:** Sincronización entre la factoría y el CRM.
- **Mecanismo:** BD Compartida (inicial) o Webhooks/API Key para despliegues separados.

### D. El Mostrador (Core CRM)
- **Función:** Gestión de clientes, créditos, visualización de leads y activación de plugins.
- **UI:** Dashboard con métricas de la "fábrica" y vitrina de leads.

### E. Las Especialidades (Plugins)
- **Función:** Lógica específica bajo demanda.
- **Extensibilidad:** Los plugins pueden añadir pestañas al detalle del lead mediante el sistema de Hooks ya implementado. 
- **Aislamiento de Datos:** CRITICAL: Los plugins NO deben modificar las tablas del Core. Cada plugin debe gestionar sus propios datos en tablas independientes vinculadas al ID del lead (`id_externo`).

## 3. Especificaciones Técnicas
- **BD:** SQLite (Core). Los plugins mantienen sus propios esquemas y tablas separados del esquema de `Prospecto`.
- **Integración:** Sistema de `PluginRegistry` para registrar transformaciones de datos específicas.
- **IA:** Servicio compartido `AIService` accesible vía API para la fábrica y plugins.
