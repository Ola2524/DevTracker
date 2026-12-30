# DevTrack Backend API Documentation

RESTful API for the DevTrack developer learning platform. Built with Express, TypeScript, and Prisma.

## Overview

- **Base URL**: `/api/v1`
- **Authentication Model**: Most endpoints require a JWT Bearer token in the `Authorization` header (`Authorization: Bearer <accessToken>`). `POST /auth/register` and `POST /auth/login` are public.

## Core Endpoints

### `GET /health` (root level, not under `/api/v1`)

- Description: Service health check.
- Response `200`:

```json
{ "status": "ok", "timestamp": "ISO-8601 string" }
```

### `GET /api/v1/`

- Description: API root info.
- Response `200`:

```json
{ "name": "DevTrack API", "version": "v1", "docs": "/api/v1/docs" }
```

## Authentication Endpoints (Base: `/api/v1/auth`)

### `POST /auth/register`

- Body:

```json
{ "email": "string", "password": "string (min 8 chars)", "name": "string (optional, max 100)" }
```

- Response `201`:

```json
{ "user": { "id": "string", "email": "string", "name": "string" }, "accessToken": "string", "refreshToken": "string" }
```

- Response `409`: Email already registered.

### `POST /auth/login`

- Body:

```json
{ "email": "string", "password": "string" }
```

- Response `200`:

```json
{ "user": { "id": "string", "email": "string", "name": "string" }, "accessToken": "string", "refreshToken": "string" }
```

- Response `401`: Invalid credentials.

### `POST /auth/refresh`

- Body:

```json
{ "refreshToken": "string" }
```

- Response `200`:

```json
{ "accessToken": "string", "refreshToken": "string" }
```

- Response `401`: Token invalid/expired/revoked.
- Behavior: Revokes old refresh token, issues new pair.

### `POST /auth/logout`

- Auth: Required.
- Body:

```json
{ "refreshToken": "string" }
```

- Response `200`:

```json
{ "message": "Logged out successfully" }
```

### `DELETE /auth/account`

- Auth: Required.
- Response `200`:

```json
{ "message": "Account deleted successfully" }
```

- Behavior: Cascades deletion of all user data.

### `GET /auth/me`

- Auth: Required.
- Response `200`:

```json
{
  "user": { "id": "string", "email": "string", "name": "string" },
  "profile": {
    "assessedLevel": "string",
    "track": "string",
    "xp": 0,
    "gamifiedLevel": 0,
    "streakCount": 0,
    "lastActiveDate": "ISO-8601 string",
    "isProfilePublic": true
  }
}
```

### `GET /auth/export`

- Auth: Required.
- Response `200`: Full JSON export of user data (user, profile, roadmaps, assessmentResults, contentCompletions, achievements).
- Headers: `Content-Disposition: attachment; filename="devtrack-data-{userId}.json"`

## Error Handling

- Standard error format:

```json
{ "status": "error", "message": "string" }
```

- Common status codes:

| Status | Meaning |
| ------ | ------- |
| 400 | Bad Request / Validation |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

> **Note**: The auth routers are planned but not yet mounted in `backend/src/routes/index.ts` (TODO comments). Only `GET /health` and `GET /api/v1/` are currently implemented.

## Roadmaps Endpoints (Base: `/api/v1/roadmaps`)

- Note: All endpoints require authentication.

### `POST /roadmaps`

- Body:

```json
{ "track": "FRONTEND|BACKEND|FULLSTACK|MOBILE|DEVOPS", "targetRole": "string", "useTemplate": "boolean" }
```

- Response `201`:

```json
{ "id", "track", "targetRole", "nodes": [ { "id", "skillName", "order", "status", "completedAt" } ], "createdAt" }
```

### `GET /roadmaps`

- Response `200`:

```json
{ "roadmaps": [ { "id", "track", "targetRole", "progress", "nodeCount", "completedCount" } ] }
```

### `GET /roadmaps/:id`

- Response `200`: Full roadmap object with nodes array.
- Response `404`: Not found or not owned by user.

### `PUT /roadmaps/:id`

- Body:

```json
{ "targetRole": "string", "nodes": [ { "id"?, "skillName", "order", "remove"? } ] }
```

- Response `200`: Updated roadmap object.
- Behavior: Creates new nodes (no id), deletes nodes (`remove: true`), updates existing. Reassigns order.

### `POST /roadmaps/:id/nodes`

- Body:

```json
{ "skillName": "string", "order": "number" }
```

- Response `201`:

```json
{ "id", "skillName", "order", "status": "NOT_STARTED", "completedAt": null }
```

### `PUT /roadmaps/:id/nodes/:nodeId/status`

- Body:

```json
{ "status": "NOT_STARTED|IN_PROGRESS|COMPLETE" }
```

- Response `200`:

```json
{ "node": { ... }, "roadmapProgress": "number", "xpAwarded": "number", "totalXp": "number", "achievementsUnlocked": [ { "type", "unlockedAt" } ] }
```

- Behavior: Triggers XP award and achievement checks if status becomes `COMPLETE`.

## Assessment Endpoints (Base: `/api/v1/assessment`)

- Note: All endpoints require authentication.

### `POST /assessment/start`

- Body:

```json
{ "track": "string" }
```

- Response `200`:

```json
{ "assessmentId", "track", "questions": [ { "id", "questionText", "options": [ { "id", "text" } ], "category" } ], "totalQuestions", "currentQuestionIndex" }
```

- Response `409`: Assessment taken within last 30 days.
- Behavior: Resumes draft from Redis if available, else generates new adaptive questions.

### `POST /assessment/submit`

- Body:

```json
{ "assessmentId": "string", "answers": [ { "questionId", "selectedOptionId" } ] }
```

- Response `200`:

```json
{ "score", "levelAssigned", "categoryBreakdown": [ { "category", "correct", "total" } ] }
```

- Behavior: Saves result, updates profile level, seeds roadmap, clears Redis draft.

### `GET /assessment/result`

- Response `200`:

```json
{ "track", "score", "levelAssigned", "takenAt", "categoryBreakdown" }
```

- Response `404`: No result found.

## Daily Feed Endpoints (Base: `/api/v1/feed`)

- Note: All endpoints require authentication.

### `GET /feed/daily`

- Response `200`:

```json
{ "date": "ISO-8601 string", "content": [ { "id", "title", "type", "bodyRef", "track", "isCompleted", "xpReward" } ], "streakInfo": { "currentStreak", "streakAtRisk" } }
```

- Behavior: Caches in Redis for 24h. Prioritizes IN_PROGRESS roadmap skills.

### `POST /feed/:contentId/complete`

- Response `200`:

```json
{ "completion": { "contentId", "completedAt", "xpAwarded" }, "gamification": { "totalXp", "gamifiedLevel", "streakCount", "levelUp" }, "achievementsUnlocked": [ ... ] }
```

- Response `409`: Already completed.
- Behavior: Transactional update of XP, streak, level, and achievements. Invalidates Redis cache.

### `GET /feed/history`

- Query: `?limit=30&offset=0`
- Response `200`:

```json
{ "completions": [ { "contentId", "title", "type", "completedAt", "xpAwarded" } ], "total", "limit", "offset" }
```

## Market Insights Endpoints (Base: `/api/v1/market`)

- Note: All endpoints require authentication.

### `GET /market/skills`

- Query: `?track=BACKEND&limit=20`
- Response `200`:

```json
{ "track", "lastUpdated", "isStale", "skills": [ { "skillName", "demandRank", "inUserRoadmap", "userNodeStatus" } ] }
```

### `GET /market/insights`

- Response `200`:

```json
{ "track", "lastUpdated", "isStale", "topSkills": [ ... ], "missingFromRoadmap": [ ... ], "roadmapCoverage" }
```

### `GET /market/gaps`

- Response `200`:

```json
{ "track", "lastUpdated", "gaps": [ { "skillName", "demandRank", "inRoadmap", "completed" } ], "hasGaps" }
```

## Gamification Endpoints (Base: `/api/v1/gamification`)

- Note: All endpoints require authentication.

### `GET /gamification/status`

- Response `200`:

```json
{ "xp", "gamifiedLevel", "levelTitle", "xpToNextLevel", "nextLevel", "streakCount", "lastActiveDate", "assessedLevel" }
```

### `GET /gamification/achievements`

- Response `200`:

```json
{ "achievements": [ { "type", "unlocked", "unlockedAt", "description" } ], "unlockedCount", "totalCount" }
```

### `POST /gamification/xp` (Internal/Service)

- Body:

```json
{ "userId", "amount", "reason", "referenceId" }
```

- Response `200`:

```json
{ "totalXp", "gamifiedLevel", "levelUp", "achievementsUnlocked" }
```

- Note: Documented for completeness, typically called by other services.

## User Profile Endpoints (Base: `/api/v1/profile`)

### `GET /profile`

- Auth: Required.
- Response `200`:

```json
{ "userId", "name", "assessedLevel", "track", "gamifiedLevel", "levelTitle", "xp", "streakCount", "isProfilePublic", "roadmaps": [ ... ], "achievements": [ ... ] }
```

### `PUT /profile/visibility`

- Auth: Required.
- Body:

```json
{ "isPublic": "boolean" }
```

- Response `200`:

```json
{ "isProfilePublic", "shareableLink" }
```

### `GET /profile/:userId/public`

- Auth: Not required.
- Response `200`: Public profile data (excludes email, exact XP, private roadmap nodes).
- Response `403`: Profile is private.
