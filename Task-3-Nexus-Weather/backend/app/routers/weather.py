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
from app.services.openweather import (
    ExternalAPIError,
    fetch_current_weather,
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


async def _get_forecast_bundle_cached(
    lat: float,
    lon: float,
    *,
    ttl_seconds: int,
    force_refresh: bool = False,
) -> CacheResult:
    """Shared cached /data/2.5/forecast call reused by current, hourly, and daily routes."""
    key = _coord_key("owm_forecast", lat, lon)
    return await cache.get_or_fetch(
        key,
        ttl_seconds,
        lambda: fetch_forecast_bundle(lat, lon),
        force_refresh=force_refresh,
    )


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
        cur_payload = await fetch_current_weather(use_lat, use_lon)
        fc_payload = None
        try:
            fc_res = await _get_forecast_bundle_cached(
                use_lat,
                use_lon,
                ttl_seconds=settings.cache_ttl_hourly,
                force_refresh=False,
            )
            fc_payload = fc_res.value
        except ExternalAPIError:
            # High/low still fall back cleanly to weather.main.temp_min/max
            fc_payload = None
        return transform_current(cur_payload, use_lat, use_lon, forecast_payload=fc_payload)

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
    hours: int = Query(default=12, ge=1, le=40),
    refresh: bool = Query(default=False),
) -> HourlyForecastResponse:
    settings = get_settings()
    use_lat = settings.default_latitude if lat is None else lat
    use_lon = settings.default_longitude if lon is None else lon

    result = await _get_forecast_bundle_cached(
        use_lat,
        use_lon,
        ttl_seconds=settings.cache_ttl_hourly,
        force_refresh=refresh,
    )
    transformed = transform_hourly(result.value, use_lat, use_lon, limit=hours)
    return HourlyForecastResponse(**transformed, cache=_to_cache_meta(result))


@router.get("/forecast", response_model=ForecastResponse)
async def get_daily_forecast(
    lat: float | None = Query(default=None, ge=-90, le=90),
    lon: float | None = Query(default=None, ge=-180, le=180),
    days: int = Query(default=5, ge=1, le=5),
    refresh: bool = Query(default=False),
) -> ForecastResponse:
    settings = get_settings()
    use_lat = settings.default_latitude if lat is None else lat
    use_lon = settings.default_longitude if lon is None else lon

    result = await _get_forecast_bundle_cached(
        use_lat,
        use_lon,
        ttl_seconds=settings.cache_ttl_daily,
        force_refresh=refresh,
    )
    transformed = transform_daily(result.value, use_lat, use_lon, days=days)
    return ForecastResponse(**transformed, cache=_to_cache_meta(result))
