# Community Hub

Community Hub is organized as a Next.js frontend in `frontend/`, a FastAPI
backend in `backend/`, and a PostgreSQL database.

## Run with Docker Compose

Install Docker Desktop, then from the project root run:

```bash
docker compose up --build
```

- Frontend: <http://localhost:3000>
- FastAPI docs: <http://localhost:8000/docs>
- API and database health: <http://localhost:8000/api/health>
- PostgreSQL: `localhost:5432` (`community_hub` / `community_hub`)

The database health endpoint executes a query against PostgreSQL and returns
HTTP 503 if the database is unavailable. PostgreSQL data is kept in the
`postgres_data` Docker volume.

## Run services locally

Start PostgreSQL first (Docker Compose can provide only the database with
`docker compose up db -d`). Then open separate terminals:

```bash
# Terminal 1: FastAPI
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
Copy-Item .env.example .env  # PowerShell; on macOS/Linux: cp .env.example .env
uvicorn app.main:app --reload
```

```bash
# Terminal 2: Next.js frontend (from the project root)
cd frontend
npm install
Copy-Item .env.local.example .env.local  # PowerShell; on macOS/Linux: cp .env.local.example .env.local
npm run dev
```

Open <http://localhost:3000> to view the Community Hub homepage.

## Configuration

- `backend/.env`: `DATABASE_URL` and comma-separated `FRONTEND_ORIGINS`.
- `frontend/.env.local`: browser-visible `NEXT_PUBLIC_API_URL`.
- Compose uses development credentials for local use only. Set secure
  credentials before deploying to a shared or production environment.
