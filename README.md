# ⚡ QuizAI — AI-Powered Quiz Creator Platform

A full-stack web application that lets users generate intelligent quizzes from any topic or PDF document using the **Groq LLM API**, complete with a leaderboard system, public quiz browsing, and friend invite sharing.

---

## 📸 Screenshots

| Dashboard | Generate Quiz | Leaderboard |
|-----------|--------------|-------------|
| Stats, recent quizzes, shared-with-me | Topic/PDF → AI quiz + visibility + invite | Global rankings with medals |

---

## 🚀 Features

### Core
- **AI Quiz Generation** — Generate MCQ + True/False quizzes from a text topic or uploaded PDF
- **Multiple Difficulty Levels** — Easy / Medium / Hard
- **Configurable Length** — 5–30 questions per quiz
- **Instant Review** — Correct/wrong breakdown with explanations and score

### Social
- **Public Quizzes** — Mark quizzes as public so anyone can discover and attempt them
- **Friend Invites** — Invite specific users by name/email to access a private quiz
- **Shared With Me** — See all quizzes friends have invited you to
- **Global Leaderboard** — Per-quiz rankings sorted by score then time (🥇🥈🥉 medals)

### Admin
- **User Management** — View, promote, ban all users
- **Quiz Moderation** — Review, toggle public, delete any quiz
- **Admin Dashboard** — Platform-wide stats

### Export
- **PDF Export** — Download quiz results as a formatted PDF
- **CSV Export** — Download results as a spreadsheet

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite 7, React Router v7, Axios |
| Styling | Plain CSS (dark theme, CSS variables) |
| Backend | Node.js, Express 4 |
| Database | MongoDB Atlas (Mongoose 8) |
| AI / LLM | Groq SDK — `llama-3.3-70b-versatile` |
| Auth | JWT (Bearer token, 7-day expiry) |
| PDF Parse | `pdf-parse` |
| PDF Export | `pdfkit` |
| CSV Export | `json2csv` |
| File Upload | `multer` (memory storage) |

---

## 📁 Project Structure

```
quiz_creator/
├── backend/
│   ├── server.js               # Express entry point
│   ├── .env                    # Environment variables (not committed)
│   └── src/
│       ├── config/
│       │   ├── db.js           # MongoDB Atlas connection
│       │   └── groq.js         # Groq SDK client
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── quizController.js
│       │   ├── attemptController.js
│       │   ├── adminController.js
│       │   └── exportController.js
│       ├── middleware/
│       │   ├── authMiddleware.js   # JWT protect
│       │   └── adminMiddleware.js  # Admin role guard
│       ├── models/
│       │   ├── User.js
│       │   ├── Quiz.js
│       │   └── Attempt.js
│       ├── routes/
│       │   ├── auth.js
│       │   ├── quiz.js
│       │   ├── attempt.js
│       │   ├── admin.js
│       │   └── export.js
│       ├── seed/
│       │   └── adminSeed.js    # Creates default admin account
│       └── utils/
│           ├── groqService.js  # AI prompt + response parsing
│           ├── pdfExtractor.js # PDF text extraction
│           └── exportUtils.js  # PDF/CSV generation helpers
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx             # Routes + providers
        ├── main.jsx            # React root mount
        ├── api/
        │   └── axios.js        # Axios instance + JWT interceptor
        ├── context/
        │   └── AuthContext.jsx # Auth state (user, login, logout)
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── AdminRoute.jsx
        │   ├── QuizCard.jsx
        │   ├── Toast.jsx       # ToastProvider + useToast hook
        │   └── Loader.jsx
        ├── pages/
        │   ├── Home.jsx
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   ├── GenerateQuiz.jsx
        │   ├── TakeQuiz.jsx
        │   ├── Results.jsx
        │   ├── MyQuizzes.jsx
        │   ├── ExploreQuizzes.jsx
        │   ├── Leaderboard.jsx
        │   └── admin/
        │       ├── AdminDashboard.jsx
        │       ├── UserManagement.jsx
        │       └── QuizModeration.jsx
        └── styles/
            ├── global.css
            ├── navbar.css
            ├── auth.css
            ├── dashboard.css
            ├── generate.css
            ├── quiz.css
            ├── results.css
            ├── admin.css
            ├── components.css
            └── explore.css
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js ≥ 18
- MongoDB Atlas account (free tier works)
- Groq API key — [console.groq.com](https://console.groq.com)

### 1. Clone & Install

```bash
git clone <repo-url>
cd quiz_creator

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Configure Environment

Create `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/quizdb
JWT_SECRET=your_super_secret_jwt_key_here
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed Admin Account

```bash
cd backend
npm run seed
```

This creates: **`admin@quiz.com`** / **`Admin@123`**

### 4. Run Development Servers

```bash
# Terminal 1 — backend
cd backend && npm run dev

# Terminal 2 — frontend
cd frontend && npm run dev
```

App runs at: **http://localhost:5173**  
API runs at: **http://localhost:5000**

### 5. Build for Production

```bash
cd frontend && npm run build
# Outputs to frontend/dist/
```

---

## 🔑 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@quiz.com | Admin@123 |

---

## 📖 Usage Guide

### Generating a Quiz
1. Log in and click **Generate** in the navbar
2. Choose **From Prompt** (type a topic) or **From PDF** (upload a document)
3. Select difficulty and number of questions
4. Toggle **Public** if you want anyone to discover the quiz
5. Optionally search and invite friends
6. Click **⚡ Generate Quiz** — AI generates questions in ~5–10 seconds
7. Preview the first 3 questions, then **Take Quiz Now**

### Taking a Quiz
- Navigate to any quiz and click **Take Quiz**
- MCQ questions: click an option
- True/False: click True or False
- Submit when done — see your score, time, and per-question review

### Exploring Public Quizzes
- Click **🌐 Explore** in the navbar
- Browse the **Global Quizzes** tab — search by title or filter by difficulty
- Click **Take Quiz** on any card
- Click **🏆 Leaderboard** to see rankings

### Inviting Friends
- In **My Quizzes**, click **👥 Invite** on any quiz card
- Search for users by name or email
- Click to add them — they'll see the quiz in their "Shared With Me" tab

---

## 🔒 Security Notes

- Passwords hashed with **bcrypt** (salt rounds: 10)
- JWT tokens stored in **localStorage** (7-day expiry)
- Admin routes protected by both `authMiddleware` and `adminMiddleware`
- Quiz access control: owner OR admin OR public OR invited user
- PDF upload limited to **10 MB**, PDF MIME type validated

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add your feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.
