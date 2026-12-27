from datetime import datetime, timezone

from fastapi import APIRouter, Query

from app.cache import CacheResult, cache
from app.config import get_settings
from app.schemas import AirQualityResponse, CacheMeta
from app.services.openweather import fetch_air_quality

router = APIRouter(prefix="/api", tags=["air-quality"])


def _to_cache_meta(res: CacheResult) -> CacheMeta:
    return CacheMeta(
        status=res.status,
        is_live=res.status == "miss",
        is_stale=res.status == "stale",
        age_seconds=res.age_seconds,
        ttl_seconds=res.ttl_seconds,
        cached_at_utc=datetime.fromtimestamp(res.cached_at, tz=timezone.utc).isoformat(),
    )


@router.get("/air-quality", response_model=AirQualityResponse)
async def get_air_quality(
    lat: float | None = Query(default=None, ge=-90, le=90),
    lon: float | None = Query(default=None, ge=-180, le=180),
    refresh: bool = Query(default=False),
) -> AirQualityResponse:
    settings = get_settings()
    use_lat = settings.default_latitude if lat is None else lat
    use_lon = settings.default_longitude if lon is None else lon
    key = f"aqi:{use_lat:.3f}:{use_lon:.3f}"

    result = await cache.get_or_fetch(
        key,
        settings.cache_ttl_air_quality,
        lambda: fetch_air_quality(use_lat, use_lon),
        force_refresh=refresh,
    )
    return AirQualityResponse(**result.value, cache=_to_cache_meta(result))
