# Specification: Secret Sanitization and Key Rotation

**Track ID:** `secret_sanitization_20260119`
**Type:** Refactor / Security
**Status:** Draft

## 1. Overview
The current implementation of MapStack CRM contains hardcoded sensitive information (JWT secrets and AES keys) directly in the source code. This track aims to move these secrets to environment variables using `python-dotenv` and rotate them immediately to secure the system.

## 2. Functional Requirements
- **Environment Management:** Integrate `python-dotenv` into the Flask application.
- **Secret Migration:** Move `JWT_SECRET_KEY` (from `main.py`) and `HEX_KEY` (from `seguridad.py`) to a local `.env` file.
- **Key Rotation:** Generate new, cryptographically secure random values for both keys.
- **Infrastructure Safety:**
    - Update `.gitignore` to ensure `.env` is never committed.
    - Create a `.env.example` template with empty values for documentation.
- **Code Refactoring:** Replace all hardcoded string literals with `os.getenv()` calls.

## 3. Non-Functional Requirements
- **Security:** Zero secrets should remain in the codebase.
- **Stability:** The application must validate the presence of these required environment variables at startup.

## 4. Acceptance Criteria
- [ ] The `.env` file exists locally but is ignored by Git (`git check-ignore .env` returns the file).
- [ ] A `.env.example` file is present in the repository root.
- [ ] `backend/app/main.py` uses `os.getenv('JWT_SECRET_KEY')`.
- [ ] `backend/app/utils/seguridad.py` uses `os.getenv('HEX_KEY')`.
- [ ] The application starts successfully and handles authentication/encryption using the new keys.
- [ ] Hardcoded legacy keys are completely removed from the history of modified files (in the current working tree).

## 5. Out of Scope
- Data migration: Existing encrypted data in the database will become unreadable due to the chosen destructive rotation strategy.
- Advanced secret management (e.g., HashiCorp Vault, AWS Secrets Manager).
