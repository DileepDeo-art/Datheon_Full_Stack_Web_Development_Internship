from datetime import datetime, timezone

from fastapi import APIRouter, Query

from app.cache import CacheResult, cache
from app.config import get_settings
from app.schemas import (
    CacheMeta,
    CurrentWeatherResponse,
    ForecastResponse,
    HourlyForecastResponse,
)
from app.services.open_meteo import (
    fetch_forecast_bundle,
    transform_current,
    transform_daily,
    transform_hourly,
)

router = APIRouter(prefix="/api/weather", tags=["weather"])


def _to_cache_meta(res: CacheResult) -> CacheMeta:
    return CacheMeta(
        status=res.status,
        is_live=res.status == "miss",
        is_stale=res.status == "stale",
        age_seconds=res.age_seconds,
        ttl_seconds=res.ttl_seconds,
        cached_at_utc=datetime.fromtimestamp(res.cached_at, tz=timezone.utc).isoformat(),
    )


def _coord_key(prefix: str, lat: float, lon: float) -> str:
    # 3 decimal places (~110m) avoids cache fragmentation while preserving city accuracy
    return f"{prefix}:{lat:.3f}:{lon:.3f}"


@router.get("/current", response_model=CurrentWeatherResponse)
async def get_current_weather(
    lat: float | None = Query(default=None, ge=-90, le=90),
    lon: float | None = Query(default=None, ge=-180, le=180),
    refresh: bool = Query(default=False),
) -> CurrentWeatherResponse:
    settings = get_settings()
    use_lat = settings.default_latitude if lat is None else lat
    use_lon = settings.default_longitude if lon is None else lon
    key = _coord_key("current", use_lat, use_lon)

    async def _load() -> dict:
        bundle = await fetch_forecast_bundle(use_lat, use_lon)
        return transform_current(bundle, use_lat, use_lon)

    result = await cache.get_or_fetch(
        key,
        settings.cache_ttl_current,
        _load,
        force_refresh=refresh,
    )
    return CurrentWeatherResponse(**result.value, cache=_to_cache_meta(result))


@router.get("/hourly", response_model=HourlyForecastResponse)
async def get_hourly_forecast(
    lat: float | None = Query(default=None, ge=-90, le=90),
    lon: float | None = Query(default=None, ge=-180, le=180),
    hours: int = Query(default=12, ge=1, le=48),
    refresh: bool = Query(default=False),
) -> HourlyForecastResponse:
    settings = get_settings()
    use_lat = settings.default_latitude if lat is None else lat
    use_lon = settings.default_longitude if lon is None else lon
    key = _coord_key(f"hourly:{hours}", use_lat, use_lon)

    async def _load() -> dict:
        bundle = await fetch_forecast_bundle(use_lat, use_lon)
        return transform_hourly(bundle, use_lat, use_lon, limit=hours)

    result = await cache.get_or_fetch(
        key,
        settings.cache_ttl_hourly,
        _load,
        force_refresh=refresh,
    )
    return HourlyForecastResponse(**result.value, cache=_to_cache_meta(result))


@router.get("/forecast", response_model=ForecastResponse)
async def get_daily_forecast(
    lat: float | None = Query(default=None, ge=-90, le=90),
    lon: float | None = Query(default=None, ge=-180, le=180),
    days: int = Query(default=5, ge=1, le=6),
    refresh: bool = Query(default=False),
) -> ForecastResponse:
    settings = get_settings()
    use_lat = settings.default_latitude if lat is None else lat
    use_lon = settings.default_longitude if lon is None else lon
    key = _coord_key(f"daily:{days}", use_lat, use_lon)

    async def _load() -> dict:
        bundle = await fetch_forecast_bundle(use_lat, use_lon)
        return transform_daily(bundle, use_lat, use_lon, days=days)

    result = await cache.get_or_fetch(
        key,
        settings.cache_ttl_daily,
        _load,
        force_refresh=refresh,
    )
    return ForecastResponse(**result.value, cache=_to_cache_meta(result))
