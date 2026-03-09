# API Reference — QuizAI

Base URL: `http://localhost:5000/api`

All protected routes require the header:
```
Authorization: Bearer <jwt_token>
```

---

## Authentication

### Register
`POST /auth/register`

**Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "SecurePass1!"
}
```

**Response `201`:**
```json
{
  "token": "<jwt>",
  "user": { "_id": "...", "name": "Jane Doe", "email": "jane@example.com", "role": "user" }
}
```

---

### Login
`POST /auth/login`

**Body:**
```json
{
  "email": "jane@example.com",
  "password": "SecurePass1!"
}
```

**Response `200`:**
```json
{
  "token": "<jwt>",
  "user": { "_id": "...", "name": "Jane Doe", "role": "user" }
}
```

---

### Get Current User
`GET /auth/me` 🔒

**Response `200`:**
```json
{
  "user": { "_id": "...", "name": "Jane Doe", "email": "jane@example.com", "role": "user" }
}
```

---

## Quizzes

### Generate Quiz
`POST /quiz/generate` 🔒

**Content-Type:** `application/json` OR `multipart/form-data` (for PDF)

**JSON Body:**
```json
{
  "topic": "World War II",
  "difficulty": "medium",
  "count": 10,
  "isPublic": false,
  "inviteEmails": ["friend@example.com"]
}
```

**Form-Data (PDF):**
```
pdf: <file.pdf>
difficulty: hard
count: 15
isPublic: true
inviteEmails: friend@example.com
```

**Response `201`:**
```json
{
  "quiz": {
    "_id": "...",
    "title": "World War II Quiz",
    "difficulty": "medium",
    "isPublic": false,
    "invitedUsers": ["<userId>"],
    "questions": [
      {
        "question": "In what year did WWII begin?",
        "type": "mcq",
        "options": ["1937", "1939", "1941", "1945"],
        "answer": "1939",
        "explanation": "Germany invaded Poland on September 1, 1939."
      }
    ]
  }
}
```

---

### My Quizzes
`GET /quiz/my-quizzes` 🔒

**Response `200`:**
```json
{
  "quizzes": [{ "_id": "...", "title": "...", "difficulty": "medium", "isPublic": true, ... }]
}
```

---

### Public Quizzes (Explore)
`GET /quiz/public` 🔒

**Query Params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `search` | string | — | Filter by title |
| `difficulty` | string | — | `easy` \| `medium` \| `hard` |
| `page` | number | `1` | Page number |
| `limit` | number | `12` | Results per page |

**Response `200`:**
```json
{
  "quizzes": [...],
  "total": 48,
  "pages": 4
}
```

---

### Shared With Me
`GET /quiz/shared` 🔒

Returns quizzes where the authenticated user is in `invitedUsers`.

**Response `200`:**
```json
{
  "quizzes": [{ "_id": "...", "title": "...", "createdBy": { "name": "Alice" }, ... }]
}
```

---

### Search Users (for Invite)
`GET /quiz/search-users` 🔒

**Query Params:** `q` (min 2 chars)

**Response `200`:**
```json
{
  "users": [
    { "_id": "...", "name": "Bob Smith", "email": "bob@example.com" }
  ]
}
```

---

### Get Quiz by ID
`GET /quiz/:id` 🔒

Access: owner, admin, public quiz, or invited user.

**Response `200`:**
```json
{
  "quiz": {
    "_id": "...",
    "title": "...",
    "questions": [...],
    "isPublic": true,
    "createdBy": { "_id": "...", "name": "Alice" }
  }
}
```

---

### Delete Quiz
`DELETE /quiz/:id` 🔒

Access: owner or admin only.

**Response `200`:**
```json
{ "message": "Quiz deleted" }
```

---

### Invite Users
`POST /quiz/:id/invite` 🔒

**Body:**
```json
{ "emails": ["friend1@example.com", "friend2@example.com"] }
```

**Response `200`:**
```json
{ "message": "Users invited", "invitedUsers": ["<userId1>", "<userId2>"] }
```

---

### Remove Invite
`DELETE /quiz/:id/invite/:userId` 🔒

Access: quiz owner only.

**Response `200`:**
```json
{ "message": "Invite removed" }
```

---

### Get Leaderboard
`GET /quiz/:id/leaderboard` 🔒

**Response `200`:**
```json
{
  "quiz": { "_id": "...", "title": "...", "difficulty": "hard" },
  "leaderboard": [
    {
      "rank": 1,
      "userId": { "_id": "...", "name": "Alice" },
      "score": 10,
      "totalQuestions": 10,
      "timeTaken": 87,
      "completedAt": "2026-02-15T10:23:00Z"
    }
  ],
  "myBest": {
    "score": 8,
    "totalQuestions": 10,
    "timeTaken": 142
  }
}
```

---

### Toggle Public/Private
`PATCH /quiz/:id/toggle-public` 🔒

Access: quiz owner or admin.

**Response `200`:**
```json
{ "isPublic": true, "message": "Quiz is now public" }
```

---

## Attempts

### Submit Attempt
`POST /attempt/submit` 🔒

**Body:**
```json
{
  "quizId": "<quiz_id>",
  "answers": ["1939", "True", "B"],
  "timeTaken": 143
}
```

**Response `201`:**
```json
{
  "attemptId": "...",
  "score": 8,
  "totalQuestions": 10
}
```

---

### Get Attempt Results
`GET /attempt/:attemptId` 🔒

**Response `200`:**
```json
{
  "attempt": {
    "_id": "...",
    "score": 8,
    "totalQuestions": 10,
    "timeTaken": 143,
    "quizId": { "_id": "...", "title": "..." }
  },
  "results": [
    {
      "question": "...",
      "userAnswer": "1939",
      "correctAnswer": "1939",
      "isCorrect": true,
      "explanation": "..."
    }
  ]
}
```

---

### Attempt History
`GET /attempt/history` 🔒

**Response `200`:**
```json
{
  "attempts": [
    {
      "_id": "...",
      "score": 8,
      "totalQuestions": 10,
      "timeTaken": 143,
      "completedAt": "2026-02-15T10:23:00Z",
      "quizId": { "_id": "...", "title": "..." }
    }
  ]
}
```

---

## Export

### Download Quiz PDF
`GET /export/pdf/:quizId` 🔒

Returns a `application/pdf` binary stream.

---

### Download Quiz CSV
`GET /export/csv/:quizId` 🔒

Returns a `text/csv` binary stream.

---

## Admin Routes
> All admin routes require `role: 'admin'`

### Get All Users
`GET /admin/users` 🔒👑

### Update User Role / Ban
`PATCH /admin/users/:id` 🔒👑

**Body:**
```json
{ "role": "admin" }
```
or
```json
{ "isBanned": true }
```

### Delete User
`DELETE /admin/users/:id` 🔒👑

### Get All Quizzes
`GET /admin/quizzes` 🔒👑

### Delete Any Quiz
`DELETE /admin/quizzes/:id` 🔒👑

### Platform Stats
`GET /admin/stats` 🔒👑

**Response `200`:**
```json
{
  "totalUsers": 120,
  "totalQuizzes": 340,
  "totalAttempts": 1280
}
```

---

## Error Responses

All errors follow this shape:

```json
{
  "message": "Human-readable error description"
}
```

| Status | Meaning |
|--------|---------|
| `400` | Bad request / validation failed |
| `401` | Missing or invalid JWT |
| `403` | Forbidden (insufficient role or access) |
| `404` | Resource not found |
| `500` | Internal server error |
