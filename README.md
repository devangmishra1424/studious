# Studious

A full-stack student productivity platform that unifies planning, execution, reflection, and progress tracking in one workspace.

Studious combines tasks, goals, habits, focus sessions, calendar scheduling, diary journaling, finance tracking, analytics, and AI-assisted suggestions into a single system designed for daily consistency and long-term growth.

---

## Why Studious

Most productivity apps solve one slice of student life. Studious is built to connect all slices:

- **Plan better** with structured tasks, goals, and calendar events
- **Execute consistently** with habit and focus systems
- **Reflect intelligently** with diary and analytics views
- **Adapt faster** with context-driven suggestions

The result is a practical "student operating system" rather than a disconnected set of tools.

---

## Architecture

### Frontend
- Next.js (App Router), React, TypeScript
- Tailwind CSS and Framer Motion
- Zod-based validation
- API client layer for backend communication

### Backend
- FastAPI with modular REST endpoints
- Pydantic request models
- CORS-enabled local frontend integration
- Local JSON persistence fallback via middleware auto-save

### Data Layer
- Designed for Supabase integration
- Current development-safe persistence in `backend/database.json`

---

## Project Structure

```text
Studious/
├─ frontend/                     # Next.js app
│  ├─ app/                       # Routes: dashboard, tasks, habits, etc.
│  ├─ components/                # Reusable UI components/forms
│  └─ lib/                       # API clients, auth context, validation
├─ backend/                      # FastAPI service
│  ├─ main.py                    # Core API server
│  ├─ verify_db.py               # Supabase connectivity helper
│  └─ database.json              # Local persistence file
└─ .github/workflows/            # CI/CD pipeline for frontend deploy
```

---

## Features

- Dashboard aggregation endpoint for one-shot state summary
- Task management with priorities, buckets, due context
- Habit tracking with logs and streak logic
- Goals and key-results flow
- Calendar events with overlap warnings
- Focus session start/end logging
- Diary entries with mood/energy metadata
- Finance envelopes and transaction tracking
- AI suggestion endpoint (rule-driven, LLM-ready design)

---

## Local Development

## 1) Clone

```bash
git clone https://github.com/devangmishra1424/studious.git
cd studious
```

## 2) Start backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install fastapi uvicorn python-dotenv supabase postgrest httpx
python main.py
```

Backend runs on `http://localhost:8000`.

## 3) Start frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`.

---

## Environment Variables

Create local environment files:

- `frontend/.env` (or `.env.local`)
- `backend/.env`

Typical variables used:

```env
# frontend
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# backend
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_service_or_anon_key
```

Never commit real keys. `.gitignore` is configured to keep secrets local.

---

## CI/CD (GitHub Actions -> Vercel)

This repository includes a production pipeline for the frontend:

- Workflow file: `.github/workflows/frontend-ci-cd.yml`
- Triggers:
  - Push to `main` affecting `frontend/**`
  - Pull requests targeting `main` affecting `frontend/**`
- Stages:
  - Install dependencies
  - Lint
  - Build
  - Deploy to Vercel (push to `main` only)

### Required GitHub Secrets

Set these in: `GitHub Repo -> Settings -> Secrets and variables -> Actions`

- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

Once set, every qualifying push to `main` deploys frontend automatically.

---

## Deployment Model

- **Frontend:** Vercel (automated by CI/CD)
- **Backend:** Self-hosted on your laptop (as requested), running FastAPI locally

If backend remains local-only, hosted frontend will not reach it publicly. For external access later, move backend to a reachable host or tunnel.

---

## Roadmap

- AI Manager orchestration across modules
- Natural-language command and planning assistant
- Proactive adaptive scheduling and readiness-aware recommendations
- Smartwatch integration for ambient check-ins and nudges

---

## License

This project is currently under private/personal development. Add an explicit license before open-source distribution.
