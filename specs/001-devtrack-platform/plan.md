# Implementation Plan: DevTrack Platform

**Branch**: `001-devtrack-platform` | **Date**: 2026-08-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-devtrack-platform/spec.md`

## Summary

DevTrack is a full-stack web application that gives developers a customizable,
level-aware learning roadmap informed by real-time job-market skill demand. The
platform combines an optional skill assessment test, a roadmap builder with
progress tracking, an automated market-data aggregation pipeline, a gamified
daily content feed (XP, streaks, levels), skill gap analysis, notifications, and
shareable user profiles. The frontend is Next.js with the App Router; the
backend is Express with Prisma/PostgreSQL and Redis. JWT auth with refresh
token rotation secures all endpoints. Gamification state updates are
transactional. The market pipeline runs as scheduled background jobs via
node-cron.

## Technical Context

**Language/Version**: TypeScript 5.6+ (strict mode) — both frontend and backend.
Node.js 22 LTS for the backend runtime.

**Primary Dependencies**:
- Frontend: Next.js 14+ (App Router), React 18+, Tailwind CSS, Zod (client-side
  validation)
- Backend: Express 4, Prisma 6 (ORM), bcryptjs (password hashing), jsonwebtoken
  (JWT), ioredis (Redis client), node-cron (scheduled jobs), Zod (server-side
  validation), helmet, morgan, cors
- Shared: Zod schemas and TypeScript types defined in backend, consumed by
  frontend via a generated API client

**Storage**: PostgreSQL 16 (primary datastore — all entities, transactions,
migrations via Prisma Migrate). Redis 7 (caching for market skill data and
daily content selections; session data; streak/XP counters for fast reads).

**Testing**: Vitest 2+ for both frontend and backend. Unit tests for
gamification logic, assessment scoring, progress recalculation. Integration
tests for all API endpoints. External API calls mocked in tests.

**Target Platform**: Web application. Frontend deployed on Vercel; backend
deployed on Railway. Browsers: Chrome 100+, Safari 15+, Firefox 100+.

**Project Type**: Web application (monorepo with `frontend/` and `backend/`
directories).

**Performance Goals**: API responses under 500ms (p95). Page loads under 2s.
Roadmap progress percentage updates within 1 second of node status change.
Market Insights dashboard loads under 2 seconds.

**Constraints**: 8-week delivery timeline for v1. Low initial traffic (under
1,000 monthly visitors) — architecture must scale 10x without a rewrite. WCAG
2.1 AA compliance. GDPR compliance (data export/deletion). No admin dashboard
in v1. Market-data pipeline must not degrade API performance.

**Scale/Scope**: Under 1,000 monthly visitors initially, scaling to 10,000.
9 user stories, 50 functional requirements, 10 data models, ~20 API endpoints.
Frontend: ~15 pages/routes. Backend: ~15 route files, ~10 service modules.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Notes |
|---|-----------|--------|-------|
| I | TypeScript Strict Typing | PASS | Both frontend and backend use TypeScript strict mode. Zod validates all input boundaries. Shared types in backend consumed by frontend. |
| II | Authentication & JWT Security | PASS | JWT with 15-minute access tokens and 7-day refresh tokens. Refresh token rotation with database-tracked revocation. bcryptjs for password hashing. All endpoints except register/login protected. |
| III | Prisma Data Integrity | PASS | All database access via Prisma. Migrations via Prisma Migrate. FK constraints and cascade rules defined in schema. Unique constraints on emails, achievements, content completions. Indexes on all FKs. |
| IV | API Performance Standards | PASS | Redis caching for market data and daily content. Prisma `select` for large queries. Background jobs for market pipeline. N+1 avoidance via `include`. |
| V | Observability & Structured Logging | PASS | Structured JSON logger implemented in `backend/src/config/logger.ts`. No `console.log` in production code. Health check at `/health`. Error-rate alerting threshold at 1%. |
| VI | Testing Standards | PASS | Vitest configured for both frontend and backend. Unit tests planned for scoring, XP, streaks, progress. Integration tests for all endpoints. External calls mocked. CI coverage threshold. |
| VII | Accessibility (WCAG 2.1 AA) | PASS | Semantic HTML, keyboard navigation, label associations, color contrast, alt text, screen-reader text planned for all components. |
| VIII | Privacy & GDPR Compliance | PASS | Data export and deletion supported. Cascade deletion in Prisma schema. TLS 1.3 + AES-256. Server-side input validation. No PII sent to third parties. |
| IX | Gamification State Consistency | PASS | XP, streak, and level updates wrapped in Prisma transactions. Streak reset on missed day. XP recalculation on node revert. Idempotent achievements. Gamified level distinct from assessed level. |

**Gate Result**: ALL PASS — no violations. No complexity tracking entries needed.

## Project Structure

### Documentation (this feature)

```text
specs/001-devtrack-platform/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── auth.md
│   ├── assessment.md
│   ├── roadmaps.md
│   ├── market.md
│   ├── feed.md
│   ├── gamification.md
│   └── profile.md
└── tasks.md             # Phase 2 output (/speckit-tasks - NOT created yet)
```

### Source Code (repository root)

```text
backend/
├── prisma/
│   ├── schema.prisma          # Prisma schema (all 10 models + enums)
│   ├── seed.ts                # Database seed script
│   └── migrations/            # Prisma migrations
├── src/
│   ├── config/
│   │   ├── env.ts             # Zod-validated environment variables
│   │   ├── prisma.ts          # Prisma client instance
│   │   ├── redis.ts           # Redis client instance
│   │   └── logger.ts          # Structured JSON logger
│   ├── middleware/
│   │   ├── error.ts           # Error handler (AppError class)
│   │   ├── notFound.ts        # 404 handler
│   │   └── auth.ts            # JWT verification middleware (to implement)
│   ├── routes/
│   │   └── index.ts           # API v1 router (mount feature routers here)
│   ├── modules/               # Feature modules (to implement)
│   │   ├── auth/
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.schema.ts
│   │   ├── assessment/
│   │   ├── roadmaps/
│   │   ├── market/
│   │   ├── feed/
│   │   ├── gamification/
│   │   └── profile/
│   ├── jobs/                  # Scheduled background jobs (to implement)
│   │   ├── market-aggregator.ts
│   │   ├── daily-content-selector.ts
│   │   └── notification-sender.ts
│   ├── utils/                 # Shared utilities (to implement)
│   │   ├── jwt.ts
│   │   └── xp.ts
│   ├── app.ts                 # Express app setup (helmet, cors, morgan)
│   └── index.ts               # Server entry point
├── tests/
│   ├── unit/
│   └── integration/
├── .env
├── package.json
├── tsconfig.json
└── vitest.config.ts

frontend/
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── onboarding/
│   │   ├── dashboard/
│   │   ├── roadmaps/
│   │   ├── market/
│   │   ├── feed/
│   │   ├── profile/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/                # Shared UI primitives
│   │   ├── roadmap/           # Roadmap-specific components
│   │   ├── gamification/      # XP/streak/level components
│   │   └── layout/            # Nav, header, footer
│   ├── lib/
│   │   ├── api.ts             # Generated API client
│   │   ├── auth.ts            # Auth context/hooks
│   │   └── utils.ts
│   └── types/                 # Frontend-specific types
├── public/
├── .env.local
├── package.json
├── tsconfig.json
└── next.config.ts

docker-compose.yml              # PostgreSQL + Redis
docs/
└── prd.md                      # Product Requirements Document
```

**Structure Decision**: Web application structure (Option 2 from template) —
separate `backend/` and `frontend/` directories. The backend is organized by
feature modules (auth, assessment, roadmaps, market, feed, gamification,
profile), each containing its own routes, controller, service, and Zod schema.
This keeps features self-contained and testable. Background jobs live in a
dedicated `jobs/` directory. Shared types and Zod schemas are defined in the
backend and consumed by the frontend via a generated API client, ensuring
contract consistency without a separate shared package.

## Complexity Tracking

> No constitution violations — table intentionally empty.
