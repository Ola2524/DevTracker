# DevTrack

A customizable, level-aware developer learning roadmap app with automated market-requirement tracking and gamified daily content feed.

## Tech Stack

| Layer      | Technology                                   |
| ---------- | -------------------------------------------- |
| Frontend   | Next.js + TypeScript + Tailwind CSS          |
| Backend    | Node.js + Express + TypeScript + Prisma      |
| Database   | PostgreSQL + Redis                           |
| Testing    | Vitest + Jest                                |
| CI/CD      | GitHub Actions                               |

## Project Structure

```
dev-track/
├── docs/               # PRD and documentation
├── frontend/           # Next.js application
├── backend/            # Express API + Prisma
├── docker-compose.yml  # PostgreSQL + Redis
├── .env.example        # Environment variable template
└── README.md
```

## Getting Started

### 1. Prerequisites

- Node.js >= 20
- Docker + Docker Compose
- Git

### 2. Clone & Install

```bash
git clone <repo-url> dev-track
cd dev-track
cp .env.example .env
```

### 3. Start Databases

```bash
docker compose up -d
```

This starts PostgreSQL on `localhost:5433` and Redis on `localhost:6379`.

> **Note:** Port 5433 is used for PostgreSQL to avoid conflicts with any local PostgreSQL installation. Adjust in `docker-compose.yml` if needed.

### 4. Backend Setup

```bash
cd backend
npm install
npx prisma migrate dev --name init
npm run dev
```

Backend runs on `http://localhost:4000`.

### 5. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`.

## Development

| Command              | Description                        |
| -------------------- | ---------------------------------- |
| `docker compose up -d` | Start PostgreSQL + Redis          |
| `cd backend && npm run dev`  | Start backend dev server    |
| `cd frontend && npm run dev` | Start frontend dev server   |
| `cd backend && npm test`     | Run backend tests           |
| `cd frontend && npm test`    | Run frontend tests          |

## API

REST API is versioned under `/api/v1/`. See `docs/prd.md` for the full endpoint list.

Full endpoint reference: [Backend API Documentation](docs/api.md).
