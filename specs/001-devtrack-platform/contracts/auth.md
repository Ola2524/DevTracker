# API Contract: Authentication

**Base URL**: `/api/v1/auth`

## POST /auth/register

Register a new user account.

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "minimum8chars",
  "name": "Optional Display Name"
}
```

**Validation**: email (valid format), password (min 8 chars), name (optional,
max 100 chars).

**Response 201**:
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Optional Display Name"
  },
  "accessToken": "jwt-string",
  "refreshToken": "jwt-string"
}
```

**Response 409**: Email already registered.

---

## POST /auth/login

Authenticate and obtain tokens.

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "minimum8chars"
}
```

**Response 200**:
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Optional Display Name"
  },
  "accessToken": "jwt-string",
  "refreshToken": "jwt-string"
}
```

**Response 401**: Invalid credentials.

---

## POST /auth/refresh

Rotate refresh token and issue new access token.

**Request Body**:
```json
{
  "refreshToken": "jwt-string"
}
```

**Response 200**:
```json
{
  "accessToken": "new-jwt-string",
  "refreshToken": "new-jwt-string"
}
```

**Response 401**: Refresh token revoked, expired, or invalid.

**Behavior**: The presented refresh token is revoked (revokedAt set). A new
refresh token and access token are issued and stored.

---

## POST /auth/logout

Revoke the current refresh token. Requires authentication.

**Request Body**:
```json
{
  "refreshToken": "jwt-string"
}
```

**Response 200**:
```json
{
  "message": "Logged out successfully"
}
```

---

## DELETE /auth/account

Delete the user's account and all related data (cascade). Requires
authentication.

**Response 200**:
```json
{
  "message": "Account deleted successfully"
}
```

**Behavior**: Cascades to DeveloperProfile, Roadmap, RoadmapNode,
AssessmentResult, ContentCompletion, Achievement, RefreshToken.

---

## GET /auth/me

Get the current authenticated user's basic info and profile.

**Headers**: `Authorization: Bearer <accessToken>`

**Response 200**:
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Optional Display Name"
  },
  "profile": {
    "assessedLevel": "MID",
    "track": "BACKEND",
    "xp": 150,
    "gamifiedLevel": 2,
    "streakCount": 5,
    "lastActiveDate": "2026-08-25T00:00:00.000Z",
    "isProfilePublic": false
  }
}
```

---

## GET /auth/export

Export all user data in JSON format (GDPR data export). Requires
authentication.

**Response 200**:
```json
{
  "user": { ... },
  "profile": { ... },
  "roadmaps": [ ... ],
  "assessmentResults": [ ... ],
  "contentCompletions": [ ... ],
  "achievements": [ ... ]
}
```

**Response 200 (download)**: `Content-Type: application/json`,
`Content-Disposition: attachment; filename="devtrack-data-{userId}.json"`
