# Specification: Universal Data Ingestion and Normalization

## Overview
This track implements the core data ingestion engine for MapStack CRM. It enables the system to accept lead data from any source (scrapers, APIs, manual files) in CSV, XLSX, or JSON formats, and normalize them into a unified Core schema while preserving the original raw data for plugin processing.

## Functional Requirements
- **Format Support:** Native parsing of CSV, Excel (.xlsx), and JSON files.
- **Agnostic Mapping:** A dynamic field mapping system that allows users to link source columns (e.g., 'nombre_local') to Core fields (e.g., 'name').
- **Raw Data Preservation:** Every lead must store its original, unmodified source object in a JSON column for future enrichment by plugins.
- **Deduplication:** Basic detection of duplicate leads based on `place_id` or a combination of name and address.
- **Core Schema Fields:**
    - `place_id` (External Unique ID)
    - `name` (Business Name)
    - `website` (Official URL)
    - `phone` (Contact number)
    - `address` (Full address string)
    - `main_category` (Primary business category)
    - `rating` (Numeric score)
    - `reviews_count` (Total number of reviews)

## Technical Requirements
- **Library:** Use `pandas` and `openpyxl` for high-performance data processing in the backend.
- **Storage:** PostgreSQL JSONB for storing raw data and complex fields like coordinates or hours.
- **Frontend UI:** A "Mapping Wizard" using React to guide the user through the column association process.

## Acceptance Criteria
- A user can upload the `all-task-1.xlsx` file.
- The user can map columns manually or use auto-suggestion.
- Leads are successfully saved in the database with their raw data attached.
- Success and error logs are generated for every import operation.
