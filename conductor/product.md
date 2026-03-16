# Product Guide: MapStack CRM (Ecosistema Modular de Leads)

## Visión General
MapStack CRM es una plataforma robusta e inspirada en la extensibilidad de WordPress para la gestión, enriquecimiento y comercialización de leads de negocios. El sistema actúa como un núcleo (Core) agnóstico a la fuente de datos, gestionando la infraestructura base y la economía de datos, mientras que la lógica especializada se distribuye a través de un ecosistema de plugins (Stack).

## Objetivos Principales
*   **Core Robusto y Agnóstico:** Gestión centralizada de autenticación, roles, monedero de créditos y hooks de extensibilidad. El Core se encarga de la lógica de negocio, no de la extracción.
*   **Ingesta de Datos Universal:** Capacidad nativa para procesar múltiples formatos (CSV, JSON, XLSX) provenientes de diversos proveedores (Scrapers externos como Botasaurus, APIs propias o servicios de terceros), normalizando la información en un esquema unificado. Incluye endpoint dedicado `/api/factory/receive` para la recepción segura de leads pre-procesados.
*   **Gestión Centralizada de Usuarios:** El Administrador tiene control total sobre el ciclo de vida y permisos de Clientes, Ayudantes (Helpers) y otros Admins.
*   **Infraestructura de IA Flexible:** Soporte para APIs (Gemini/OpenAI) y **Gemini CLI**, disponible como un servicio compartido para el núcleo y todos los plugins.

## Roles de Usuario
1.  **Administrador (Admin):** Gestión global de usuarios, configuración del motor de IA, supervisión de marketplaces y liquidaciones financieras.
2.  **Ayudante (Helper):** Transforman "Raw Data" en "Premium Leads" mediante investigación y validación (emails, RRSS, decision-makers).
3.  **Cliente (Buyer):** Usuarios finales que adquieren créditos para comprar snapshots de leads, plugins y actualizaciones.

## Modelo de Datos y Marketplace
*   **Doble Marketplace:** Mercado de Datos (Leads enriquecidos) y Mercado de Funcionalidad (Plugins/Extensions).
*   **Snapshots & Deltas:** El cliente compra una versión fija del lead. Las actualizaciones de datos (vengan del proveedor que vengan) se monetizan como "deltas".
*   **Arquitectura de Datos Adaptable:** Los plugins pueden extender el esquema base del lead con tablas y campos propios para casos de uso específicos.

## Capacidades de Enriquecimiento e IA
*   **Procesamiento LLM (Core Service):** Auditoría de reseñas, análisis de sentimiento y diagnósticos técnicos disponibles para todo el sistema.
*   **Normalización Inteligente:** La IA puede asistir en el mapeo de datos de nuevos proveedores para asegurar que la ingesta sea fluida independientemente del formato original.
