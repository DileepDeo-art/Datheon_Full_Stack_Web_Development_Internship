import asyncio
import logging
from typing import Any

import httpx

from app.config import get_settings
from app.services.analytics import (
    analyze_current_weather,
    analyze_daily,
    analyze_hourly,
)
from app.services.weather_codes import (
    classify_us_aqi,
    format_coordinates,
    format_day_info,
    format_hour_label,
    format_sun_time,
    get_wind_compass,
    map_weather_code,
    to_finite,
)

logger = logging.getLogger("nexus.open_meteo")


class ExternalAPIError(Exception):
    def __init__(self, message: str, code: str = "UPSTREAM_ERROR", status_code: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code


def _find_current_hour_index(hourly_times: list[str], current_time_iso: str | None) -> int:
    if not hourly_times:
        return -1
    if not isinstance(current_time_iso, str) or not current_time_iso:
        return 0
    prefix = current_time_iso[:13]
    for idx, ts in enumerate(hourly_times):
        if isinstance(ts, str) and ts.startswith(prefix):
            return idx
    return 0


def _build_client(timeout_seconds: float) -> httpx.AsyncClient:
    return httpx.AsyncClient(
        timeout=httpx.Timeout(timeout_seconds),
        headers={
            "Accept": "application/json",
            "User-Agent": "NEXUS-WEATHER-OMEGA-X/1.0 (+https://open-meteo.com)",
        },
        follow_redirects=True,
    )


async def fetch_json(
    url: str,
    params: dict[str, Any],
    *,
    client: httpx.AsyncClient | None = None,
) -> dict[str, Any]:
    settings = get_settings()
    own_client = client is None
    http = client or _build_client(settings.http_timeout_seconds)
    try:
        response = await http.get(url, params=params)
        if response.status_code == 429:
            raise ExternalAPIError(
                "Upstream weather provider rate limit reached. Please retry shortly.",
                code="RATE_LIMIT",
                status_code=429,
            )
        if response.status_code >= 400:
            raise ExternalAPIError(
                f"Upstream weather provider returned HTTP {response.status_code}.",
                code="UPSTREAM_HTTP",
                status_code=502,
            )
        payload = response.json()
        if not isinstance(payload, dict):
            raise ExternalAPIError(
                "Upstream provider returned an unexpected payload format.",
                code="INVALID_PAYLOAD",
                status_code=502,
            )
        return payload
    except httpx.TimeoutException as exc:
        raise ExternalAPIError(
            "Upstream weather request timed out.",
            code="TIMEOUT",
            status_code=504,
        ) from exc
    except httpx.RequestError as exc:
        raise ExternalAPIError(
            "Unable to reach upstream weather provider.",
            code="NETWORK",
            status_code=503,
        ) from exc
    except ValueError as exc:
        raise ExternalAPIError(
            "Invalid JSON returned by upstream provider.",
            code="INVALID_JSON",
            status_code=502,
        ) from exc
    finally:
        if own_client:
            await http.aclose()


async def search_locations(query: str, count: int = 8) -> list[dict[str, Any]]:
    settings = get_settings()
    cleaned = query.strip()
    if len(cleaned) < 2:
        return []

    payload = await fetch_json(
        settings.open_meteo_geocoding_url,
        {
            "name": cleaned,
            "count": max(1, min(20, count)),
            "language": "en",
            "format": "json",
        },
    )

    results = payload.get("results")
    if not isinstance(results, list):
        return []

    normalized: list[dict[str, Any]] = []
    for item in results:
        if not isinstance(item, dict):
            continue
        name = item.get("name")
        lat = to_finite(item.get("latitude"))
        lon = to_finite(item.get("longitude"))
        if not isinstance(name, str) or lat is None or lon is None:
            continue
        normalized.append(
            {
                "id": str(item.get("id") or f"{lat},{lon}"),
                "city": name,
                "country": str(item.get("country") or ""),
                "country_code": str(item.get("country_code") or ""),
                "admin1": str(item.get("admin1") or ""),
                "latitude": float(lat),
                "longitude": float(lon),
                "timezone": str(item.get("timezone") or "auto"),
                "population": to_finite(item.get("population"), 0),
                "provider": "open-meteo",
            }
        )
    return normalized


async def reverse_geocode(latitude: float, longitude: float) -> dict[str, Any]:
    """Reverse geocode via OpenStreetMap Nominatim with graceful coordinate fallback."""
    settings = get_settings()
    try:
        payload = await fetch_json(
            settings.nominatim_reverse_url,
            {
                "format": "jsonv2",
                "lat": f"{latitude:.6f}",
                "lon": f"{longitude:.6f}",
                "zoom": 10,
                "addressdetails": 1,
            },
        )
        addr = payload.get("address") if isinstance(payload.get("address"), dict) else {}
        city = (
            addr.get("city")
            or addr.get("town")
            or addr.get("municipality")
            or addr.get("village")
            or addr.get("county")
            or addr.get("state")
            or "Current Location"
        )
        return {
            "id": f"rev-{latitude:.3f},{longitude:.3f}",
            "city": str(city),
            "country": str(addr.get("country") or ""),
            "country_code": str(addr.get("country_code") or "").upper(),
            "admin1": str(addr.get("state") or addr.get("region") or ""),
            "latitude": latitude,
            "longitude": longitude,
            "timezone": "auto",
            "population": None,
            "provider": "nominatim",
        }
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


async def fetch_forecast_bundle(latitude: float, longitude: float) -> dict[str, Any]:
    """Fetch complete Open-Meteo payload once (current + hourly + daily)."""
    settings = get_settings()
    payload = await fetch_json(
        settings.open_meteo_forecast_url,
        {
            "latitude": str(latitude),
            "longitude": str(longitude),
            "current": (
                "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,"
                "weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,"
                "wind_gusts_10m,cloud_cover,precipitation,dew_point_2m"
            ),
            "hourly": (
                "temperature_2m,apparent_temperature,relative_humidity_2m,"
                "precipitation,precipitation_probability,weather_code,"
                "visibility,uv_index,wind_speed_10m,wind_direction_10m,"
                "wind_gusts_10m,is_day"
            ),
            "daily": (
                "weather_code,temperature_2m_max,temperature_2m_min,"
                "precipitation_sum,precipitation_probability_max,"
                "sunrise,sunset,uv_index_max,wind_speed_10m_max"
            ),
            "temperature_unit": "celsius",
            "wind_speed_unit": "kmh",
            "timezone": "auto",
            "forecast_days": 6,
        },
    )
    if not isinstance(payload.get("current"), dict):
        raise ExternalAPIError(
            "Incomplete weather response from Open-Meteo.",
            code="INVALID_PAYLOAD",
            status_code=502,
        )
    return payload


def transform_current(payload: dict[str, Any], latitude: float, longitude: float) -> dict[str, Any]:
    current = payload.get("current") or {}
    hourly = payload.get("hourly") or {}
    daily = payload.get("daily") or {}
    units = payload.get("current_units") or {}

    hourly_times = hourly.get("time") if isinstance(hourly.get("time"), list) else []
    hour_idx = _find_current_hour_index(hourly_times, current.get("time"))

    is_day = bool(current.get("is_day", 1))
    meta = map_weather_code(current.get("weather_code"), is_day)

    vis_m = (
        to_finite((hourly.get("visibility") or [None])[hour_idx])
        if 0 <= hour_idx < len(hourly.get("visibility") or [])
        else None
    )
    vis_km = round(vis_m / 1000.0, 1) if vis_m is not None else None

    uv_current = (
        to_finite((hourly.get("uv_index") or [None])[hour_idx], 1)
        if 0 <= hour_idx < len(hourly.get("uv_index") or [])
        else None
    )

    temp_raw = to_finite(current.get("temperature_2m"))
    apparent_raw = to_finite(current.get("apparent_temperature"))
    temp_disp = to_finite(current.get("temperature_2m"), 0)
    apparent_disp = to_finite(current.get("apparent_temperature"), 0)
    humidity = to_finite(current.get("relative_humidity_2m"), 0)
    wind_speed = to_finite(current.get("wind_speed_10m"), 0)
    wind_dir = to_finite(current.get("wind_direction_10m"), 0)
    wind_label = get_wind_compass(wind_dir)
    wind_gusts = to_finite(current.get("wind_gusts_10m"), 0)
    pressure = to_finite(current.get("pressure_msl"), 0)
    cloud_cover = to_finite(current.get("cloud_cover"), 0)
    precipitation = to_finite(current.get("precipitation"), 2)
    dew_point = to_finite(current.get("dew_point_2m"), 1)

    high = to_finite((daily.get("temperature_2m_max") or [None])[0], 0)
    low = to_finite((daily.get("temperature_2m_min") or [None])[0], 0)
    uv_max = to_finite((daily.get("uv_index_max") or [None])[0], 1)
    sunrise_raw = (daily.get("sunrise") or [None])[0]
    sunset_raw = (daily.get("sunset") or [None])[0]

    derived = analyze_current_weather(
        temperature_raw=temp_raw,
        apparent_raw=apparent_raw,
        dew_point=dew_point,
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
        "grid_latitude": to_finite(payload.get("latitude")),
        "grid_longitude": to_finite(payload.get("longitude")),
        "elevation_m": to_finite(payload.get("elevation")),
        "timezone": str(payload.get("timezone") or "UTC"),
        "timezone_abbreviation": str(payload.get("timezone_abbreviation") or ""),
        "api_timestamp": current.get("time"),
        "coordinates": format_coordinates(latitude, longitude),
        "units": {
            "temperature": str(units.get("temperature_2m") or "°C"),
            "wind_speed": str(units.get("wind_speed_10m") or "km/h"),
            "pressure": str(units.get("pressure_msl") or "hPa"),
            "precipitation": str(units.get("precipitation") or "mm"),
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
            "uv_index_max": uv_max,
            "uv_index_current": uv_current,
            "dew_point": dew_point,
            "weather_code": to_finite(current.get("weather_code"), 0),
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
        "source": "Open-Meteo",
        "model": "best_match",
    }


def transform_hourly(
    payload: dict[str, Any],
    latitude: float,
    longitude: float,
    limit: int = 24,
) -> dict[str, Any]:
    current = payload.get("current") or {}
    hourly = payload.get("hourly") or {}
    times = hourly.get("time") if isinstance(hourly.get("time"), list) else []
    start = _find_current_hour_index(times, current.get("time"))

    hours: list[dict[str, Any]] = []
    if start >= 0:
        for offset, ts in enumerate(times[start : start + limit]):
            idx = start + offset
            slot_is_day = (
                bool((hourly.get("is_day") or [])[idx])
                if idx < len(hourly.get("is_day") or []) and hourly["is_day"][idx] is not None
                else True
            )
            code = (
                hourly["weather_code"][idx]
                if idx < len(hourly.get("weather_code") or [])
                else None
            )
            meta = map_weather_code(code, slot_is_day)
            vis_m = (
                to_finite(hourly["visibility"][idx])
                if idx < len(hourly.get("visibility") or [])
                else None
            )
            hours.append(
                {
                    "time": format_hour_label(ts, offset),
                    "raw_time": ts,
                    "temperature": to_finite(hourly["temperature_2m"][idx], 0)
                    if idx < len(hourly.get("temperature_2m") or [])
                    else None,
                    "apparent_temperature": to_finite(hourly["apparent_temperature"][idx], 1)
                    if idx < len(hourly.get("apparent_temperature") or [])
                    else None,
                    "humidity": to_finite(hourly["relative_humidity_2m"][idx], 0)
                    if idx < len(hourly.get("relative_humidity_2m") or [])
                    else None,
                    "precipitation": to_finite(hourly["precipitation"][idx], 2)
                    if idx < len(hourly.get("precipitation") or [])
                    else None,
                    "precipitation_probability": to_finite(hourly["precipitation_probability"][idx], 0)
                    if idx < len(hourly.get("precipitation_probability") or [])
                    else None,
                    "wind_speed": to_finite(hourly["wind_speed_10m"][idx], 0)
                    if idx < len(hourly.get("wind_speed_10m") or [])
                    else None,
                    "wind_direction": to_finite(hourly["wind_direction_10m"][idx], 0)
                    if idx < len(hourly.get("wind_direction_10m") or [])
                    else None,
                    "wind_gusts": to_finite(hourly["wind_gusts_10m"][idx], 0)
                    if idx < len(hourly.get("wind_gusts_10m") or [])
                    else None,
                    "visibility_km": round(vis_m / 1000.0, 1) if vis_m is not None else None,
                    "uv_index": to_finite(hourly["uv_index"][idx], 1)
                    if idx < len(hourly.get("uv_index") or [])
                    else None,
                    "weather_code": to_finite(code, 0),
                    "condition": meta["condition"],
                    "type": meta["type"],
                    "icon": meta["icon"],
                    "is_day": slot_is_day,
                }
            )

    return {
        "latitude": latitude,
        "longitude": longitude,
        "timezone": str(payload.get("timezone") or "UTC"),
        "timezone_abbreviation": str(payload.get("timezone_abbreviation") or ""),
        "hours": hours,
        "derived": analyze_hourly(hours),
        "source": "Open-Meteo",
    }


def transform_daily(
    payload: dict[str, Any],
    latitude: float,
    longitude: float,
    days: int = 5,
) -> dict[str, Any]:
    daily = payload.get("daily") or {}
    dates = daily.get("time") if isinstance(daily.get("time"), list) else []
    entries: list[dict[str, Any]] = []

    for idx, date_str in enumerate(dates[:days]):
        code = daily["weather_code"][idx] if idx < len(daily.get("weather_code") or []) else None
        meta = map_weather_code(code, 1)
        day_name, short_date = format_day_info(date_str, idx)
        sr_raw = daily["sunrise"][idx] if idx < len(daily.get("sunrise") or []) else None
        ss_raw = daily["sunset"][idx] if idx < len(daily.get("sunset") or []) else None

        entries.append(
            {
                "day": day_name,
                "date": short_date,
                "raw_date": date_str,
                "min_temp": to_finite(daily["temperature_2m_min"][idx], 0)
                if idx < len(daily.get("temperature_2m_min") or [])
                else None,
                "max_temp": to_finite(daily["temperature_2m_max"][idx], 0)
                if idx < len(daily.get("temperature_2m_max") or [])
                else None,
                "precipitation_sum": to_finite(daily["precipitation_sum"][idx], 2)
                if idx < len(daily.get("precipitation_sum") or [])
                else None,
                "precipitation_probability_max": to_finite(daily["precipitation_probability_max"][idx], 0)
                if idx < len(daily.get("precipitation_probability_max") or [])
                else None,
                "uv_index_max": to_finite(daily["uv_index_max"][idx], 1)
                if idx < len(daily.get("uv_index_max") or [])
                else None,
                "wind_speed_max": to_finite(daily["wind_speed_10m_max"][idx], 0)
                if idx < len(daily.get("wind_speed_10m_max") or [])
                else None,
                "sunrise": format_sun_time(sr_raw),
                "sunset": format_sun_time(ss_raw),
                "sunrise_raw": sr_raw,
                "sunset_raw": ss_raw,
                "weather_code": to_finite(code, 0),
                "condition": meta["condition"],
                "type": meta["type"],
                "icon": meta["icon"],
            }
        )

    return {
        "latitude": latitude,
        "longitude": longitude,
        "timezone": str(payload.get("timezone") or "UTC"),
        "timezone_abbreviation": str(payload.get("timezone_abbreviation") or ""),
        "daily": entries,
        "derived": analyze_daily(entries),
        "source": "Open-Meteo",
    }


async def fetch_air_quality(latitude: float, longitude: float) -> dict[str, Any]:
    settings = get_settings()
    payload = await fetch_json(
        settings.open_meteo_air_quality_url,
        {
            "latitude": str(latitude),
            "longitude": str(longitude),
            "current": (
                "us_aqi,european_aqi,pm2_5,pm10,ozone,"
                "nitrogen_dioxide,carbon_monoxide,sulphur_dioxide,ammonia,dust"
            ),
            "timezone": "auto",
        },
    )
    current = payload.get("current") if isinstance(payload.get("current"), dict) else {}
    units = payload.get("current_units") if isinstance(payload.get("current_units"), dict) else {}

    us_aqi = to_finite(current.get("us_aqi"), 0)
    eu_aqi = to_finite(current.get("european_aqi"), 0)
    pm25 = to_finite(current.get("pm2_5"), 1)
    pm10 = to_finite(current.get("pm10"), 1)
    ozone = to_finite(current.get("ozone"), 1)
    no2 = to_finite(current.get("nitrogen_dioxide"), 1)
    co = to_finite(current.get("carbon_monoxide"), 1)
    so2 = to_finite(current.get("sulphur_dioxide"), 1)
    nh3 = to_finite(current.get("ammonia"), 1)
    dust = to_finite(current.get("dust"), 1)

    available = any(
        val is not None
        for val in (us_aqi, eu_aqi, pm25, pm10, ozone, no2, co, so2, nh3, dust)
    )

    return {
        "latitude": latitude,
        "longitude": longitude,
        "timezone": str(payload.get("timezone") or "UTC"),
        "api_timestamp": current.get("time"),
        "available": available,
        "units": {
            "pm2_5": str(units.get("pm2_5") or "μg/m³"),
            "pm10": str(units.get("pm10") or "μg/m³"),
            "ozone": str(units.get("ozone") or "μg/m³"),
            "nitrogen_dioxide": str(units.get("nitrogen_dioxide") or "μg/m³"),
            "carbon_monoxide": str(units.get("carbon_monoxide") or "μg/m³"),
            "sulphur_dioxide": str(units.get("sulphur_dioxide") or "μg/m³"),
        },
        "metrics": {
            "us_aqi": us_aqi,
            "european_aqi": eu_aqi,
            "pm2_5": pm25,
            "pm10": pm10,
            "ozone": ozone,
            "nitrogen_dioxide": no2,
            "carbon_monoxide": co,
            "sulphur_dioxide": so2,
            "ammonia": nh3,
            "dust": dust,
            "category": classify_us_aqi(us_aqi),
        },
        "source": "Open-Meteo Air Quality",
    }


async def probe_provider(url: str) -> dict[str, Any]:
    """Quick lightweight status probe with short timeout."""
    settings = get_settings()
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(min(4.0, settings.http_timeout_seconds))) as client:
            resp = await client.head(url)
            # Open-Meteo may return 405/400 on HEAD without params — reachable either way
            return {"reachable": resp.status_code < 500, "status_code": resp.status_code}
    except (httpx.RequestError, asyncio.TimeoutError):
        return {"reachable": False, "status_code": None}
