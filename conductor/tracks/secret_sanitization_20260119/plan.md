# Implementation Plan: Secret Sanitization and Key Rotation

This plan covers the refactoring of secret management to use environment variables and the immediate rotation of existing keys.

## Phase 1: Infrastructure and Environment Setup
Goal: Prepare the project structure for environment variables and install dependencies.

- [x] Task: Install `python-dotenv` dependency
    - [x] Add `python-dotenv` to `backend/requirements.txt`
    - [x] Run `pip install python-dotenv`
- [x] Task: Configure Git to ignore environment files
    - [x] Add `.env` to `.gitignore` (5b10df2)
- [x] Task: Create environment templates
    - [x] Create `.env.example` with placeholders for `JWT_SECRET_KEY` and `HEX_KEY` (e0e5b83)
- [ ] Task: Conductor - User Manual Verification 'Phase 1: Infrastructure and Environment Setup' (Protocol in workflow.md)

## Phase 2: Refactor Code and Implement Loading Logic
Goal: Update the application to load and use environment variables instead of hardcoded strings.

- [ ] Task: Implement `.env` loading in entry point
    - [ ] Add `from dotenv import load_dotenv` and `load_dotenv()` to `backend/app/main.py`
- [ ] Task: Refactor Authentication secret
    - [ ] Update `backend/app/main.py` to use `os.getenv('JWT_SECRET_KEY')` with a safe fallback for development or a strict error check.
- [ ] Task: Refactor Encryption secret
    - [ ] Update `backend/app/utils/seguridad.py` to use `os.getenv('HEX_KEY')` for the `SECRET_KEY` initialization.
- [ ] Task: Conductor - User Manual Verification 'Phase 2: Refactor Code and Implement Loading Logic' (Protocol in workflow.md)

## Phase 3: Key Rotation and Verification
Goal: Generate new keys and verify the system works with the new configuration.

- [ ] Task: Generate and set new keys
    - [ ] Generate two 32-byte hexadecimal strings for `JWT_SECRET_KEY` and `HEX_KEY`.
    - [ ] Create the local `.env` file with these new values.
- [ ] Task: Verification via Tests
    - [ ] Write a test to ensure the application fails to start if required environment variables are missing.
    - [ ] Verify that existing tests for login and encryption still pass using the new environment configuration.
- [ ] Task: Conductor - User Manual Verification 'Phase 3: Key Rotation and Verification' (Protocol in workflow.md)
