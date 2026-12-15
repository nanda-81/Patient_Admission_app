# Patient Admission Management App

A full-stack web application for hospital front-desk and ward staff to manage patient admissions, ward/department/doctor filtering, name search, edits, discharges, and confirmed deletions.

Live link: https://patient-admission-app-flax.vercel.app

API endpoint: https://patient-admission-api.vercel.app

## Tech Stack

- **Frontend:** React 18 (plain JavaScript), Vite, CSS custom properties, `lucide-react`
- **Backend:** Python 3.12, FastAPI, Pydantic v2, Uvicorn
- **Database:** SQLAlchemy 2 ORM with SQLite (`backend/data/hospital.db` by default; PostgreSQL-ready via `DATABASE_URL` and `psycopg`)
- **Testing:** `pytest`, `httpx` (FastAPI `TestClient`)

## Architecture

```text
Browser (React + Vite)
   │  Client validation (validation.js) + 300ms debounced search
   │  HTTP JSON via fetch (VITE_API_URL)
   ▼
FastAPI Server (uvicorn)
   │  CORS middleware + custom 422/404 JSON handlers (main.py)
   │  Pydantic v2 field validators + Asia/Kolkata date check (schemas.py)
   │  SQLAlchemy ORM queries (routes.py, models.py)
   ▼
Database (SQLite locally / PostgreSQL in production)
```

## Key Features

1. **Admit Patient:** Modal form with inline blur and submit validation; new records default to `Admitted`.
2. **View Patient Directory:** Sorted newest admission first; displays a structured table on desktop (`>= 960px`) and stacked cards on tablet and mobile (`768px`, `375px`).
3. **Combined Filtering:** Filter independently or simultaneously (`AND`) by Ward, Department, and Doctor loaded dynamically from `GET /api/options`.
4. **Debounced Name Search:** Case-insensitive partial match on patient name with 300ms input debounce and a one-click `Clear filters` action.
5. **Edit Patient:** Reuses the admission modal pre-filled with existing details, including `Admitted` / `Discharged` status updates.
6. **Discharge Action:** One-click `Discharge` button per admitted row (`PATCH /api/patients/{id}/discharge`) that updates the status badge and hides the action once discharged.
7. **Confirmed Delete:** Custom keyboard-accessible confirmation dialog (`Esc` and `Cancel` close without changes).
8. **Resilient UI States:** Skeleton loader, error screen with `Retry`, and distinct empty states for an empty registry vs. zero filter matches.

## Local Setup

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

`python seed.py` inserts 14 sample records across all 6 wards only when the `patients` table is empty and never runs on import.

Run the automated backend test suite (`30` tests):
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

Open `http://localhost:5173`. To build the production bundle:
```bash
cd frontend
npm run build
```

## Environment Variables

**Backend (`backend/.env`):**
- `DATABASE_URL` — SQLAlchemy URL. Defaults to `sqlite:///./data/hospital.db`. Accepts `postgresql://...` or `postgres://...` (automatically normalized to `postgresql+psycopg://`).
- `CORS_ORIGINS` — Comma-separated allowed origins. Defaults to `http://localhost:5173`.

**Frontend (`frontend/.env`):**
- `VITE_API_URL` — Backend API base URL. Defaults to `http://localhost:8000`.

## Deployment (Backend + Postgres + Frontend)

To persist data across server restarts in cloud hosting, connect a PostgreSQL database instead of an ephemeral container filesystem:

1. **PostgreSQL Database (Render Postgres, Neon, or Supabase):** Copy the connection string.
2. **Backend Web Service (Render or Railway):**
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `python seed.py && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Environment Variables:**
     - `DATABASE_URL=<your-postgres-url>`
     - `CORS_ORIGINS=https://<your-frontend-domain>`
3. **Frontend Static Site (Vercel or Netlify):**
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variable:**
     - `VITE_API_URL=https://<your-backend-domain>`

## API Contract

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Service health check | `200` |
| `GET` | `/api/options` | Allowed genders, wards, departments, doctors, statuses | `200` |
| `GET` | `/api/patients` | List/filter (`ward`, `department`, `doctor`, `search`) | `200` |
| `POST` | `/api/patients` | Admit a new patient (defaults status to `Admitted`) | `201`, `422` |
| `GET` | `/api/patients/{id}` | Get one patient by ID | `200`, `404` |
| `PUT` | `/api/patients/{id}` | Update all patient fields | `200`, `404`, `422` |
| `PATCH` | `/api/patients/{id}/discharge` | Mark patient as `Discharged` | `200`, `404` |
| `DELETE` | `/api/patients/{id}` | Delete a patient record | `200`, `404` |

Validation error response (`422`):
```json
{
  "message": "Validation failed",
  "errors": {
    "name": "Name can only contain letters and spaces",
    "age": "Age must be between 0 and 120"
  }
}
```

Missing record response (`404`):
```json
{
  "message": "Patient not found"
}
```

## Validation Rules (Frontend and Backend)

| Field | Rule |
| --- | --- |
| `name` | Trimmed, required, letters `A-Z` and single spaces between words only, max 100 chars |
| `age` | Required whole integer `0` to `120` (rejects decimals, text, null, booleans) |
| `gender`, `ward`, `department`, `doctor` | Required, must exactly match an option from `GET /api/options` |
| `admission_date` | Required, `YYYY-MM-DD`, valid calendar date, not after today in `Asia/Kolkata` |
| `status` | `Admitted` or `Discharged` (new patients default to `Admitted`) |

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
