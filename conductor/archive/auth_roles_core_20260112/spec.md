# Specification: Core Authentication and Role Management

## Overview
This track focuses on building the foundational security layer for MapStack CRM. It establishes the identity system and the hierarchical access control required for the multi-role ecosystem (Admin, Helper, Client).

## Functional Requirements
- **User Identity:** Secure storage of user credentials (hashed passwords).
- **Authentication:** JWT-based login and session management for both Backend (Flask) and Frontend (React).
- **Role System:**
    - **Admin:** Full access to system configuration, user management, and marketplaces.
    - **Helper:** Access to lead enrichment tools and assigned tasks.
    - **Client:** Access to lead purchasing, credit management, and owned snapshots.
- **Authorization:** Middleware in Flask to protect API routes based on roles and Auth Context in React to guard UI routes.

## Non-Functional Requirements
- **Security:** Passwords must be hashed using a strong algorithm (e.g., Bcrypt).
- **Extensibility:** The role system must be easily extendable by plugins.
- **Localization:** Auth error messages must support the i18n system.

## Acceptance Criteria
- A user can register and login.
- Unauthorized users cannot access protected API endpoints.
- Users see different UI elements/routes based on their assigned role.
- All auth actions are logged in the technical logs.
