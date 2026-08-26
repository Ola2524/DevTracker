# API Contract: Market Insights

**Base URL**: `/api/v1/market`

All endpoints require authentication.

## GET /market/skills?track=BACKEND

Get the top in-demand skills for a track, compared against the user's current
roadmap.

**Query Parameters**: `track` (required, one of: FRONTEND, BACKEND, FULLSTACK,
MOBILE, DEVOPS). Optional `limit` (default 20).

**Response 200**:
```json
{
  "track": "BACKEND",
  "lastUpdated": "2026-08-26T06:00:00.000Z",
  "isStale": false,
  "skills": [
    {
      "skillName": "Node.js",
      "demandRank": 1,
      "inUserRoadmap": true,
      "userNodeStatus": "COMPLETE"
    },
    {
      "skillName": "Kubernetes",
      "demandRank": 2,
      "inUserRoadmap": false,
      "userNodeStatus": null
    }
  ]
}
```

**Behavior**: `isStale` is true when the data source was unavailable on the last
aggregation run. `lastUpdated` reflects the last successful aggregation. If no
data exists for the track, returns generic industry-level data with a
`disclaimer` field.

---

## GET /market/insights

Get market insights for the user's track with gap analysis summary.

**Response 200**:
```json
{
  "track": "BACKEND",
  "lastUpdated": "2026-08-26T06:00:00.000Z",
  "isStale": false,
  "topSkills": [
    { "skillName": "Node.js", "demandRank": 1 },
    { "skillName": "Kubernetes", "demandRank": 2 }
  ],
  "missingFromRoadmap": [
    { "skillName": "Kubernetes", "demandRank": 2 },
    { "skillName": "Terraform", "demandRank": 5 }
  ],
  "roadmapCoverage": 65
}
```

**Behavior**: `roadmapCoverage` is the percentage of top in-demand skills that
exist in the user's roadmap (regardless of completion status).
`missingFromRoadmap` lists in-demand skills not in the user's roadmap, ranked
by demand.

---

## GET /market/gaps

Get a ranked skill gap analysis — skills in market demand that the user has
not yet completed.

**Response 200**:
```json
{
  "track": "BACKEND",
  "lastUpdated": "2026-08-26T06:00:00.000Z",
  "gaps": [
    {
      "skillName": "Kubernetes",
      "demandRank": 2,
      "inRoadmap": false,
      "completed": false
    },
    {
      "skillName": "Docker",
      "demandRank": 3,
      "inRoadmap": true,
      "completed": false
    }
  ],
  "hasGaps": true
}
```

**Response 200 (no gaps)**:
```json
{
  "track": "BACKEND",
  "lastUpdated": "2026-08-26T06:00:00.000Z",
  "gaps": [],
  "hasGaps": false,
  "message": "You've completed all in-demand skills for your track! Consider exploring an adjacent track."
}
```

**Behavior**: Gaps include both skills not in the roadmap and skills in the
roadmap but not yet completed. Ranked by `demandRank`. A "no gaps" state is
distinct from an error state.

---

## POST /market/gaps/add

Add a missing skill from the gap list to the user's roadmap in one action.

**Request Body**:
```json
{
  "skillName": "Kubernetes",
  "roadmapId": "uuid"
}
```

**Response 201**:
```json
{
  "node": {
    "id": "uuid",
    "skillName": "Kubernetes",
    "order": 21,
    "status": "NOT_STARTED",
    "completedAt": null
  },
  "message": "Skill added to roadmap"
}
```

**Response 409**: Skill already exists in the roadmap.
