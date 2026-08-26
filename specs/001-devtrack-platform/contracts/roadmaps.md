# API Contract: Roadmaps

**Base URL**: `/api/v1/roadmaps`

All endpoints require authentication.

## POST /roadmaps

Create a new roadmap. Auto-populates a default template based on track and
level if `useTemplate` is true.

**Request Body**:
```json
{
  "track": "BACKEND",
  "targetRole": "Senior Backend Developer",
  "useTemplate": true
}
```

**Response 201**:
```json
{
  "id": "uuid",
  "track": "BACKEND",
  "targetRole": "Senior Backend Developer",
  "nodes": [
    {
      "id": "uuid",
      "skillName": "Node.js",
      "order": 0,
      "status": "NOT_STARTED",
      "completedAt": null
    }
  ],
  "createdAt": "2026-08-26T12:00:00.000Z"
}
```

---

## GET /roadmaps

List all roadmaps for the authenticated user.

**Response 200**:
```json
{
  "roadmaps": [
    {
      "id": "uuid",
      "track": "BACKEND",
      "targetRole": "Senior Backend Developer",
      "progress": 35,
      "nodeCount": 20,
      "completedCount": 7
    }
  ]
}
```

---

## GET /roadmaps/:id

Get a single roadmap with all nodes and progress.

**Response 200**:
```json
{
  "id": "uuid",
  "track": "BACKEND",
  "targetRole": "Senior Backend Developer",
  "progress": 35,
  "nodes": [
    {
      "id": "uuid",
      "skillName": "Node.js",
      "order": 0,
      "status": "COMPLETE",
      "completedAt": "2026-08-20T12:00:00.000Z"
    }
  ],
  "createdAt": "2026-08-26T12:00:00.000Z"
}
```

**Response 404**: Roadmap not found or does not belong to user.

---

## PUT /roadmaps/:id

Update roadmap metadata, and/or bulk-update nodes (add, remove, reorder).

**Request Body**:
```json
{
  "targetRole": "Lead Backend Developer",
  "nodes": [
    { "id": "existing-uuid", "skillName": "Node.js", "order": 0 },
    { "skillName": "Rust", "order": 1 },
    { "id": "remove-me", "remove": true }
  ]
}
```

**Response 200**:
```json
{
  "id": "uuid",
  "track": "BACKEND",
  "targetRole": "Lead Backend Developer",
  "progress": 35,
  "nodes": [ ... ],
  "updatedAt": "2026-08-26T12:30:00.000Z"
}
```

**Behavior**: Nodes without an `id` are created. Nodes with `remove: true` are
deleted. Existing nodes are updated. `order` is reassigned based on array
position.

---

## POST /roadmaps/:id/nodes

Add a single skill node to a roadmap.

**Request Body**:
```json
{
  "skillName": "GraphQL",
  "order": 5
}
```

**Response 201**:
```json
{
  "id": "uuid",
  "skillName": "GraphQL",
  "order": 5,
  "status": "NOT_STARTED",
  "completedAt": null
}
```

---

## PUT /roadmaps/:id/nodes/:nodeId/status

Update a node's status. Triggers progress recalculation, XP adjustment, and
achievement checks.

**Request Body**:
```json
{
  "status": "COMPLETE"
}
```

**Response 200**:
```json
{
  "node": {
    "id": "uuid",
    "skillName": "Node.js",
    "order": 0,
    "status": "COMPLETE",
    "completedAt": "2026-08-26T12:00:00.000Z"
  },
  "roadmapProgress": 40,
  "xpAwarded": 50,
  "totalXp": 200,
  "achievementsUnlocked": [
    { "type": "ROADMAP_50_PERCENT", "unlockedAt": "2026-08-26T12:00:00.000Z" }
  ]
}
```

**Behavior on COMPLETE**: Sets `completedAt`, recalculates progress, awards
50 XP (transactional), checks ROADMAP_50_PERCENT and ROADMAP_100_PERCENT
achievements.

**Behavior on revert to IN_PROGRESS**: Clears `completedAt`, recalculates
progress, deducts 50 XP, does NOT revoke already-unlocked achievements.

---

## GET /roadmaps/:id/progress

Get the current progress for a roadmap.

**Response 200**:
```json
{
  "roadmapId": "uuid",
  "totalNodes": 20,
  "completedNodes": 7,
  "inProgressNodes": 3,
  "notStartedNodes": 10,
  "progressPercentage": 35
}
```
