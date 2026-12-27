from datetime import datetime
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
        return f"+{index}h"
    match = re.search(r"T(\d{2}):(\d{2})", iso_local)
    if not match:
        return f"+{index}h"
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


def map_weather_code(code: Any, is_day: int | bool = 1) -> dict[str, str]:
    num = to_finite(code, 0)
    daytime = bool(is_day)

    if num == 0:
        return {"condition": "Clear Sky", "type": "clear", "icon": "sun" if daytime else "moon"}
    if num == 1:
        return {"condition": "Mainly Clear", "type": "clear", "icon": "sun" if daytime else "moon"}
    if num == 2:
        return {"condition": "Partly Cloudy", "type": "partlyCloudy", "icon": "cloud-sun" if daytime else "cloud"}
    if num == 3:
        return {"condition": "Overcast", "type": "cloudy", "icon": "cloud"}
    if num in (45, 48):
        return {"condition": "Rime Fog" if num == 48 else "Fog", "type": "fog", "icon": "fog"}
    if num in (51, 53, 55, 56, 57):
        label = "Freezing Drizzle" if num >= 56 else ("Light Drizzle" if num == 51 else "Drizzle")
        return {"condition": label, "type": "rain", "icon": "cloud-rain"}
    if num in (61, 63, 65, 66, 67):
        label = {61: "Light Rain", 63: "Moderate Rain", 65: "Heavy Rain"}.get(num, "Freezing Rain")
        return {"condition": label, "type": "rain", "icon": "cloud-rain"}
    if num in (71, 73, 75, 77, 85, 86):
        label = {
            71: "Light Snow",
            73: "Moderate Snow",
            75: "Heavy Snow",
            77: "Snow Grains",
        }.get(num, "Snow Showers")
        return {"condition": label, "type": "snow", "icon": "snow"}
    if num in (80, 81, 82):
        label = {80: "Light Showers", 81: "Rain Showers", 82: "Heavy Showers"}[num]
        return {"condition": label, "type": "rain", "icon": "cloud-rain"}
    if num in (95, 96, 99):
        label = "Thunderstorm" if num == 95 else "Thunderstorm & Hail"
        return {"condition": label, "type": "storm", "icon": "storm"}

    return {"condition": "Unknown Conditions", "type": "cloudy", "icon": "cloud"}


def classify_us_aqi(aqi: int | None) -> str | None:
    if aqi is None:
        return None
    if aqi <= 50:
        return "Good"
    if aqi <= 100:
        return "Moderate"
    if aqi <= 150:
        return "Sensitive Groups"
    if aqi <= 200:
        return "Unhealthy"
    if aqi <= 300:
        return "Very Unhealthy"
    return "Hazardous"
