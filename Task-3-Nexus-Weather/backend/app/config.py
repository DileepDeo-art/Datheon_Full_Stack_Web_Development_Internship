from functools import lru_cache
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    environment: str = "development"
    app_name: str = "NEXUS WEATHER — OMEGA X API"
    app_version: str = "1.1.0"

    database_url: str = "sqlite:///./nexus_weather.db"
    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:4173,http://127.0.0.1:4173"
    )

    # OpenWeatherMap API key — NEVER hardcode or commit a real key
    openweather_api_key: str = ""

    openweather_current_url: str = "https://api.openweathermap.org/data/2.5/weather"
    openweather_forecast_url: str = "https://api.openweathermap.org/data/2.5/forecast"
    openweather_geocoding_url: str = "https://api.openweathermap.org/geo/1.0/direct"
    openweather_reverse_geocoding_url: str = "https://api.openweathermap.org/geo/1.0/reverse"
    openweather_air_pollution_url: str = "https://api.openweathermap.org/data/2.5/air_pollution"
    http_timeout_seconds: float = 12.0

    cache_ttl_current: int = 300
    cache_ttl_hourly: int = 900
    cache_ttl_daily: int = 1800
    cache_ttl_geocoding: int = 86400
    cache_ttl_air_quality: int = 900

    rate_limit_requests: int = 120
    rate_limit_window_seconds: int = 60

    default_city: str = "New Delhi"
    default_country: str = "India"
    default_latitude: float = 28.62137
    default_longitude: float = 77.2148
    default_timezone: str = "Asia/Kolkata"

    @field_validator("database_url")
    @classmethod
    def normalize_postgres_url(cls, value: str) -> str:
        # Render / Neon / Heroku legacy postgres:// -> postgresql+psycopg://
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+psycopg://", 1)
        if value.startswith("postgresql://"):
            return value.replace("postgresql://", "postgresql+psycopg://", 1)
        return value

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
