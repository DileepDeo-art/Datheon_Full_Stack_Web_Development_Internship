# NEXUS WEATHER — OMEGA X

A full-stack global atmospheric intelligence platform pairing a full-bleed React + Vite editorial frontend and cinematic Three.js intro with a modular **FastAPI** backend backed by **OpenWeatherMap** (Current Weather 2.5, 5-Day / 3-Hour Forecast, Geocoding 1.0 Direct & Reverse, and Air Pollution 2.5), SQLAlchemy persistence (**SQLite** locally / **Neon PostgreSQL** in production), shared HTTPX connection pooling, single-flight TTL caching, and derived atmospheric analytics.

---

## Architecture

```text
Task-3-Nexus-Weather/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, lifespan, CORS allowlist, security headers, rate limiter
│   │   ├── config.py            # Pydantic Settings (env-driven DB, CORS, TTLs, fallback coords)
│   │   ├── database.py          # SQLAlchemy engine (SQLite + PostgreSQL compatible)
│   │   ├── models.py            # favorites, search_history, user_preferences
│   │   ├── schemas.py           # Pydantic v2 response/request contracts
│   │   ├── cache.py             # Async TTL cache with single-flight coalescing & stale fallback
│   │   ├── security.py          # Anonymous X-User-Id validation & sliding-window IP rate limiter
│   │   ├── services/
│   │   │   ├── weather_codes.py # WMO interpretation, compass bearings, sun/hour formatters
│   │   │   ├── openweather.py   # Shared HTTPX client for OpenWeatherMap Weather, Forecast, Geo & Air Pollution
│   │   │   └── analytics.py     # Derived insights strictly separated from measured API values
│   │   └── routers/
│   │       ├── health.py        # GET /api/health, /api/system/status
│   │       ├── geocoding.py     # GET /api/geocoding/search, /api/geocoding/reverse
│   │       ├── weather.py       # GET /api/weather/current, /hourly, /forecast
│   │       ├── air_quality.py   # GET /api/air-quality
│   │       ├── favorites.py     # GET/POST/DELETE /api/favorites
│   │       └── history.py       # GET/DELETE /api/history
│   ├── tests/
│   │   ├── conftest.py          # Isolated in-memory SQLite test client
│   │   ├── test_api.py          # Mocked unit & integration tests
│   │   └── test_live.py         # Opt-in live Open-Meteo integration check (-m live)
│   ├── requirements.txt
│   ├── .env.example
│   ├── render.yaml
│   └── pytest.ini
├── src/
│   ├── services/
│   │   ├── apiClient.js         # Centralized backend HTTP client (VITE_API_BASE_URL + X-User-Id)
│   │   └── weatherService.js    # Connects React UI to FastAPI backend
│   ├── components/
│   │   ├── World/               # Editorial full-bleed UI (FloatingNav, Hero, Conditions, Hourly, 5-Day, Intel)
│   │   └── WeatherLoader.jsx    # Approved AAA 3D cinematic launch sequence
│   └── assets/env/              # Photorealistic weather backdrop environments
├── .env.example
├── .gitignore
└── package.json
```

---

## Database Schema

1. **`favorites`** — Saved cities partitioned by anonymous `user_id` (`X-User-Id`), unique constraint on `(user_id, lat_key, lon_key)`, indexed on `(user_id, created_at)`.
2. **`search_history`** — Recent explicit searches per `user_id`, indexed on `(user_id, searched_at)`.
3. **`user_preferences`** — Per-`user_id` unit and default-city preferences.

> **Security note:** Anonymous browser-generated `X-User-Id` headers partition no-login user data only — they are **not** authentication.

---

## API Endpoints

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `GET` | `/api/health` | Liveness probe |
| `GET` | `/api/system/status` | DB status, cache stats, providers (`?probe=true` checks upstream reachability) |
| `GET` | `/api/geocoding/search?q=&count=` | Global city search via OWM Geo 1.0 (24h cache, limit 1–5, optional `record_history=true`) |
| `GET` | `/api/geocoding/reverse?lat=&lon=` | Reverse geocoding via OWM Geo 1.0 with graceful fallback |
| `GET` | `/api/weather/current?lat=&lon=` | Current weather + derived analytics (300s cache, reuses cached forecast for high/low) |
| `GET` | `/api/weather/hourly?lat=&lon=&hours=12` | 3-hour forecast timeline + trends (shared 900s forecast cache) |
| `GET` | `/api/weather/forecast?lat=&lon=&days=5` | 5-day daily forecast aggregated from 3-hour data (shared forecast cache) |
| `GET` | `/api/air-quality?lat=&lon=` | OWM AQI (1–5), PM2.5, PM10, O₃, NO₂, CO, SO₂, NH₃ (900s cache) |
| `GET` | `/api/favorites` | List saved cities (`X-User-Id` required) |
| `POST` | `/api/favorites` | Save a city (`X-User-Id` required, idempotent per rounded coords) |
| `DELETE` | `/api/favorites/{id}` | Remove a saved city owned by `X-User-Id` |
| `GET` | `/api/history` | List recent searches (`X-User-Id` required) |
| `DELETE` | `/api/history` | Clear search history for `X-User-Id` |

Every external weather/geocoding/AQI response includes `cache` metadata (`status`: `"hit" | "miss" | "stale"`, `is_live`, `is_stale`, `age_seconds`, `ttl_seconds`). Cached or stale responses are never labeled as freshly fetched live data.

---

## Local Development

### 1. Backend (FastAPI)

```powershell
cd Task-3-Nexus-Weather\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

Interactive docs: `http://localhost:8000/docs`

### 2. Frontend (React + Vite)

```powershell
cd Task-3-Nexus-Weather
Copy-Item .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`.

### 3. Tests

```powershell
cd Task-3-Nexus-Weather\backend
.\.venv\Scripts\pytest.exe -v          # Mocked unit & integration suite
.\.venv\Scripts\pytest.exe -m live -v  # Opt-in live Open-Meteo check
```

---

## Production Deployment

### Backend → Render
1. Connect the repository and point **Root Directory** to `Task-3-Nexus-Weather/backend` (or apply `backend/render.yaml`).
2. `psycopg[binary]>=3.2.0` is included in `requirements.txt` for Neon PostgreSQL.
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Set environment variables in Render Dashboard:
   - `ENVIRONMENT=production`
   - `OPENWEATHER_API_KEY=<your-openweathermap-api-key>`
   - `DATABASE_URL=postgresql://...` (Neon Postgres connection string)
   - `CORS_ORIGINS=https://your-vercel-app.vercel.app`

### Frontend → Vercel
1. Set **Root Directory** to `Task-3-Nexus-Weather`.
2. Build command: `npm run build` · Output directory: `dist`
3. Set environment variable: `VITE_API_BASE_URL=https://your-render-api.onrender.com`

---

## Known Limitations
* In-memory cache and rate limiter are per-process; multi-worker deployments should swap in Redis.
* OpenWeatherMap 2.5 free tier provides 3-hour forecast intervals (not 1-hour), and does not supply UV index or dew point directly — those fields return `null` rather than fabricated values.
* OpenWeatherMap `/geo/1.0/direct` caps suggestions at 5 results per query.
* OpenWeatherMap returns AQI on a `1–5` scale (`Good` → `Very Poor`); `us_aqi` and `european_aqi` are kept `null` instead of fabricated.
* Anonymous `X-User-Id` headers separate browser preferences without user authentication.
