# JobSparks

CV-powered LinkedIn job search platform.

## What This App Does

JobSparks is a full-stack job-finder application that reads your CV, extracts relevant keywords, and uses them to search LinkedIn for matched job postings.

### Public capabilities
- Browse the landing page with feature overview
- Register a new account / sign in
- View IND-recognised job sponsors (Netherlands)

### Authenticated user capabilities (`USER`)
- Manage profile: personal details, LinkedIn URL, profile photo, CV upload
- Manage CV keywords: add, edit, score, extract automatically from uploaded CV
- Search LinkedIn jobs using top-scored CV keywords as automatic query terms
- Filter results by location, date range, title, company, work arrangement, and registered sponsor status
- Save and unsave job listings for later review

### Admin capabilities (`ADMIN`)
- Full user management: create users, update details, update status/roles
- Advanced user search
- Manage uploaded files/assets (browse, upload, download, search)

## Tech Stack

- Frontend: React 19 + TypeScript + Vite (port `3100`)
- Backend: Node.js + Express + Sequelize ORM (port `5100`)
- Database: PostgreSQL (schema `jobsparks`)
- File storage: local filesystem (`./storage`)
- Job search: LinkedIn HTML scraper (no API key required)

## Prerequisites

### Docker path
- Docker Desktop (with Compose)
- PostgreSQL running on host machine

### Non-Docker path
- Node.js `>=24.12.0`
- npm
- PostgreSQL

## Environment Setup

1. Backend env:
   - Copy `.env.example` to `.env`
   - Update `PG_DB_PASSWORD` and other values if needed
2. Frontend env:
   - Ensure `frontend/.env` exists with:
     ```
     VITE_BACKEND_BASE_URL=http://localhost:5100
     ```

## Run With Docker

1. Prepare env files: `.env` (backend) and `frontend/.env` (frontend)
2. Start all services:
   ```
   docker compose up -d --build
   ```
   or
   ```
   sh docker-start.sh
   ```
3. Open app:
   - Frontend: `http://localhost:3100`
   - Backend health: `http://localhost:5100/health`
4. Stop:
   ```
   docker compose down --remove-orphans
   ```
   or
   ```
   sh docker-stop.sh
   ```
5. Destroy all project containers:
   ```
   sh docker-destroy.sh
   ```

**Notes:**
- Docker Compose runs `backend` and `frontend`.
- Backend in Docker connects to PostgreSQL via `host.docker.internal`, so PostgreSQL must be running on your host machine.
- Selective service start: `sh docker-start.sh --service=backend`

## Run Without Docker

### 1) Install dependencies

From project root:

```bash
npm install
cd frontend
npm install
cd ..
```

### 2) Configure PostgreSQL

Create the database and schema. Sequelize does **not** auto-create tables — you must create them manually before starting the server. The table schemas are defined in `CLAUDE.md`.

### 3) Start backend

```bash
npm run dev
```

Backend runs at `http://localhost:5100`.

### 4) Start frontend

In a separate terminal:

```bash
cd frontend
npm run dev
```

Frontend runs at `http://localhost:3100`.

## Seed Demo Data (Optional)

With backend running and DB configured:

```bash
npm run data:import
```

Creates default admin and sample users:
- Admin: `admin@jobsparks.org` / `admin`
- Users: `user1@jobsparks.org` / `user1` (same pattern for user2, user3)

To wipe seeded data:

```bash
npm run data:destroy
```

## API Base

- Base URL: `http://localhost:5100/api/v1`
- Route groups: `auth`, `users`, `files`, `reference-data`, `cv`, `jobs`
- Health check: `GET http://localhost:5100/health`

## Useful Scripts

From root:
- `npm run dev` — start backend with nodemon
- `npm run start` — start backend with node
- `npm run data:import` — seed demo data
- `npm run data:destroy` — destroy seeded data

From `frontend/`:
- `npm run dev` — start Vite dev server
- `npm run build` — production build
- `npm run preview` — preview build
