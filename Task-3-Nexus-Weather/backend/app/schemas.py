from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class CacheMeta(BaseModel):
    status: str  # "hit" | "miss" | "stale"
    is_live: bool  # True ONLY on fresh upstream fetch ("miss")
    is_stale: bool  # True when fallback stale entry returned after upstream failure
    age_seconds: float
    ttl_seconds: int
    cached_at_utc: str


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    environment: str
    timestamp_utc: str


class SystemStatusResponse(BaseModel):
    status: str
    database: dict[str, Any]
    cache: dict[str, Any]
    providers: dict[str, Any]
    defaults: dict[str, Any]
    timestamp_utc: str


class LocationResult(BaseModel):
    id: str
    city: str
    country: str = ""
    country_code: str = ""
    admin1: str = ""
    latitude: float
    longitude: float
    timezone: str = "auto"
    population: int | None = None
    provider: str = "openweathermap"


class GeocodingSearchResponse(BaseModel):
    query: str
    count: int
    results: list[LocationResult]
    cache: CacheMeta


class ReverseGeocodingResponse(BaseModel):
    location: LocationResult
    cache: CacheMeta


class CurrentWeatherMetrics(BaseModel):
    temperature: int | None = None
    temperature_raw: float | None = None
    apparent_temperature: int | None = None
    apparent_temperature_raw: float | None = None
    humidity: int | None = None
    wind_speed: int | None = None
    wind_direction: int | None = None
    wind_direction_label: str | None = None
    wind_gusts: int | None = None
    pressure_msl: int | None = None
    cloud_cover: int | None = None
    precipitation: float | None = None
    visibility_km: float | None = None
    uv_index_max: float | None = None
    uv_index_current: float | None = None
    dew_point: float | None = None
    weather_code: int | None = None
    condition: str
    type: str
    icon: str
    is_day: bool
    high: int | None = None
    low: int | None = None
    sunrise: str | None = None
    sunset: str | None = None
    sunrise_raw: str | None = None
    sunset_raw: str | None = None


class CurrentWeatherResponse(BaseModel):
    latitude: float
    longitude: float
    grid_latitude: float | None = None
    grid_longitude: float | None = None
    elevation_m: float | None = None
    timezone: str
    timezone_abbreviation: str = ""
    timezone_offset_seconds: int | None = None
    api_timestamp: str | None = None
    coordinates: str
    units: dict[str, str]
    current: CurrentWeatherMetrics
    derived: dict[str, Any]
    source: str = "OpenWeatherMap"
    model: str = "weather_2.5"
    cache: CacheMeta


class HourlyEntry(BaseModel):
    time: str
    raw_time: str
    temperature: int | None = None
    apparent_temperature: float | None = None
    humidity: int | None = None
    precipitation: float | None = None
    precipitation_probability: int | None = None
    wind_speed: int | None = None
    wind_direction: int | None = None
    wind_gusts: int | None = None
    visibility_km: float | None = None
    uv_index: float | None = None
    weather_code: int | None = None
    condition: str
    type: str
    icon: str
    is_day: bool


class HourlyForecastResponse(BaseModel):
    latitude: float
    longitude: float
    timezone: str
    timezone_abbreviation: str = ""
    timezone_offset_seconds: int | None = None
    interval: str = "3h"
    hours: list[HourlyEntry]
    derived: dict[str, Any]
    source: str = "OpenWeatherMap"
    cache: CacheMeta


class DailyEntry(BaseModel):
    day: str
    date: str
    raw_date: str
    min_temp: int | None = None
    max_temp: int | None = None
    precipitation_sum: float | None = None
    precipitation_probability_max: int | None = None
    uv_index_max: float | None = None
    wind_speed_max: int | None = None
    sunrise: str | None = None
    sunset: str | None = None
    sunrise_raw: str | None = None
    sunset_raw: str | None = None
    weather_code: int | None = None
    condition: str
    type: str
    icon: str


class ForecastResponse(BaseModel):
    latitude: float
    longitude: float
    timezone: str
    timezone_abbreviation: str = ""
    timezone_offset_seconds: int | None = None
    daily: list[DailyEntry]
    derived: dict[str, Any]
    source: str = "OpenWeatherMap"
    cache: CacheMeta


class AirQualityMetrics(BaseModel):
    owm_aqi: int | None = None
    us_aqi: int | None = None
    european_aqi: int | None = None
    pm2_5: float | None = None
    pm10: float | None = None
    ozone: float | None = None
    nitrogen_dioxide: float | None = None
    carbon_monoxide: float | None = None
    sulphur_dioxide: float | None = None
    ammonia: float | None = None
    dust: float | None = None
    category: str | None = None


class AirQualityResponse(BaseModel):
    latitude: float
    longitude: float
    timezone: str
    api_timestamp: str | None = None
    available: bool
    units: dict[str, str]
    metrics: AirQualityMetrics
    source: str = "OpenWeatherMap Air Pollution"
    cache: CacheMeta


class FavoriteCreate(BaseModel):
    city: str = Field(..., min_length=1, max_length=120)
    country: str = Field(default="", max_length=120)
    admin1: str = Field(default="", max_length=120)
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    timezone: str = Field(default="auto", max_length=64)


class FavoriteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    city: str
    country: str
    admin1: str
    latitude: float
    longitude: float
    timezone: str
    created_at: datetime


class FavoritesListResponse(BaseModel):
    count: int
    items: list[FavoriteOut]


class HistoryEntryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    query: str
    city: str
    country: str
    latitude: float | None
    longitude: float | None
    searched_at: datetime


class HistoryListResponse(BaseModel):
    count: int
    items: list[HistoryEntryOut]
