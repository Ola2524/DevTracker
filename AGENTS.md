# AGENTS.md

DevTrack — a developer learning roadmap SaaS app.

## Tech Stack
- **Frontend:** Next.js + TypeScript + Tailwind CSS (App Router)
- **Backend:** Node.js + Express + TypeScript + Prisma
- **Database:** PostgreSQL + Redis (via Docker Compose)
- **Testing:** Vitest (backend), built-in Jest via Next.js (frontend)
- **API:** REST, versioned under `/api/v1/`

## Common Commands

### Databases
```bash
docker compose up -d        # Start PostgreSQL (port 5433) + Redis (port 6379)
docker compose down          # Stop databases
```

### Backend (from `backend/`)
```bash
npm run dev            # Start dev server (tsx watch, port 4000)
npm run typecheck      # TypeScript type checking
npm run lint           # ESLint
npm run build          # Compile to dist/
npm test               # Run Vitest tests
npx prisma migrate dev # Run database migrations
npx prisma generate    # Regenerate Prisma client after schema changes
npx prisma studio      # Open Prisma Studio (DB GUI)
npm run db:seed        # Seed the database
```

### Frontend (from `frontend/`)
```bash
npm run dev            # Start dev server (port 3000)
npm run typecheck      # TypeScript type checking (npx tsc --noEmit)
npm run lint           # ESLint
npm run build          # Production build
npm test               # Run tests
```

## Project Structure
```
dev-track/
├── docs/prd.md              # Product Requirements Document
├── frontend/                # Next.js app (src/ directory, App Router)
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema (all PRD models)
│   │   └── seed.ts          # Database seed script
│   ├── src/
│   │   ├── config/          # env, prisma, redis, logger
│   │   ├── middleware/      # error handler, notFound
│   │   ├── routes/          # API v1 router (mount feature routers here)
│   │   ├── app.ts           # Express app setup
│   │   └── index.ts         # Server entry point
│   └── tests/
├── docker-compose.yml       # PostgreSQL + Redis
└── .env.example             # Root env template
```

## Environment Setup
1. Copy `.env.example` to `.env` at root
2. Copy `backend/.env.example` to `backend/.env`
3. Start databases: `docker compose up -d`
4. Run migrations: `cd backend && npx prisma migrate dev --name init`
5. Seed data: `cd backend && npm run db:seed`
6. Start backend: `cd backend && npm run dev`
7. Start frontend: `cd frontend && npm run dev`

## Key Files
- Backend entry: `backend/src/index.ts`
- Express app: `backend/src/app.ts`
- API router: `backend/src/routes/index.ts`
- DB schema: `backend/prisma/schema.prisma`
- Env config: `backend/src/config/env.ts`
