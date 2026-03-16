# Spec: Data Provider Selection in Import Wizard

## Goal
Permitir al usuario seleccionar el "Proveedor de Datos" (ej. Botasaurus Google Maps, Personalizado) al inicio del proceso de importación. Esto permitirá aplicar pre-configuraciones de mapeo automáticas y mejorar la precisión de la ingesta.

## User Experience
1. El Wizard abre en un nuevo Paso 0: "Seleccionar Origen".
2. Opciones iniciales:
   - **Botasaurus G-Maps**: Mapeo automático de campos como coordinates, is_spending_on_ads, etc.
   - **Personalizado (Manual)**: El usuario mapea todo desde cero.
3. Al seleccionar un proveedor, el mapeo del Paso 2 se pre-llena automáticamente.

## Technical Changes
- **Frontend**: 
  - Actualizar `ImportWizard.jsx` para incluir el paso de selección.
  - Almacenar el `provider_id` seleccionado.
  - Cargar configuraciones de mapeo predefinidas.
- **Backend**:
  - No requiere cambios críticos, ya que el API de `/import` ya acepta un `mapping` dinámico.
