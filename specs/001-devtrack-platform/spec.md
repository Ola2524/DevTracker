# Feature Specification: DevTrack Platform

**Feature Branch**: `001-devtrack-platform`

**Created**: 2026-08-26

**Status**: Draft

**Input**: User description: "Build a web application called DevTrack that gives developers a customizable, level-aware learning roadmap to reach senior+ level. Developers can take an optional skill-level assessment test that assigns them a level (Junior, Mid, Senior, Lead) and seeds their roadmap starting point. They can build and customize a roadmap by track (Frontend, Backend, Full-stack, Mobile, DevOps) — adding, removing, and reordering skill nodes toward a target role. Roadmap progress is tracked per-node with three states (Not Started, In Progress, Complete) and an overall percentage recalculates in real time. An automated pipeline aggregates current job-market skill demand per track on a schedule with no manual curation, and surfaces trending skills on a Market Insights dashboard that flags gaps against the user's roadmap. A daily learning content feed serves roadmap-relevant content each day; completing content awards XP, increments a streak counter, and updates a gamified level that is distinct from the assessed skill level. Missing a day resets the streak. Achievements unlock for milestones (7-day streak, 50% roadmap complete, first assessment). Skill gap analysis compares completed roadmap skills against market demand and lets users add missing skills in one action. Notifications remind users to complete daily content before losing their streak. User profiles display level, roadmap progress, achievements, and streak, and can be toggled public or private with a shareable link."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registration & Onboarding (Priority: P1)

A new developer arrives at DevTrack and creates an account using their email
and a password. After registering, they are guided through an onboarding flow
where they select their primary track (Frontend, Backend, Full-stack, Mobile, or
DevOps). They are offered an optional skill-level assessment test — if they take
it, they answer multiple-choice and scenario questions adaptive to their track,
and the system assigns them a level (Junior, Mid, Senior, or Lead) with a
category breakdown. If they skip the test, their level is set to "Unspecified"
and they can manually select a starting level. The assessed or selected level
seeds the starting point of their roadmap.

**Why this priority**: Without an account and an initial track/level selection,
no other feature can function. This is the entry point to the entire platform.

**Independent Test**: Can be fully tested by registering a new account,
selecting a track, completing or skipping the assessment, and verifying that the
assigned level is stored and visible on the profile.

**Acceptance Scenarios**:

1. **Given** a new visitor, **When** they register with a valid email and
   password, **Then** an account is created and they are redirected to
   onboarding
2. **Given** a registered user in onboarding, **When** they select a track and
   take the assessment test, **Then** the system assigns one of four levels
   (Junior, Mid, Senior, Lead) and displays a category breakdown
3. **Given** a registered user in onboarding, **When** they skip the assessment,
   **Then** their level is set to "Unspecified" and they can manually pick a
   starting level
4. **Given** a user who completed the assessment, **When** they view their
   profile, **Then** the assessed level is displayed
5. **Given** a user who took the assessment less than 30 days ago, **When** they
   attempt to retake it, **Then** the system prevents the retake until 30 days
   have passed

---

### User Story 2 - Customizable Roadmap Builder (Priority: P1)

A developer who has completed onboarding (track and level selected) creates
their personalized learning roadmap. The system proposes a default roadmap
template based on their track and level. The developer can add new skill nodes,
remove nodes they already know, and reorder nodes to prioritize what matters
most to them. They set a target milestone (e.g., "Senior Backend Developer").
They can maintain more than one roadmap (e.g., one per track). When they save,
the roadmap renders visually as an ordered path.

**Why this priority**: The roadmap is the core product. Every other feature
(progress tracking, daily feed, market insights, gap analysis) depends on a
roadmap existing.

**Independent Test**: Can be tested by creating a roadmap from a default
template, adding/removing/reordering nodes, setting a target role, saving, and
verifying the roadmap persists and renders visually.

**Acceptance Scenarios**:

1. **Given** an authenticated user with a track and level selected, **When**
   they create a new roadmap, **Then** the system auto-populates a default
   template based on their track and level
2. **Given** a roadmap in edit mode, **When** the user adds, removes, or
   reorders skill nodes, **Then** the changes are reflected in the visual
   roadmap
3. **Given** a user editing a roadmap, **When** they set a target milestone and
   save, **Then** the roadmap persists with the target role and ordered nodes
4. **Given** a user with an existing roadmap, **When** they create a second
   roadmap for a different track, **Then** both roadmaps are saved and
   independently accessible

---

### User Story 3 - Roadmap Progress Tracking (Priority: P1)

A developer opens their saved roadmap and updates the status of individual skill
nodes. Each node supports three states: Not Started, In Progress, and Complete.
When a node's status changes, the system recalculates the overall roadmap
progress percentage in real time. The system logs the completion date when a
node is marked Complete. If a user reverts a node from Complete back to In
Progress, the progress percentage and any awarded XP are recalculated
accordingly.

**Why this priority**: Progress tracking is what turns a static roadmap into a
living tool. Without it, users have no way to measure advancement toward their
target level.

**Independent Test**: Can be tested by opening a roadmap, changing node statuses
through all three states, and verifying the progress percentage updates
correctly and completion dates are logged.

**Acceptance Scenarios**:

1. **Given** a user with a saved roadmap, **When** they set a node's status to
   "In Progress," **Then** the node visually reflects the new state
2. **Given** a node in "In Progress" state, **When** the user marks it
   "Complete," **Then** the completion date is logged and the overall progress
   percentage increases
3. **Given** a node marked "Complete," **When** the user reverts it to "In
   Progress," **Then** the progress percentage decreases and previously awarded
   XP is recalculated
4. **Given** a roadmap with multiple nodes at various states, **When** the user
   views the roadmap, **Then** the overall progress percentage accurately
   reflects the ratio of completed nodes to total nodes

---

### User Story 4 - Automated Market-Requirement Tracking (Priority: P1)

An automated pipeline runs on a defined schedule to aggregate current job-market
skill requirements from configured data sources. The system normalizes and ranks
skills by demand frequency per track. When a developer opens the Market Insights
dashboard, the system displays the top in-demand skills for their track,
compared against their current roadmap. Skills that are in demand but missing
from the user's roadmap are highlighted. If a data source is temporarily
unavailable, the system falls back to the last successful dataset and displays a
"data as of [date]" flag.

**Why this priority**: Market-driven personalization is the key differentiator
from static roadmap tools. It ensures the roadmap stays current with real-world
demand.

**Independent Test**: Can be tested by triggering the aggregation pipeline (or
waiting for the schedule), opening the Market Insights dashboard, and verifying
that ranked skills are displayed and missing skills are flagged.

**Acceptance Scenarios**:

1. **Given** the automated pipeline has run, **When** a user opens the Market
   Insights dashboard, **Then** the top N in-demand skills for their track are
   displayed
2. **Given** a user's roadmap does not contain a high-demand skill, **When**
   they view the dashboard, **Then** that skill is flagged as missing from their
   roadmap
3. **Given** a data source is temporarily unavailable, **When** the user opens
   the dashboard, **Then** the system shows the last successful dataset with a
   "data as of [date]" flag
4. **Given** the pipeline runs on a schedule, **When** no manual trigger is
   issued, **Then** market data still refreshes automatically

---

### User Story 5 - Daily Learning Content Feed with Gamified Progression (Priority: P1)

A developer opens DevTrack and sees a daily feed of learning content relevant to
their active roadmap nodes. They view or consume the content, then mark it as
done or complete an embedded quiz. The system awards XP, increments the streak
counter, and updates their gamified level based on cumulative XP. The gamified
level is displayed alongside but is visually distinct from the assessed skill
level. If the user misses a day, the streak resets to zero and a recovery
message is shown. If the user has no active roadmap yet, the feed shows general
trending content.

**Why this priority**: The daily feed with gamification is the primary
engagement and retention driver. It gives users a reason to return every day.

**Independent Test**: Can be tested by opening the daily feed, completing
content, and verifying XP is awarded, the streak increments, and the gamified
level updates.

**Acceptance Scenarios**:

1. **Given** a user with an active roadmap, **When** they open the app for the
   day, **Then** daily content relevant to their active roadmap nodes is
   displayed
2. **Given** daily content displayed, **When** the user completes it (marks done
   or passes an embedded quiz), **Then** XP is awarded and the streak counter
   increments
3. **Given** cumulative XP crosses a level threshold, **When** the user completes
   content, **Then** the gamified level increases and is displayed distinctly
   from the assessed skill level
4. **Given** a user who did not consume daily content yesterday, **When** they
   open the app today, **Then** the streak counter shows zero and a
   streak-recovery message is displayed
5. **Given** a user with no active roadmap, **When** they open the daily feed,
   **Then** general trending content is shown until a roadmap is created

---

### User Story 6 - Streaks & Achievements (Priority: P2)

As a developer engages with DevTrack daily, they unlock achievements for
qualifying milestones: a 7-day streak, 50% roadmap completion, first assessment
taken, and first content completed. When an achievement is unlocked, the user
receives an in-app notification and the achievement appears on their profile.
Duplicate qualifying events do not unlock the same achievement twice.

**Why this priority**: Achievements reinforce the gamification loop and provide
additional motivation beyond XP and streaks. They build on the P1 gamification
foundation.

**Independent Test**: Can be tested by performing qualifying actions (maintaining
a 7-day streak, completing 50% of a roadmap) and verifying the achievement
unlocks, notifies the user, and appears on the profile.

**Acceptance Scenarios**:

1. **Given** a user who has consumed daily content for 7 consecutive days,
   **When** they complete content on day 7, **Then** the "7-Day Streak"
   achievement unlocks and an in-app notification appears
2. **Given** a user who has completed 50% of their roadmap nodes, **When** the
   last node pushing progress to 50% is marked complete, **Then** the "Roadmap
   50% Complete" achievement unlocks
3. **Given** a user who already unlocked an achievement, **When** the same
   qualifying event occurs again, **Then** no duplicate achievement is created
4. **Given** a user with unlocked achievements, **When** they view their
   profile, **Then** all unlocked achievements are displayed

---

### User Story 7 - Skill Gap Analysis (Priority: P2)

A developer opens the Skill Gap view. The system compares their completed
roadmap skills against the current market-demand dataset for their track and
generates a ranked gap list — skills that are in market demand but not yet
completed by the user. The user can add a missing skill directly to their
roadmap from the gap list in one action. If no gaps are found, the system shows
a congratulatory state with a suggestion to explore adjacent tracks. The gap
analysis updates when market data refreshes.

**Why this priority**: Gap analysis transforms market data into an actionable
recommendation, directly connecting the market pipeline to the roadmap builder.

**Independent Test**: Can be tested by opening the Skill Gap view with a roadmap
that has incomplete skills, verifying the ranked gap list appears, and adding a
gap skill to the roadmap in one action.

**Acceptance Scenarios**:

1. **Given** a user with a roadmap and available market data, **When** they open
   the Skill Gap view, **Then** a ranked list of missing in-demand skills is
   displayed
2. **Given** a gap skill in the list, **When** the user clicks "Add to Roadmap,"
   **Then** the skill is added to their roadmap in one action
3. **Given** a user whose completed skills match all market-demand skills,
   **When** they open the Skill Gap view, **Then** a congratulatory state is
   shown with a suggestion to explore adjacent tracks
4. **Given** market data has been refreshed, **When** the user reopens the Skill
   Gap view, **Then** the gap list reflects the updated market data

---

### User Story 8 - Notifications & Reminders (Priority: P2)

Near the end of the day, the system checks whether a user has consumed their
daily content. If they have not, a reminder is sent via their preferred channel
(in-app, email, or push). The reminder links directly to the daily feed. If the
user has notifications disabled, no reminder is sent and no error occurs. No
duplicate reminders are sent on the same day.

**Why this priority**: Reminders protect streaks and drive daily return visits,
directly supporting the retention objective.

**Independent Test**: Can be tested by simulating a user who has not consumed
daily content near end of day and verifying a single reminder is sent via the
configured channel.

**Acceptance Scenarios**:

1. **Given** a user who has not consumed daily content and has notifications
   enabled, **When** the end-of-day check runs, **Then** a single reminder is
   sent via their preferred channel
2. **Given** a user who has already consumed daily content, **When** the
   end-of-day check runs, **Then** no reminder is sent
3. **Given** a user with notifications disabled, **When** the end-of-day check
   runs, **Then** no reminder is sent and no error occurs
4. **Given** a reminder was already sent today, **When** the check runs again,
   **Then** no duplicate reminder is sent
5. **Given** a user receives a reminder, **When** they click through, **Then**
   they are taken directly to the daily feed

---

### User Story 9 - User Profile/Portfolio (Priority: P2)

A developer navigates to their profile page. The system displays their assessed
level, active roadmap(s) progress percentage, achievements, and current streak.
The user can toggle their profile visibility between public and private. If
public, a shareable link is generated that allows anyone (without login) to view
the profile. If private, the shareable link is disabled and the profile is
inaccessible to non-owners.

**Why this priority**: The profile gives developers a shareable showcase of
their growth, supporting the platform's value proposition of visible, trackable
progression.

**Independent Test**: Can be tested by navigating to the profile, verifying all
data is displayed, toggling to public, and accessing the shareable link in an
incognito window.

**Acceptance Scenarios**:

1. **Given** an authenticated user, **When** they navigate to their profile,
   **Then** their assessed level, roadmap progress %, achievements, and streak
   are displayed
2. **Given** a user on their profile page, **When** they toggle profile
   visibility to "Public," **Then** a shareable link is generated
3. **Given** a public profile with a shareable link, **When** a non-authenticated
   visitor opens the link, **Then** the profile content is displayed without
   requiring login
4. **Given** a user who toggled their profile to "Private," **When** a
   non-authenticated visitor attempts to access the previous shareable link,
   **Then** the profile is inaccessible

---

### Edge Cases

- What happens when a user abandons the assessment test mid-way? Progress is
  saved as a draft, resumable within 24 hours. After 24 hours, the draft
  expires and the user must restart.
- What happens when a user has no clear target role for their roadmap? The
  system suggests a target based on current market-demand data.
- What happens when no market data is available yet for a niche track? The
  system shows generic industry-level data with a disclaimer.
- What happens when a user reverts a roadmap node from Complete to In Progress?
  Progress percentage and XP are recalculated; the completion date is cleared.
- What happens when a user maintains multiple roadmaps? Each roadmap's progress
  is tracked independently; the daily feed draws from the most recently active
  roadmap.
- What happens when the market-data aggregation pipeline fails entirely? The
  dashboard shows the last successful dataset with a "data as of [date]" flag
  and no crash occurs.
- What happens when two achievements qualify simultaneously? Both are unlocked
  in the same transaction; both notifications are shown.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to register with an email and password
- **FR-002**: System MUST authenticate users and protect all endpoints except
  register and login
- **FR-003**: System MUST guide new users through an onboarding flow to select a
  primary track (Frontend, Backend, Full-stack, Mobile, DevOps)
- **FR-004**: System MUST offer an optional skill-level assessment test that
  presents adaptive questions per track
- **FR-005**: System MUST assign one of four levels (Junior, Mid, Senior, Lead)
  based on assessment results and display a category breakdown
- **FR-006**: System MUST allow users to skip the assessment and manually select
  a starting level
- **FR-007**: System MUST seed the roadmap starting point based on the assessed
  or selected level
- **FR-008**: System MUST allow users to retake the assessment once every 30
  days
- **FR-009**: System MUST propose a default roadmap template based on the user's
  track and level
- **FR-010**: Users MUST be able to add, remove, and reorder skill nodes in
  their roadmap
- **FR-011**: Users MUST be able to set a target milestone (e.g., "Senior Backend
  Developer") for each roadmap
- **FR-012**: System MUST allow users to maintain more than one roadmap
- **FR-013**: System MUST persist roadmap changes after saving and render the
  roadmap visually as an ordered path
- **FR-014**: System MUST support three node states: Not Started, In Progress,
  and Complete
- **FR-015**: System MUST recalculate overall roadmap progress percentage in real
  time when any node status changes
- **FR-016**: System MUST log the completion date when a node is marked Complete
- **FR-017**: System MUST recalculate XP and progress when a node is reverted
  from Complete to In Progress
- **FR-018**: System MUST run an automated aggregation pipeline on a defined
  schedule to collect job-market skill requirements without manual intervention
- **FR-019**: System MUST normalize and rank skills by demand frequency per
  track
- **FR-020**: System MUST display the top in-demand skills per track on the
  Market Insights dashboard
- **FR-021**: System MUST flag skills that are in market demand but missing from
  the user's current roadmap
- **FR-022**: System MUST fall back to the last successful dataset and display a
  "data as of [date]" flag when a data source is unavailable
- **FR-023**: System MUST NOT crash the dashboard when a data source fails
- **FR-024**: System MUST serve daily learning content relevant to the user's
  active roadmap nodes
- **FR-025**: System MUST show general trending content when no active roadmap
  exists
- **FR-026**: System MUST award XP when content is completed (marked done or
  embedded quiz passed)
- **FR-027**: System MUST increment the streak counter when daily content is
  consumed
- **FR-028**: System MUST reset the streak counter to zero when a day is missed
- **FR-029**: System MUST update the gamified level based on cumulative XP
- **FR-030**: System MUST visually distinguish the gamified level (XP-based)
  from the assessed skill level (test-based)
- **FR-031**: System MUST define at least 5 achievement types at launch (e.g.,
  7-day streak, 30-day streak, roadmap 50% complete, roadmap 100% complete,
  first assessment taken, first content completed, level up)
- **FR-032**: System MUST unlock achievements when qualifying events occur and
  notify the user in-app
- **FR-033**: System MUST NOT allow the same achievement to be unlocked more
  than once per user
- **FR-034**: System MUST display unlocked achievements on the user's profile
- **FR-035**: System MUST compare the user's completed roadmap skills against
  current market-demand data and generate a ranked gap list
- **FR-036**: Users MUST be able to add a missing skill to their roadmap from
  the gap list in one action
- **FR-037**: System MUST update the gap analysis when market data refreshes
- **FR-038**: System MUST show a congratulatory state with a suggestion to
  explore adjacent tracks when no gaps are found
- **FR-039**: System MUST check the user's daily activity status near end of day
  and send a reminder if daily content has not been consumed
- **FR-040**: System MUST allow users to toggle notification channels (in-app,
  email, push)
- **FR-041**: System MUST NOT send duplicate reminders on the same day
- **FR-042**: System MUST link notifications directly to the daily feed
- **FR-043**: System MUST display assessed level, roadmap progress %,
  achievements, and streak on the user profile
- **FR-044**: Users MUST be able to toggle profile visibility between public and
  private
- **FR-045**: System MUST generate a shareable link for public profiles
- **FR-046**: System MUST make public profiles accessible via link without
  login
- **FR-047**: System MUST make private profiles inaccessible to non-owners
- **FR-048**: System MUST support data export in a machine-readable format
- **FR-049**: System MUST support account deletion with cascade deletion of all
  related data
- **FR-050**: System MUST validate all inputs server-side

### Key Entities *(include if feature involves data)*

- **User**: The developer account — email, name, registration date. Owns all
  other entities.
- **DeveloperProfile**: 1-to-1 with User — assessed level, track, XP,
  gamified level, streak count, last active date, profile visibility flag.
- **Roadmap**: Belongs to a User — track, target role, creation date. A user
  can have multiple roadmaps.
- **RoadmapNode**: Belongs to a Roadmap — skill name, order, status (Not
  Started / In Progress / Complete), completion date.
- **AssessmentResult**: Belongs to a User — track, score, assigned level, date
  taken. A user can have multiple results over time.
- **MarketSkillData**: Not tied to a user — track, skill name, demand rank,
  source, last updated. Grouped by track.
- **DailyContent**: Not tied to a user — track, title, content reference, type
  (article, video, quiz, exercise), publication date.
- **ContentCompletion**: Belongs to a User and DailyContent — completion date,
  XP awarded. One per user per content item.
- **Achievement**: Belongs to a User — achievement type, unlock date. One per
  user per achievement type.
- **RefreshToken**: Belongs to a User — token, expiry, revocation date. Used
  for JWT refresh token rotation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete registration and onboarding (including optional
  assessment) in under 5 minutes
- **SC-002**: Over 60% of new sign-ups complete onboarding and create their
  first roadmap within 7 days of registration
- **SC-003**: Users can create, edit, and save a roadmap in under 3 minutes
- **SC-004**: Roadmap progress percentage updates within 1 second of a node
  status change
- **SC-005**: The Market Insights dashboard loads with current skill-demand data
  in under 2 seconds
- **SC-006**: Market data refreshes automatically on schedule with zero manual
  intervention required
- **SC-007**: Daily content is served to each user every day, relevant to their
  active roadmap
- **SC-008**: XP, streak, and gamified level update within the same session as
  content completion
- **SC-009**: Over 40% of active users return to the platform at least once per
  week
- **SC-010**: At least 5 achievement types are defined and unlockable at launch
- **SC-011**: Users can add a missing skill from the gap list to their roadmap
  in a single action
- **SC-012**: Users receive at most one daily reminder notification per day
- **SC-013**: Public profiles are viewable via shareable link without login in
  under 2 seconds
- **SC-014**: Account deletion removes all user data and related records
  completely within 24 hours
- **SC-015**: Users can export all their personal data in a machine-readable
  format

## Assumptions

- Users have baseline developer knowledge sufficient to self-select a track
  (Frontend, Backend, Full-stack, Mobile, DevOps).
- Market/job-requirement data can be aggregated automatically from available
  data sources without manual curation.
- Initial launch targets low traffic (under 1,000 monthly visitors), so
  infrastructure can start lean and scale 10x without a rewrite.
- The daily content feed draws from a content pool that is sufficient to serve
  unique or near-unique content daily without manual admin curation.
- Notification channels (email, push) are configured at the infrastructure
  level and available before the notifications feature is activated.
- Users have stable internet connectivity; offline mode is not supported in v1.
- The platform is single-role (Developer/User) in v1 — no admin role or admin
  dashboard is included.
- Native mobile app, community/mentorship features, job matching, and paid
  certifications are explicitly out of scope for v1.
