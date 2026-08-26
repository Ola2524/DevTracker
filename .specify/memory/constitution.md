<!--
Sync Impact Report
- Version change: (none) → 1.0.0
- This is the initial constitution adoption for the DevTrack project.
- Added principles:
  - I. TypeScript Strict Typing
  - II. Authentication & JWT Security
  - III. Prisma Data Integrity
  - IV. API Performance Standards
  - V. Observability & Structured Logging
  - VI. Testing Standards
  - VII. Accessibility (WCAG 2.1 AA)
  - VIII. Privacy & GDPR Compliance
  - IX. Gamification State Consistency
- Added sections:
  - Security & Compliance Requirements
  - Development Workflow & Quality Gates
- Removed sections: (none)
- Follow-up TODOs: (none)
-->

# DevTrack Constitution

## Core Principles

### I. TypeScript Strict Typing

TypeScript strict mode MUST be enabled across both the frontend (Next.js) and
backend (Express) projects. The `any` type MUST NOT be used without an inline
justification comment. All shared types (API request/response contracts, Prisma
model projections, domain entities) MUST live in a location importable by both
frontend and backend. Zod schemas MUST validate all runtime input boundaries
(API request bodies, query params, env vars). No implicit `any` or
`@ts-ignore` directives are permitted in committed code.

**Rationale**: A full-stack TypeScript project without strict typing loses the
primary benefit of sharing types across the stack — compile-time safety against
contract drift between frontend and backend.

### II. Authentication & JWT Security

All API endpoints except `POST /api/v1/auth/register` and
`POST /api/v1/auth/login` MUST require a valid JWT. Access tokens MUST expire
within 15 minutes. Refresh token rotation MUST be enforced — every refresh
issues a new refresh token and revokes the previous one. Revoked refresh tokens
MUST be tracked in the database and rejected on reuse. Passwords MUST be hashed
using bcryptjs with a cost factor of 10 or higher. JWT secrets MUST be at least
16 characters and loaded from environment variables, never hardcoded.

**Rationale**: Refresh token rotation limits the blast radius of token theft.
Short-lived access tokens ensure that even a compromised token becomes useless
quickly.

### III. Prisma Data Integrity

All database access MUST go through Prisma — raw SQL queries are prohibited
unless reviewed and justified. Prisma migrations MUST be used for all schema
changes; no manual DDL. Foreign key constraints and cascade rules MUST be
defined explicitly in the schema. Unique constraints MUST protect against
duplicate data (e.g., user emails, achievement unlocks, content completions).
All UUID primary keys MUST use `@default(uuid())`. Indexes MUST be defined on
all foreign keys and frequently queried columns.

**Rationale**: Prisma migrations provide an auditable, reversible schema history.
Constraints at the database level are the last line of defense against
application-level data corruption bugs.

### IV. API Performance Standards

All API endpoints MUST respond within 500ms at the 95th percentile. Page loads
on the frontend MUST complete within 2 seconds. Database queries that join more
than 3 tables or scan large result sets MUST use Prisma's `select` to limit
returned fields. Redis MUST be used for caching frequently accessed, slowly
changing data (market skill data, daily content selections). N+1 query patterns
MUST be avoided — use Prisma `include` or batch queries. The market-data
aggregation pipeline MUST run as a background job and MUST NOT block or degrade
API response times.

**Rationale**: The PRD sets explicit performance NFRs. Caching and query
discipline are required to meet them at scale without over-provisioning
infrastructure.

### V. Observability & Structured Logging

All application logs MUST be emitted as structured JSON with a `level`,
`message`, and `timestamp` field. No `console.log` or `console.error` calls are
permitted in production code — the project logger MUST be used instead. The
logger MUST redact sensitive fields (passwords, tokens, PII) before output.
Error-rate alerting MUST trigger when the server error rate exceeds 1%. Health
check endpoints (`/health`) MUST be available for uptime monitoring.

**Rationale**: Structured JSON logs are machine-parseable for aggregation,
alerting, and audit trails. Unstructured logging makes production debugging
significantly slower.

### VI. Testing Standards

Vitest MUST be used as the test runner for both frontend and backend. Unit
tests MUST cover all business logic: assessment scoring, XP calculation, streak
increment/reset, roadmap progress recalculation, and skill gap ranking.
Integration tests MUST cover every API endpoint in the `/api/v1/` namespace.
External API calls (market data sources) MUST be mocked in tests. CI MUST
enforce a coverage threshold — no PR may merge with decreased coverage. Each
P0 feature MUST have at least one end-to-end test covering its main flow.

**Rationale**: Gamification logic (XP, streaks, levels) is stateful and
error-prone. Without tests, a regression in XP calculation silently corrupts
user progress data.

### VII. Accessibility (WCAG 2.1 AA)

All user-facing pages MUST meet WCAG 2.1 AA compliance. Semantic HTML elements
MUST be used over div-only markup. All interactive elements MUST be keyboard
navigable with visible focus states. Form inputs MUST have associated `<label>`
elements. Color contrast ratios MUST meet AA thresholds (4.5:1 for normal text,
3:1 for large text). Images and icons MUST have appropriate `alt` text or
`aria-label`. Screen-reader-only text MUST be used where visual-only context
exists.

**Rationale**: The PRD explicitly mandates WCAG 2.1 AA compliance as a
non-functional requirement. Accessibility is not optional and must be enforced
from the first component, not retrofitted.

### VIII. Privacy & GDPR Compliance

User data (email, name, assessment results, roadmap progress, XP, streaks) is
classified as personal data. All personal data MUST be encrypted in transit
(TLS 1.3) and at rest (AES-256). Data export MUST be supported — a user can
request a full export of their data in a machine-readable format. Data deletion
MUST be supported — deleting a user account MUST cascade-delete all related
records (roadmaps, completions, achievements, assessment results, refresh
tokens). Personal data MUST NOT be sent to third parties beyond the configured
market-data provider, and only anonymized/aggregated data is sent there. Input
validation MUST be enforced server-side on every endpoint.

**Rationale**: GDPR compliance is a legal requirement for the international user
base specified in the PRD. Data deletion cascade rules are encoded in the Prisma
schema and must be preserved.

### IX. Gamification State Consistency

XP awards, streak increments, and gamified level calculations MUST be
transactional — a content completion that awards XP MUST also update the streak
counter and gamified level within the same database transaction. Streak counters
MUST reset to zero when a day is missed — no backfilling. Reverting a roadmap
node from `COMPLETE` to `IN_PROGRESS` MUST recalculate XP and progress
percentage. The gamified level (XP-based) MUST be visually distinct from the
assessed skill level (test-based) in the UI. Achievement unlocks MUST be
idempotent — the same qualifying event MUST NOT unlock an achievement twice.

**Rationale**: Gamification state is derived data that depends on multiple
source events. Inconsistencies between XP, streaks, and displayed progress
directly undermine user trust in the platform's core engagement loop.

## Security & Compliance Requirements

- **Encryption**: AES-256 at rest, TLS 1.3 in transit for all data.
- **Input Validation**: All API inputs validated server-side using Zod schemas.
- **Secrets Management**: JWT secrets, database credentials, and API keys MUST
  be loaded from environment variables. No secrets in source code.
- **Error Handling**: Unhandled errors MUST return a generic 500 response with
  no stack trace or internal detail leaked to the client.
- **CORS**: The API MUST only accept requests from the configured frontend URL.
- **Helmet**: HTTP security headers MUST be applied via `helmet` middleware.
- **Error-Rate Alerting**: Alerts MUST trigger when server error rate exceeds
  1% of total requests.
- **Browser Support**: Chrome 100+, Safari 15+, Firefox 100+.

## Development Workflow & Quality Gates

- **Branch Prefix**: Feature branches MUST use the `NNN-feature-name` format
  specified in the PRD.
- **Pre-Merge Gates**: Every pull request MUST pass linting, formatting, type
  checking, and the full test suite in CI (GitHub Actions).
- **Code Review**: All code MUST be reviewed by at least one other team member
  before merge. Changes to auth, gamification logic, data privacy, or Prisma
  schema MUST receive explicit reviewer attention.
- **Migration Discipline**: Prisma migrations MUST be created and committed
  alongside the schema changes that necessitate them. No `db push` in
  production.
- **MoSCoW Enforcement**: No new P0 features may be added after Phase 1 without
  a constitution amendment. Scope is governed by the PRD's MoSCoW
  prioritization.
- **Non-Goals**: Native mobile app, admin dashboard, community/mentorship, job
  matching, and paid certifications are explicitly out of scope for v1.

## Governance

This constitution is the canonical governance document for the DevTrack
project. It supersedes any conflicting guidance in README, AGENTS.md, or other
project documentation. All pull requests and code reviews MUST verify
compliance with the principles defined herein.

**Amendment Procedure**: Any change to this constitution requires (1) a written
amendment proposal, (2) review and approval by the Product Owner and
Engineering Lead, and (3) a version increment following semantic versioning
rules.

**Versioning Policy**:
- **MAJOR**: Removal or backward-incompatible redefinition of an existing
  principle.
- **MINOR**: Addition of a new principle or materially expanded guidance.
- **PATCH**: Clarifications, wording, or typo fixes with no semantic change.

**Compliance Review**: Constitution compliance MUST be verified during code
review. The Engineering Lead is responsible for escalating violations. Use
`.specify/memory/constitution.md` as the runtime reference for all Spec Kit
commands.

**Version**: 1.0.0 | **Ratified**: 2026-08-26 | **Last Amended**: 2026-08-26
