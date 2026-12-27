from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Header, Query
from sqlalchemy.orm import Session

from app.cache import CacheResult, cache
from app.config import get_settings
from app.database import get_db
from app.models import SearchHistory
from app.schemas import CacheMeta, GeocodingSearchResponse, ReverseGeocodingResponse
from app.security import USER_ID_PATTERN
from app.services.openweather import reverse_geocode, search_locations

router = APIRouter(prefix="/api/geocoding", tags=["geocoding"])


def _to_cache_meta(res: CacheResult) -> CacheMeta:
    return CacheMeta(
        status=res.status,
        is_live=res.status == "miss",
        is_stale=res.status == "stale",
        age_seconds=res.age_seconds,
        ttl_seconds=res.ttl_seconds,
        cached_at_utc=datetime.fromtimestamp(res.cached_at, tz=timezone.utc).isoformat(),
    )


@router.get("/search", response_model=GeocodingSearchResponse)
async def geocoding_search(
    q: str = Query(..., min_length=2, max_length=120, description="City or place name"),
    count: int = Query(default=8, ge=1, le=20),
    record_history: bool = Query(default=False),
    refresh: bool = Query(default=False),
    x_user_id: str | None = Header(default=None, alias="X-User-Id"),
    db: Session = Depends(get_db),
) -> GeocodingSearchResponse:
    settings = get_settings()
    cleaned = q.strip()
    key = f"geo:{cleaned.lower()}:{count}"

    result = await cache.get_or_fetch(
        key,
        settings.cache_ttl_geocoding,
        lambda: search_locations(cleaned, count=count),
        force_refresh=refresh,
    )
    items = result.value

    if record_history and x_user_id and USER_ID_PATTERN.match(x_user_id.strip()):
        top = items[0] if items else None
        entry = SearchHistory(
            user_id=x_user_id.strip(),
            query=cleaned,
            city=top["city"] if top else cleaned,
            country=top["country"] if top else "",
            latitude=top["latitude"] if top else None,
            longitude=top["longitude"] if top else None,
        )
        db.add(entry)
        db.commit()

    return GeocodingSearchResponse(
        query=cleaned,
        count=len(items),
        results=items,
        cache=_to_cache_meta(result),
    )


@router.get("/reverse", response_model=ReverseGeocodingResponse)
async def geocoding_reverse(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
    refresh: bool = Query(default=False),
) -> ReverseGeocodingResponse:
    settings = get_settings()
    key = f"rev:{lat:.3f}:{lon:.3f}"

    result = await cache.get_or_fetch(
        key,
        settings.cache_ttl_geocoding,
        lambda: reverse_geocode(lat, lon),
        force_refresh=refresh,
    )
    return ReverseGeocodingResponse(
        location=result.value,
        cache=_to_cache_meta(result),
    )
