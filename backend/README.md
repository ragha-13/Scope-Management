# Agentic Scope Management Platform (Option C)
This is a full prototype "Agentic AI Platform" built with:
- Google ADK (@google-labs/agentkit) and Gemini (@google/genai)
- Express backend exposing REST endpoints
- Prisma ORM with SQLite for persistent memory (local dev)
- JWT-based simple auth (email/password)

## What you get
- `src/agent/` Agent code (ADK + tools + memory)
- REST API endpoints:
  - `POST /api/auth/register` - create user
  - `POST /api/auth/login` - returns JWT
  - `POST /api/breakdown` - create task breakdown (protected)
  - `GET /api/tasks` - list persisted tasks
  - `GET /api/memory` - view agent memory (protected)
  - `GET /api/health` - health check

## Setup (local)
1. Download and extract the zip into:
   C:\Users\ragha\OneDrive\Desktop\VIT\Semester 7\E. Software Engineering\swe_project
   (example path; ensure you extract the files inside a `backend` folder)
2. In the backend folder run:
   npm install
   cp .env.example .env    # or copy manually on Windows
   # edit .env and add GEMINI_API_KEY and JWT_SECRET
   npx prisma generate
   npx prisma migrate dev --name init
   node prisma/seed.js
   npm run dev
