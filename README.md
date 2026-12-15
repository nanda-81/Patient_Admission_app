# Patient Admission Management App

A web application for hospital front-desk and ward staff to admit patients, filter and search current records, edit details, discharge patients, and remove entries with confirmation.

Live link: to be added

## Tech Stack

- **Frontend:** React 18 (plain JavaScript), Vite, plain CSS with CSS variables, `lucide-react`
- **Backend:** Python 3.12, FastAPI, Pydantic v2, Uvicorn
- **Database:** SQLAlchemy ORM with SQLite (`backend/data/hospital.db` by default; switchable to PostgreSQL via `DATABASE_URL`)
- **Tests:** pytest, httpx (FastAPI `TestClient`)

## How to Run Locally

### 1. Backend

**Windows (PowerShell):**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python seed.py
uvicorn app.main:app --reload --port 8000
```

**macOS / Linux:**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python seed.py
uvicorn app.main:app --reload --port 8000
```

Running `python seed.py` inserts 14 sample patients only if the `patients` table is empty. To run the backend test suite:

```bash
cd backend
pytest -v
```

### 2. Frontend

**Windows (PowerShell):**
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

**macOS / Linux:**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

## Environment Variables

**Backend (`backend/.env`):**
- `DATABASE_URL` — SQLAlchemy connection string. Defaults to `sqlite:///./data/hospital.db`. Set a PostgreSQL URL (e.g. `postgresql://user:pass@host:5432/dbname` or `postgres://...`) to run on Postgres without changing code.
- `CORS_ORIGINS` — Comma-separated allowed frontend origins. Defaults to `http://localhost:5173`.

**Frontend (`frontend/.env`):**
- `VITE_API_URL` — Backend base URL. Defaults to `http://localhost:8000`.

## Deployment Guide

1. **Database & Backend (e.g., Render or Railway):**
   - Root directory: `backend`
   - Build command: `pip install -r requirements.txt`
   - Start command: `python seed.py && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Environment variables: set `DATABASE_URL` to your PostgreSQL connection string and `CORS_ORIGINS` to your deployed frontend URL (for example `https://your-app.vercel.app`).
2. **Frontend (e.g., Vercel or Netlify):**
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment variable: set `VITE_API_URL` to your deployed backend URL (for example `https://your-api.onrender.com`).

## API Endpoints

- `GET /api/health` — Returns `{"status": "ok"}`
- `GET /api/options` — Returns valid lists for `genders`, `wards`, `departments`, `doctors`, and `statuses`
- `GET /api/patients?ward=&department=&doctor=&search=` — Lists patients sorted newest admission first; filters combine with `AND`, empty params are ignored, `search` is a case-insensitive partial match on name
- `POST /api/patients` — Creates a patient (status defaults to `Admitted`)
- `GET /api/patients/{id}` — Fetches a single patient
- `PUT /api/patients/{id}` — Updates a patient record
- `PATCH /api/patients/{id}/discharge` — Marks a patient as `Discharged`
- `DELETE /api/patients/{id}` — Deletes a patient record

Invalid payloads return HTTP `422` with `{"message": "Validation failed", "errors": {"<field>": "<reason>"}}`. Missing patient IDs return HTTP `404` with `{"message": "Patient not found"}`.

## Validation Rules (Frontend and Backend)

- **Name:** Trimmed, required, letters `A–Z` and single spaces between words only, max 100 characters
- **Age:** Required whole number from `0` to `120` (rejects decimals, text, null, booleans)
- **Gender, Ward, Department, Doctor:** Required, must match an option from `/api/options`
- **Admission Date:** Required, `YYYY-MM-DD`, cannot be after today in `Asia/Kolkata`
- **Status:** `Admitted` or `Discharged` (new patients default to `Admitted`)

## Screenshots

### Desktop (1280px)
![Desktop patient list](docs/screenshots/desktop.png)

### Tablet (768px)
![Tablet stacked cards](docs/screenshots/tablet.png)

### Mobile (375px)
![Mobile stacked cards](docs/screenshots/mobile.png)

### Form Validation Errors
![Add patient form validation errors](docs/screenshots/form-errors.png)

### Delete Confirmation Dialog
![Delete patient confirmation dialog](docs/screenshots/delete-dialog.png)

## Project Structure

```text
patient-admission-app/
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   ├── seed.py
│   ├── app/
│   │   ├── main.py
│   │   ├── db.py
│   │   ├── models.py
│   │   ├── options.py
│   │   ├── routes.py
│   │   └── schemas.py
│   └── tests/
│       └── test_patients.py
├── frontend/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── main.jsx
│       ├── validation.js
│       ├── components/
│       │   ├── DeleteDialog.jsx
│       │   ├── FilterBar.jsx
│       │   ├── Header.jsx
│       │   ├── PatientFormModal.jsx
│       │   ├── PatientList.jsx
│       │   └── Toast.jsx
│       └── styles/
│           ├── app.css
│           ├── global.css
│           └── variables.css
└── docs/
    └── screenshots/
```
