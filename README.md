# 💸 Expense Tracker: a full-stack app with React, TypeScript and FastAPI

A full-stack personal finance app. The **React + TypeScript** frontend lets you add, edit, filter and delete expenses and shows your spending in charts. The **FastAPI** backend stores the data and calculates the insights. The two run together with **Docker Compose**, and GitHub Actions tests both sides on every push.

![React](https://img.shields.io/badge/React-18-61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6) ![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688) ![Docker](https://img.shields.io/badge/Docker-compose-2496ED)

## Features
**Frontend** (`frontend/`)
- Dashboard with total, count, average and top category, plus monthly bar and category donut charts (Recharts)
- Expense table with pagination, inline edit and delete confirmation
- Filters by category and date range; the summary and charts update to match
- Form with client-side validation that mirrors the API's rules, and readable server error messages
- Responsive layout, automatic dark mode, keyboard focus styles and accessible labels
- Typed API client in strict TypeScript; tested with Vitest and React Testing Library

**Backend** (`backend/`)
- REST API with full CRUD, filtering, pagination and a `/expenses/summary` insights endpoint
- Exact `Decimal` money handling and strict Pydantic validation
- SQLModel with SQLite by default; any SQLAlchemy database through `DATABASE_URL`
- Auto-generated OpenAPI docs at `/docs`; pytest suite on an isolated in-memory database

## Architecture
```
Browser ──► nginx (frontend container :8080)
              ├── /        → React static build
              └── /api/*   → FastAPI (backend container :8000) → SQLite volume
```
In development, the Vite dev server proxies `/api` to the backend in the same way, so the frontend code never needs CORS settings or hard-coded URLs.

## Run it
**With Docker (one command):**
```bash
docker compose up --build        # → http://localhost:8080
```

**For development (two terminals):**
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
python seed.py                   # optional: 6 months of demo data
fastapi dev app/main.py          # API on :8000, docs on :8000/docs
```
```bash
cd frontend
npm install
npm run dev                      # → http://localhost:5173
```

## Tests
```bash
cd backend && pytest -v
cd frontend && npm test          # Vitest + React Testing Library
cd frontend && npm run build     # strict type-check and production build
```

## Project structure
```
backend/
  app/main.py        routes and business logic
  app/models.py      database tables and request/response schemas
  app/database.py    engine and session dependency
  seed.py            demo data
  tests/
frontend/
  src/api.ts         typed fetch client with error handling
  src/App.tsx        state, data loading and layout
  src/components/    ExpenseForm, ExpenseTable, FilterBar, SummaryPanel
  src/*.test.ts(x)   unit and component tests
  nginx.conf         production static hosting and API proxy
docker-compose.yml
```

## API
| Method | Path | Description |
|---|---|---|
| GET | `/expenses?category=&start=&end=&offset=&limit=` | List or filter expenses, newest first |
| POST | `/expenses` | Create an expense |
| GET / PATCH / DELETE | `/expenses/{id}` | Read, update or delete one expense |
| GET | `/expenses/summary?category=&start=&end=` | Totals, average, per-category and monthly breakdown |
| GET | `/health` | Liveness check |

## Possible next steps
User accounts with JWT authentication · monthly budgets with alerts · CSV import and export · end-to-end tests with Playwright · deploy to Render or Fly.io
