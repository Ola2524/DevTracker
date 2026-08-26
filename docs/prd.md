# DevTrack — Product Requirements Document

## 1. Project Identity

| Field | Value |
|---|---|
| Project Name | DevTrack |
| Project Type | Web Application (SaaS) |
| Project ID | PRD-001 |
| Version | v1.0 |
| Status | Draft |
| Priority | High |
| Created Date | 2026-08-26 |
| Last Updated | 2026-08-26 |
| Owner | Ola Mohamed |
| Team Members | Frontend Dev, Backend Dev, Designer, QA |
| Tech Stack | Next.js + TypeScript + Tailwind CSS (Frontend); Node.js + Express + TypeScript + Prisma (Backend); PostgreSQL + Redis (Data) |
| Repository | [TBD] |
| Git Branch Prefix | NNN-feature-name |
| PRD File Path | docs/PRD.md |

---

## 2. Problem & Purpose

**Problem Statement**
Developers at all levels lack a clear, personalized way to know which skills to focus on next in order to reach senior and above levels. Generic, static learning roadmaps do not reflect real, current market requirements, forcing developers to guess what to prioritize and often study skills that are no longer in high demand.

**Project Purpose**
DevTrack gives developers a customizable, level-aware learning roadmap that is continuously informed by automated tracking of current company/market skill requirements, paired with a daily content feed and gamified progression to keep developers consistently engaged.

**Business Value**
DevTrack combines engagement-driven retention (daily gamified learning loop) with a differentiated, market-driven personalization engine that competitors' static roadmaps do not offer. Higher retention and perceived relevance directly support monetization and long-term user growth.

**Opportunity**
Existing roadmap tools are static and generic. By automating market-requirement tracking and pairing it with an adaptive, gamified roadmap, DevTrack can position itself as the roadmap that stays current — a meaningful differentiator in the developer-education space.

---

## 3. Goals & Objectives

**Primary Goal**
Deliver a working customizable roadmap and automated market-requirement tracking system that lets a developer at any level see exactly which skills to focus on next, launched within 8 weeks.

**Objectives**
1. Enable developers to assess their current level via an optional skill test.
2. Enable developers to build and customize a personalized roadmap toward a target role.
3. Track roadmap progress and surface it clearly to the user.
4. Automatically surface current market/company skill demand relevant to the user's track.
5. Drive daily engagement through a gamified daily content feed.

**Success Definition**
v1 is successful if developers can complete onboarding, receive a personalized roadmap, and return regularly to consume content and track progress, with the automated market-data pipeline running without manual intervention.

**Non-Goals**
- Building a native mobile application in v1.
- Providing community, mentorship, or peer-review features in v1.
- Offering paid certifications in v1.
- Providing job matching/job board functionality in v1.
- Providing an Admin dashboard/control panel in v1 (planned for v2).

---

## 4. Scope

**In Scope (v1)**
- User accounts and authentication
- Optional skill-level assessment test
- Customizable roadmap builder
- Roadmap progress tracking
- Automated market-requirement/skill-demand tracking dashboard
- Daily learning content feed with gamified progression (XP, gamified level, streaks)
- Streaks & achievements
- Skill gap analysis
- Notifications & reminders
- User profile/portfolio

**Out of Scope (v1)**
- Native mobile app
- Admin dashboard (deferred to v2)
- Community/mentorship features
- Job matching/job board
- Paid certifications

**Assumptions**
- Users have baseline developer knowledge sufficient to self-select a track (Frontend, Backend, Full-stack, Mobile, DevOps, etc.).
- Market/job-requirement data can be aggregated automatically from available data sources without manual curation.
- Initial launch targets low traffic, so infrastructure can start lean.

**Constraints**
- 8-week delivery timeline for v1.
- No Admin role/tooling in v1 — all content and market data must be automated.
- Low initial traffic budget; architecture must not be over-provisioned.

**Dependencies**
- Availability and reliability of third-party job/market data sources for the automated tracking pipeline.
- Scheduled job infrastructure (for automated data aggregation and daily content selection).

---

## 5. Users & Personas

**Primary Users**
Developers at any experience level (Junior through Lead) who want a personalized, market-aligned path to reach senior or above.

**Secondary Users**
None distinct in v1 — all accounts share the same single role (see Roles note below).

**User Roles & Permissions**
v1 is single-role: every authenticated account is a **Developer/User** with full access to their own data, roadmap, and profile only. No Admin role exists in v1 (planned for v2); therefore no permission matrix is required at this stage.

**Persona — Developer (Primary, all levels)**
- Name: Developer
- Role: Developer/User
- Goal: Reach senior+ level efficiently by focusing on the skills that actually matter right now.
- Pain Point: Unclear what to learn next; generic roadmaps don't reflect real job-market requirements; difficulty staying consistent day-to-day.
- Tech Level: Junior to Lead (self-assessed or determined via optional level test)
- Frequency: Daily to weekly
- Success Definition: Consistently completes roadmap milestones aligned with current market demand and maintains an active learning streak.

---

## 6. MoSCoW Feature Prioritization

### Must Have — P0

| ID | Feature | Status | Description | Assigned To | Sprint |
|---|---|---|---|---|---|
| P0-F001 | Skill-Level Assessment Test | TODO | Optional test to determine the developer's actual current level and seed the roadmap accordingly | Backend Dev | Phase 1 |
| P0-F002 | Customizable Roadmap Builder | TODO | Lets developers build and customize a roadmap based on track, target role, and current level | Frontend Dev | Phase 1 |
| P0-F003 | Roadmap Progress Tracking | TODO | Tracks completion status of roadmap items and overall progress | Backend Dev | Phase 2 |
| P0-F004 | Automated Market-Requirement Tracking | TODO | Automated pipeline aggregates current market/company skill demand and surfaces it per track | Backend Dev | Phase 2 |
| P0-F005 | Daily Learning Content Feed with Gamified Progression | TODO | Daily feed of roadmap-relevant content with XP, gamified level, and streaks | Frontend Dev | Phase 2 |

### Should Have — P1

| ID | Feature | Status | Description | Assigned To | Sprint |
|---|---|---|---|---|---|
| P1-F001 | Streaks & Achievements | TODO | Badges/achievements unlocked through consistent activity and milestones | Frontend Dev | Phase 3 |
| P1-F002 | Skill Gap Analysis | TODO | Compares user's roadmap/skills against current market demand and highlights gaps | Backend Dev | Phase 3 |
| P1-F003 | Notifications & Reminders | TODO | Reminds users to complete daily content and protect their streak | Backend Dev | Phase 3 |
| P1-F004 | User Profile/Portfolio | TODO | Public/private profile showing level, roadmap progress, and achievements | Frontend Dev | Phase 3 |

### Could Have — P2

| ID | Feature | Status | Description | Assigned To | Sprint |
|---|---|---|---|---|---|
| P2-F001 | Dark Mode | TODO | Alternate color theme | Frontend Dev | [TBD] |
| P2-F002 | Keyboard Shortcuts | TODO | Shortcuts for roadmap builder power users | Frontend Dev | [TBD] |
| P2-F003 | Bulk Skill Import | TODO | Import multiple skills/nodes into a roadmap at once | Frontend Dev | [TBD] |

### Won't Have — P3

| ID | Feature | Status | Description | Assigned To | Sprint |
|---|---|---|---|---|---|
| P3-F001 | Admin Dashboard | SKIPPED | Platform/user/content management console — deferred to v2 | — | v2 |
| P3-F002 | Native Mobile App | SKIPPED | iOS/Android apps — deferred to v2 | — | v2 |
| P3-F003 | Community/Mentorship Features | SKIPPED | Peer interaction, mentorship matching — deferred to v2 | — | v2 |
| P3-F004 | Job Matching/Job Board | SKIPPED | Job listings tied to skill profile — deferred to v2 | — | v2 |
| P3-F005 | Paid Certifications | SKIPPED | Monetized certification tracks — deferred to v2 | — | v2 |

---

## 7. Functional Requirements

### P0-F001 — Skill-Level Assessment Test
**Description:** Optional test taken during onboarding or anytime after, used to determine the developer's current level (Junior/Mid/Senior/Lead) and seed their roadmap starting point.

**User Story:** As a developer, I want to take an optional skill assessment test so that my roadmap starts at my actual level instead of a generic starting point.

**Trigger:** User selects "Take Level Test" from onboarding or profile.

**Pre-conditions:** User is authenticated (or mid-onboarding).

**Post-conditions:** Assessed level is stored on the user's profile; roadmap recommendations adjust accordingly.

**Main Flow:**
1. User selects a primary track (Frontend, Backend, Full-stack, Mobile, DevOps, etc.).
2. System presents an adaptive question set for that track.
3. User answers multiple-choice/scenario questions.
4. User submits the test.
5. System scores answers and calculates an assigned level.
6. System displays the result with a category breakdown.
7. System seeds the roadmap starting point based on the result.

**Alternate Flows:**
- User skips the test → level set to "Unspecified"; user manually selects a starting level.
- User abandons mid-test → progress saved as a draft, resumable within 24 hours.

**Acceptance Criteria:**
- [ ] Test can be skipped without blocking onboarding
- [ ] Test result assigns one of four levels: Junior / Mid / Senior / Lead
- [ ] Result is stored and visible on the user's profile
- [ ] Roadmap starting point reflects the test result within the same session
- [ ] Test can be retaken once every 30 days

---

### P0-F002 — Customizable Roadmap Builder
**Description:** Lets developers build and customize a learning roadmap based on their chosen track, target role, and current level.

**User Story:** As a developer, I want to customize my roadmap so it reflects my specific goals and current knowledge instead of a fixed generic path.

**Trigger:** User selects "Create/Edit Roadmap".

**Pre-conditions:** User is authenticated; a track is selected (from the assessment test or manually).

**Post-conditions:** A personalized roadmap is saved with ordered skill nodes and a target milestone.

**Main Flow:**
1. User selects a track/specialization.
2. System proposes a default roadmap template based on track and level.
3. User adds, removes, or reorders skill nodes.
4. User sets a target milestone (e.g., "Senior Backend Developer").
5. User saves the roadmap.
6. System confirms the save and renders the roadmap visually.

**Alternate Flows:**
- User has no clear target → system suggests a target based on current market-demand data (P0-F004).
- User imports a roadmap from a template library instead of building from scratch.

**Acceptance Criteria:**
- [ ] User can add, remove, and reorder skill nodes
- [ ] Default template auto-populates based on level and track
- [ ] Roadmap changes persist after saving
- [ ] Roadmap renders visually as an ordered path
- [ ] User can maintain more than one roadmap (e.g., one per track)

---

### P0-F003 — Roadmap Progress Tracking
**Description:** Tracks completion status of roadmap items and visualizes overall progress.

**User Story:** As a developer, I want to mark roadmap items as complete so I can see my progress toward my target level.

**Trigger:** User updates the status of a roadmap node.

**Pre-conditions:** A roadmap exists for the user.

**Post-conditions:** Progress percentage updates; completion history is logged; gamification state updates.

**Main Flow:**
1. User opens their roadmap.
2. User selects a node.
3. User sets its status (Not Started / In Progress / Complete).
4. System recalculates overall roadmap progress percentage.
5. System logs the completion date.
6. System updates gamification state (XP, streak) if applicable.

**Alternate Flows:**
- User reverts a node from Complete back to In Progress → progress and XP are recalculated accordingly.

**Acceptance Criteria:**
- [ ] Each node supports three states: Not Started / In Progress / Complete
- [ ] Overall roadmap progress percentage recalculates in real time
- [ ] Completion history is retained and viewable
- [ ] Progress updates reflect in the gamification system within the same session

---

### P0-F004 — Automated Market-Requirement Tracking
**Description:** An automated pipeline aggregates current job-market skill requirements and surfaces trending/required skills per track, with no manual curation required.

**User Story:** As a developer, I want to see which skills are currently in demand for my target role so I can prioritize what to learn.

**Trigger:** Scheduled automated aggregation job; user opens the "Market Insights" dashboard.

**Pre-conditions:** Automated data pipeline is configured with at least one data source; user has a track/target role set.

**Post-conditions:** Market dashboard reflects the latest aggregated skill-demand dataset; gaps against the user's roadmap are flagged.

**Main Flow:**
1. System runs a scheduled aggregation job against configured market/job data sources.
2. System normalizes and ranks skills by frequency/demand per track.
3. System stores the updated market-demand dataset.
4. User opens the Market Insights dashboard.
5. System displays top in-demand skills for the user's track, compared against the user's current roadmap.
6. System highlights skills that are in demand but missing from the user's roadmap.

**Alternate Flows:**
- Data source temporarily unavailable → system falls back to the last successful dataset and shows a "data as of [date]" flag.
- No data available yet for a niche track → system shows generic industry-level data with a disclaimer.

**Acceptance Criteria:**
- [ ] Market data refreshes automatically on a defined schedule, with no manual trigger required
- [ ] Dashboard shows the top N in-demand skills per track
- [ ] Dashboard flags skills missing from the user's current roadmap
- [ ] Stale-data fallback displays a last-updated timestamp
- [ ] A data source failure does not crash the dashboard

---

### P0-F005 — Daily Learning Content Feed with Gamified Progression
**Description:** Daily feed of learning content relevant to the user's active roadmap, paired with game-like progression (XP, gamified level, streaks) to drive daily engagement.

**User Story:** As a developer, I want a daily feed of relevant content with visible progression so that I stay motivated to keep learning every day.

**Trigger:** User opens the app / receives a daily notification.

**Pre-conditions:** User has an active roadmap (or none, in which case general content is shown).

**Post-conditions:** XP is awarded, streak is updated, content is marked as consumed.

**Main Flow:**
1. User opens the app for the day.
2. System selects daily content relevant to the user's active roadmap nodes.
3. User views/consumes the content.
4. User marks the content as done or completes an embedded quiz.
5. System awards XP and updates the streak counter.
6. System updates the user's gamified level based on cumulative XP.

**Alternate Flows:**
- User misses a day → streak resets; system shows a streak-recovery message.
- User has no active roadmap yet → feed shows general trending content until a roadmap is created.

**Acceptance Criteria:**
- [ ] New content surfaces daily without manual admin curation
- [ ] XP is awarded on content completion
- [ ] Streak counter increments daily and resets on a missed day
- [ ] Gamified level is distinct from, and displayed alongside, the skill-assessment level
- [ ] Content is filtered/relevant to the user's active roadmap track

---

### P1-F001 — Streaks & Achievements
**Description:** Badges/achievements unlocked through consistent activity and roadmap milestones.

**User Story:** As a developer, I want to earn achievements so my consistent effort is recognized and rewarding.

**Trigger:** User completes a qualifying action (streak milestone, roadmap milestone, etc.).

**Pre-conditions:** Gamification system (P0-F005) is active.

**Post-conditions:** Achievement is recorded on the user's profile.

**Main Flow:**
1. System monitors user activity events.
2. System checks events against achievement rules.
3. A qualifying event triggers an achievement unlock.
4. System notifies the user.
5. Achievement is displayed on the user's profile.

**Alternate Flows:**
- Duplicate qualifying event → achievement is not duplicated; only the first unlock counts.

**Acceptance Criteria:**
- [ ] At least 5 achievement types defined at launch (e.g., 7-day streak, roadmap 50% complete, first assessment taken)
- [ ] Achievements are visible on the user's profile
- [ ] Unlocking triggers an in-app notification
- [ ] Achievements cannot be earned more than once

---

### P1-F002 — Skill Gap Analysis
**Description:** Compares the user's completed roadmap items against current market-demand data to produce a ranked gap list.

**User Story:** As a developer, I want a clear comparison between my current skills and market-required skills so I know exactly what's missing.

**Trigger:** User opens the "Skill Gap" view.

**Pre-conditions:** User has a roadmap and market data is available (P0-F004).

**Post-conditions:** A gap report is generated.

**Main Flow:**
1. User opens the skill gap view.
2. System compares the user's completed roadmap items against the current market-demand dataset for their track.
3. System generates a ranked gap list.
4. User can add a missing skill directly to their roadmap from the gap list.

**Alternate Flows:**
- No gaps found → system shows a congratulatory state with a suggestion to explore adjacent tracks.

**Acceptance Criteria:**
- [ ] Gap list is ranked by market demand
- [ ] User can add a gap skill to their roadmap in one action
- [ ] Gap analysis updates when market data refreshes
- [ ] Empty-gap state is handled distinctly from an error state

---

### P1-F003 — Notifications & Reminders
**Description:** Reminds users to complete their daily content and protect their streak.

**User Story:** As a developer, I want reminders about my daily content and streak so I don't lose progress by forgetting.

**Trigger:** Scheduled time check / streak-at-risk condition.

**Pre-conditions:** User has notifications enabled.

**Post-conditions:** Notification is delivered.

**Main Flow:**
1. System checks the user's daily activity status near end of day.
2. If daily content has not been consumed, system queues a reminder.
3. Notification is sent via the user's preferred channel (in-app/email/push).
4. User clicks through to the daily feed.

**Alternate Flows:**
- User has notifications disabled → no notification is sent, no error occurs.

**Acceptance Criteria:**
- [ ] Reminder is sent only if daily content has not yet been consumed
- [ ] User can toggle notification channels
- [ ] No duplicate reminders are sent on the same day
- [ ] Notification links directly to the daily feed

---

### P1-F004 — User Profile/Portfolio
**Description:** Profile page showing the user's level, roadmap progress, and achievements, optionally shareable.

**User Story:** As a developer, I want a profile page showing my level, completed roadmap, and achievements so I can showcase my growth.

**Trigger:** User navigates to their profile or shares a profile link.

**Pre-conditions:** User is authenticated.

**Post-conditions:** Profile data is displayed and, if public, shareable.

**Main Flow:**
1. User navigates to their profile.
2. System displays assessed level, active roadmap(s) progress, achievements, and streak.
3. User optionally sets the profile to public/shareable.
4. System generates a shareable link.

**Alternate Flows:**
- Profile set to private → shareable link is disabled.

**Acceptance Criteria:**
- [ ] Profile displays level, roadmap progress %, achievements, and streak
- [ ] User can toggle profile visibility public/private
- [ ] Public profile is accessible via link without login
- [ ] Private profile is inaccessible to non-owners

---

## 8. Non-Functional Requirements

**Performance:** Page load < 2s; API response < 500ms.

**Security:** JWT authentication with refresh token rotation on all endpoints; all inputs validated server-side; AES-256 encryption at rest; TLS 1.3 in transit.

**Availability:** 99.9% uptime target.

**Scalability:** Low initial traffic expected (under 1,000 monthly visitors); architecture must scale 10x without a rewrite. The automated market-data aggregation pipeline runs as scheduled background jobs and must not degrade application performance during execution.

**Accessibility:** WCAG 2.1 AA compliance.

**Compatibility:** Chrome 100+, Safari 15+, Firefox 100+.

**Data and Compliance:** GDPR-compliant (international user base assumed); user data export/deletion supported; standard security best practices applied throughout.

**Observability:** Structured JSON logging; alerting triggers when error rate exceeds 1%.

---

## 9. Technical Architecture

**Frontend:** Next.js + TypeScript + Tailwind CSS

**Backend:** Node.js + Express + TypeScript + Prisma

**Database Architecture:** PostgreSQL as the primary datastore; Redis for caching, session data, and streak/XP counters.

**Auth & Authorization:** JWT-based authentication with refresh token rotation. Single-role model in v1 (Developer/User) — no role-based access control layer required yet; architecture should allow adding an Admin role in v2 without a schema rewrite.

**Infrastructure & Deployment:** Frontend hosted on Vercel; backend and scheduled jobs hosted on Railway; CI/CD via GitHub Actions.

**External Integrations:** Automated market-data aggregation pipeline pulling from job-market/skill-demand data sources — [TBD, specific providers to be selected in Phase 1 spike].

**API Style:** REST, versioned under `/api/v1/`.

**Testing:** Vitest + Jest.

**Migrations:** Prisma Migrate.

**High-Level API Endpoints (mapped to P0 features):**
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/assessment/start` — P0-F001
- `POST /api/v1/assessment/submit` — P0-F001
- `GET /api/v1/assessment/result` — P0-F001
- `POST /api/v1/roadmaps` — P0-F002
- `GET /api/v1/roadmaps/:id` — P0-F002
- `PUT /api/v1/roadmaps/:id` — P0-F002
- `POST /api/v1/roadmaps/:id/nodes` — P0-F002
- `PUT /api/v1/roadmaps/:id/nodes/:nodeId/status` — P0-F003
- `GET /api/v1/roadmaps/:id/progress` — P0-F003
- `GET /api/v1/market/skills?track=` — P0-F004
- `GET /api/v1/market/insights` — P0-F004
- `GET /api/v1/feed/daily` — P0-F005
- `POST /api/v1/feed/:contentId/complete` — P0-F005
- `GET /api/v1/gamification/status` — P0-F005
- `POST /api/v1/gamification/xp` — P0-F005

**Data Model:**

`User`
- id, email, password_hash, name, created_at

`DeveloperProfile`
- id, user_id, assessed_level, track, xp, gamified_level, streak_count, last_active_date
- Relationship: 1-to-1 with User

`Roadmap`
- id, user_id, track, target_role, created_at
- Relationship: 1-to-many from User

`RoadmapNode`
- id, roadmap_id, skill_name, order, status, completed_at
- Relationship: 1-to-many from Roadmap

`AssessmentResult`
- id, user_id, track, score, level_assigned, taken_at
- Relationship: 1-to-many from User

`MarketSkillData`
- id, track, skill_name, demand_rank, source, updated_at
- Grouped by track; not tied directly to a user

`DailyContent`
- id, track, title, body_ref, type, published_date

`ContentCompletion`
- id, user_id, content_id, completed_at, xp_awarded
- Relationship: 1-to-many from User

`Achievement`
- id, user_id, type, unlocked_at
- Relationship: 1-to-many from User

---

## 10. Implementation Phases

### Phase 1 — Foundation
**Goal:** Stand up authentication, developer profiles, base roadmap CRUD, and the skill assessment test.
**Duration:** 2 weeks

Tasks:
- [ ] Set up Next.js frontend and Express/Prisma backend scaffolding
- [ ] Implement authentication (register/login, JWT + refresh tokens)
- [ ] Implement DeveloperProfile model and endpoints
- [ ] Implement Skill-Level Assessment Test (P0-F001)
- [ ] Implement base Roadmap Builder CRUD (P0-F002)
- [ ] Spike on market-data source options for P0-F004

**Validation:** A user can register, log in, optionally take the assessment test, and create/save a roadmap.

### Phase 2 — Core Features
**Goal:** Deliver roadmap progress tracking, automated market-requirement tracking, and the gamified daily feed.
**Duration:** 2 weeks

Tasks:
- [ ] Implement Roadmap Progress Tracking (P0-F003)
- [ ] Build automated market-data aggregation pipeline and dashboard (P0-F004)
- [ ] Implement Daily Content Feed with XP/streak/gamified level (P0-F005)
- [ ] Wire progress and daily-feed actions to gamification state

**Validation:** Market dashboard updates automatically on schedule; a user can track roadmap progress and earn XP/streaks from the daily feed.

### Phase 3 — Polish and P1s
**Goal:** Add engagement and retention features on top of the core loop.
**Duration:** 2 weeks

Tasks:
- [ ] Implement Streaks & Achievements (P1-F001)
- [ ] Implement Skill Gap Analysis (P1-F002)
- [ ] Implement Notifications & Reminders (P1-F003)
- [ ] Implement User Profile/Portfolio (P1-F004)

**Validation:** A user can view achievements, see skill gaps versus market data, receive reminders, and share a profile.

### Phase 4 — Launch Hardening
**Goal:** Prepare the platform for public launch.
**Duration:** 2 weeks

Tasks:
- [ ] Performance testing against page-load and API-latency targets
- [ ] Security review (auth, input validation, encryption in transit/at rest)
- [ ] Accessibility audit (WCAG 2.1 AA)
- [ ] Set up observability: structured logging and error-rate alerting
- [ ] Final QA pass across all P0/P1 features

**Validation:** All NFR targets met; no critical/high-severity bugs open; monitoring and alerting active.

---

## 11. Success Metrics and KPIs

**Business Metrics**
- Activation rate > 60% — percentage of new sign-ups completing onboarding and creating a first roadmap within 7 days, measured via analytics funnel.

**Product Metrics**
- Task completion (roadmap progress) > 80% — percentage of started roadmaps reaching 80%+ completion within 90 days, measured via roadmap progress field.
- Weekly return rate > 40% — percentage of active users returning at least once per week, measured via login/session events.

**Technical Metrics**
- Error rate < 0.1% — measured via server error logs and APM.
- API response time < 500ms (p95) — measured via APM.

**User Satisfaction Metrics**
- Daily streak retention: % of users maintaining a streak ≥ 7 days, measured via streak_count field.

**Tracking:** PostHog or Mixpanel.
**Review Frequency:** 1 week, 2 weeks, and 30 days post-launch.
**Owner:** Product Owner.

---

## 12. Timeline and Milestones

**Start Date:** 2026-08-26
**Target Launch:** 2026-10-21
**Total Duration:** 8 weeks

| Milestone | Description | Due Date | Status | Owner |
|---|---|---|---|---|
| Kickoff | Project kickoff, PRD finalized | 2026-08-26 | TODO | Product Owner |
| PRD Approved | PRD reviewed and approved by stakeholders | 2026-08-28 | TODO | Product Owner + Engineering Lead |
| Phase 1 Done | Auth, profiles, assessment test, base roadmap builder complete | 2026-09-09 | TODO | Engineering Lead |
| Phase 2 Done | Progress tracking, market pipeline, daily feed complete | 2026-09-23 | TODO | Engineering Lead |
| Phase 3 Done | Achievements, gap analysis, notifications, profile complete | 2026-10-07 | TODO | Engineering Lead |
| Phase 4 Done | Hardening, QA, monitoring complete | 2026-10-21 | TODO | Engineering Lead |
| Beta Launch | Limited release to early users | 2026-10-14 | TODO | Product Owner |
| Public Launch | Full public availability | 2026-10-21 | TODO | Product Owner |

---

## 13. Risk Register

| ID | Description | Likelihood | Impact | Score | Mitigation | Owner |
|---|---|---|---|---|---|---|
| R1 | Scope creep beyond agreed MoSCoW features | Medium | High | 6 | Enforce MoSCoW strictly; no new P0s after Phase 1 | Product Owner |
| R2 | Automated market-data source unreliable or inaccurate | Medium | High | 6 | Technical spike in Phase 1; implement fallback to last-known-good dataset | Engineering Lead |
| R3 | Key person dependency | Low | Medium | 2 | Document architecture and decisions; pair programming on critical modules | Engineering Lead |
| R4 | Third-party job/market data source unavailable at launch | Medium | High | 6 | Integrate multiple data sources; add caching layer | Backend Dev |

**External Dependencies:** Third-party job/market data API availability, design asset readiness, stakeholder availability for reviews.

---

## 14. Stakeholders and Approvals

| Name | Role | Involvement | Contact |
|---|---|---|---|
| Ola Mohamed | Product Owner | Overall ownership, approvals | [TBD] |
| [TBD] | Engineering Lead | Technical approval, architecture | [TBD] |
| [TBD] | Frontend Dev | Implementation | [TBD] |
| [TBD] | Backend Dev | Implementation | [TBD] |
| [TBD] | Designer | UX/UI design | [TBD] |
| [TBD] | QA | Testing and validation | [TBD] |

| Gate | Approver | Required By | Status |
|---|---|---|---|
| PRD Approval | Product Owner + Engineering Lead | 2026-08-28 | TODO |
| Phase 1 Review | Engineering Lead | 2026-09-09 | TODO |
| Beta Launch Approval | Product Owner | 2026-10-14 | TODO |
| Public Launch Approval | Product Owner + Engineering Lead | 2026-10-21 | TODO |

---

## 15. References and Links

| Reference | Link |
|---|---|
| Design Files | [TBD] |
| Repository | [TBD] |
| API Docs | [TBD] |
| Architecture Diagrams | [TBD] |
| Staging Environment | [TBD] |
| Production Environment | [TBD] |
| CI/CD Pipeline | [TBD] |
| Monitoring Dashboard | [TBD] |
| Related PRDs | [TBD] |
| Slack Channel | [TBD] |
| Meeting Notes | [TBD] |

---

## 16. Revision History

| Version | Date | Author | Changes |
|---|---|---|---|
| v1.0 | 2026-08-26 | Ola Mohamed | Initial PRD created |