from datetime import datetime, timedelta, timezone
import math
import re
from typing import Any

COMPASS_POINTS = [
    "N", "NNE", "NE", "ENE",
    "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW",
    "W", "WNW", "NW", "NNW",
]


def to_finite(value: Any, decimals: int | None = None) -> float | int | None:
    if value is None or value == "":
        return None
    try:
        num = float(value)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(num):
        return None
    if decimals is None:
        return num
    if decimals == 0:
        return int(round(num))
    return round(num, decimals)


def ms_to_kmh(speed_ms: Any, decimals: int = 0) -> float | int | None:
    val = to_finite(speed_ms)
    if val is None:
        return None
    return to_finite(val * 3.6, decimals)


def get_wind_compass(degrees: float | int | None) -> str | None:
    num = to_finite(degrees)
    if num is None:
        return None
    normalized = ((num % 360) + 360) % 360
    idx = int(round(normalized / 22.5)) % 16
    return COMPASS_POINTS[idx]


def format_coordinates(lat: float, lon: float) -> str:
    lat_dir = "N" if lat >= 0 else "S"
    lon_dir = "E" if lon >= 0 else "W"
    return f"{abs(lat):.2f}° {lat_dir} · {abs(lon):.2f}° {lon_dir}"


def format_utc_offset(offset_seconds: int | None) -> tuple[str, str]:
    """Return (iana_like_offset, human_abbr), e.g. ('+05:30', 'UTC+05:30')."""
    if offset_seconds is None:
        return "UTC", "UTC"
    total = int(offset_seconds)
    if total == 0:
        return "UTC", "UTC"
    sign = "+" if total >= 0 else "-"
    abs_sec = abs(total)
    hours, rem = divmod(abs_sec, 3600)
    minutes = rem // 60
    offset = f"{sign}{hours:02d}:{minutes:02d}"
    return offset, f"UTC{offset}"


def unix_to_local_datetime(unix_ts: Any, offset_seconds: int | None = 0) -> datetime | None:
    num = to_finite(unix_ts)
    if num is None:
        return None
    offset = timedelta(seconds=int(offset_seconds or 0))
    return datetime.fromtimestamp(float(num), tz=timezone(offset))


def unix_to_local_iso(unix_ts: Any, offset_seconds: int | None = 0) -> str | None:
    dt = unix_to_local_datetime(unix_ts, offset_seconds)
    if dt is None:
        return None
    return dt.strftime("%Y-%m-%dT%H:%M")


def format_sun_time(iso_local: str | None) -> str | None:
    if not isinstance(iso_local, str):
        return None
    match = re.search(r"T(\d{2}):(\d{2})", iso_local)
    if not match:
        return None
    hour = int(match.group(1))
    minute = match.group(2)
    suffix = "PM" if hour >= 12 else "AM"
    hour12 = hour % 12 or 12
    return f"{hour12:02d}:{minute} {suffix}"


def format_hour_label(iso_local: str | None, index: int) -> str:
    if index == 0:
        return "Now"
    if not isinstance(iso_local, str):
        return f"+{index * 3}h"
    match = re.search(r"T(\d{2}):(\d{2})", iso_local)
    if not match:
        return f"+{index * 3}h"
    hour = int(match.group(1))
    suffix = "PM" if hour >= 12 else "AM"
    hour12 = hour % 12 or 12
    return f"{hour12:02d} {suffix}"


def format_day_info(iso_date: str | None, index: int) -> tuple[str, str]:
    if not isinstance(iso_date, str):
        return f"Day {index + 1}", ""
    try:
        dt = datetime.strptime(iso_date, "%Y-%m-%d")
    except ValueError:
        return f"Day {index + 1}", iso_date
    day = "Today" if index == 0 else dt.strftime("%A")
    short_date = dt.strftime("%b %d")
    return day, short_date


def map_owm_weather_code(
    code: Any,
    description: str | None = None,
    icon_code: str | None = None,
    is_day: bool = True,
) -> dict[str, str]:
    """Map OpenWeatherMap condition IDs (200-804) to app {condition, type, icon} tokens."""
    num = to_finite(code, 0)
    daytime = bool(is_day)
    if isinstance(icon_code, str) and icon_code:
        if icon_code.endswith("d"):
            daytime = True
        elif icon_code.endswith("n"):
            daytime = False

    clean_desc = (
        description.strip().title()
        if isinstance(description, str) and description.strip()
        else None
    )

    if num is not None and 200 <= num <= 299:
        return {
            "condition": clean_desc or "Thunderstorm",
            "type": "storm",
            "icon": "storm",
        }
    if num is not None and 300 <= num <= 399:
        return {
            "condition": clean_desc or "Drizzle",
            "type": "rain",
            "icon": "cloud-rain",
        }
    if num is not None and 500 <= num <= 599:
        return {
            "condition": clean_desc or "Rain",
            "type": "rain",
            "icon": "cloud-rain",
        }
    if num is not None and 600 <= num <= 699:
        return {
            "condition": clean_desc or "Snow",
            "type": "snow",
            "icon": "snow",
        }
    if num is not None and 700 <= num <= 799:
        return {
            "condition": clean_desc or "Mist",
            "type": "fog",
            "icon": "fog",
        }
    if num == 800:
        return {
            "condition": clean_desc or "Clear Sky",
            "type": "clear",
            "icon": "sun" if daytime else "moon",
        }
    if num in (801, 802):
        return {
            "condition": clean_desc or "Partly Cloudy",
            "type": "partlyCloudy",
            "icon": "cloud-sun" if daytime else "cloud",
        }
    if num in (803, 804):
        return {
            "condition": clean_desc or "Overcast Clouds",
            "type": "cloudy",
            "icon": "cloud",
        }

    return {
        "condition": clean_desc or "Unknown Conditions",
        "type": "cloudy",
        "icon": "cloud",
    }


def classify_owm_aqi(aqi: int | None) -> str | None:
    """OpenWeatherMap Air Pollution index scale: 1 (Good) .. 5 (Very Poor)."""
    if aqi is None:
        return None
    return {
        1: "Good",
        2: "Fair",
        3: "Moderate",
        4: "Poor",
        5: "Very Poor",
    }.get(int(aqi))
