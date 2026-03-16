# Spec: Plugin Infra, Marketplace and Dynamic Settings

## Goal
Eliminar lógica harcodeada del Core y establecer el sistema de configuración dinámica y registro de plugins. Consolidar el Marketplace de leads y la Bóveda (Vault) iniciados en la fase de expansión.

## Functional Requirements
1. **Dynamic Settings**: El panel de ajustes debe guardar y cargar datos reales del backend.
2. **Plugin Registry**: El backend debe permitir registrar plugins y el frontend debe renderizarlos.
3. **Marketplace Logic**: Los leads bloqueados deben persistir su estado de "comprado".
4. **CRM System Plugin**: Implementar una extensión nativa que permita a los clientes gestionar interacciones, notas y estados de venta sobre sus leads comprados.

## Technical Changes
- **Backend**:
  - Implementar CRUD para `AIConfig` y añadir tabla `Settings`.
  - Añadir tabla `InteraccionesProspecto` ligada a `usuario_id` y `prospecto_id`.
- **Frontend**:
  - Refactorizar `App.jsx` para cargar configuraciones desde el servidor en lugar de usar estados locales estáticos.
  - Implementar el formulario real en la vista `settings`.
