# System Architecture — QuizAI

## Overview

QuizAI follows a classic **3-tier architecture**: React SPA (presentation) → Express REST API (application logic) → MongoDB Atlas (data). The AI layer (Groq) is an external service called only from the backend.

```
┌──────────────────────────────────────────────────────────────┐
│                        Browser (Client)                       │
│                                                              │
│   React 19 + Vite                                            │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
│   │  Pages   │  │ Components│  │ Context   │  │  Axios    │  │
│   │ (Routes) │  │ (Shared) │  │ (Auth)   │  │ Instance  │  │
│   └────┬─────┘  └──────────┘  └──────────┘  └─────┬─────┘  │
│        └─────────────────────────────────────────────┘       │
│                         HTTP / JWT Bearer                     │
└──────────────────────────────────┬───────────────────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────┐
│                    Express REST API (:5000)                    │
│                                                              │
│  ┌────────────┐  ┌──────────────┐  ┌────────────────────┐   │
│  │   Routes   │→ │ Controllers  │→ │     Middleware      │   │
│  │ /api/auth  │  │ authCtrl     │  │ authMiddleware (JWT)│   │
│  │ /api/quiz  │  │ quizCtrl     │  │ adminMiddleware     │   │
│  │ /api/attempt│  │ attemptCtrl  │  └────────────────────┘   │
│  │ /api/admin │  │ adminCtrl    │                            │
│  │ /api/export │  │ exportCtrl   │  ┌────────────────────┐   │
│  └────────────┘  └──────┬───────┘  │      Utils         │   │
│                          │          │ groqService        │   │
│                          │          │ pdfExtractor       │   │
│                          │          │ exportUtils        │   │
│                          │          └────────────────────┘   │
└──────────────────────────┼───────────────────────────────────┘
                           │
              ┌────────────┴─────────────┐
              │                          │
              ▼                          ▼
┌─────────────────────┐      ┌──────────────────────┐
│   MongoDB Atlas     │      │    Groq Cloud API     │
│                     │      │                       │
│  Collections:       │      │  Model:               │
│  • users            │      │  llama-3.3-70b-       │
│  • quizzes          │      │  versatile            │
│  • attempts         │      │                       │
└─────────────────────┘      └──────────────────────┘
```

---

## Frontend Architecture

### Component Tree

```
App.jsx
└── AuthProvider (AuthContext)
    └── BrowserRouter
        └── ToastProvider
            ├── Navbar
            └── <main>
                └── Routes
                    ├── / → Home
                    ├── /login → Login
                    ├── /register → Register
                    ├── ProtectedRoute
                    │   ├── /dashboard → Dashboard
                    │   ├── /generate → GenerateQuiz
                    │   ├── /quiz/:id → TakeQuiz
                    │   ├── /results/:attemptId → Results
                    │   ├── /my-quizzes → MyQuizzes
                    │   ├── /explore → ExploreQuizzes
                    │   └── /leaderboard/:id → Leaderboard
                    └── AdminRoute
                        ├── /admin → AdminDashboard
                        ├── /admin/users → UserManagement
                        └── /admin/quizzes → QuizModeration
```

### State Management

No Redux or external store — state is managed via:

| Mechanism | Usage |
|-----------|-------|
| `AuthContext` | Global user session, JWT token, login/logout |
| `ToastProvider` | Global notification queue |
| Local `useState` | All page-level data (quizzes, attempts, etc.) |
| `useEffect` + Axios | Data fetching on mount |

### Routing & Guards

```
ProtectedRoute — redirects to /login if no JWT token in localStorage
AdminRoute     — redirects to /dashboard if user.role !== 'admin'
```

### Axios Instance (`src/api/axios.js`)

```
Request Interceptor  → attaches Authorization: Bearer <token>
Response Interceptor → on 401, clears localStorage and redirects to /login
```

---

## Backend Architecture

### Request Lifecycle

```
HTTP Request
    │
    ▼
Express Router (routes/*.js)
    │
    ▼
Middleware Chain
    ├── express.json() / multer (file parsing)
    ├── authMiddleware (JWT verify → req.user)
    └── adminMiddleware (role check, admin routes only)
    │
    ▼
Controller (controllers/*.js)
    ├── Input validation
    ├── Business logic
    ├── Mongoose queries
    └── Groq API calls (quiz generation only)
    │
    ▼
JSON Response
```

### AI Quiz Generation Flow

```
POST /api/quiz/generate
    │
    ├── [PDF path] multer → pdfExtractor → extract text
    │   OR
    ├── [Prompt path] use topic string directly
    │
    ▼
groqService.generateQuestions(content, difficulty, count)
    │
    ├── Build structured prompt
    │   └── JSON schema for questions array
    ▼
Groq API (llama-3.3-70b-versatile)
    │
    ▼
Parse JSON response → validate question shape
    │
    ▼
Quiz.create({ title, questions, isPublic, invitedUsers, ... })
    │
    ▼
Return quiz to client
```

---

## Data Models

### User

```javascript
{
  _id: ObjectId,
  name: String,          // display name
  email: String,         // unique, indexed
  password: String,      // bcrypt hash
  role: 'user' | 'admin',
  isBanned: Boolean,
  createdAt: Date
}
```

### Quiz

```javascript
{
  _id: ObjectId,
  title: String,
  source: 'prompt' | 'pdf',
  sourceContent: String,   // original topic or filename
  difficulty: 'easy' | 'medium' | 'hard',
  questions: [{
    question: String,
    type: 'mcq' | 'truefalse',
    options: [String],     // MCQ: 4 options; T/F: ['True','False']
    answer: String,
    explanation: String
  }],
  createdBy: ObjectId → User,
  isPublic: Boolean,
  invitedUsers: [ObjectId → User],
  accessCode: String | null,
  createdAt: Date
}
```

### Attempt

```javascript
{
  _id: ObjectId,
  quizId: ObjectId → Quiz,
  userId: ObjectId → User,
  answers: [String],
  score: Number,
  totalQuestions: Number,
  timeTaken: Number,      // seconds
  completedAt: Date
}
```

---

## Access Control Matrix

| Resource | Owner | Admin | Public Quiz | Invited User | Other |
|----------|-------|-------|-------------|--------------|-------|
| View quiz | ✅ | ✅ | ✅ | ✅ | ❌ |
| Take quiz | ✅ | ✅ | ✅ | ✅ | ❌ |
| Delete quiz | ✅ | ✅ | ❌ | ❌ | ❌ |
| Toggle public | ✅ | ✅ | ❌ | ❌ | ❌ |
| Invite users | ✅ | ✅ | ❌ | ❌ | ❌ |
| View leaderboard | ✅ | ✅ | ✅ | ✅ | ❌ |
| Manage users | ❌ | ✅ | ❌ | ❌ | ❌ |

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | API server port | `5000` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret for signing JWTs | `change_me_in_prod` |
| `GROQ_API_KEY` | Groq Cloud API key | `gsk_...` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Base URL for all API calls | `http://localhost:5000/api` |

---

## Deployment Considerations

### Backend
- Deploy to **Railway**, **Render**, or **EC2**
- Set all `.env` variables in the platform's secrets/env panel
- `npm start` (uses `node server.js` not nodemon)
- Enable CORS for your frontend domain

### Frontend
- Run `npm run build` → static files in `dist/`
- Deploy `dist/` to **Vercel**, **Netlify**, or **S3 + CloudFront**
- Set `VITE_API_URL` to the deployed backend URL before building

### MongoDB Atlas
- Whitelist the backend server's IP (or `0.0.0.0/0` for flexible deployment)
- Use a dedicated DB user with read/write on `quizdb` only
