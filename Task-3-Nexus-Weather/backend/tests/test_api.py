import asyncio

from app.cache import AsyncTTLCache
from app.services import open_meteo
from app.services.open_meteo import ExternalAPIError


SAMPLE_FORECAST = {
    "latitude": 28.64,
    "longitude": 77.17,
    "elevation": 217,
    "timezone": "Asia/Kolkata",
    "timezone_abbreviation": "GMT+5:30",
    "current_units": {
        "temperature_2m": "°C",
        "wind_speed_10m": "km/h",
        "pressure_msl": "hPa",
        "precipitation": "mm",
    },
    "current": {
        "time": "2026-12-27T18:00",
        "temperature_2m": 19.2,
        "apparent_temperature": 20.7,
        "relative_humidity_2m": 85,
        "is_day": 0,
        "weather_code": 51,
        "pressure_msl": 1016.6,
        "wind_speed_10m": 5.4,
        "wind_direction_10m": 221,
        "wind_gusts_10m": 11.2,
        "cloud_cover": 76,
        "precipitation": 0.2,
        "dew_point_2m": 16.1,
    },
    "hourly": {
        "time": [f"2026-12-27T{h:02d}:00" for h in range(18, 24)]
        + [f"2026-12-28T{h:02d}:00" for h in range(0, 6)],
        "temperature_2m": [19, 18, 18, 17, 17, 17, 16, 16, 16, 16, 15, 15],
        "apparent_temperature": [20, 19, 18, 17, 17, 16, 16, 16, 15, 15, 14, 14],
        "relative_humidity_2m": [85, 86, 88, 89, 90, 90, 91, 92, 92, 92, 93, 93],
        "precipitation": [0.2] * 12,
        "precipitation_probability": [76, 84, 90, 93, 92, 92, 91, 90, 90, 94, 98, 98],
        "weather_code": [51] * 12,
        "visibility": [2900] * 12,
        "uv_index": [0.0] * 12,
        "wind_speed_10m": [5] * 12,
        "wind_direction_10m": [221] * 12,
        "wind_gusts_10m": [10] * 12,
        "is_day": [0] * 12,
    },
    "daily": {
        "time": [f"2026-12-{d:02d}" for d in range(27, 32)],
        "weather_code": [51, 95, 3, 3, 0],
        "temperature_2m_max": [23, 20, 17, 17, 18],
        "temperature_2m_min": [15, 13, 8, 6, 7],
        "precipitation_sum": [1.2, 6.5, 0.0, 0.0, 0.0],
        "precipitation_probability_max": [93, 98, 29, 0, 0],
        "sunrise": [f"2026-12-{d:02d}T07:12" for d in range(27, 32)],
        "sunset": [f"2026-12-{d:02d}T17:32" for d in range(27, 32)],
        "uv_index_max": [3.7, 3.1, 4.0, 4.2, 4.5],
        "wind_speed_10m_max": [12, 18, 10, 9, 8],
    },
}

SAMPLE_AQI = {
    "timezone": "Asia/Kolkata",
    "current_units": {"pm2_5": "μg/m³", "pm10": "μg/m³"},
    "current": {
        "time": "2026-12-27T18:00",
        "us_aqi": 142,
        "european_aqi": 84,
        "pm2_5": 52.3,
        "pm10": 98.1,
        "ozone": 32.0,
        "nitrogen_dioxide": 28.5,
        "carbon_monoxide": 640.0,
        "sulphur_dioxide": 9.2,
        "ammonia": None,
        "dust": 12.0,
    },
}


def test_health_and_system_status(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    s = client.get("/api/system/status")
    assert s.status_code == 200
    body = s.json()
    assert body["database"]["connected"] is True
    assert "cache" in body
    assert body["defaults"]["city"] == "New Delhi"


def test_geocoding_search_and_reverse(client, monkeypatch):
    async def mock_fetch_json(url, params, client=None):
        if "geocoding" in url:
            return {
                "results": [
                    {
                        "id": 1261481,
                        "name": "New Delhi",
                        "country": "India",
                        "country_code": "IN",
                        "admin1": "Delhi",
                        "latitude": 28.62137,
                        "longitude": 77.2148,
                        "timezone": "Asia/Kolkata",
                        "population": 1000000,
                    }
                ]
            }
        return {
            "address": {
                "city": "New Delhi",
                "state": "Delhi",
                "country": "India",
                "country_code": "in",
            }
        }

    monkeypatch.setattr(open_meteo, "fetch_json", mock_fetch_json)

    res = client.get("/api/geocoding/search", params={"q": "New Delhi", "record_history": "true"}, headers={"X-User-Id": "test_user_1234"})
    assert res.status_code == 200
    data = res.json()
    assert data["count"] == 1
    assert data["results"][0]["city"] == "New Delhi"
    assert data["cache"]["status"] == "miss"
    assert data["cache"]["is_live"] is True

    # Second call hits cache
    res2 = client.get("/api/geocoding/search", params={"q": "New Delhi"})
    assert res2.json()["cache"]["status"] == "hit"
    assert res2.json()["cache"]["is_live"] is False

    # History recorded for user
    hist = client.get("/api/history", headers={"X-User-Id": "test_user_1234"})
    assert hist.status_code == 200
    assert hist.json()["count"] == 1

    # Reverse geocoding
    rev = client.get("/api/geocoding/reverse", params={"lat": 28.62, "lon": 77.21})
    assert rev.status_code == 200
    assert rev.json()["location"]["city"] == "New Delhi"


def test_weather_current_hourly_daily_and_cache(client, monkeypatch):
    calls = {"n": 0}

    async def mock_fetch_json(url, params, client=None):
        calls["n"] += 1
        return SAMPLE_FORECAST

    monkeypatch.setattr(open_meteo, "fetch_json", mock_fetch_json)

    cur = client.get("/api/weather/current", params={"lat": 28.62137, "lon": 77.2148})
    assert cur.status_code == 200
    body = cur.json()
    assert body["current"]["temperature"] == 19
    assert body["current"]["apparent_temperature"] == 21
    assert body["current"]["wind_direction_label"] == "SW"
    assert body["current"]["visibility_km"] == 2.9
    assert body["derived"]["is_derived"] is True
    assert body["cache"]["status"] == "miss"

    # Second call served from cache
    cur2 = client.get("/api/weather/current", params={"lat": 28.62137, "lon": 77.2148})
    assert cur2.json()["cache"]["status"] == "hit"
    assert cur2.json()["cache"]["is_live"] is False
    assert calls["n"] == 1

    # Hourly
    hr = client.get("/api/weather/hourly", params={"lat": 28.62137, "lon": 77.2148, "hours": 12})
    assert hr.status_code == 200
    assert len(hr.json()["hours"]) == 12
    assert hr.json()["derived"]["temperature_trend"] == "cooling"

    # Daily
    dy = client.get("/api/weather/forecast", params={"lat": 28.62137, "lon": 77.2148, "days": 5})
    assert dy.status_code == 200
    assert len(dy.json()["daily"]) == 5
    assert dy.json()["daily"][0]["max_temp"] == 23


def test_air_quality_and_missing_fields(client, monkeypatch):
    async def mock_fetch_json(url, params, client=None):
        return SAMPLE_AQI

    monkeypatch.setattr(open_meteo, "fetch_json", mock_fetch_json)

    res = client.get("/api/air-quality", params={"lat": 28.62, "lon": 77.21})
    assert res.status_code == 200
    data = res.json()
    assert data["available"] is True
    assert data["metrics"]["us_aqi"] == 142
    assert data["metrics"]["category"] == "Sensitive Groups"
    assert data["metrics"]["ammonia"] is None


def test_invalid_coordinates_and_short_query(client):
    assert client.get("/api/weather/current", params={"lat": 999, "lon": 0}).status_code == 422
    assert client.get("/api/weather/forecast", params={"lat": 0, "lon": -200}).status_code == 422
    assert client.get("/api/geocoding/search", params={"q": "a"}).status_code == 422


def test_upstream_timeout_and_stale_fallback(client, monkeypatch):
    async def ok_fetch(url, params, client=None):
        return SAMPLE_FORECAST

    async def timeout_fetch(url, params, client=None):
        raise ExternalAPIError("Upstream weather request timed out.", code="TIMEOUT", status_code=504)

    monkeypatch.setattr(open_meteo, "fetch_json", ok_fetch)
    first = client.get("/api/weather/current", params={"lat": 10.0, "lon": 20.0})
    assert first.status_code == 200

    # Force refresh while upstream times out -> stale cache served truthfully
    monkeypatch.setattr(open_meteo, "fetch_json", timeout_fetch)
    stale = client.get("/api/weather/current", params={"lat": 10.0, "lon": 20.0, "refresh": "true"})
    assert stale.status_code == 200
    assert stale.json()["cache"]["status"] == "stale"
    assert stale.json()["cache"]["is_stale"] is True
    assert stale.json()["cache"]["is_live"] is False

    # Uncached coords return 504 TIMEOUT cleanly
    fail = client.get("/api/weather/current", params={"lat": 51.5, "lon": -0.1})
    assert fail.status_code == 504
    assert fail.json()["error"]["code"] == "TIMEOUT"


def test_favorites_and_history_crud_and_isolation(client):
    u1 = {"X-User-Id": "anon_user_alpha"}
    u2 = {"X-User-Id": "anon_user_bravo"}

    assert client.get("/api/favorites").status_code == 400
    assert client.get("/api/favorites", headers={"X-User-Id": "bad!"}).status_code == 400

    created = client.post(
        "/api/favorites",
        json={"city": "Tokyo", "country": "Japan", "latitude": 35.6895, "longitude": 139.69171},
        headers=u1,
    )
    assert created.status_code == 201
    fav_id = created.json()["id"]

    # Duplicate post returns existing record idempotently
    dup = client.post(
        "/api/favorites",
        json={"city": "Tokyo", "country": "Japan", "latitude": 35.6895, "longitude": 139.69171},
        headers=u1,
    )
    assert dup.json()["id"] == fav_id

    # User 2 cannot see or delete user 1's favorites
    assert client.get("/api/favorites", headers=u2).json()["count"] == 0
    assert client.delete(f"/api/favorites/{fav_id}", headers=u2).status_code == 404

    # User 1 can delete
    assert client.delete(f"/api/favorites/{fav_id}", headers=u1).status_code == 204
    assert client.get("/api/favorites", headers=u1).json()["count"] == 0

    # History clear
    assert client.delete("/api/history", headers=u1).status_code == 204


def test_cache_single_flight_coalescing():
    async def run():
        c = AsyncTTLCache()
        calls = 0

        async def slow_fetch():
            nonlocal calls
            calls += 1
            await asyncio.sleep(0.05)
            return {"ok": True}

        results = await asyncio.gather(
            c.get_or_fetch("k", 60, slow_fetch),
            c.get_or_fetch("k", 60, slow_fetch),
            c.get_or_fetch("k", 60, slow_fetch),
        )
        assert calls == 1
        statuses = sorted(r.status for r in results)
        assert statuses == ["hit", "hit", "miss"]

    asyncio.run(run())
