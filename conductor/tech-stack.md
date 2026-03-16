# Tech Stack: MapStack CRM

## Backend (Core)
*   **Lenguaje:** Python 3.12+
*   **Framework:** Flask (Estructura ligera y modular ideal para arquitectura de plugins).
*   **ORM:** Flask-SQLAlchemy (Gestión de base de datos relacional).
*   **Base de Datos:** PostgreSQL (Soporte robusto para transacciones y escalabilidad).
*   **Procesamiento de Datos:** 
    *   Pandas & Openpyxl: Ingesta y normalización de archivos masivos (CSV, XLSX, JSON).
    *   ReportLab: Generación de reportes PDF detallados para clientes.
*   **IA:** Integración híbrida con APIs externas (Gemini/OpenAI) y soporte para ejecución local mediante Gemini CLI.

## Frontend
*   **Framework:** React 19 (Arquitectura basada en componentes).
*   **Enrutamiento:** React Router 7.
*   **Cliente HTTP:** Axios.
*   **Herramienta de Construcción:** Vite (Entorno de desarrollo rápido y moderno).
*   **Estilo:** CSS Moderno / Tailwind CSS (Sugerido para mantener la modularidad visual).
*   **Pruebas:** Vitest y React Testing Library.
*   **Linting:** ESLint & Prettier (Para asegurar la calidad del código).

## Infraestructura y DevOps
*   **Gestión de Dependencias:** pip (backend/requirements.txt) y npm (frontend/package.json).
*   **Control de Versiones:** Git.
*   **Entorno:** Soporte multiplataforma, incluyendo Termux/Android.
