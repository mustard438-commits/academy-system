# 🏫 Academy System

Full-stack Academy Management System built with **React + Node.js + PostgreSQL (Supabase)**.

---

## Project Structure

```
academy-system/
├── backend/              ← Node.js + Express API
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── db.js
│   ├── server.js
│   ├── seed.js
│   ├── Procfile          ← for Railway
│   ├── render.yaml       ← for Render
│   ├── .env.example
│   └── package.json
├── frontend/             ← React app
│   ├── public/
│   ├── src/
│   │   ├── context/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.js
│   │   ├── api.js
│   │   └── index.js
│   ├── vercel.json       ← for Vercel (SPA routing)
│   ├── netlify.toml      ← for Netlify (SPA routing)
│   ├── .env.example
│   └── package.json
└── database/
    └── schema.sql
```

---

## Features

| Feature                      | Admin | Teacher         |
|------------------------------|-------|-----------------|
| Dashboard with live stats    | ✅    | ✅              |
| Add / Edit / Delete Students | ✅    | ✅ (no delete)  |
| Search & filter students     | ✅    | ✅              |
| Add / Delete Teachers        | ✅    | ❌              |
| Manage Classes               | ✅    | ❌              |
| Mark Attendance (bulk)       | ✅    | ✅              |
| View Attendance records      | ✅    | ✅              |
| Student attendance report    | ✅    | ✅              |
| Role-based route protection  | ✅    | ✅              |

---

## 🚀 Local Setup

### 1. Database (Supabase)

1. Create a free project at https://supabase.com
2. Go to **SQL Editor** → run `database/schema.sql`
3. Copy your **Connection String** from **Settings → Database → URI**

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in DATABASE_URL, JWT_SECRET in .env
npm run dev        # starts on http://localhost:5000
```

Create the first admin user (run once):

```bash
node seed.js
# Creates: admin / admin123  — change the password after first login!
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Set REACT_APP_API_URL=http://localhost:5000/api
npm start          # starts on http://localhost:3000
```

---

## 🌐 Production Deployment

### Backend → Render (recommended free tier)

1. Push the `backend/` folder (or full repo) to GitHub
2. Go to https://render.com → **New Web Service**
3. Connect your repo; set **Root Directory** to `backend`
4. Set environment variables:
   - `DATABASE_URL` — Supabase connection string (**use the pooling URL**)
   - `JWT_SECRET` — a long random string
   - `NODE_ENV` — `production`
   - `FRONTEND_URL` — your Vercel/Netlify URL (set after frontend deploy)
   - `PORT` — `5000` (or leave blank; Render sets it automatically)
5. Build command: `npm install` | Start command: `node server.js`

> **Supabase SSL note:** In production, `db.js` uses `rejectUnauthorized: true`.  
> Make sure your DATABASE_URL uses the **pooling/session** mode URL (port 5432) from Supabase → Settings → Database.

### Frontend → Vercel (recommended)

1. Push the `frontend/` folder to GitHub
2. Go to https://vercel.com → **New Project** → import repo
3. Set **Root Directory** to `frontend`
4. Add environment variable: `REACT_APP_API_URL` = your Render backend URL + `/api`  
   e.g. `https://academy-backend.onrender.com/api`
5. Deploy — the included `vercel.json` handles SPA routing automatically

### Frontend → Netlify (alternative)

- The included `netlify.toml` handles build settings and SPA redirects.
- Set `REACT_APP_API_URL` in **Site Settings → Environment Variables**.

---

## 🔐 Security Notes

- JWT tokens expire after **8 hours**
- Login endpoint is rate-limited to **5 attempts per 15 minutes** per IP
- All API endpoints are rate-limited to **100 req/15 min**
- Passwords are hashed with **bcrypt** (10 rounds)
- Security headers via **Helmet.js**
- CORS restricted to `FRONTEND_URL` in production
- SSL enforced (`rejectUnauthorized: true`) in production DB connection
- Activity logs table available in DB for auditing

---

## Default Credentials

| Username | Password  | Role  |
|----------|-----------|-------|
| admin    | admin123  | Admin |

**⚠️ Change the admin password immediately after first login in production.**

To reset: delete the user from Supabase `users` table and re-run `node seed.js` with a new password, or add a change-password endpoint.

---

## API Reference

| Method | Endpoint                        | Auth     | Role         |
|--------|---------------------------------|----------|--------------|
| POST   | /api/auth/login                 | No       | –            |
| GET    | /api/auth/me                    | Yes      | any          |
| POST   | /api/auth/register              | Yes      | admin        |
| GET    | /api/students                   | Yes      | any          |
| POST   | /api/students                   | Yes      | admin/teacher|
| PUT    | /api/students/:id               | Yes      | admin/teacher|
| DELETE | /api/students/:id               | Yes      | admin        |
| GET    | /api/teachers                   | Yes      | any          |
| POST   | /api/teachers                   | Yes      | admin        |
| DELETE | /api/teachers/:id               | Yes      | admin        |
| GET    | /api/classes                    | Yes      | any          |
| POST   | /api/classes                    | Yes      | admin        |
| DELETE | /api/classes/:id                | Yes      | admin        |
| POST   | /api/attendance                 | Yes      | admin/teacher|
| GET    | /api/attendance                 | Yes      | any          |
| GET    | /api/attendance/summary         | Yes      | any          |
| GET    | /api/attendance/report/:student_id | Yes   | any          |
