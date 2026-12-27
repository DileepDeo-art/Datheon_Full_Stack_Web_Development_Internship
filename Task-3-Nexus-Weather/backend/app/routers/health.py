from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.cache import cache
from app.config import get_settings
from app.database import get_db
from app.schemas import HealthResponse, SystemStatusResponse
from app.services.open_meteo import probe_provider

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

    providers: dict[str, dict[str, object]] = {
        "forecast": {"url": settings.open_meteo_forecast_url},
        "geocoding": {"url": settings.open_meteo_geocoding_url},
        "air_quality": {"url": settings.open_meteo_air_quality_url},
        "reverse_geocoding": {"url": settings.nominatim_reverse_url, "provider": "nominatim"},
    }
    if probe:
        providers["forecast"]["probe"] = await probe_provider(settings.open_meteo_forecast_url)
        providers["geocoding"]["probe"] = await probe_provider(settings.open_meteo_geocoding_url)
        providers["air_quality"]["probe"] = await probe_provider(settings.open_meteo_air_quality_url)

    return SystemStatusResponse(
        status="ok" if db_ok else "degraded",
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
