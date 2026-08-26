# Data Model: DevTrack Platform

**Date**: 2026-08-26
**Feature**: [spec.md](./spec.md)

## Enums

### DeveloperLevel
| Value | Description |
|-------|-------------|
| JUNIOR | Entry-level developer |
| MID | Mid-level developer |
| SENIOR | Senior developer |
| LEAD | Lead/principal developer |
| UNSPECIFIED | User has not taken or skipped the assessment |

### Track
| Value | Description |
|-------|-------------|
| FRONTEND | Frontend development |
| BACKEND | Backend development |
| FULLSTACK | Full-stack development |
| MOBILE | Mobile development |
| DEVOPS | DevOps / infrastructure |

### NodeStatus
| Value | Description |
|-------|-------------|
| NOT_STARTED | Default state — node not yet started |
| IN_PROGRESS | User is currently working on this skill |
| COMPLETE | User has completed this skill node |

### ContentType
| Value | Description |
|-------|-------------|
| ARTICLE | Text-based article |
| VIDEO | Video content |
| QUIZ | Interactive quiz |
| EXERCISE | Hands-on exercise |

### AchievementType
| Value | Description | Trigger |
|-------|-------------|---------|
| SEVEN_DAY_STREAK | 7 consecutive days of content completion | streakCount reaches 7 |
| THIRTY_DAY_STREAK | 30 consecutive days | streakCount reaches 30 |
| ROADMAP_50_PERCENT | 50% of roadmap nodes complete | progress >= 50% |
| ROADMAP_100_PERCENT | 100% of roadmap nodes complete | progress = 100% |
| FIRST_ASSESSMENT | First assessment test taken | First AssessmentResult created |
| FIRST_CONTENT | First daily content completed | First ContentCompletion created |
| LEVEL_UP | First gamified level increase | gamifiedLevel increases from 1 to 2 |

## Entities

### User
The developer account. Owns all other user-specific entities.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, `@default(uuid())` | |
| email | String | `@unique`, not null | Used for login |
| passwordHash | String | not null | bcryptjs, cost factor >= 10 |
| name | String? | | Optional display name |
| createdAt | DateTime | `@default(now())` | |
| updatedAt | DateTime | `@updatedAt` | |

**Relationships**: 1-to-1 with DeveloperProfile, 1-to-many with Roadmap,
AssessmentResult, ContentCompletion, Achievement, RefreshToken.

**Validation**: Email format validated via Zod on input. Password min length 8.

---

### DeveloperProfile
1-to-1 with User. Stores the user's gamification state and track/level.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| userId | String | `@unique`, FK → User.id, onDelete: Cascade | |
| assessedLevel | DeveloperLevel | `@default(UNSPECIFIED)` | From assessment or manual selection |
| track | Track? | | Selected during onboarding |
| xp | Int | `@default(0)` | Cumulative XP |
| gamifiedLevel | Int | `@default(1)` | Derived from XP |
| streakCount | Int | `@default(0)` | Consecutive days |
| lastActiveDate | DateTime? | | Last day content was completed |
| isProfilePublic | Boolean | `@default(false)` | Profile visibility toggle |
| createdAt | DateTime | `@default(now())` | |
| updatedAt | DateTime | `@updatedAt` | |

**Relationships**: Belongs to User (1-to-1).

**State Transitions**:
- `assessedLevel`: UNSPECIFIED → {JUNIOR | MID | SENIOR | LEAD} (on assessment
  completion or manual selection). Can change on retake (every 30 days).
- `streakCount`: 0 → N (increment on daily completion), N → 0 (reset on missed
  day).
- `gamifiedLevel`: 1 → N (increases when XP crosses threshold). Never decreases.
- `isProfilePublic`: false ↔ true (user toggle).

---

### Roadmap
A user's personalized learning path. A user can have multiple roadmaps.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| userId | String | FK → User.id, onDelete: Cascade | |
| track | Track | not null | |
| targetRole | String | not null | e.g., "Senior Backend Developer" |
| createdAt | DateTime | `@default(now())` | |
| updatedAt | DateTime | `@updatedAt` | |

**Relationships**: Belongs to User (many). Has many RoadmapNodes.

**Validation**: `targetRole` is a non-empty string, max 200 chars.

---

### RoadmapNode
A skill within a roadmap, with order and status.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| roadmapId | String | FK → Roadmap.id, onDelete: Cascade | |
| skillName | String | not null | e.g., "React", "PostgreSQL" |
| order | Int | not null | Position in the roadmap (0-indexed) |
| status | NodeStatus | `@default(NOT_STARTED)` | |
| completedAt | DateTime? | | Set when status → COMPLETE, cleared on revert |

**Relationships**: Belongs to Roadmap (many).

**State Transitions**:
- `status`: NOT_STARTED → IN_PROGRESS → COMPLETE. Can revert
  COMPLETE → IN_PROGRESS (clears `completedAt`, recalculates XP and progress).

**Validation**: `order` must be unique within a roadmap (no duplicate positions).
`skillName` is a non-empty string.

---

### AssessmentResult
Records a user's assessment test result. A user can have multiple over time.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| userId | String | FK → User.id, onDelete: Cascade | |
| track | Track | not null | |
| score | Int | not null | 0-100 percentage |
| levelAssigned | DeveloperLevel | not null | Derived from score |
| takenAt | DateTime | `@default(now())` | |

**Relationships**: Belongs to User (many).

**Validation**: `score` is 0-100. Retake allowed only if 30 days have passed
since the last `takenAt` for this user.

---

### MarketSkillData
Aggregated market skill demand data. Not user-specific. Grouped by track.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| track | Track | not null | |
| skillName | String | not null | |
| demandRank | Int | not null | 1 = most in-demand |
| source | String | not null | Data source identifier |
| updatedAt | DateTime | `@updatedAt` | Last aggregation time |

**Relationships**: None (standalone reference data).

**Constraints**: Unique on `(track, skillName, source)`. Indexed on `track`.

---

### DailyContent
Learning content served in the daily feed. Not user-specific.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| track | Track | not null | |
| title | String | not null | |
| bodyRef | String | not null | URL or reference to content body |
| type | ContentType | not null | |
| publishedDate | DateTime | not null | When content becomes available |

**Relationships**: Has many ContentCompletions.

**Constraints**: Indexed on `(track, publishedDate)` for efficient daily
selection queries.

---

### ContentCompletion
Records when a user completes daily content. One per user per content item.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| userId | String | FK → User.id, onDelete: Cascade | |
| contentId | String | FK → DailyContent.id, onDelete: Cascade | |
| completedAt | DateTime | `@default(now())` | |
| xpAwarded | Int | not null | XP granted for this completion |

**Relationships**: Belongs to User (many). Belongs to DailyContent (many).

**Constraints**: Unique on `(userId, contentId)` — prevents duplicate XP awards.

---

### Achievement
Records unlocked achievements. One per user per achievement type.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| userId | String | FK → User.id, onDelete: Cascade | |
| type | AchievementType | not null | |
| unlockedAt | DateTime | `@default(now())` | |

**Relationships**: Belongs to User (many).

**Constraints**: Unique on `(userId, type)` — prevents duplicate unlocks.

---

### RefreshToken
Stores refresh tokens for JWT rotation. One per active session.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| userId | String | FK → User.id, onDelete: Cascade | |
| token | String | `@unique`, not null | The refresh token string |
| expiresAt | DateTime | not null | 7 days from creation |
| createdAt | DateTime | `@default(now())` | |
| revokedAt | DateTime? | | Set when token is rotated or revoked |

**Relationships**: Belongs to User (many).

**State Transitions**: Active (revokedAt is null) → Revoked (revokedAt is set).
Once revoked, a token cannot be used for refresh.

---

### QuestionBank (new — to be added to schema)
Stores assessment questions for the adaptive test.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK | |
| track | Track | not null | |
| level | DeveloperLevel | not null | Target difficulty level |
| questionText | String | not null | |
| options | Json | not null | Array of {id, text} objects |
| correctOptionId | String | not null | ID of correct option in options array |
| category | String | not null | e.g., "Algorithms", "CSS", "System Design" |
| difficultyScore | Int | not null | 1-10 fine-grained difficulty |

**Relationships**: None (standalone reference data).

**Constraints**: Indexed on `(track, level)` for efficient question selection.

---

## Gamification Level Thresholds

| Gamified Level | XP Required | Title |
|---------------|-------------|-------|
| 1 | 0 | Novice |
| 2 | 100 | Apprentice |
| 3 | 300 | Practitioner |
| 4 | 600 | Skilled |
| 5 | 1000 | Expert |
| 6 | 1500 | Master |
| 7 | 2500 | Grandmaster |

**XP Awards**:
- Content completion (article): 10 XP
- Content completion (video): 15 XP
- Content completion (quiz, passed): 25 XP
- Content completion (exercise): 30 XP
- Roadmap node completed: 50 XP

---

## Progress Calculation

Roadmap progress percentage = (count of nodes with status `COMPLETE`) / (total
node count) × 100, rounded to the nearest integer. Calculated in real time on
every node status change. No stored progress field — always derived.
