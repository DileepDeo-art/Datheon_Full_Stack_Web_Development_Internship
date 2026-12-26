# NEXUS TASKS — Neural Productivity Command Center

A full-stack personal productivity and task management application featuring a cinematic sci-fi command-center interface, secure JWT + Argon2 authentication, strict per-user task isolation, real-time client telemetry, and deployment-ready configuration for **Vercel** (frontend) and **Render + PostgreSQL** (backend).

---

## Features

- **Cinematic Boot Sequence**: Animated NEXUS neural reactor splash screen with live token validation and instant skip option.
- **Secure Authentication**:
  - Account registration (`POST /api/auth/signup`) with email normalization, password strength meter, live match feedback, and password visibility toggles.
  - Login (`POST /api/auth/login`) with safe response parsing, clear validation/error states, and session token storage.
  - Protected command center validated against `GET /api/auth/me` with automatic session expiration handling.
- **Task Command Center**:
  - Create, read, edit, complete/reopen, and delete tasks via REST API (`POST`, `GET`, `PATCH`, `DELETE`).
  - Strict user-level task isolation — users can never read, edit, or delete another user's tasks.
  - Real-time search (`Ctrl+K` / `Cmd+K`), status tabs (`All`, `Active`, `Completed`), category filters (`Work`, `Personal`, `Study`), and priority dropdown (`High`, `Medium`, `Low`).
  - Due date indicators with automatic `OVERDUE` and `TODAY` visual badges.
  - Custom in-page delete confirmation modal and toast notifications.
- **Live Telemetry & Session Activity**:
  - Completion progress ring, live telemetry bars, active priority queue, sidebar badge counts, and live system clock.
  - Accurately labeled **Local Session Activity** terminal that logs client-side workspace events in the current browser session (with Clear button).
- **Responsive Design**: Engineered for 1920px desktop, 1440px laptop, 1024px/768px tablet, and 390px/360px mobile viewports with full vertical scrolling on auth pages and a slide-out mobile sidebar with backdrop overlay.
- **Accessibility**: Keyboard shortcuts (`Ctrl+K`, `Escape`), ARIA labels and live regions, visible focus rings, and `prefers-reduced-motion` support.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES Modules), Vite 8 |
| **Backend** | Python 3.11+, FastAPI, SQLAlchemy 2.x, Pydantic v2 |
| **Auth & Security** | JWT (`PyJWT`, HS256), Argon2id password hashing (`pwdlib[argon2]`), configurable CORS |
| **Database** | SQLite (local development) / PostgreSQL (production via `DATABASE_URL`) |
| **Hosting Ready** | Vercel (`frontend/vercel.json`) + Render (`render.yaml`) |

---

## Architecture

```text
Task-2-Nexus-Tasks/
├── .gitignore                 # Root ignore rules (blocks .env, .venv, *.db, node_modules, dist)
├── render.yaml                # Render Blueprint (FastAPI service + PostgreSQL DB)
├── README.md                  # Project documentation
├── backend/
│   ├── .env.example           # Safe environment variable template
│   ├── .gitignore
│   ├── auth.py                # Argon2 hashing, JWT creation/verification, 401 bearer guard
│   ├── database.py            # SQLAlchemy engine (SQLite local / PostgreSQL production)
│   ├── main.py                # FastAPI app, CORS, global error handler, health & auth routes
│   ├── models.py              # User & Task ORM models
│   ├── requirements.txt       # Python dependencies
│   ├── schemas.py             # Pydantic validation & email normalization schemas
│   ├── tasks.py               # Task CRUD router with strict ownership isolation
│   └── tests/
│       └── test_api.py        # Automated end-to-end API tests (isolated temp DB)
└── frontend/
    ├── .env.example           # Frontend environment variable template
    ├── api.js                 # Shared safe fetch/JSON parsing & error formatting layer
    ├── app.js                 # Splash screen, login, signup & password feedback logic
    ├── config.js              # Centralized API URL resolution (VITE_API_URL / local fallback)
    ├── dashboard.html         # Command center dashboard page
    ├── dashboard.js           # Task workspace, filters, modals, telemetry & session log
    ├── index.html             # Animated boot splash page
    ├── login.html             # Sign-in page
    ├── package.json           # Frontend scripts & Vite devDependency
    ├── signup.html            # Registration page (scrollable across all viewports)
    ├── style.css              # Unified AAA sci-fi design system
    ├── vercel.json            # Vercel build config & security headers
    └── vite.config.js         # Multi-page Vite build configuration
```

---

## Local Setup

### 1. Backend Setup

```powershell
cd Task-2-Nexus-Tasks/backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Generate a strong JWT secret and paste it into `backend/.env`:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Start the FastAPI backend:

```powershell
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

- API root: `http://127.0.0.1:8000/`
- Health check: `http://127.0.0.1:8000/api/health`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`

### 2. Frontend Setup

Open a second terminal:

```powershell
cd Task-2-Nexus-Tasks/frontend
npm install
npm run dev
```

Open the Vite dev URL shown in your terminal (default: `http://localhost:5173`).

> **Note:** On `localhost` / `127.0.0.1`, `frontend/config.js` automatically defaults to `http://127.0.0.1:8000` when `VITE_API_URL` is not set. To point to a different backend URL, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `JWT_SECRET_KEY` | **Yes** | Strong random secret used to sign JWT tokens. |
| `JWT_EXPIRE_MINUTES` | No | Token lifetime in minutes (default: `1440` = 24 hours). |
| `DATABASE_URL` | No | Database connection string. Defaults to `sqlite:///./nexus_tasks.db` locally. Use PostgreSQL in production (`postgresql://...`). |
| `CORS_ORIGINS` | No | Comma-separated list of allowed frontend origins (no trailing slashes). |

### Frontend (`frontend/.env` / Vercel)

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | **Prod Yes** | Deployed backend base URL (e.g., `https://your-api.onrender.com`). Never put backend secrets in `VITE_*` variables. |

---

## API Endpoints

### System

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | No | API status banner |
| `GET` | `/api/health` | No | Health check verifying database connectivity |

### Authentication

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | No | Create account and return JWT + user (`201`, `409` on duplicate email) |
| `POST` | `/api/auth/login` | No | Authenticate user and return JWT + user (`200`, `401` on invalid credentials) |
| `GET` | `/api/auth/me` | Bearer | Return the currently authenticated user profile |

### Tasks (All protected by Bearer JWT & isolated per user)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/tasks/` | Create a new task (`201`) |
| `GET` | `/api/tasks/` | List current user's tasks (optional query params: `category`, `priority`, `completed`, `search`) |
| `GET` | `/api/tasks/{task_id}` | Fetch a single owned task (`404` if missing or owned by another user) |
| `PATCH` | `/api/tasks/{task_id}` | Partially update an owned task |
| `DELETE` | `/api/tasks/{task_id}` | Permanently delete an owned task (`204`) |

---

## Running Tests & Production Build

### Automated Backend Tests

Runs against an isolated temporary SQLite database (does **not** touch `nexus_tasks.db`):

```powershell
cd Task-2-Nexus-Tasks/backend
.\.venv\Scripts\python.exe tests\test_api.py
```

### Frontend Production Build

```powershell
cd Task-2-Nexus-Tasks/frontend
npm run build
npm run preview
```

---

## Deployment Instructions

### Backend + PostgreSQL on Render

1. Push the repository to GitHub (confirm `.env`, `.venv/`, and `*.db` are **not** committed).
2. In Render, choose **New → Blueprint** and connect your GitHub repo (uses `Task-2-Nexus-Tasks/render.yaml`).
   - Alternatively, create a PostgreSQL database and a Python Web Service with:
     - **Root Directory**: `Task-2-Nexus-Tasks/backend`
     - **Build Command**: `pip install -r requirements.txt && pip install psycopg[binary]`
     - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
     - **Health Check Path**: `/api/health`
3. Render automatically provisions `DATABASE_URL` and generates a new `JWT_SECRET_KEY`.
4. After deploying the frontend on Vercel, add `CORS_ORIGINS=https://your-vercel-domain.vercel.app` to the Render service environment variables and redeploy.

> **Important:** Do not rely on Render's ephemeral filesystem with SQLite in production. Always use the managed PostgreSQL database (`DATABASE_URL`).

### Frontend on Vercel

1. In Vercel, import the GitHub repository.
2. Configure the project:
   - **Root Directory**: `Task-2-Nexus-Tasks/frontend`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add environment variable:
   - `VITE_API_URL` = your deployed Render backend URL (no trailing slash).
4. Deploy. Update Render's `CORS_ORIGINS` with your final Vercel URL.

---

## Screenshots

Add screenshots of your running deployment before internship submission:

- `docs/screenshots/splash.png` — Neural Reactor Boot Sequence
- `docs/screenshots/login.png` — Login Interface
- `docs/screenshots/signup.png` — Registration Interface (desktop & mobile scroll)
- `docs/screenshots/dashboard.png` — Command Center Dashboard
- `docs/screenshots/mobile.png` — Mobile Responsive View
