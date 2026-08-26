# API Contract: Daily Content Feed

**Base URL**: `/api/v1/feed`

All endpoints require authentication.

## GET /feed/daily

Get today's daily content for the user. Content is selected based on the
user's active roadmap nodes (skills with status IN_PROGRESS get priority).
Cached in Redis for 24 hours.

**Response 200**:
```json
{
  "date": "2026-08-26",
  "content": [
    {
      "id": "uuid",
      "title": "Understanding Node.js Event Loop",
      "type": "ARTICLE",
      "bodyRef": "https://content.devtrack.com/articles/node-event-loop",
      "track": "BACKEND",
      "isCompleted": false,
      "xpReward": 10
    },
    {
      "id": "uuid",
      "title": "Docker Compose Deep Dive",
      "type": "VIDEO",
      "bodyRef": "https://content.devtrack.com/videos/docker-compose",
      "track": "BACKEND",
      "isCompleted": true,
      "xpReward": 15
    }
  ],
  "streakInfo": {
    "currentStreak": 5,
    "streakAtRisk": false
  }
}
```

**Behavior**: If the user has no active roadmap, returns general trending
content with `track: null`. `streakAtRisk` is true if the user has not yet
completed any content today and it is past a certain hour (e.g., 18:00).

---

## POST /feed/:contentId/complete

Mark daily content as complete. Awards XP, updates streak, updates gamified
level, checks achievements — all in a single transaction.

**Response 200**:
```json
{
  "completion": {
    "contentId": "uuid",
    "completedAt": "2026-08-26T14:00:00.000Z",
    "xpAwarded": 15
  },
  "gamification": {
    "totalXp": 215,
    "gamifiedLevel": 3,
    "streakCount": 6,
    "levelUp": false
  },
  "achievementsUnlocked": [
    {
      "type": "FIRST_CONTENT",
      "unlockedAt": "2026-08-26T14:00:00.000Z"
    }
  ]
}
```

**Response 409**: Content already completed by this user.

**Behavior** (all in one Prisma transaction):
1. Create `ContentCompletion` (unique constraint prevents duplicates).
2. Add `xpAwarded` to `DeveloperProfile.xp`.
3. Increment `DeveloperProfile.streakCount` (or reset to 1 if a day was
   missed).
4. Recalculate `DeveloperProfile.gamifiedLevel` from cumulative XP.
5. Update `DeveloperProfile.lastActiveDate` to today.
6. Check and create achievements (FIRST_CONTENT, SEVEN_DAY_STREAK,
   THIRTY_DAY_STREAK, LEVEL_UP).
7. Invalidate the Redis daily feed cache for this user.

---

## GET /feed/history

Get the user's content completion history.

**Query Parameters**: Optional `limit` (default 30), `offset` (default 0).

**Response 200**:
```json
{
  "completions": [
    {
      "contentId": "uuid",
      "title": "Understanding Node.js Event Loop",
      "type": "ARTICLE",
      "completedAt": "2026-08-25T14:00:00.000Z",
      "xpAwarded": 10
    }
  ],
  "total": 45,
  "limit": 30,
  "offset": 0
}
```
