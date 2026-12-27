from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.cache import cache
from app.config import get_settings
from app.database import get_db
from app.schemas import HealthResponse, SystemStatusResponse
from app.services.openweather import probe_provider

router = APIRouter(prefix="/api", tags=["system"])


def _utc_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    settings = get_settings()
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
        timestamp_utc=_utc_iso(),
    )


@router.get("/system/status", response_model=SystemStatusResponse)
async def system_status(
    probe: bool = Query(default=False, description="Optionally probe upstream API reachability"),
    db: Session = Depends(get_db),
) -> SystemStatusResponse:
    settings = get_settings()
    db_ok = True
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        db_ok = False

    key_configured = bool(settings.openweather_api_key.strip())
    providers: dict[str, dict[str, object]] = {
        "current_weather": {"url": settings.openweather_current_url, "api_key_configured": key_configured},
        "forecast": {"url": settings.openweather_forecast_url, "api_key_configured": key_configured},
        "geocoding": {"url": settings.openweather_geocoding_url, "api_key_configured": key_configured},
        "reverse_geocoding": {"url": settings.openweather_reverse_geocoding_url, "api_key_configured": key_configured},
        "air_pollution": {"url": settings.openweather_air_pollution_url, "api_key_configured": key_configured},
    }
    if probe:
        providers["current_weather"]["probe"] = await probe_provider(settings.openweather_current_url)
        providers["forecast"]["probe"] = await probe_provider(settings.openweather_forecast_url)
        providers["geocoding"]["probe"] = await probe_provider(settings.openweather_geocoding_url)
        providers["air_pollution"]["probe"] = await probe_provider(settings.openweather_air_pollution_url)

    return SystemStatusResponse(
        status="ok" if (db_ok and key_configured) else "degraded",
        database={
            "connected": db_ok,
            "dialect": "sqlite" if settings.database_url.startswith("sqlite") else "postgresql",
        },
        cache=cache.stats(),
        providers=providers,
        defaults={
            "city": settings.default_city,
            "country": settings.default_country,
            "latitude": settings.default_latitude,
            "longitude": settings.default_longitude,
            "timezone": settings.default_timezone,
        },
        timestamp_utc=_utc_iso(),
    )
