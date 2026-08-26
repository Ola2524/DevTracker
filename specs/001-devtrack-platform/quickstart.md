# Quickstart: DevTrack Platform

**Date**: 2026-08-26
**Feature**: [spec.md](./spec.md) | [plan.md](./plan.md)

## Prerequisites

- Node.js 22+ (check: `node --version`)
- Docker + Docker Compose (check: `docker compose version`)
- Git (check: `git --version`)
- uv / Python 3.11+ (for Spec Kit — already installed)

## Setup

### 1. Clone and Install

```bash
git clone <repo-url> dev-track
cd dev-track
cp .env.example .env
```

### 2. Start Databases

```bash
docker compose up -d
```

Verify PostgreSQL and Redis are healthy:

```bash
docker ps --format "table {{.Names}}\t{{.Status}}"
# Expected: devtrack-postgres (healthy), devtrack-redis (healthy)
```

### 3. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run db:seed
```

### 4. Frontend Setup

```bash
cd ../frontend
npm install
```

## Validation Scenarios

### Scenario 1: Backend Health Check

**Validates**: Express server boots, configuration is correct, health endpoint
responds.

```bash
cd backend
npm run dev
```

In another terminal:

```bash
curl http://localhost:4000/health
```

**Expected**:
```json
{ "status": "ok", "timestamp": "2026-08-26T..." }
```

### Scenario 2: User Registration & Login

**Validates**: Auth flow, JWT issuance, password hashing, refresh token
creation.

```bash
# Register
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@devtrack.com","password":"testpass123","name":"Test User"}'

# Expected: 201 with user, accessToken, refreshToken

# Login
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@devtrack.com","password":"testpass123"}'

# Expected: 200 with user, accessToken, refreshToken
```

### Scenario 3: Roadmap Creation

**Validates**: Roadmap builder, default template population, Prisma
persistence.

```bash
# Create roadmap (replace TOKEN with accessToken from Scenario 2)
curl -X POST http://localhost:4000/api/v1/roadmaps \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"track":"BACKEND","targetRole":"Senior Backend Developer","useTemplate":true}'

# Expected: 201 with roadmap containing auto-populated nodes
```

### Scenario 4: Roadmap Progress Tracking

**Validates**: Node status update, progress recalculation, XP award.

```bash
# Update node status to COMPLETE (replace IDs)
curl -X PUT http://localhost:4000/api/v1/roadmaps/ROADMAP_ID/nodes/NODE_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"status":"COMPLETE"}'

# Expected: 200 with node, roadmapProgress, xpAwarded, totalXp
```

### Scenario 5: Daily Feed & Gamification

**Validates**: Daily content selection, content completion, XP/streak/level
update in transaction.

```bash
# Get daily feed
curl http://localhost:4000/api/v1/feed/daily \
  -H "Authorization: Bearer TOKEN"

# Expected: 200 with content array and streakInfo

# Complete content
curl -X POST http://localhost:4000/api/v1/feed/CONTENT_ID/complete \
  -H "Authorization: Bearer TOKEN"

# Expected: 200 with completion, gamification (xp, level, streak), achievements
```

### Scenario 6: Market Insights

**Validates**: Market data retrieval, gap detection, roadmap comparison.

```bash
# Get market skills for track
curl "http://localhost:4000/api/v1/market/skills?track=BACKEND" \
  -H "Authorization: Bearer TOKEN"

# Expected: 200 with ranked skills, inUserRoadmap flags

# Get gap analysis
curl http://localhost:4000/api/v1/market/gaps \
  -H "Authorization: Bearer TOKEN"

# Expected: 200 with ranked gaps or no-gaps congratulatory state
```

### Scenario 7: Profile & Public Sharing

**Validates**: Profile display, visibility toggle, public access.

```bash
# Get own profile
curl http://localhost:4000/api/v1/profile \
  -H "Authorization: Bearer TOKEN"

# Toggle to public
curl -X PUT http://localhost:4000/api/v1/profile/visibility \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"isPublic":true}'

# Access public profile (no auth)
curl http://localhost:4000/api/v1/profile/USER_ID/public

# Expected: 200 with public profile data
```

### Scenario 8: Frontend Dev Server

**Validates**: Next.js frontend boots, connects to backend.

```bash
cd frontend
npm run dev
```

Open `http://localhost:3000` — the DevTrack landing page should load.

### Scenario 9: Type Checking & Tests

**Validates**: TypeScript strict mode, Vitest test runner.

```bash
# Backend
cd backend
npm run typecheck   # Expected: no errors
npm test            # Expected: all tests pass

# Frontend
cd ../frontend
npx tsc --noEmit    # Expected: no errors
npm test            # Expected: all tests pass
```

## Teardown

```bash
docker compose down -v   # Stop and remove containers + volumes
```
