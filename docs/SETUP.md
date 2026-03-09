# Development Setup Guide — QuizAI

## Prerequisites Checklist

- [ ] Node.js ≥ 18 installed (`node -v`)
- [ ] npm ≥ 9 installed (`npm -v`)
- [ ] Git installed
- [ ] MongoDB Atlas account — [cloud.mongodb.com](https://cloud.mongodb.com)
- [ ] Groq API key — [console.groq.com](https://console.groq.com)
- [ ] VS Code (recommended) with ESLint extension

---

## Step 1 — MongoDB Atlas Setup

1. Log in to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a **free M0 cluster**
3. Under **Database Access**: create a user with **read/write** on `quizdb`
4. Under **Network Access**: add your IP (or `0.0.0.0/0` for all IPs during dev)
5. Click **Connect → Drivers** and copy the connection string:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/quizdb
   ```

---

## Step 2 — Groq API Key

1. Log in to [console.groq.com](https://console.groq.com)
2. Go to **API Keys** and create a new key
3. Copy the key (starts with `gsk_`)

---

## Step 3 — Clone & Install

```bash
git clone <repo-url>
cd quiz_creator

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

## Step 4 — Environment Files

### `backend/.env`
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/quizdb
JWT_SECRET=replace_with_a_long_random_string
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### `frontend/.env`
```env
VITE_API_URL=http://localhost:5000/api
```

> ⚠️  Never commit `.env` files. Both are already in `.gitignore`.

---

## Step 5 — Seed Admin Account

```bash
cd backend
npm run seed
```

Output should confirm:
```
✅ Admin user created: admin@quiz.com
```

Login credentials: **admin@quiz.com** / **Admin@123**

---

## Step 6 — Run Development Servers

Open two terminals:

**Terminal A — Backend**
```bash
cd backend
npm run dev
# Output: Server running on port 5000
#         MongoDB connected
```

**Terminal B — Frontend**
```bash
cd frontend
npm run dev
# Output: VITE v7.x.x ready
#         http://localhost:5173/
```

Visit **http://localhost:5173** in your browser.

---

## Step 7 — Verify Everything Works

1. Open http://localhost:5173 — Home page loads ✅
2. Register a new account → redirected to Dashboard ✅
3. Click **Generate** → type a topic → Generate Quiz → questions appear ✅
4. Take the quiz → see Results page ✅
5. Log in as `admin@quiz.com` → Admin panel visible in navbar ✅

---

## Production Build

```bash
cd frontend
npm run build
# Creates frontend/dist/ with optimised static files
```

Deploy `dist/` to Vercel, Netlify, or any static host.  
Set `VITE_API_URL` to your deployed backend URL **before** running the build.

---

## Common Issues & Fixes

| Problem | Likely Cause | Fix |
|---------|-------------|-----|
| `ECONNREFUSED 5000` in browser | Backend not running | Run `npm run dev` in backend/ |
| `MongoServerError: bad auth` | Wrong MongoDB password | Check `MONGODB_URI` in `.env` |
| Groq error `model not found` | Wrong model name | Ensure model is `llama-3.3-70b-versatile` in `groqService.js` |
| `401 Unauthorized` on all API calls | JWT not in localStorage | Log out and log in again |
| PDF upload fails | File too large | Keep PDF under 10 MB |
| White screen after build | Wrong `VITE_API_URL` | Set correct value in `frontend/.env` before building |
| Admin seed fails the second time | Admin already exists | This is safe — seed script is idempotent |

---

## Project Scripts Reference

### Backend (`cd backend`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon (auto-restart on change) |
| `npm start` | Start in production mode (no auto-restart) |
| `npm run seed` | Create default admin account |

### Frontend (`cd frontend`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Build optimised production bundle |
| `npm run preview` | Preview production build locally |

---

## Folder Conventions

| Path | Convention |
|------|------------|
| `backend/src/controllers/` | camelCase filenames, e.g. `quizController.js` |
| `backend/src/models/` | PascalCase filenames, e.g. `Quiz.js` |
| `frontend/src/pages/` | PascalCase, e.g. `GenerateQuiz.jsx` |
| `frontend/src/components/` | PascalCase shared UI components |
| `frontend/src/styles/` | kebab-case CSS files, one per page/section |
| API routes | kebab-case, e.g. `/toggle-public`, `/search-users` |
