# Research: DevTrack Platform

**Date**: 2026-08-26
**Feature**: [spec.md](./spec.md)

## Research Tasks

### R1: Market-Data Aggregation Source Selection

**Decision**: Use a multi-source approach with the RemoteOK API as the primary
source and the GitHub Jobs (archived) dataset / job board scraping as a
secondary source, with a pluggable adapter pattern to add more sources.

**Rationale**: The PRD requires automated market-data aggregation without manual
curation. RemoteOK provides a free, public API with job listings that include
skill tags, making it suitable for frequency-based skill extraction. The adapter
pattern allows adding or swapping sources without modifying the pipeline core.
The fallback mechanism (last-known-good dataset) is already specified in the
spec.

**Alternatives Considered**:
- *Adzuna API*: Requires API key, rate-limited free tier. Good coverage but
  adds key management overhead.
- *Indeed Scraping*: Fragile, legally ambiguous, and breaks on UI changes.
- *Manual curation*: Explicitly rejected by the PRD — "no manual curation
  required."

---

### R2: JWT Refresh Token Rotation Strategy

**Decision**: Store refresh tokens in a `RefreshToken` table with a `token`
(unique), `userId`, `expiresAt`, `createdAt`, and `revokedAt` column. On each
refresh: (1) validate the presented token exists and is not revoked or expired,
(2) revoke it by setting `revokedAt`, (3) issue a new access token and a new
refresh token, (4) store the new refresh token. Reuse of a revoked token
triggers immediate revocation of the entire user's token family (optional
hardening for v1 — can be deferred).

**Rationale**: The constitution mandates refresh token rotation with
database-tracked revocation. This approach is simple, auditable, and aligns
with the existing Prisma schema which already has a `RefreshToken` model.
Access tokens are stateless (no DB lookup needed) for performance; only
refresh requires a DB check.

**Alternatives Considered**:
- *Stateless refresh tokens*: Rejected — cannot enforce revocation, which the
  constitution requires.
- *Redis-only refresh token store*: Faster but loses audit trail. Use Redis as
  a cache layer in front of PostgreSQL if performance demands it later.

---

### R3: Gamification Transaction Strategy

**Decision**: Use Prisma's `$transaction` to wrap all gamification state
updates — XP award, streak increment, gamified level recalculation, achievement
check, and content completion record — into a single database transaction. The
transaction:
1. Creates a `ContentCompletion` record (unique constraint prevents duplicates).
2. Updates `DeveloperProfile.xp` and `DeveloperProfile.streakCount`.
3. Recalculates `DeveloperProfile.gamifiedLevel` from cumulative XP.
4. Checks and creates `Achievement` records (unique constraint prevents
   duplicates).
5. Updates `DeveloperProfile.lastActiveDate`.

All succeed or all roll back — no partial gamification state.

**Rationale**: Constitution principle IX mandates transactional consistency
for XP, streaks, and levels. Prisma `$transaction` with sequential operations
ensures atomicity. The unique constraints on `ContentCompletion` (userId +
contentId) and `Achievement` (userId + type) provide idempotency at the
database level.

**Alternatives Considered**:
- *Event-driven async updates*: Rejected for v1 — eventual consistency risks
  visible state drift (e.g., XP shown before streak updates). Adds complexity
  without clear benefit at low traffic.
- *Stored procedures*: Rejected — bypasses Prisma, violates constitution
  principle III (all DB access via Prisma).

---

### R4: Streak Reset Logic

**Decision**: A cron job runs at midnight (user's local timezone approximated
by server timezone for v1) that checks all users whose `lastActiveDate` is
older than yesterday. For those users, `streakCount` is reset to 0. On content
completion, the streak increment logic compares `lastActiveDate` to today:
- If `lastActiveDate` is today: no streak change (already counted).
- If `lastActiveDate` is yesterday: increment streak by 1.
- If `lastActiveDate` is older than yesterday: reset streak to 1 (first day of
  a new streak).

**Rationale**: The spec requires that missing a day resets the streak. The
increment-time check handles the common case; the midnight cron handles users
who never return (stale streaks). Using the completion event itself to detect
a missed day avoids requiring the cron job for correctness — it's a cleanup
optimization.

**Alternatives Considered**:
- *Cron-only reset*: Requires the cron to run before the user returns, which
  isn't guaranteed. The inline check is more reliable.
- *Timezone-aware streaks*: Deferred to v2 — for v1, server timezone is
  acceptable given the low-traffic, single-region launch.

---

### R5: Daily Content Selection Algorithm

**Decision**: A daily cron job runs at 00:01 server time. For each track, it
selects content from the `DailyContent` pool where:
1. `publishedDate` is today or earlier (not future-dated).
2. `track` matches the user's track.
3. The content has not already been completed by this user (checked via
   `ContentCompletion`).
4. Content is ranked by relevance to the user's active roadmap nodes —
   matching `skillName` in `RoadmapNode` where status is `IN_PROGRESS` gets
   priority.

If no roadmap-relevant content is available, fall back to general track
content. If no track content is available, fall back to general trending
content. Results are cached in Redis with a 24-hour TTL keyed by
`daily:feed:{userId}`.

**Rationale**: The spec requires daily content relevant to active roadmap
nodes, with fallbacks for no roadmap and no track-specific content. The Redis
cache avoids repeated DB queries for the same user's daily feed. The
`publishedDate` check ensures content freshness.

**Alternatives Considered**:
- *On-demand selection (no cron)*: Rejected — would query the DB on every page
  load. The cron + Redis cache is more efficient.
- *ML-based recommendation*: Overkill for v1 with low traffic and a limited
  content pool. Keyword matching on skill names is sufficient.

---

### R6: API Client Generation Strategy

**Decision**: Define all Zod schemas and TypeScript types in the backend
(e.g., `backend/src/modules/*/schema.ts`). Use `zod-to-ts` or a manual export
script to generate a `frontend/src/lib/api-types.ts` file that the frontend
imports. Build a thin API client wrapper (`frontend/src/lib/api.ts`) that uses
`fetch` with typed responses derived from these types. The client handles JWT
attachment, refresh token rotation, and error normalization.

**Rationale**: Constitution principle I requires shared types importable by
both frontend and backend. Generating types from Zod schemas (the single source
of truth) ensures contract consistency. A thin `fetch`-based client avoids
adding a heavy dependency like `axios` or `tRPC` while maintaining type safety.

**Alternatives Considered**:
- *tRPC*: Excellent type safety but requires restructuring the backend away
  from Express. The PRD specifies REST under `/api/v1/`.
- *OpenAPI/Swagger generation*: Adds tooling overhead. Zod-to-TS is simpler
  for a team already using Zod.
- *Manual dual types*: Violates constitution principle I — contract drift risk.

---

### R7: Assessment Test Adaptive Question Strategy

**Decision**: Store questions in a `QuestionBank` table (to be added to the
Prisma schema) with fields: `id`, `track`, `level` (target difficulty),
`questionText`, `options` (JSON array), `correctOption`, `category`, and
`difficultyScore`. The adaptive logic:
1. Start with MID-level questions for the user's track.
2. If the user answers correctly, increase difficulty (next question from
   SENIOR pool).
3. If incorrect, decrease difficulty (next from JUNIOR pool).
4. After 10 questions, compute a weighted score.
5. Map score ranges to levels: 0-30% = Junior, 31-60% = Mid, 61-85% = Senior,
   86-100% = Lead.

Drafts are saved in Redis with a 24-hour TTL, keyed by `assessment:draft:{userId}`.

**Rationale**: The spec requires an "adaptive question set." A simple
difficulty-adjustment algorithm is sufficient for v1. Redis for drafts aligns
with the 24-hour resumability requirement without polluting the database with
incomplete test state.

**Alternatives Considered**:
- *Item Response Theory (IRT)*: Statistically superior but overkill for v1.
  The simple adjust-up/down approach is adequate for 10-question tests.
- *Database-stored drafts*: Adds a table for transient data. Redis is more
  appropriate for 24-hour TTL data.

---

### R8: Profile Sharing Implementation

**Decision**: Public profiles are served at `/profile/[userId]` on the
frontend. When `DeveloperProfile.isProfilePublic` is `true`, the backend
profile endpoint (`GET /api/v1/profile/:userId/public`) returns profile data
without authentication. When `false`, the endpoint returns 403. The frontend
generates a shareable link as `{FRONTEND_URL}/profile/{userId}`. Private
profiles show a "This profile is private" message to non-owner visitors.

**Rationale**: The spec requires public profiles accessible via link without
login, and private profiles inaccessible to non-owners. A dedicated public
endpoint with a boolean gate is simple and secure. The userId in the URL is
a UUID — not guessable in practice.

**Alternatives Considered**:
- *Separate share token*: Adds complexity. The UUID + boolean flag is
  sufficient for v1.
- *JWT-based public access*: Contradicts "without login" requirement.
