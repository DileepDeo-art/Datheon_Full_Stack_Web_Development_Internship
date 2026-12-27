import re
from typing import Any


def _parse_local_minutes(iso_local: str | None) -> int | None:
    if not isinstance(iso_local, str):
        return None
    match = re.search(r"T(\d{2}):(\d{2})", iso_local)
    if not match:
        return None
    return int(match.group(1)) * 60 + int(match.group(2))


def compute_daylight_minutes(sunrise_raw: str | None, sunset_raw: str | None) -> int | None:
    rise = _parse_local_minutes(sunrise_raw)
    sunset = _parse_local_minutes(sunset_raw)
    if rise is None or sunset is None or sunset <= rise:
        return None
    return sunset - rise


def format_duration(minutes: int | None) -> str | None:
    if minutes is None or minutes <= 0:
        return None
    hours, rem = divmod(minutes, 60)
    return f"{hours}h {rem:02d}m"


def analyze_wind(speed: int | None, gusts: int | None, direction_label: str | None) -> dict[str, Any]:
    if speed is None:
        category = "Unavailable"
    elif speed < 6:
        category = "Calm air"
    elif speed < 15:
        category = "Light breeze"
    elif speed < 28:
        category = "Moderate breeze"
    elif speed < 45:
        category = "Fresh to strong wind"
    else:
        category = "High gusty wind"

    gust_spread = (gusts - speed) if (gusts is not None and speed is not None) else None
    return {
        "is_derived": True,
        "category": category,
        "direction_label": direction_label,
        "gust_spread_kmh": gust_spread,
    }


def analyze_current_weather(
    *,
    temperature_raw: float | None,
    apparent_raw: float | None,
    dew_point: float | None,
    humidity: int | None,
    wind_speed: int | None,
    wind_gusts: int | None,
    wind_direction_label: str | None,
    pressure_msl: int | None,
    high: int | None,
    low: int | None,
    sunrise_raw: str | None,
    sunset_raw: str | None,
    condition: str,
    is_day: bool,
) -> dict[str, Any]:
    feels_delta = (
        round(apparent_raw - temperature_raw, 1)
        if (apparent_raw is not None and temperature_raw is not None)
        else None
    )
    dew_spread = (
        round(temperature_raw - dew_point, 1)
        if (temperature_raw is not None and dew_point is not None)
        else None
    )
    diurnal_swing = (high - low) if (high is not None and low is not None) else None
    daylight_min = compute_daylight_minutes(sunrise_raw, sunset_raw)

    parts: list[str] = []
    if temperature_raw is not None:
        parts.append(f"Current air temperature is {round(temperature_raw)}°C under {condition.lower()}.")
    if humidity is not None:
        if humidity >= 75:
            parts.append(f"Moisture levels run high ({humidity}% RH).")
        elif humidity <= 30:
            parts.append(f"Air remains dry ({humidity}% RH).")
        else:
            parts.append(f"Relative humidity holds near {humidity}%.")
    if wind_speed is not None:
        bearing = f" from {wind_direction_label}" if wind_direction_label else ""
        parts.append(f"Surface wind measures {wind_speed} km/h{bearing}.")
    if pressure_msl is not None:
        if pressure_msl >= 1018:
            parts.append(f"High pressure ({pressure_msl} hPa) favors settled skies.")
        elif pressure_msl <= 1004:
            parts.append(f"Lower pressure ({pressure_msl} hPa) indicates shifting weather.")
        else:
            parts.append(f"Sea-level pressure is neutral ({pressure_msl} hPa).")

    return {
        "is_derived": True,
        "feels_like_delta_c": feels_delta,
        "dew_point_spread_c": dew_spread,
        "diurnal_swing_c": diurnal_swing,
        "daylight_minutes": daylight_min,
        "daylight_formatted": format_duration(daylight_min),
        "phase": "day" if is_day else "night",
        "wind_analysis": analyze_wind(wind_speed, wind_gusts, wind_direction_label),
        "summary": " ".join(parts),
    }


def analyze_hourly(hours: list[dict[str, Any]]) -> dict[str, Any]:
    temps = [h["temperature"] for h in hours if h.get("temperature") is not None]
    humids = [h["humidity"] for h in hours if h.get("humidity") is not None]
    precips = [
        h["precipitation_probability"]
        for h in hours
        if h.get("precipitation_probability") is not None
    ]

    temp_trend = "stable"
    temp_delta = None
    if len(temps) >= 2:
        temp_delta = temps[-1] - temps[0]
        if temp_delta >= 2:
            temp_trend = "warming"
        elif temp_delta <= -2:
            temp_trend = "cooling"

    humidity_trend = "stable"
    if len(humids) >= 2:
        hd = humids[-1] - humids[0]
        if hd >= 8:
            humidity_trend = "rising"
        elif hd <= -8:
            humidity_trend = "falling"

    peak_precip = max(precips) if precips else None
    precip_outlook = "unavailable"
    if peak_precip is not None:
        if peak_precip >= 60:
            precip_outlook = "high"
        elif peak_precip >= 30:
            precip_outlook = "moderate"
        elif peak_precip > 0:
            precip_outlook = "low"
        else:
            precip_outlook = "dry"

    return {
        "is_derived": True,
        "temperature_trend": temp_trend,
        "temperature_delta_c": temp_delta,
        "temperature_min_c": min(temps) if temps else None,
        "temperature_max_c": max(temps) if temps else None,
        "humidity_trend": humidity_trend,
        "peak_precipitation_probability": peak_precip,
        "precipitation_outlook": precip_outlook,
    }


def analyze_daily(daily: list[dict[str, Any]]) -> dict[str, Any]:
    mins = [d["min_temp"] for d in daily if d.get("min_temp") is not None]
    maxs = [d["max_temp"] for d in daily if d.get("max_temp") is not None]
    rains = [
        d["precipitation_probability_max"]
        for d in daily
        if d.get("precipitation_probability_max") is not None
    ]
    return {
        "is_derived": True,
        "period_min_c": min(mins) if mins else None,
        "period_max_c": max(maxs) if maxs else None,
        "peak_daily_precipitation_probability": max(rains) if rains else None,
        "days_count": len(daily),
    }
