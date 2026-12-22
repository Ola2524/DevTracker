# DevTrack — Infrastructure Report

## Current State

| Service | Image | Container | Host Port | Data Store |
|---|---|---|---|---|
| PostgreSQL | `postgres:16-alpine` | `devtrack-postgres` | 5433 → 5432 | Named volume `postgres_data` (`/var/lib/postgresql/data`) |
| Redis | `redis:7-alpine` | `devtrack-redis` | 6379 → 6379 | Named volume `redis_data` (`/data`) |
| Backend API (Node/Express) | local dev process | — | 4000 | — |
| Frontend (Next.js) | local dev process | — | 3000 | — |

Both containers use `restart: unless-stopped` and have health checks (`pg_isready` for Postgres, `redis-cli ping` for Redis, 10s interval / 5s timeout / 5 retries). Verified running via `docker ps`.

## Database Configuration

- **Engine / version:** PostgreSQL 16.16 (Alpine image `postgres:16-alpine`)
- **Connection details:**
  - Host/port: `localhost:5433` (container port 5432)
  - Database: `devtrack`, user: `devtrack` (from `POSTGRES_USER` / `POSTGRES_DB`, default `devtrack`)
  - Password: `POSTGRES_PASSWORD` (default `devtrack` in dev)
  - App connection string: `DATABASE_URL=postgresql://devtrack:devtrack@localhost:5433/devtrack?schema=public`
  - ORM: Prisma (schema at `backend/prisma/schema.prisma`)
- **Migration status:** 1 migration found (`20260826023332_init`). `npx prisma migrate status` reports **"Database schema is up to date!"** — all migrations applied.
- **Seed data:** `backend/prisma/seed.ts` seeds test accounts (credentials managed in `.syntera/test-accounts.json`, not committed).

## Cache Configuration

- **Engine / version:** Redis 7.4.12 (Alpine image `redis:7-alpine`)
- **Connection details:**
  - URL: `REDIS_URL=redis://localhost:6379` (no auth, no TLS)
  - Client library: `ioredis` (installed in backend)
  - Persistence: named volume `redis_data` mounted at `/data`
  - Health check: `redis-cli ping`

## Environment Variables

| Variable | Purpose | Source / Default |
|---|---|---|
| `POSTGRES_USER` | Postgres user | `.env` (root), default `devtrack` |
| `POSTGRES_PASSWORD` | Postgres password | `.env` (root), default `devtrack` |
| `POSTGRES_DB` | Postgres database name | `.env` (root), default `devtrack` |
| `DATABASE_URL` | Prisma connection string | `.env` (root) and `backend/.env` |
| `REDIS_URL` | Redis connection string | `.env` (root) and `backend/.env` |
| `BACKEND_PORT` / `PORT` | Backend listen port (4000) | `.env` (root) / `backend/.env` |
| `NODE_ENV` | Runtime environment | `backend/.env` (`development`) |
| `JWT_SECRET` | Access-token signing secret | `.env` (root) and `backend/.env` — placeholder `change-me-in-production` |
| `JWT_REFRESH_SECRET` | Refresh-token signing secret | same — placeholder `change-me-in-production-refresh` |
| `JWT_EXPIRES_IN` | Access token TTL (15m) | `.env` / `backend/.env` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL (7d) | `.env` / `backend/.env` |
| `FRONTEND_URL` | CORS allow-list origin | `backend/.env` (`http://localhost:3000`) |
| `NEXT_PUBLIC_API_URL` | Frontend → API base URL | `.env` (root) (`http://localhost:4000/api/v1`) |
| `MARKET_DATA_API_KEY` | Market data pipeline (TBD) | `.env` (root), currently empty |

Templates: `.env.example` (root) and `backend/.env.example`. Note `backend/.env` does not exist in the repo (gitignored) — it must be created from the example before running the backend.

## Security Recommendations

1. **Strong credentials in production** — Postgres currently defaults to `devtrack`/`devtrack` and `POSTGRES_HOST_AUTH_METHOD: trust` is set in docker-compose, which disables password auth entirely. Remove `trust` and set a strong `POSTGRES_PASSWORD` via secrets manager.
2. **Rotate JWT secrets** — `JWT_SECRET` / `JWT_REFRESH_SECRET` are placeholder values (`change-me-in-production`). Generate 256-bit random secrets per environment; never commit them.
3. **Enable TLS for Redis** — `redis://` is plaintext. Use `rediss://` with TLS (or stunnel/TLS-enabled Redis) and require a password (`requirepass` / ACL) in production.
4. **Restrict network access** — Postgres (5433) and Redis (6379) are published on `0.0.0.0`. In production, remove host port mappings and keep them on a private Docker/K8s network reachable only by the backend.
5. **TLS everywhere** — terminate TLS at a reverse proxy/load balancer (nginx, ALB) for frontend and API; enforce HTTPS.
6. **Do not publish `.env` files** — keep `.env` and `backend/.env` gitignored (already the case); use a secrets manager (AWS Secrets Manager, Vault) in production.
7. **Add image scanning** — scan `postgres:16-alpine` / `redis:7-alpine` and app images with Trivy in CI; pin image digests.

## Scalability Recommendations

1. **Load balancer / reverse proxy** — put nginx or a cloud LB in front of the Next.js frontend and the backend API; run multiple backend replicas behind it.
2. **Managed database** — move from the containerized Postgres to a managed service (AWS RDS / Aurora PostgreSQL) with automated backups, Multi-AZ failover, and read replicas; use PgBouncer or Prisma connection pooling for high connection counts.
3. **Managed cache** — use managed Redis (ElastiCache) with replication/sentinel instead of a single container.
4. **Monitoring & observability** — add Prometheus + Grafana (RED metrics: request rate, errors, duration), structured JSON logging with correlation IDs, and alerting on symptoms (latency/error SLOs). Expose `/metrics` from the backend.
5. **Containerize the apps** — add multi-stage Dockerfiles for backend and frontend so all services run under one orchestrator (Docker Compose now, Kubernetes later) with resource requests/limits, liveness/readiness probes, and HPA.
6. **CI/CD** — add a GitHub Actions pipeline (lint, test, build, image scan, deploy) with environment protection for production and a documented rollback strategy.
