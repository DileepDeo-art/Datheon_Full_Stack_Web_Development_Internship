from collections import defaultdict
import asyncio
import logging
from typing import Any
from urllib.parse import urlparse

import httpx

from app.config import get_settings
from app.services.analytics import (
    analyze_current_weather,
    analyze_daily,
    analyze_hourly,
)
from app.services.weather_codes import (
    classify_owm_aqi,
    format_coordinates,
    format_day_info,
    format_hour_label,
    format_sun_time,
    format_utc_offset,
    get_wind_compass,
    map_owm_weather_code,
    ms_to_kmh,
    to_finite,
    unix_to_local_datetime,
    unix_to_local_iso,
)

logger = logging.getLogger("nexus.openweather")

_shared_client: httpx.AsyncClient | None = None


class ExternalAPIError(Exception):
    def __init__(self, message: str, code: str = "UPSTREAM_ERROR", status_code: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code


def _build_client(timeout_seconds: float) -> httpx.AsyncClient:
    return httpx.AsyncClient(
        timeout=httpx.Timeout(timeout_seconds),
        headers={
            "Accept": "application/json",
            "User-Agent": "NEXUS-WEATHER-OMEGA-X/1.1",
        },
        follow_redirects=True,
    )


async def init_http_client() -> None:
    global _shared_client
    if _shared_client is None or _shared_client.is_closed:
        settings = get_settings()
        _shared_client = _build_client(settings.http_timeout_seconds)


async def close_http_client() -> None:
    global _shared_client
    if _shared_client is not None and not _shared_client.is_closed:
        await _shared_client.aclose()
    _shared_client = None


def _get_api_key() -> str:
    key = get_settings().openweather_api_key.strip()
    if not key:
        raise ExternalAPIError(
            "OpenWeatherMap API key is not configured on the server. Set OPENWEATHER_API_KEY.",
            code="MISSING_API_KEY",
            status_code=503,
        )
    return key


def _safe_endpoint_label(url: str) -> str:
    parsed = urlparse(url)
    return parsed.path or url


async def fetch_json(
    url: str,
    params: dict[str, Any],
    *,
    client: httpx.AsyncClient | None = None,
) -> Any:
    """Fetch JSON from OpenWeatherMap safely without ever logging the API key."""
    settings = get_settings()
    endpoint = _safe_endpoint_label(url)

    http = client or _shared_client
    own_client = False
    if http is None or http.is_closed:
        http = _build_client(settings.http_timeout_seconds)
        own_client = True

    try:
        response = await http.get(url, params=params)
        if response.status_code == 401:
            logger.warning("OpenWeatherMap unauthorized on %s (HTTP 401)", endpoint)
            raise ExternalAPIError(
                "OpenWeatherMap API key is invalid or unauthorized. Please verify OPENWEATHER_API_KEY.",
                code="INVALID_API_KEY",
                status_code=502,
            )
        if response.status_code == 404:
            raise ExternalAPIError(
                "Requested location was not found by OpenWeatherMap.",
                code="NOT_FOUND",
                status_code=404,
            )
        if response.status_code == 429:
            logger.warning("OpenWeatherMap rate limit reached on %s (HTTP 429)", endpoint)
            raise ExternalAPIError(
                "OpenWeatherMap API quota or rate limit reached. Please retry shortly.",
                code="RATE_LIMIT",
                status_code=429,
            )
        if response.status_code >= 400:
            logger.warning("OpenWeatherMap error on %s (HTTP %s)", endpoint, response.status_code)
            raise ExternalAPIError(
                f"OpenWeatherMap returned an upstream error (HTTP {response.status_code}).",
                code="UPSTREAM_HTTP",
                status_code=502,
            )
        payload = response.json()
        if not isinstance(payload, (dict, list)):
            raise ExternalAPIError(
                "OpenWeatherMap returned an unexpected payload format.",
                code="INVALID_PAYLOAD",
                status_code=502,
            )
        return payload
    except httpx.TimeoutException as exc:
        logger.warning("OpenWeatherMap request timed out on %s", endpoint)
        raise ExternalAPIError(
            "OpenWeatherMap request timed out.",
            code="TIMEOUT",
            status_code=504,
        ) from exc
    except httpx.RequestError as exc:
        logger.warning("OpenWeatherMap network error on %s", endpoint)
        raise ExternalAPIError(
            "Unable to reach OpenWeatherMap. Please check connectivity.",
            code="NETWORK",
            status_code=503,
        ) from exc
    except ValueError as exc:
        logger.warning("Invalid JSON from OpenWeatherMap on %s", endpoint)
        raise ExternalAPIError(
            "Invalid JSON returned by OpenWeatherMap.",
            code="INVALID_JSON",
            status_code=502,
        ) from exc
    finally:
        if own_client:
            await http.aclose()


def _normalize_geo_item(item: dict[str, Any], provider: str = "openweathermap") -> dict[str, Any] | None:
    name = item.get("name")
    lat = to_finite(item.get("lat"))
    lon = to_finite(item.get("lon"))
    if not isinstance(name, str) or lat is None or lon is None:
        return None
    country_code = str(item.get("country") or "").upper()
    state = str(item.get("state") or "")
    return {
        "id": f"owm-{lat:.4f},{lon:.4f}",
        "city": name,
        "country": country_code,
        "country_code": country_code,
        "admin1": state,
        "latitude": float(lat),
        "longitude": float(lon),
        "timezone": "auto",
        "population": None,
        "provider": provider,
    }


async def search_locations(query: str, count: int = 8) -> list[dict[str, Any]]:
    settings = get_settings()
    cleaned = query.strip()
    if len(cleaned) < 2:
        return []

    api_key = _get_api_key()
    # OpenWeatherMap direct geocoding supports limit 1..5
    limit = max(1, min(5, count))
    payload = await fetch_json(
        settings.openweather_geocoding_url,
        {
            "q": cleaned,
            "limit": limit,
            "appid": api_key,
        },
    )

    if not isinstance(payload, list):
        return []

    seen: set[tuple[str, str, float, float]] = set()
    normalized: list[dict[str, Any]] = []
    for item in payload:
        if not isinstance(item, dict):
            continue
        loc = _normalize_geo_item(item)
        if not loc:
            continue
        dedupe_key = (
            loc["city"].lower(),
            loc["country_code"],
            round(loc["latitude"], 2),
            round(loc["longitude"], 2),
        )
        if dedupe_key in seen:
            continue
        seen.add(dedupe_key)
        normalized.append(loc)
    return normalized


async def reverse_geocode(latitude: float, longitude: float) -> dict[str, Any]:
    """Reverse geocode via OpenWeatherMap Geo 1.0 with graceful coordinate fallback."""
    settings = get_settings()
    try:
        api_key = _get_api_key()
        payload = await fetch_json(
            settings.openweather_reverse_geocoding_url,
            {
                "lat": f"{latitude:.6f}",
                "lon": f"{longitude:.6f}",
                "limit": 1,
                "appid": api_key,
            },
        )
        if isinstance(payload, list) and payload and isinstance(payload[0], dict):
            loc = _normalize_geo_item(payload[0], provider="openweathermap")
            if loc:
                loc["id"] = f"rev-{latitude:.3f},{longitude:.3f}"
                loc["latitude"] = latitude
                loc["longitude"] = longitude
                return loc
    except ExternalAPIError as exc:
        logger.warning("Reverse geocoding fallback triggered: %s", exc.code)

    return {
        "id": f"rev-{latitude:.3f},{longitude:.3f}",
        "city": "Current Location",
        "country": "",
        "country_code": "",
        "admin1": "",
        "latitude": latitude,
        "longitude": longitude,
        "timezone": "auto",
        "population": None,
        "provider": "fallback",
    }


async def fetch_current_weather(latitude: float, longitude: float) -> dict[str, Any]:
    settings = get_settings()
    api_key = _get_api_key()
    payload = await fetch_json(
        settings.openweather_current_url,
        {
            "lat": str(latitude),
            "lon": str(longitude),
            "units": "metric",
            "appid": api_key,
        },
    )
    if not isinstance(payload, dict) or not isinstance(payload.get("main"), dict):
        raise ExternalAPIError(
            "Incomplete current weather response from OpenWeatherMap.",
            code="INVALID_PAYLOAD",
            status_code=502,
        )
    return payload


async def fetch_forecast_bundle(latitude: float, longitude: float) -> dict[str, Any]:
    """Fetch 5-day / 3-hour forecast payload from OpenWeatherMap."""
    settings = get_settings()
    api_key = _get_api_key()
    payload = await fetch_json(
        settings.openweather_forecast_url,
        {
            "lat": str(latitude),
            "lon": str(longitude),
            "units": "metric",
            "appid": api_key,
        },
    )
    if not isinstance(payload, dict) or not isinstance(payload.get("list"), list):
        raise ExternalAPIError(
            "Incomplete forecast response from OpenWeatherMap.",
            code="INVALID_PAYLOAD",
            status_code=502,
        )
    return payload


def _extract_precip_mm(entry: dict[str, Any]) -> float | None:
    rain = entry.get("rain") if isinstance(entry.get("rain"), dict) else {}
    snow = entry.get("snow") if isinstance(entry.get("snow"), dict) else {}
    total = 0.0
    found = False
    for val in (rain.get("1h"), rain.get("3h"), snow.get("1h"), snow.get("3h")):
        num = to_finite(val)
        if num is not None:
            total += num
            found = True
    return round(total, 2) if found else 0.0


def _today_min_max_from_forecast(
    forecast_payload: dict[str, Any] | None,
    offset_seconds: int,
    fallback_dt_unix: Any,
) -> tuple[int | None, int | None]:
    if not isinstance(forecast_payload, dict):
        return None, None
    entries = forecast_payload.get("list")
    if not isinstance(entries, list) or not entries:
        return None, None

    target_dt = unix_to_local_datetime(fallback_dt_unix, offset_seconds)
    target_date = target_dt.strftime("%Y-%m-%d") if target_dt else None
    temps: list[float] = []
    for item in entries:
        if not isinstance(item, dict):
            continue
        dt_local = unix_to_local_datetime(item.get("dt"), offset_seconds)
        if target_date and dt_local and dt_local.strftime("%Y-%m-%d") != target_date:
            continue
        main = item.get("main") if isinstance(item.get("main"), dict) else {}
        t_min = to_finite(main.get("temp_min"))
        t_max = to_finite(main.get("temp_max"))
        t_cur = to_finite(main.get("temp"))
        for v in (t_min, t_max, t_cur):
            if v is not None:
                temps.append(float(v))

    # Late at night there may be no remaining 3h slots today; use next 8 slots (24h)
    if not temps:
        for item in entries[:8]:
            main = item.get("main") if isinstance(item.get("main"), dict) else {}
            t = to_finite(main.get("temp"))
            if t is not None:
                temps.append(float(t))

    if not temps:
        return None, None
    return to_finite(min(temps), 0), to_finite(max(temps), 0)


def transform_current(
    payload: dict[str, Any],
    latitude: float,
    longitude: float,
    *,
    forecast_payload: dict[str, Any] | None = None,
) -> dict[str, Any]:
    main = payload.get("main") or {}
    wind = payload.get("wind") or {}
    clouds = payload.get("clouds") or {}
    sys_info = payload.get("sys") or {}
    coord = payload.get("coord") or {}
    weather_list = payload.get("weather") if isinstance(payload.get("weather"), list) else []
    w0 = weather_list[0] if weather_list and isinstance(weather_list[0], dict) else {}

    offset_seconds = int(payload.get("timezone") or 0)
    tz_str, tz_abbr = format_utc_offset(offset_seconds)

    dt_unix = payload.get("dt")
    sunrise_unix = sys_info.get("sunrise")
    sunset_unix = sys_info.get("sunset")

    icon_code = w0.get("icon")
    if isinstance(icon_code, str) and (icon_code.endswith("d") or icon_code.endswith("n")):
        is_day = icon_code.endswith("d")
    elif (
        to_finite(dt_unix) is not None
        and to_finite(sunrise_unix) is not None
        and to_finite(sunset_unix) is not None
    ):
        is_day = float(sunrise_unix) <= float(dt_unix) < float(sunset_unix)
    else:
        is_day = True

    meta = map_owm_weather_code(w0.get("id"), w0.get("description"), icon_code, is_day)

    vis_m = to_finite(payload.get("visibility"))
    vis_km = round(vis_m / 1000.0, 1) if vis_m is not None else None

    temp_raw = to_finite(main.get("temp"))
    apparent_raw = to_finite(main.get("feels_like"))
    temp_disp = to_finite(main.get("temp"), 0)
    apparent_disp = to_finite(main.get("feels_like"), 0)
    humidity = to_finite(main.get("humidity"), 0)
    wind_speed = ms_to_kmh(wind.get("speed"), 0)
    wind_dir = to_finite(wind.get("deg"), 0)
    wind_label = get_wind_compass(wind_dir)
    wind_gusts = ms_to_kmh(wind.get("gust"), 0)
    pressure = to_finite(main.get("sea_level") or main.get("pressure"), 0)
    cloud_cover = to_finite(clouds.get("all"), 0)
    precipitation = _extract_precip_mm(payload)

    fc_low, fc_high = _today_min_max_from_forecast(forecast_payload, offset_seconds, dt_unix)
    low = fc_low if fc_low is not None else to_finite(main.get("temp_min"), 0)
    high = fc_high if fc_high is not None else to_finite(main.get("temp_max"), 0)

    sunrise_raw = unix_to_local_iso(sunrise_unix, offset_seconds)
    sunset_raw = unix_to_local_iso(sunset_unix, offset_seconds)
    api_ts = unix_to_local_iso(dt_unix, offset_seconds)

    # OpenWeatherMap 2.5 free tier does not supply UV index or dew point directly
    derived = analyze_current_weather(
        temperature_raw=temp_raw,
        apparent_raw=apparent_raw,
        dew_point=None,
        humidity=humidity,
        wind_speed=wind_speed,
        wind_gusts=wind_gusts,
        wind_direction_label=wind_label,
        pressure_msl=pressure,
        high=high,
        low=low,
        sunrise_raw=sunrise_raw,
        sunset_raw=sunset_raw,
        condition=meta["condition"],
        is_day=is_day,
    )

    return {
        "latitude": latitude,
        "longitude": longitude,
        "grid_latitude": to_finite(coord.get("lat")),
        "grid_longitude": to_finite(coord.get("lon")),
        "elevation_m": None,
        "timezone": tz_str,
        "timezone_abbreviation": tz_abbr,
        "timezone_offset_seconds": offset_seconds,
        "api_timestamp": api_ts,
        "coordinates": format_coordinates(latitude, longitude),
        "units": {
            "temperature": "°C",
            "wind_speed": "km/h",
            "pressure": "hPa",
            "precipitation": "mm",
            "visibility": "km",
        },
        "current": {
            "temperature": temp_disp,
            "temperature_raw": temp_raw,
            "apparent_temperature": apparent_disp,
            "apparent_temperature_raw": apparent_raw,
            "humidity": humidity,
            "wind_speed": wind_speed,
            "wind_direction": wind_dir,
            "wind_direction_label": wind_label,
            "wind_gusts": wind_gusts,
            "pressure_msl": pressure,
            "cloud_cover": cloud_cover,
            "precipitation": precipitation,
            "visibility_km": vis_km,
            "uv_index_max": None,
            "uv_index_current": None,
            "dew_point": None,
            "weather_code": to_finite(w0.get("id"), 0),
            "condition": meta["condition"],
            "type": meta["type"],
            "icon": meta["icon"],
            "is_day": is_day,
            "high": high,
            "low": low,
            "sunrise": format_sun_time(sunrise_raw),
            "sunset": format_sun_time(sunset_raw),
            "sunrise_raw": sunrise_raw,
            "sunset_raw": sunset_raw,
        },
        "derived": derived,
        "source": "OpenWeatherMap",
        "model": "weather_2.5",
    }


def transform_hourly(
    payload: dict[str, Any],
    latitude: float,
    longitude: float,
    limit: int = 12,
) -> dict[str, Any]:
    """Transform OpenWeatherMap 3-hour forecast entries into hourly timeline format."""
    city_info = payload.get("city") or {}
    offset_seconds = int(city_info.get("timezone") or 0)
    tz_str, tz_abbr = format_utc_offset(offset_seconds)
    raw_list = payload.get("list") if isinstance(payload.get("list"), list) else []

    hours: list[dict[str, Any]] = []
    for offset, item in enumerate(raw_list[: max(1, limit)]):
        if not isinstance(item, dict):
            continue
        main = item.get("main") or {}
        wind = item.get("wind") or {}
        sys_info = item.get("sys") or {}
        w_list = item.get("weather") if isinstance(item.get("weather"), list) else []
        w0 = w_list[0] if w_list and isinstance(w_list[0], dict) else {}

        icon_code = w0.get("icon")
        pod = sys_info.get("pod")
        if pod in ("d", "n"):
            slot_is_day = pod == "d"
        elif isinstance(icon_code, str):
            slot_is_day = not icon_code.endswith("n")
        else:
            slot_is_day = True

        meta = map_owm_weather_code(w0.get("id"), w0.get("description"), icon_code, slot_is_day)
        raw_time = unix_to_local_iso(item.get("dt"), offset_seconds) or str(item.get("dt_txt") or "")
        vis_m = to_finite(item.get("visibility"))
        pop = to_finite(item.get("pop"))
        pop_pct = int(round(max(0.0, min(1.0, pop)) * 100)) if pop is not None else None

        hours.append(
            {
                "time": format_hour_label(raw_time, offset),
                "raw_time": raw_time,
                "temperature": to_finite(main.get("temp"), 0),
                "apparent_temperature": to_finite(main.get("feels_like"), 1),
                "humidity": to_finite(main.get("humidity"), 0),
                "precipitation": _extract_precip_mm(item),
                "precipitation_probability": pop_pct,
                "wind_speed": ms_to_kmh(wind.get("speed"), 0),
                "wind_direction": to_finite(wind.get("deg"), 0),
                "wind_gusts": ms_to_kmh(wind.get("gust"), 0),
                "visibility_km": round(vis_m / 1000.0, 1) if vis_m is not None else None,
                "uv_index": None,
                "weather_code": to_finite(w0.get("id"), 0),
                "condition": meta["condition"],
                "type": meta["type"],
                "icon": meta["icon"],
                "is_day": slot_is_day,
            }
        )

    return {
        "latitude": latitude,
        "longitude": longitude,
        "timezone": tz_str,
        "timezone_abbreviation": tz_abbr,
        "timezone_offset_seconds": offset_seconds,
        "interval": "3h",
        "hours": hours,
        "derived": analyze_hourly(hours),
        "source": "OpenWeatherMap",
    }


def transform_daily(
    payload: dict[str, Any],
    latitude: float,
    longitude: float,
    days: int = 5,
) -> dict[str, Any]:
    """Aggregate OpenWeatherMap 3-hour forecast entries into city-local daily forecasts."""
    city_info = payload.get("city") or {}
    offset_seconds = int(city_info.get("timezone") or 0)
    tz_str, tz_abbr = format_utc_offset(offset_seconds)
    sunrise_raw = unix_to_local_iso(city_info.get("sunrise"), offset_seconds)
    sunset_raw = unix_to_local_iso(city_info.get("sunset"), offset_seconds)

    raw_list = payload.get("list") if isinstance(payload.get("list"), list) else []
    grouped: dict[str, list[tuple[int, dict[str, Any]]]] = defaultdict(list)

    for item in raw_list:
        if not isinstance(item, dict):
            continue
        dt_local = unix_to_local_datetime(item.get("dt"), offset_seconds)
        if dt_local is None:
            continue
        date_key = dt_local.strftime("%Y-%m-%d")
        grouped[date_key].append((dt_local.hour, item))

    entries: list[dict[str, Any]] = []
    for idx, date_key in enumerate(sorted(grouped.keys())[: max(1, days)]):
        bucket = grouped[date_key]
        temps_min: list[float] = []
        temps_max: list[float] = []
        pops: list[int] = []
        winds: list[int] = []
        precip_total = 0.0

        for _hr, item in bucket:
            main = item.get("main") or {}
            wind = item.get("wind") or {}
            t_min = to_finite(main.get("temp_min"))
            t_max = to_finite(main.get("temp_max"))
            t_cur = to_finite(main.get("temp"))
            if t_min is not None:
                temps_min.append(float(t_min))
            elif t_cur is not None:
                temps_min.append(float(t_cur))
            if t_max is not None:
                temps_max.append(float(t_max))
            elif t_cur is not None:
                temps_max.append(float(t_cur))

            pop = to_finite(item.get("pop"))
            if pop is not None:
                pops.append(int(round(max(0.0, min(1.0, pop)) * 100)))

            ws = ms_to_kmh(wind.get("speed"), 0)
            if ws is not None:
                winds.append(int(ws))

            p_mm = _extract_precip_mm(item)
            if p_mm is not None:
                precip_total += p_mm

        # Pick representative slot closest to noon (12:00 local)
        _rep_hr, rep_item = min(bucket, key=lambda pair: abs(pair[0] - 12))
        w_list = rep_item.get("weather") if isinstance(rep_item.get("weather"), list) else []
        w0 = w_list[0] if w_list and isinstance(w_list[0], dict) else {}
        meta = map_owm_weather_code(w0.get("id"), w0.get("description"), w0.get("icon"), True)
        day_name, short_date = format_day_info(date_key, idx)

        entries.append(
            {
                "day": day_name,
                "date": short_date,
                "raw_date": date_key,
                "min_temp": to_finite(min(temps_min), 0) if temps_min else None,
                "max_temp": to_finite(max(temps_max), 0) if temps_max else None,
                "precipitation_sum": round(precip_total, 2),
                "precipitation_probability_max": max(pops) if pops else None,
                "uv_index_max": None,
                "wind_speed_max": max(winds) if winds else None,
                "sunrise": format_sun_time(sunrise_raw) if idx == 0 else None,
                "sunset": format_sun_time(sunset_raw) if idx == 0 else None,
                "sunrise_raw": sunrise_raw if idx == 0 else None,
                "sunset_raw": sunset_raw if idx == 0 else None,
                "weather_code": to_finite(w0.get("id"), 0),
                "condition": meta["condition"],
                "type": meta["type"],
                "icon": meta["icon"],
            }
        )

    return {
        "latitude": latitude,
        "longitude": longitude,
        "timezone": tz_str,
        "timezone_abbreviation": tz_abbr,
        "timezone_offset_seconds": offset_seconds,
        "daily": entries,
        "derived": analyze_daily(entries),
        "source": "OpenWeatherMap",
    }


async def fetch_air_quality(latitude: float, longitude: float) -> dict[str, Any]:
    settings = get_settings()
    api_key = _get_api_key()
    payload = await fetch_json(
        settings.openweather_air_pollution_url,
        {
            "lat": str(latitude),
            "lon": str(longitude),
            "appid": api_key,
        },
    )
    items = payload.get("list") if isinstance(payload.get("list"), list) else []
    entry = items[0] if items and isinstance(items[0], dict) else {}
    main = entry.get("main") if isinstance(entry.get("main"), dict) else {}
    comp = entry.get("components") if isinstance(entry.get("components"), dict) else {}

    owm_aqi = to_finite(main.get("aqi"), 0)
    pm25 = to_finite(comp.get("pm2_5"), 1)
    pm10 = to_finite(comp.get("pm10"), 1)
    ozone = to_finite(comp.get("o3"), 1)
    no2 = to_finite(comp.get("no2"), 1)
    co = to_finite(comp.get("co"), 1)
    so2 = to_finite(comp.get("so2"), 1)
    nh3 = to_finite(comp.get("nh3"), 1)

    available = any(val is not None for val in (owm_aqi, pm25, pm10, ozone, no2, co, so2, nh3))

    return {
        "latitude": latitude,
        "longitude": longitude,
        "timezone": "UTC",
        "api_timestamp": unix_to_local_iso(entry.get("dt"), 0),
        "available": available,
        "units": {
            "owm_aqi": "1-5",
            "pm2_5": "μg/m³",
            "pm10": "μg/m³",
            "ozone": "μg/m³",
            "nitrogen_dioxide": "μg/m³",
            "carbon_monoxide": "μg/m³",
            "sulphur_dioxide": "μg/m³",
            "ammonia": "μg/m³",
        },
        "metrics": {
            "owm_aqi": owm_aqi,
            "us_aqi": None,
            "european_aqi": None,
            "pm2_5": pm25,
            "pm10": pm10,
            "ozone": ozone,
            "nitrogen_dioxide": no2,
            "carbon_monoxide": co,
            "sulphur_dioxide": so2,
            "ammonia": nh3,
            "dust": None,
            "category": classify_owm_aqi(owm_aqi),
        },
        "source": "OpenWeatherMap Air Pollution",
    }


async def probe_provider(url: str) -> dict[str, Any]:
    """Quick reachability probe without sending or leaking API keys."""
    settings = get_settings()
    try:
        http = _shared_client or _build_client(min(4.0, settings.http_timeout_seconds))
        own = http is not _shared_client
        try:
            resp = await http.head(url, timeout=min(4.0, settings.http_timeout_seconds))
            return {"reachable": resp.status_code < 500, "status_code": resp.status_code}
        finally:
            if own:
                await http.aclose()
    except (httpx.RequestError, asyncio.TimeoutError):
        return {"reachable": False, "status_code": None}
