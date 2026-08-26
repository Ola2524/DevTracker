# API Contract: Gamification

**Base URL**: `/api/v1/gamification`

All endpoints require authentication.

## GET /gamification/status

Get the user's current gamification state.

**Response 200**:
```json
{
  "xp": 215,
  "gamifiedLevel": 3,
  "levelTitle": "Practitioner",
  "xpToNextLevel": 85,
  "nextLevel": 4,
  "streakCount": 6,
  "lastActiveDate": "2026-08-26T00:00:00.000Z",
  "assessedLevel": "SENIOR"
}
```

**Behavior**: `gamifiedLevel` is derived from XP using the level threshold
table. `xpToNextLevel` is the remaining XP needed to reach the next level.
`assessedLevel` is included for the frontend to visually distinguish it from
`gamifiedLevel`.

---

## GET /gamification/achievements

Get all achievements for the user, including locked and unlocked.

**Response 200**:
```json
{
  "achievements": [
    {
      "type": "SEVEN_DAY_STREAK",
      "unlocked": true,
      "unlockedAt": "2026-08-20T14:00:00.000Z",
      "description": "Maintained a 7-day learning streak"
    },
    {
      "type": "THIRTY_DAY_STREAK",
      "unlocked": false,
      "unlockedAt": null,
      "description": "Maintained a 30-day learning streak"
    },
    {
      "type": "ROADMAP_50_PERCENT",
      "unlocked": true,
      "unlockedAt": "2026-08-22T10:00:00.000Z",
      "description": "Completed 50% of a roadmap"
    },
    {
      "type": "ROADMAP_100_PERCENT",
      "unlocked": false,
      "unlockedAt": null,
      "description": "Completed 100% of a roadmap"
    },
    {
      "type": "FIRST_ASSESSMENT",
      "unlocked": true,
      "unlockedAt": "2026-08-15T12:00:00.000Z",
      "description": "Took the first skill assessment"
    },
    {
      "type": "FIRST_CONTENT",
      "unlocked": true,
      "unlockedAt": "2026-08-15T14:00:00.000Z",
      "description": "Completed the first daily content"
    },
    {
      "type": "LEVEL_UP",
      "unlocked": true,
      "unlockedAt": "2026-08-18T14:00:00.000Z",
      "description": "Reached gamified level 2"
    }
  ],
  "unlockedCount": 5,
  "totalCount": 7
}
```

**Behavior**: Returns all defined AchievementType values. Locked achievements
have `unlocked: false` and `unlockedAt: null`.

---

## POST /gamification/xp

Internal endpoint (or service function) to award XP. This is not directly
exposed to users — it is called by the feed completion and roadmap node
completion flows. Documented here for contract completeness.

**Request Body**:
```json
{
  "userId": "uuid",
  "amount": 50,
  "reason": "ROADMAP_NODE_COMPLETE",
  "referenceId": "roadmapNodeUuid"
}
```

**Response 200**:
```json
{
  "totalXp": 265,
  "gamifiedLevel": 3,
  "levelUp": false,
  "achievementsUnlocked": []
}
```

**Behavior**: Adds XP to the user's profile, recalculates gamified level,
checks for LEVEL_UP achievement. All in a transaction.
