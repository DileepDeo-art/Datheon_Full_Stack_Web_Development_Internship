from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.database import init_db
from app.routers import air_quality, favorites, geocoding, health, history, weather
from app.security import get_client_ip, rate_limiter
from app.services.openweather import (
    ExternalAPIError,
    close_http_client,
    init_http_client,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("nexus.api")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    await init_http_client()
    logger.info("Database and shared HTTP client initialized.")
    try:
        yield
    finally:
        await close_http_client()
        logger.info("Shared HTTP client closed.")


settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Backend API for NEXUS WEATHER — OMEGA X (OpenWeatherMap proxy, caching, AQI, analytics, favorites & history).",
    lifespan=lifespan,
)

# Strict CORS allowlist (never '*' in production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-User-Id", "Accept"],
)


@app.middleware("http")
async def security_and_rate_limit(request: Request, call_next):
    # Rate limit API endpoints (skip lightweight health & OPTIONS preflight)
    if request.url.path.startswith("/api") and request.url.path != "/api/health" and request.method != "OPTIONS":
        client_ip = get_client_ip(request)
        allowed, retry_after = rate_limiter.check(client_ip)
        if not allowed:
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={
                    "error": {
                        "code": "RATE_LIMITED",
                        "message": "Too many requests. Please wait before retrying.",
                    }
                },
                headers={"Retry-After": str(retry_after)},
            )

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.exception_handler(ExternalAPIError)
async def external_api_exception_handler(_request: Request, exc: ExternalAPIError):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.code,
                "message": exc.message,
            }
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, _exc: Exception):
    logger.exception("Unhandled server exception")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "An unexpected server error occurred.",
            }
        },
    )


app.include_router(health.router)
app.include_router(geocoding.router)
app.include_router(weather.router)
app.include_router(air_quality.router)
app.include_router(favorites.router)
app.include_router(history.router)
