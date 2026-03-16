# Product Guidelines: MapStack CRM

## 1. Voz y Tono (Voz Dual)
El sistema debe adaptar su comunicación según el perfil de usuario para maximizar la eficiencia y la satisfacción:
*   **Para Administradores y Ayudantes (Helpers):** El tono es **Técnico y Eficiente**. Se prioriza la claridad técnica, el uso de términos precisos y la rapidez en la entrega de información para facilitar la gestión masiva de datos y la resolución de problemas.
*   **Para Clientes (Buyers):** El tono es **Cercano y Colaborativo**. Se busca una comunicación más amigable y orientada al éxito del cliente, guiándolos en el uso de sus créditos y en la adquisición de leads de valor.

## 2. Experiencia de Usuario y Diseño (UI/UX Modular)
*   **Estética Core:** El núcleo de MapStack CRM mantiene un diseño minimalista, limpio y moderno (SaaS Style).
*   **Extensibilidad Visual:** La interfaz está diseñada para ser modular. Los plugins pueden inyectar componentes propios (botones, widgets, secciones) que deben heredar los estilos base del Core para garantizar coherencia visual.
*   **Densidad de Información:** El panel de administración permite cambiar entre vistas espaciosas para análisis y vistas de alta densidad para tareas de enriquecimiento intensivo.

## 3. Localización e Internacionalización (i18n)
*   **Preparación Global:** Aunque el lanzamiento inicial sea en español, el código base debe estar preparado para múltiples idiomas desde el día uno.
*   **Gestión de Traducciones:** Se utiliza un sistema basado en archivos (JSON/YAML) para las cadenas de texto, facilitando el control de versiones y el mantenimiento técnico.

## 4. Configurabilidad y IA
*   **Control de Prompts:** Todos los prompts utilizados por los agentes de enriquecimiento de IA deben ser configurables y editables por el Administrador desde el panel de control, sin necesidad de modificar el código fuente.
*   **Integración de IA:** El sistema permite configurar tanto claves de API externas como la interacción local con Gemini CLI.

## 5. Trazabilidad, Seguridad y Salud del Sistema
*   **Libro Contable (Ledger):** El Core mantiene un registro inmutable y detallado de todas las transacciones financieras (compra de créditos, gasto en leads, liquidaciones a colaboradores).
*   **Logging Técnico:** Se implementa un registro detallado y centralizado de la actividad técnica, permitiendo auditar fallos tanto en el núcleo como en los plugins instalados.
*   **Seguridad de Datos:**
    *   **Aislamiento:** Los plugins operan en un entorno controlado para proteger credenciales globales y datos de otros usuarios.
    *   **Validación de Esquema:** El Core supervisa que los plugins guarden datos coherentes para evitar la degradación de la base de datos.
