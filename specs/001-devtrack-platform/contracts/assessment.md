# API Contract: Assessment

**Base URL**: `/api/v1/assessment`

All endpoints require authentication (`Authorization: Bearer <accessToken>`).

## POST /assessment/start

Start or resume an assessment test for a track.

**Request Body**:
```json
{
  "track": "BACKEND"
}
```

**Response 200**:
```json
{
  "assessmentId": "uuid",
  "track": "BACKEND",
  "questions": [
    {
      "id": "uuid",
      "questionText": "What is the time complexity of binary search?",
      "options": [
        { "id": "a", "text": "O(1)" },
        { "id": "b", "text": "O(log n)" },
        { "id": "c", "text": "O(n)" },
        { "id": "d", "text": "O(n^2)" }
      ],
      "category": "Algorithms"
    }
  ],
  "totalQuestions": 10,
  "currentQuestionIndex": 0
}
```

**Response 409**: Assessment taken within the last 30 days.

**Behavior**: If a draft exists in Redis (resumed within 24 hours), returns
the draft with remaining questions. Otherwise, selects 10 adaptive questions
starting at MID difficulty for the track.

---

## POST /assessment/submit

Submit the assessment test answers and receive the result.

**Request Body**:
```json
{
  "assessmentId": "uuid",
  "answers": [
    { "questionId": "uuid", "selectedOptionId": "b" },
    { "questionId": "uuid", "selectedOptionId": "c" }
  ]
}
```

**Response 200**:
```json
{
  "score": 75,
  "levelAssigned": "SENIOR",
  "categoryBreakdown": [
    { "category": "Algorithms", "correct": 3, "total": 4 },
    { "category": "System Design", "correct": 2, "total": 3 },
    { "category": "Databases", "correct": 2, "total": 3 }
  ]
}
```

**Behavior**: Creates an `AssessmentResult`, updates `DeveloperProfile.assessedLevel`,
seeds roadmap starting point based on the assigned level, clears the draft from
Redis, checks for FIRST_ASSESSMENT achievement.

---

## GET /assessment/result

Get the user's most recent assessment result.

**Response 200**:
```json
{
  "track": "BACKEND",
  "score": 75,
  "levelAssigned": "SENIOR",
  "takenAt": "2026-08-26T12:00:00.000Z",
  "categoryBreakdown": [
    { "category": "Algorithms", "correct": 3, "total": 4 }
  ]
}
```

**Response 404**: No assessment result found.

---

## GET /assessment/eligibility

Check if the user can retake the assessment.

**Response 200**:
```json
{
  "canRetake": true,
  "lastTakenAt": "2026-07-25T12:00:00.000Z",
  "nextEligibleDate": "2026-08-24T12:00:00.000Z"
}
```
