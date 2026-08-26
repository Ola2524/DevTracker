---

description: "Task list for DevTrack Platform feature implementation"
---

# Tasks: DevTrack Platform

**Input**: Design documents from `/specs/001-devtrack-platform/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are included per the constitution's testing standards (Vitest for unit and integration).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/src/`
- Backend modules: `backend/src/modules/<feature>/`
- Frontend pages: `frontend/src/app/<route>/`
- Frontend components: `frontend/src/components/<group>/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify existing scaffolding and add missing shared tooling

- [ ] T001 Verify backend scaffolding: confirm `backend/src/app.ts`, `backend/src/index.ts`, `backend/src/config/*` exist and boot cleanly
- [ ] T002 Verify frontend scaffolding: confirm `frontend/src/app/layout.tsx`, `frontend/src/app/page.tsx` exist and dev server boots
- [ ] T003 [P] Add QuestionBank model to `backend/prisma/schema.prisma` with fields: id, track, level, questionText, options (Json), correctOptionId, category, difficultyScore; indexed on (track, level)
- [ ] T004 [P] Add notification preferences fields to DeveloperProfile in `backend/prisma/schema.prisma`: inAppNotifications (Boolean default true), emailNotifications (Boolean default false), pushNotifications (Boolean default false), reminderTime (String default "18:00")
- [ ] T005 Run `npx prisma migrate dev --name add_questionbank_and_notifications` in `backend/` to apply schema changes
- [ ] T006 [P] Run `npx prisma generate` in `backend/` to regenerate Prisma client with new models

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [ ] T007 [P] Create JWT utility in `backend/src/utils/jwt.ts` — signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken; 15m access, 7d refresh expiry
- [ ] T008 [P] Create auth middleware in `backend/src/middleware/auth.ts` — extracts Bearer token, verifies, attaches userId to req, returns 401 on invalid/missing token
- [ ] T009 [P] Create Zod validation middleware in `backend/src/middleware/validate.ts` — generic middleware that validates req.body/req.params/req.query against a Zod schema
- [ ] T010 [P] Create shared types export in `backend/src/types/shared.ts` — re-export Prisma-generated types and shared interfaces for frontend consumption
- [ ] T011 [P] Create API client generator script in `backend/scripts/generate-api-types.ts` — exports Zod-inferred types to `frontend/src/lib/api-types.ts`
- [ ] T012 [P] Create frontend API client in `frontend/src/lib/api.ts` — fetch wrapper with JWT attachment, refresh token rotation, error normalization, typed responses from api-types.ts
- [ ] T013 [P] Create frontend auth context in `frontend/src/lib/auth.tsx` — AuthProvider, useAuth hook, login/register/logout functions, token storage in memory + localStorage for refresh
- [ ] T014 [P] Create XP utility in `backend/src/utils/xp.ts` — XP award constants per content type, gamified level threshold table, calculateLevel(xp) function, xpToNextLevel(xp) function
- [ ] T015 [P] Create roadmap template data in `backend/src/modules/roadmaps/roadmap-templates.ts` — default skill node lists per track (FRONTEND, BACKEND, FULLSTACK, MOBILE, DEVOPS) and per level (JUNIOR, MID, SENIOR, LEAD)
- [ ] T016 [P] Create assessment question seed data in `backend/prisma/seed-questions.ts` — 10+ questions per track across levels with categories, options, correctOptionId, difficultyScore
- [ ] T017 Update `backend/prisma/seed.ts` to call both market skill seed and question bank seed
- [ ] T018 Run `npm run db:seed` in `backend/` to seed questions and market data
- [ ] T019 [P] Create base layout component in `frontend/src/components/layout/AppShell.tsx` — nav bar with logo, navigation links, user menu, auth-aware rendering
- [ ] T020 [P] Create UI primitives in `frontend/src/components/ui/` — Button.tsx, Input.tsx, Card.tsx, Badge.tsx, ProgressBar.tsx, Spinner.tsx; all WCAG 2.1 AA compliant with keyboard nav and aria attributes
- [ ] T021 [P] Create frontend route guard in `frontend/src/components/layout/RequireAuth.tsx` — redirects to /login if not authenticated

**Checkpoint**: Foundation ready — user story implementation can now begin in parallel

---

## Phase 3: User Story 1 — Registration & Onboarding (Priority: P1) MVP

**Goal**: A new developer can register, select a track, take or skip the skill assessment, and get assigned a level that seeds their roadmap.

**Independent Test**: Register a new account, select a track, complete or skip the assessment, and verify the assigned level is stored and visible via `GET /api/v1/auth/me`.

### Tests for User Story 1

- [ ] T022 [P] [US1] Unit test for password hashing in `backend/tests/unit/auth.test.ts` — verify bcrypt hash and compare
- [ ] T023 [P] [US1] Unit test for JWT sign/verify in `backend/tests/unit/jwt.test.ts` — verify token generation and validation
- [ ] T024 [P] [US1] Unit test for assessment scoring in `backend/tests/unit/assessment-scoring.test.ts` — verify score-to-level mapping (0-30% Junior, 31-60% Mid, 61-85% Senior, 86-100% Lead)
- [ ] T025 [P] [US1] Integration test for register endpoint in `backend/tests/integration/auth.test.ts` — register, login, refresh, logout, me, account delete
- [ ] T026 [P] [US1] Integration test for assessment endpoints in `backend/tests/integration/assessment.test.ts` — start, submit, result, eligibility, 30-day retake block

### Implementation for User Story 1

- [ ] T027 [P] [US1] Create auth Zod schemas in `backend/src/modules/auth/auth.schema.ts` — registerSchema, loginSchema, refreshSchema
- [ ] T028 [P] [US1] Create auth service in `backend/src/modules/auth/auth.service.ts` — register (hash password, create User + DeveloperProfile), login (verify password, issue tokens, store RefreshToken), refresh (rotate token), logout (revoke token), deleteAccount (cascade), exportData (GDPR export)
- [ ] T029 [US1] Create auth controller in `backend/src/modules/auth/auth.controller.ts` — handlers for register, login, refresh, logout, me, account delete, export
- [ ] T030 [US1] Create auth routes in `backend/src/modules/auth/auth.routes.ts` — POST /register, POST /login, POST /refresh, POST /logout, DELETE /account, GET /me, GET /export; mount at /api/v1/auth
- [ ] T031 [US1] Wire auth routes into main router in `backend/src/routes/index.ts`
- [ ] T032 [P] [US1] Create assessment Zod schemas in `backend/src/modules/assessment/assessment.schema.ts` — startSchema, submitSchema, answerSchema
- [ ] T033 [P] [US1] Create assessment service in `backend/src/modules/assessment/assessment.service.ts` — start (select 10 adaptive questions from QuestionBank, save draft to Redis with 24h TTL), submit (score answers, assign level, create AssessmentResult, update DeveloperProfile.assessedLevel, clear Redis draft, check FIRST_ASSESSMENT achievement), getResult, checkEligibility (30-day rule)
- [ ] T034 [US1] Create assessment controller in `backend/src/modules/assessment/assessment.controller.ts` — handlers for start, submit, result, eligibility
- [ ] T035 [US1] Create assessment routes in `backend/src/modules/assessment/assessment.routes.ts` — POST /start, POST /submit, GET /result, GET /eligibility; mount at /api/v1/assessment
- [ ] T036 [US1] Wire assessment routes into main router in `backend/src/routes/index.ts`
- [ ] T037 [P] [US1] Create register page in `frontend/src/app/(auth)/register/page.tsx` — email/password form, calls API register, stores tokens, redirects to onboarding
- [ ] T038 [P] [US1] Create login page in `frontend/src/app/(auth)/login/page.tsx` — email/password form, calls API login, stores tokens, redirects to dashboard
- [ ] T039 [US1] Create onboarding page in `frontend/src/app/onboarding/page.tsx` — track selection (5 tracks), assessment offer (take or skip), manual level picker if skipped
- [ ] T040 [US1] Create assessment test page in `frontend/src/app/onboarding/assessment/page.tsx` — renders adaptive questions, submits answers, displays result with category breakdown
- [ ] T041 [US1] Create auth route guard redirect logic in `frontend/src/middleware.ts` — protect /dashboard, /onboarding, /roadmaps routes; redirect to /login if unauthenticated

**Checkpoint**: User Story 1 fully functional — users can register, log in, take/skip assessment, and view their level

---

## Phase 4: User Story 2 — Customizable Roadmap Builder (Priority: P1)

**Goal**: A developer can create a roadmap from a default template, add/remove/reorder skill nodes, set a target role, and save multiple roadmaps.

**Independent Test**: Create a roadmap from template, add/remove/reorder nodes, set target role, save, and verify it persists via `GET /api/v1/roadmaps/:id`.

### Tests for User Story 2

- [ ] T042 [P] [US2] Unit test for roadmap template generation in `backend/tests/unit/roadmap-templates.test.ts` — verify correct skills returned per track/level combo
- [ ] T043 [P] [US2] Integration test for roadmap CRUD in `backend/tests/integration/roadmaps.test.ts` — create, list, get, update, add node

### Implementation for User Story 2

- [ ] T044 [P] [US2] Create roadmap Zod schemas in `backend/src/modules/roadmaps/roadmaps.schema.ts` — createSchema, updateSchema, addNodeSchema, updateNodeStatusSchema
- [ ] T045 [P] [US2] Create roadmap service in `backend/src/modules/roadmaps/roadmaps.service.ts` — create (auto-populate from roadmap-templates.ts based on track+level), list (all for user with progress summary), get (single with nodes), update (bulk add/remove/reorder nodes), addNode, updateNodeStatus (triggers progress recalc, XP award/deduct, achievement check), getProgress
- [ ] T046 [US2] Create roadmap controller in `backend/src/modules/roadmaps/roadmaps.controller.ts` — handlers for create, list, get, update, addNode, updateNodeStatus, getProgress
- [ ] T047 [US2] Create roadmap routes in `backend/src/modules/roadmaps/roadmaps.routes.ts` — POST /, GET /, GET /:id, PUT /:id, POST /:id/nodes, PUT /:id/nodes/:nodeId/status, GET /:id/progress; mount at /api/v1/roadmaps
- [ ] T048 [US2] Wire roadmap routes into main router in `backend/src/routes/index.ts`
- [ ] T049 [P] [US2] Create roadmap list page in `frontend/src/app/roadmaps/page.tsx` — lists all user roadmaps with progress bars, create new button
- [ ] T050 [P] [US2] Create roadmap detail page in `frontend/src/app/roadmaps/[id]/page.tsx` — visual roadmap path, edit mode (add/remove/reorder), target role display
- [ ] T051 [P] [US2] Create roadmap visual component in `frontend/src/components/roadmap/RoadmapPath.tsx` — renders ordered nodes as a visual path, drag-and-drop reordering, status badges
- [ ] T052 [P] [US2] Create add node form component in `frontend/src/components/roadmap/AddNodeForm.tsx` — skill name input, order selection, submit
- [ ] T053 [US2] Create roadmap editor logic in `frontend/src/components/roadmap/RoadmapEditor.tsx` — handles add/remove/reorder state, save action, unsaved changes warning

**Checkpoint**: User Story 2 fully functional — users can create, edit, and save roadmaps

---

## Phase 5: User Story 3 — Roadmap Progress Tracking (Priority: P1)

**Goal**: A developer can update node statuses (Not Started / In Progress / Complete) and see real-time progress percentage recalculation with XP adjustments.

**Independent Test**: Open a roadmap, cycle a node through all three states, and verify progress percentage and XP update correctly.

### Tests for User Story 3

- [ ] T054 [P] [US3] Unit test for progress calculation in `backend/tests/unit/progress.test.ts` — verify percentage = completed / total * 100, edge cases (0 nodes, all complete, revert)
- [ ] T055 [P] [US3] Unit test for XP recalculation on node revert in `backend/tests/unit/xp-revert.test.ts` — verify 50 XP deducted on COMPLETE→IN_PROGRESS, progress recalculated
- [ ] T056 [P] [US3] Integration test for node status update in `backend/tests/integration/node-status.test.ts` — update to COMPLETE, verify XP awarded; revert to IN_PROGRESS, verify XP deducted

### Implementation for User Story 3

- [ ] T057 [US3] Implement progress recalculation in `backend/src/modules/roadmaps/roadmaps.service.ts` — updateNodeStatus wraps in Prisma $transaction: update node status, set/clear completedAt, recalculate progress, award/deduct 50 XP, check ROADMAP_50_PERCENT and ROADMAP_100_PERCENT achievements (depends on T045)
- [ ] T058 [US3] Create progress bar component in `frontend/src/components/roadmap/ProgressTracker.tsx` — displays overall percentage, node status counts, updates in real-time on status change
- [ ] T059 [US3] Create node status selector in `frontend/src/components/roadmap/NodeStatusSelector.tsx` — three-state toggle (Not Started / In Progress / Complete), calls API, optimistic update
- [ ] T060 [US3] Update roadmap detail page in `frontend/src/app/roadmaps/[id]/page.tsx` to integrate ProgressTracker and NodeStatusSelector (depends on T050, T058, T059)

**Checkpoint**: User Story 3 fully functional — users can track progress with real-time updates

---

## Phase 6: User Story 4 — Automated Market-Requirement Tracking (Priority: P1)

**Goal**: An automated pipeline aggregates job-market skill demand per track on a schedule, and a dashboard displays ranked skills with gap flags.

**Independent Test**: Trigger the aggregation pipeline, open the Market Insights dashboard, and verify ranked skills are displayed with missing-skill flags.

### Tests for User Story 4

- [ ] T061 [P] [US4] Unit test for skill normalization and ranking in `backend/tests/unit/market-aggregator.test.ts` — verify frequency counting, ranking, deduplication
- [ ] T062 [P] [US4] Integration test for market endpoints in `backend/tests/integration/market.test.ts` — get skills, get insights, stale data fallback, source failure handling

### Implementation for User Story 4

- [ ] T063 [P] [US4] Create market data source adapter interface in `backend/src/modules/market/market-source-adapter.ts` — defines interface for pluggable data sources with fetch() method
- [ ] T064 [P] [US4] Create RemoteOK adapter in `backend/src/modules/market/sources/remoteok-adapter.ts` — fetches job listings, extracts skill tags, returns raw skill frequency data
- [ ] T065 [US4] Create market aggregator job in `backend/src/jobs/market-aggregator.ts` — node-cron scheduled job that calls adapters, normalizes skills, ranks by frequency, upserts MarketSkillData, caches results in Redis, handles source failures with last-known-good fallback
- [ ] T066 [US4] Register market aggregator cron job in `backend/src/index.ts` — schedule daily at 06:00 server time
- [ ] T067 [P] [US4] Create market Zod schemas in `backend/src/modules/market/market.schema.ts` — skillsQuerySchema, gapAddSchema
- [ ] T068 [P] [US4] Create market service in `backend/src/modules/market/market.service.ts` — getSkills (read from Redis cache, compare against user roadmap, flag missing), getInsights (summary with coverage %), getGaps (ranked gap list vs completed skills), addGapSkill (add to roadmap in one action), handle stale data flag
- [ ] T069 [US4] Create market controller in `backend/src/modules/market/market.controller.ts` — handlers for skills, insights, gaps, addGapSkill
- [ ] T070 [US4] Create market routes in `backend/src/modules/market/market.routes.ts` — GET /skills?track=, GET /insights, GET /gaps, POST /gaps/add; mount at /api/v1/market
- [ ] T071 [US4] Wire market routes into main router in `backend/src/routes/index.ts`
- [ ] T072 [P] [US4] Create Market Insights dashboard page in `frontend/src/app/market/page.tsx` — displays top in-demand skills, missing-from-roadmap flags, last updated timestamp, stale data indicator
- [ ] T073 [P] [US4] Create skill demand card component in `frontend/src/components/market/SkillDemandCard.tsx` — shows skill name, demand rank, in-roadmap badge, add-to-roadmap button for missing skills

**Checkpoint**: User Story 4 fully functional — market data auto-refreshes and dashboard shows insights

---

## Phase 7: User Story 5 — Daily Content Feed with Gamified Progression (Priority: P1)

**Goal**: A developer sees daily roadmap-relevant content, completes it, and earns XP, streak increments, and gamified level updates in a single transaction.

**Independent Test**: Open the daily feed, complete content, and verify XP, streak, and gamified level all update within the same session.

### Tests for User Story 5

- [ ] T074 [P] [US5] Unit test for XP calculation in `backend/tests/unit/xp.test.ts` — verify XP awards per content type (article 10, video 15, quiz 25, exercise 30, roadmap node 50)
- [ ] T075 [P] [US5] Unit test for streak logic in `backend/tests/unit/streak.test.ts` — increment on consecutive day, reset on missed day, no change on same day, reset to 1 after gap
- [ ] T076 [P] [US5] Unit test for gamified level thresholds in `backend/tests/unit/gamified-level.test.ts` — verify level mapping from XP, xpToNextLevel calculation
- [ ] T077 [P] [US5] Integration test for feed endpoints in `backend/tests/integration/feed.test.ts` — get daily, complete content (verify transactional XP+streak+level+achievement), duplicate completion block, history

### Implementation for User Story 5

- [ ] T078 [P] [US5] Create daily content selector job in `backend/src/jobs/daily-content-selector.ts` — node-cron at 00:01, selects content per track from DailyContent pool matching active roadmap nodes (IN_PROGRESS priority), caches in Redis as daily:feed:{userId} with 24h TTL
- [ ] T079 [US5] Register daily content selector cron job in `backend/src/index.ts` (depends on T066)
- [ ] T080 [P] [US5] Create feed Zod schemas in `backend/src/modules/feed/feed.schema.ts` — completeSchema
- [ ] T081 [US5] Create feed service in `backend/src/modules/feed/feed.service.ts` — getDaily (read from Redis cache, attach isCompleted flag from ContentCompletion, compute streakAtRisk), complete (Prisma $transaction: create ContentCompletion, add XP, increment/reset streak, recalculate gamifiedLevel, update lastActiveDate, check FIRST_CONTENT/SEVEN_DAY_STREAK/THIRTY_DAY_STREAK/LEVEL_UP achievements, invalidate Redis cache), getHistory
- [ ] T082 [US5] Create feed controller in `backend/src/modules/feed/feed.controller.ts` — handlers for daily, complete, history
- [ ] T083 [US5] Create feed routes in `backend/src/modules/feed/feed.routes.ts` — GET /daily, POST /:contentId/complete, GET /history; mount at /api/v1/feed
- [ ] T084 [US5] Wire feed routes into main router in `backend/src/routes/index.ts`
- [ ] T085 [P] [US5] Create gamification service in `backend/src/modules/gamification/gamification.service.ts` — getStatus (xp, level, streak, assessedLevel, xpToNextLevel), getAchievements (all types with unlocked status), awardXp (internal — add XP, recalc level, check LEVEL_UP)
- [ ] T086 [P] [US5] Create gamification controller in `backend/src/modules/gamification/gamification.controller.ts` — handlers for status, achievements
- [ ] T087 [P] [US5] Create gamification routes in `backend/src/modules/gamification/gamification.routes.ts` — GET /status, GET /achievements; mount at /api/v1/gamification
- [ ] T088 [US5] Wire gamification routes into main router in `backend/src/routes/index.ts`
- [ ] T089 [P] [US5] Create daily feed page in `frontend/src/app/feed/page.tsx` — displays today's content cards, streak banner, streak-at-risk warning
- [ ] T090 [P] [US5] Create content card component in `frontend/src/components/feed/ContentCard.tsx` — title, type icon, XP reward badge, complete button, completed state
- [ ] T091 [P] [US5] Create gamification header component in `frontend/src/components/gamification/GamificationHeader.tsx` — displays gamified level (distinct from assessed level), XP bar, streak counter, level title
- [ ] T092 [US5] Create level-up celebration component in `frontend/src/components/gamification/LevelUpToast.tsx` — toast notification when gamifiedLevel increases, distinct visual from assessed level

**Checkpoint**: User Story 5 fully functional — daily feed serves content, gamification loop works transactionally

---

## Phase 8: User Story 6 — Streaks & Achievements (Priority: P2)

**Goal**: Achievements unlock for milestones (7-day streak, 50% roadmap, first assessment, first content, level up) with in-app notifications and profile display.

**Independent Test**: Perform qualifying actions and verify achievements unlock, notify, and appear on the profile.

### Tests for User Story 6

- [ ] T093 [P] [US6] Unit test for achievement idempotency in `backend/tests/unit/achievements.test.ts` — verify unique constraint prevents duplicate unlocks, all 7 types checked
- [ ] T094 [P] [US6] Integration test for achievement unlocking in `backend/tests/integration/achievements.test.ts` — trigger SEVEN_DAY_STREAK, ROADMAP_50_PERCENT, FIRST_ASSESSMENT, FIRST_CONTENT, LEVEL_UP; verify no duplicates

### Implementation for User Story 6

- [ ] T095 [US6] Create achievement checker utility in `backend/src/modules/gamification/achievement-checker.ts` — checkAndUnlock(userId, type) function using Prisma upsert with unique constraint for idempotency; returns unlocked achievement or null
- [ ] T096 [US6] Integrate achievement checks into feed completion flow in `backend/src/modules/feed/feed.service.ts` — call achievement-checker for FIRST_CONTENT, SEVEN_DAY_STREAK, THIRTY_DAY_STREAK, LEVEL_UP after content completion (depends on T081, T095)
- [ ] T097 [US6] Integrate achievement checks into roadmap node completion in `backend/src/modules/roadmaps/roadmaps.service.ts` — call achievement-checker for ROADMAP_50_PERCENT, ROADMAP_100_PERCENT after node status update (depends on T057, T095)
- [ ] T098 [US6] Integrate FIRST_ASSESSMENT check into assessment submit in `backend/src/modules/assessment/assessment.service.ts` — call achievement-checker after AssessmentResult creation (depends on T033, T095)
- [ ] T099 [P] [US6] Create in-app notification component in `frontend/src/components/gamification/AchievementToast.tsx` — toast that appears on achievement unlock, shows badge icon and description
- [ ] T100 [P] [US6] Create achievements display component in `frontend/src/components/gamification/AchievementGrid.tsx` — grid of all 7 achievement types, locked/unlocked state, unlock date

**Checkpoint**: User Story 6 fully functional — achievements unlock idempotently with notifications

---

## Phase 9: User Story 7 — Skill Gap Analysis (Priority: P2)

**Goal**: A developer can view a ranked gap list comparing completed skills against market demand and add missing skills to their roadmap in one action.

**Independent Test**: Open the Skill Gap view, verify the ranked gap list, add a gap skill to the roadmap, and verify it appears.

### Tests for User Story 7

- [ ] T101 [P] [US7] Unit test for gap ranking in `backend/tests/unit/gap-analysis.test.ts` — verify ranking by demandRank, includes both not-in-roadmap and not-completed, empty-gap state
- [ ] T102 [P] [US7] Integration test for gap endpoints in `backend/tests/integration/gap-analysis.test.ts` — get gaps, add gap skill, verify no-gaps state

### Implementation for User Story 7

- [ ] T103 [P] [US7] Create gap analysis service method in `backend/src/modules/market/market.service.ts` — getGaps (compare MarketSkillData against user's completed RoadmapNodes, rank by demandRank, return gap list or congratulatory no-gaps state with adjacent track suggestion) (depends on T068)
- [ ] T104 [P] [US7] Create add-gap-skill method in `backend/src/modules/market/market.service.ts` — addGapSkill (add skill as RoadmapNode to specified roadmap, return 409 if already exists) (depends on T068)
- [ ] T105 [US7] Add gap analysis routes to market router in `backend/src/modules/market/market.routes.ts` — GET /gaps and POST /gaps/add already defined in contract (depends on T070)
- [ ] T106 [P] [US7] Create Skill Gap page in `frontend/src/app/market/gaps/page.tsx` — ranked gap list, add-to-roadmap buttons, no-gaps congratulatory state with adjacent track suggestion
- [ ] T107 [P] [US7] Create gap skill card component in `frontend/src/components/market/GapSkillCard.tsx` — skill name, demand rank, in-roadmap status, completed status, add-to-roadmap button

**Checkpoint**: User Story 7 fully functional — gap analysis connects market data to roadmap

---

## Phase 10: User Story 8 — Notifications & Reminders (Priority: P2)

**Goal**: The system sends at most one daily reminder to users who haven't consumed daily content, via their preferred channel, linking to the daily feed.

**Independent Test**: Simulate a user who hasn't consumed daily content near end of day and verify a single reminder is sent.

### Tests for User Story 8

- [ ] T108 [P] [US8] Unit test for notification deduplication in `backend/tests/unit/notifications.test.ts` — verify no duplicate reminders on same day, disabled channels send nothing
- [ ] T109 [P] [US8] Integration test for notification job in `backend/tests/integration/notifications.test.ts` — end-of-day check sends reminder, already-completed users skipped, disabled users skipped

### Implementation for User Story 8

- [ ] T110 [US8] Create notification sender job in `backend/src/jobs/notification-sender.ts` — node-cron at user's reminderTime, checks DeveloperProfile.lastActiveDate != today, sends reminder via enabled channels (in-app, email, push), uses Redis SETNX key notification:sent:{userId}:{date} for deduplication
- [ ] T111 [US8] Register notification sender cron job in `backend/src/index.ts` (depends on T079)
- [ ] T112 [P] [US8] Create notification service in `backend/src/modules/profile/notification.service.ts` — getPreferences, updatePreferences, sendInAppNotification (store in Redis list), sendEmailNotification (stub for v1 — logs structured JSON), sendPushNotification (stub for v1)
- [ ] T113 [P] [US8] Create notification controller in `backend/src/modules/profile/notification.controller.ts` — handlers for get/put preferences
- [ ] T114 [P] [US8] Create notification routes in `backend/src/modules/profile/notification.routes.ts` — GET /notifications, PUT /notifications; mount at /api/v1/profile
- [ ] T115 [US8] Wire notification routes into main router in `backend/src/routes/index.ts`
- [ ] T116 [P] [US8] Create notification preferences page in `frontend/src/app/settings/notifications/page.tsx` — toggle in-app/email/push, set reminder time
- [ ] T117 [P] [US8] Create in-app notification bell in `frontend/src/components/layout/NotificationBell.tsx` — reads in-app notifications from Redis, dropdown list, links to daily feed

**Checkpoint**: User Story 8 fully functional — reminders sent once daily with deduplication

---

## Phase 11: User Story 9 — User Profile/Portfolio (Priority: P2)

**Goal**: A developer can view their profile (level, progress, achievements, streak) and toggle visibility between public (shareable link) and private.

**Independent Test**: Navigate to profile, verify all data displays, toggle to public, access the shareable link without login, toggle to private, verify link is disabled.

### Tests for User Story 9

- [ ] T118 [P] [US9] Integration test for profile endpoints in `backend/tests/integration/profile.test.ts` — get own profile, toggle visibility, public profile accessible without auth, private profile returns 403

### Implementation for User Story 9

- [ ] T119 [P] [US9] Create profile Zod schemas in `backend/src/modules/profile/profile.schema.ts` — visibilitySchema
- [ ] T120 [P] [US9] Create profile service in `backend/src/modules/profile/profile.service.ts` — getOwnProfile (level, roadmaps with progress, achievements, streak), updateVisibility (toggle isProfilePublic, generate shareable link), getPublicProfile (return display data only if isProfilePublic=true, exclude email/XP/lastActiveDate, return 403 if private)
- [ ] T121 [US9] Create profile controller in `backend/src/modules/profile/profile.controller.ts` — handlers for get profile, update visibility, get public profile
- [ ] T122 [US9] Create profile routes in `backend/src/modules/profile/profile.routes.ts` — GET /profile, PUT /profile/visibility, GET /profile/:userId/public; mount at /api/v1
- [ ] T123 [US9] Wire profile routes into main router in `backend/src/routes/index.ts`
- [ ] T124 [P] [US9] Create profile page in `frontend/src/app/profile/page.tsx` — displays assessed level, gamified level (visually distinct), roadmap progress, achievements grid, streak, visibility toggle, shareable link
- [ ] T125 [P] [US9] Create public profile page in `frontend/src/app/profile/[userId]/page.tsx` — public-facing view, no auth required, shows level, progress, achievements, streak; "profile is private" state
- [ ] T126 [P] [US9] Create shareable link component in `frontend/src/components/profile/ShareableLink.tsx` — copy-to-clipboard button, enabled when public, disabled when private

**Checkpoint**: User Story 9 fully functional — profiles display data and support public/private sharing

---

## Phase 12: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T127 [P] Add dashboard page in `frontend/src/app/dashboard/page.tsx` — aggregates daily feed preview, roadmap progress summary, streak/gamification header, market insights teaser
- [ ] T128 [P] Add landing page in `frontend/src/app/page.tsx` — marketing content, CTA to register, feature highlights
- [ ] T129 [P] Add 404 page in `frontend/src/app/not-found.tsx` — branded not-found page
- [ ] T130 [P] Add error boundary in `frontend/src/app/error.tsx` — global error handler with user-friendly message
- [ ] T131 [P] Add loading states in `frontend/src/components/ui/LoadingStates.tsx` — skeleton loaders for feed, roadmap, market, profile
- [ ] T132 [P] Add empty states in `frontend/src/components/ui/EmptyStates.tsx` — no roadmaps, no content, no gaps, no achievements
- [ ] T133 [P] Run accessibility audit — verify all pages meet WCAG 2.1 AA: keyboard nav, focus states, label associations, color contrast, alt text, screen-reader text
- [ ] T134 [P] Add GitHub Actions CI workflow in `.github/workflows/ci.yml` — lint, typecheck, test on every PR for both frontend and backend
- [ ] T135 [P] Add structured logging to all service modules — replace any console.log with project logger, ensure sensitive fields redacted
- [ ] T136 [P] Add input rate limiting in `backend/src/middleware/rateLimit.ts` — protect auth endpoints (register, login, refresh) from brute force
- [ ] T137 [P] Run `npm run typecheck` and `npm test` in both frontend and backend — fix any errors
- [ ] T138 Run all quickstart.md validation scenarios end-to-end
- [ ] T139 [P] Update README.md with final setup instructions and feature list
- [ ] T140 [P] Update AGENTS.md with final command list and architecture notes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Stories (Phases 3-11)**: All depend on Foundational phase completion
  - P1 stories (US1-US5) should be completed in priority order
  - P2 stories (US6-US9) can proceed after P1 stories or in parallel if team capacity allows
- **Polish (Phase 12)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (Registration & Onboarding)**: Depends on Foundational only. No story dependencies. **MVP**
- **US2 (Roadmap Builder)**: Depends on Foundational. Benefits from US1 (user has track/level) but can use mock data for testing.
- **US3 (Progress Tracking)**: Depends on US2 (roadmap must exist to track progress). Uses XP utility from Foundational.
- **US4 (Market Tracking)**: Depends on Foundational only. Independent of other stories. Pipeline runs autonomously.
- **US5 (Daily Feed & Gamification)**: Depends on Foundational. Benefits from US2 (roadmap for content relevance) but can serve general content without it.
- **US6 (Achievements)**: Depends on US5 (gamification flow) and US3 (roadmap milestones) and US1 (assessment). Achievement checks integrate into existing flows.
- **US7 (Skill Gap Analysis)**: Depends on US4 (market data) and US2 (roadmap). Builds on market service.
- **US8 (Notifications)**: Depends on US5 (daily feed — needs to check completion). Notification preferences stored in DeveloperProfile.
- **US9 (Profile)**: Depends on US1 (level), US2 (roadmaps), US5 (streak/XP), US6 (achievements). Aggregates data from multiple stories.

### Within Each User Story

- Zod schemas before services (schemas define contracts)
- Services before controllers (services contain business logic)
- Controllers before routes (controllers handle HTTP)
- Routes before router wiring (routes define endpoints)
- Backend API before frontend pages (frontend consumes API)
- Tests can be written first (TDD) and run in parallel with implementation

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (T007-T021)
- Within US1: auth module and assessment module can be built in parallel
- Within US2: frontend roadmap components can be built in parallel
- US4 (market) and US5 (feed) can be built in parallel by different developers after Foundational
- US7 (gap analysis) and US8 (notifications) can be built in parallel after their dependencies
- All Polish tasks marked [P] can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch all schemas for User Story 1 together:
Task: "Create auth Zod schemas in backend/src/modules/auth/auth.schema.ts"
Task: "Create assessment Zod schemas in backend/src/modules/assessment/assessment.schema.ts"

# Launch all frontend pages for User Story 1 together:
Task: "Create register page in frontend/src/app/(auth)/register/page.tsx"
Task: "Create login page in frontend/src/app/(auth)/login/page.tsx"
```

## Parallel Example: User Stories 4 & 5

```bash
# After Foundational phase, two developers can work in parallel:
Developer A: User Story 4 (Market Tracking) — backend pipeline + dashboard
Developer B: User Story 5 (Daily Feed & Gamification) — feed service + gamification loop
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (verify scaffolding, add schema changes)
2. Complete Phase 2: Foundational (auth middleware, JWT, API client, UI primitives)
3. Complete Phase 3: User Story 1 (register, login, assessment, onboarding)
4. **STOP and VALIDATE**: Test registration, login, assessment flow end-to-end
5. Deploy/demo if ready — this is the minimum viable product

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add US1 (Registration & Onboarding) → Test → Deploy/Demo (MVP!)
3. Add US2 (Roadmap Builder) → Test → Deploy/Demo
4. Add US3 (Progress Tracking) → Test → Deploy/Demo
5. Add US4 (Market Tracking) → Test → Deploy/Demo
6. Add US5 (Daily Feed & Gamification) → Test → Deploy/Demo
7. Add US6-US9 (P2 features) → Test → Deploy/Demo
8. Polish phase → Final QA → Launch

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: US1 (Registration & Onboarding)
   - Developer B: US4 (Market Tracking) — independent of US1
3. After US1 + US2 complete:
   - Developer A: US3 (Progress Tracking) — depends on US2
   - Developer B: US5 (Daily Feed & Gamification) — independent
4. After P1 stories:
   - Developer A: US6 + US7 (Achievements + Gap Analysis)
   - Developer B: US8 + US9 (Notifications + Profile)

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Gamification state updates MUST be wrapped in Prisma $transaction (constitution IX)
- All endpoints except /auth/register and /auth/login require JWT (constitution II)
- All inputs validated server-side with Zod (constitution I, VIII)
- WCAG 2.1 AA compliance required on all frontend pages (constitution VII)
