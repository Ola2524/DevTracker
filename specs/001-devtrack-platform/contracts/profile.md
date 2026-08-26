# API Contract: User Profile

**Base URL**: `/api/v1/profile`

## GET /profile

Get the authenticated user's own profile. Requires authentication.

**Response 200**:
```json
{
  "userId": "uuid",
  "name": "Jane Developer",
  "assessedLevel": "SENIOR",
  "track": "BACKEND",
  "gamifiedLevel": 3,
  "levelTitle": "Practitioner",
  "xp": 215,
  "streakCount": 6,
  "isProfilePublic": false,
  "roadmaps": [
    {
      "id": "uuid",
      "track": "BACKEND",
      "targetRole": "Senior Backend Developer",
      "progress": 35
    }
  ],
  "achievements": [
    {
      "type": "SEVEN_DAY_STREAK",
      "unlockedAt": "2026-08-20T14:00:00.000Z"
    }
  ]
}
```

---

## PUT /profile/visibility

Toggle profile visibility between public and private. Requires authentication.

**Request Body**:
```json
{
  "isPublic": true
}
```

**Response 200**:
```json
{
  "isProfilePublic": true,
  "shareableLink": "https://devtrack.app/profile/uuid"
}
```

**Behavior**: When set to private, the previous shareable link is disabled.
When set to public, a shareable link is generated.

---

## GET /profile/:userId/public

Get a public profile view. Does NOT require authentication. Only returns data
if the profile is public.

**Response 200**:
```json
{
  "userId": "uuid",
  "name": "Jane Developer",
  "assessedLevel": "SENIOR",
  "track": "BACKEND",
  "gamifiedLevel": 3,
  "levelTitle": "Practitioner",
  "streakCount": 6,
  "roadmaps": [
    {
      "track": "BACKEND",
      "targetRole": "Senior Backend Developer",
      "progress": 35
    }
  ],
  "achievements": [
    {
      "type": "SEVEN_DAY_STREAK",
      "unlockedAt": "2026-08-20T14:00:00.000Z"
    }
  ]
}
```

**Response 403**: Profile is private.

**Behavior**: Public profiles exclude sensitive fields (email, XP value, exact
last active date). Only display-level data is returned. Roadmap data is
summarized (no individual node details).

---

## GET /profile/notifications

Get the user's notification preferences. Requires authentication.

**Response 200**:
```json
{
  "channels": {
    "inApp": true,
    "email": false,
    "push": false
  },
  "reminderTime": "18:00"
}
```

---

## PUT /profile/notifications

Update notification preferences. Requires authentication.

**Request Body**:
```json
{
  "channels": {
    "inApp": true,
    "email": true,
    "push": false
  },
  "reminderTime": "20:00"
}
```

**Response 200**:
```json
{
  "channels": {
    "inApp": true,
    "email": true,
    "push": false
  },
  "reminderTime": "20:00"
}
```
