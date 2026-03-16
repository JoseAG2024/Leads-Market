# Plan: Ecosistema "La Panadería" (Core + Plugins)

## Phase 1: El Puente de Reparto (API de Comunicación) [COMPLETADA]
- [x] Task: Definir `estado_enriquecimiento` en el modelo `Prospecto` (da86ea2)
- [x] Task: Crear endpoint `/api/factory/receive` para ingesta externa segura (441aeab)
- [x] Task: Conductor - User Manual Verification 'Phase 1: El Puente de Reparto' (Verificado manualmente por usuario)

## Phase 2: La Estantería de Especialidades (Arquitectura de Plugins) [COMPLETADA]
- [x] Task: Implementar `DataHook` para que los plugins procesen leads al ser importados (1f48f58)
    - [x] Write Tests (Red)
    - [x] Implement Hook Logic (Green)
- [x] Task: Crear Plugin de ejemplo "Especialidad: Auditoría Técnica" (1f48f58)
    - [x] Write Tests (Red)
    - [x] Implement Plugin Logic & Independent Table (Green)
- [x] Task: Conductor - User Manual Verification 'Phase 2: La Estantería de Especialidades' (Verificado manualmente) [checkpoint: b87f4be]

## Phase 3: El Mostrador Inteligente (UI/UX Extensible) [COMPLETADA]
- [x] Task: Rediseñar Dashboard para mostrar métricas de la Fábrica (b26446e)
    - [x] Write Tests (Red)
    - [x] Implement Frontend Components (Green)
- [x] Task: Vista de Leads como "Vitrina" (Visualización de Toppings/Plugins aplicados) (b26446e)
    - [x] Write Tests (Red)
    - [x] Implement UI Updates (Green)
- [x] Task: Conductor - User Manual Verification 'Phase 3: El Mostrador Inteligente' (Verificado visualmente contra captura) [checkpoint: b26446e]