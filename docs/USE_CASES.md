# Use Cases — QuizAI

## Actors

| Actor | Description |
|-------|-------------|
| **Guest** | Unregistered visitor |
| **User** | Registered, authenticated account |
| **Quiz Owner** | User who created a specific quiz |
| **Invited User** | User added to a private quiz's invite list |
| **Admin** | Platform manager with elevated privileges |

---

## UC-01: Register and Log In

**Actor:** Guest  
**Goal:** Create an account and access the platform

**Main Flow:**
1. Guest navigates to `/register`
2. Enters name, email, and password
3. System hashes password and creates `User` document
4. System returns JWT; user is redirected to `/dashboard`

**Alternate — Login:**
1. Guest navigates to `/login`
2. Enters credentials → system verifies bcrypt hash
3. System returns JWT; user is redirected to `/dashboard`

**Post-condition:** User has a valid JWT stored in `localStorage`

---

## UC-02: Generate Quiz from Topic

**Actor:** User  
**Goal:** Create an AI-generated quiz from a text topic

**Pre-condition:** User is logged in

**Main Flow:**
1. User clicks **Generate** in navbar → `/generate`
2. Selects **From Prompt** tab
3. Types a topic (e.g., "The Solar System")
4. Selects difficulty and question count
5. Optionally toggles quiz to **Public**
6. Optionally searches and adds invite friends
7. Clicks **⚡ Generate Quiz**
8. Backend calls Groq LLM with structured prompt
9. AI returns JSON with question array
10. Quiz saved to MongoDB; preview shown to user

**Exception:** If Groq API fails, user sees an inline error message

---

## UC-03: Generate Quiz from PDF

**Actor:** User  
**Goal:** Create a quiz from the content of an uploaded PDF

**Pre-condition:** User is logged in; PDF file ≤ 10 MB

**Main Flow:**
1. User selects **From PDF** tab on Generate page
2. Drags and drops (or browses) a PDF file
3. Selects difficulty and count
4. Clicks **⚡ Generate Quiz**
5. Backend uses `pdf-parse` to extract text from PDF
6. Extracted text is passed to Groq as context
7. Quiz questions generated and saved

**Constraints:**
- Only `.pdf` MIME type accepted
- File size limit: 10 MB
- Very large PDFs are truncated to fit LLM context window

---

## UC-04: Take a Quiz

**Actor:** User (owner, invited, or any user for public quiz)  
**Goal:** Attempt a quiz and record a score

**Pre-condition:** User has access to the quiz (public, owner, or invited)

**Main Flow:**
1. User opens a quiz via `/quiz/:id`
2. System verifies access permissions
3. User answers each question (MCQ click or True/False)
4. Optional: Skip questions and revisit
5. Clicks **Submit Quiz**
6. Backend scores all answers and creates `Attempt` document
7. User redirected to `/results/:attemptId`

**Post-condition:** Attempt stored; leaderboard updated

---

## UC-05: Review Results

**Actor:** User  
**Goal:** See detailed breakdown of a completed attempt

**Main Flow:**
1. After submitting, user lands on `/results/:attemptId`
2. System shows:
   - Score percentage (pass ≥ 60%)
   - Correct / Wrong / Total counts
   - Time taken
   - Per-question review: user answer, correct answer, explanation
3. User can download **PDF** or **CSV** report
4. User can click **🏆 Leaderboard** to see rankings for that quiz

---

## UC-06: View Leaderboard

**Actor:** User (with access to the quiz)  
**Goal:** See ranked scores for a specific quiz

**Main Flow:**
1. User navigates to `/leaderboard/:id`
2. System fetches top 10 attempts sorted by score (desc) then time (asc)
3. Top 3 shown with 🥇🥈🥉 medals
4. User's personal best shown separately (if attempted)
5. User can click **Take Quiz** to attempt again or improve rank

---

## UC-07: Explore Public Quizzes

**Actor:** User  
**Goal:** Discover and play quizzes created by other users

**Main Flow:**
1. User clicks **🌐 Explore** in navbar → `/explore`
2. **Global Quizzes** tab shows all public quizzes
3. User can search by title or filter by difficulty
4. Pagination provided (12 per page)
5. User clicks **Take Quiz** on any card
6. User clicks **🏆 Leaderboard** to see rankings before attempting

**Alternate — Shared With Me tab:**
1. User clicks the **👥 Shared With Me** tab
2. System shows quizzes where user is in `invitedUsers`
3. User can take or view leaderboard for those quizzes

---

## UC-08: Manage My Quizzes

**Actor:** Quiz Owner  
**Goal:** View, control visibility, and delete own quizzes

**Main Flow:**
1. User navigates to `/my-quizzes`
2. Sees all their quizzes with question count, difficulty, and visibility badge
3. **Toggle Public/Private** — click **🌐 Public** or **🔒 Private** button
   - Backend flips `isPublic` on the Quiz document
4. **Invite Friends** — click **👥 Invite** button
   - Modal opens with user search
   - Select friends → they can now access the quiz
   - Remove invites using ✕ chip button
5. **Take** — jump directly into the quiz
6. **🏆** — view leaderboard
7. **🗑** — delete quiz (with confirmation dialog)

---

## UC-09: Invite a Friend to a Private Quiz

**Actor:** Quiz Owner  
**Goal:** Grant a specific user access to a private (non-public) quiz

**Pre-condition:** Quiz exists; target user has a registered account

**Main Flow:**
1. Owner opens invite search (either on Generate page or My Quizzes)
2. Types friend's name or email (minimum 2 characters)
3. System queries users via `GET /quiz/search-users?q=`
4. Owner selects user from dropdown; chip appears
5. On save/generate, system calls `POST /quiz/:id/invite`
6. Backend resolves emails to user IDs, appends to `invitedUsers`
7. Friend sees quiz in **Shared With Me** tab

**Post-condition:** Invited user can view, take, and access leaderboard for that quiz

---

## UC-10: Admin — Manage Users

**Actor:** Admin  
**Goal:** Monitor and control all user accounts

**Main Flow:**
1. Admin navigates to `/admin/users`
2. Sees paginated list of all users with role and ban status
3. Can **Promote to Admin** — updates `role: 'admin'`
4. Can **Ban User** — sets `isBanned: true` (banned users cannot log in)
5. Can **Delete User** — permanently removes account

---

## UC-11: Admin — Moderate Quizzes

**Actor:** Admin  
**Goal:** Review and control all quizzes on the platform

**Main Flow:**
1. Admin navigates to `/admin/quizzes`
2. Sees all quizzes with owner, visibility, and question count
3. Can **Toggle Public** on any quiz
4. Can **Delete** any quiz regardless of owner

---

## UC-12: Export Quiz Results

**Actor:** User  
**Goal:** Download quiz results for offline use

**Triggers:** User clicks export buttons on Results page

**PDF Export:** `GET /export/pdf/:quizId`
- Returns formatted PDF via `pdfkit`
- Includes quiz title, all questions, correct answers, and explanations

**CSV Export:** `GET /export/csv/:quizId`
- Returns CSV via `json2csv`
- Columns: Question, Your Answer, Correct Answer, Correct?, Explanation

---

## Feature — Access Control Summary

```
Quiz Visibility:
┌─────────────────────┬────────┬───────┬──────────┬─────────────┐
│ Action              │ Owner  │ Admin │  Public  │ Invited     │
├─────────────────────┼────────┼───────┼──────────┼─────────────┤
│ View & Take Quiz    │  ✅    │  ✅   │   ✅     │    ✅       │
│ Delete Quiz         │  ✅    │  ✅   │   ❌     │    ❌       │
│ Toggle Public       │  ✅    │  ✅   │   ❌     │    ❌       │
│ Manage Invites      │  ✅    │  ✅   │   ❌     │    ❌       │
│ View Leaderboard    │  ✅    │  ✅   │   ✅     │    ✅       │
└─────────────────────┴────────┴───────┴──────────┴─────────────┘
```
