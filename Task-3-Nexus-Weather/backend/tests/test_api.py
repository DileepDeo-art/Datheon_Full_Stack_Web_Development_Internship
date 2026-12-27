import asyncio

from app.cache import AsyncTTLCache
from app.config import get_settings
from app.services import openweather
from app.services.openweather import ExternalAPIError


SAMPLE_OWM_CURRENT = {
    "coord": {"lon": 77.2148, "lat": 28.6214},
    "weather": [
        {"id": 500, "main": "Rain", "description": "light rain", "icon": "10n"}
    ],
    "main": {
        "temp": 19.2,
        "feels_like": 20.4,
        "temp_min": 18.0,
        "temp_max": 20.5,
        "pressure": 1016,
        "sea_level": 1017,
        "humidity": 85,
    },
    "visibility": 2900,
    "wind": {"speed": 1.5, "deg": 221, "gust": 3.1},
    "rain": {"1h": 0.4},
    "clouds": {"all": 76},
    "dt": 1798374600,  # 2026-12-27 12:30:00 UTC -> 18:00 IST
    "sys": {
        "country": "IN",
        "sunrise": 1798335720,
        "sunset": 1798372920,
    },
    "timezone": 19800,
    "name": "New Delhi",
}


def _build_sample_owm_forecast():
    base_dt = 1798374600  # 2026-12-27 12:30 UTC (18:00 IST)
    items = []
    # 40 3-hour entries = 5 days
    for i in range(40):
        temp = 19.0 - (i % 8) * 0.5 + (i // 8) * 0.6
        items.append(
            {
                "dt": base_dt + i * 10800,
                "main": {
                    "temp": temp,
                    "feels_like": temp - 0.5,
                    "temp_min": temp - 1.0,
                    "temp_max": temp + 1.5,
                    "pressure": 1016,
                    "humidity": 80 - (i % 5) * 3,
                },
                "weather": [
                    {
                        "id": 500 if i % 3 == 0 else 802,
                        "main": "Rain" if i % 3 == 0 else "Clouds",
                        "description": "light rain" if i % 3 == 0 else "scattered clouds",
                        "icon": "10d" if (i % 8) < 4 else "03n",
                    }
                ],
                "clouds": {"all": 70},
                "wind": {"speed": 2.2, "deg": 220, "gust": 4.0},
                "visibility": 5000,
                "pop": 0.6 if i % 3 == 0 else 0.1,
                "rain": {"3h": 0.8} if i % 3 == 0 else {},
                "sys": {"pod": "d" if (i % 8) < 4 else "n"},
                "dt_txt": f"slot-{i}",
            }
        )
    return {
        "cod": "200",
        "cnt": len(items),
        "list": items,
        "city": {
            "name": "New Delhi",
            "coord": {"lat": 28.6214, "lon": 77.2148},
            "country": "IN",
            "timezone": 19800,
            "sunrise": 1798335720,
            "sunset": 1798372920,
        },
    }


SAMPLE_OWM_AQI = {
    "coord": {"lon": 77.2148, "lat": 28.6214},
    "list": [
        {
            "main": {"aqi": 4},
            "components": {
                "co": 640.0,
                "no": 12.1,
                "no2": 28.5,
                "o3": 32.0,
                "so2": 9.2,
                "pm2_5": 52.3,
                "pm10": 98.1,
                "nh3": 4.5,
            },
            "dt": 1798374600,
        }
    ],
}


def _set_test_key(monkeypatch):
    monkeypatch.setattr(get_settings(), "openweather_api_key", "test_fake_key_not_real")


def test_health_and_system_status(client, monkeypatch):
    _set_test_key(monkeypatch)
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    s = client.get("/api/system/status")
    assert s.status_code == 200
    body = s.json()
    assert body["database"]["connected"] is True
    assert body["status"] == "ok"
    assert "cache" in body
    assert "openweathermap" in body["providers"]["current_weather"]["url"]
    assert body["providers"]["current_weather"]["api_key_configured"] is True
    # Ensure secret key value itself is never leaked in status response
    assert "test_fake_key_not_real" not in str(body)


def test_missing_api_key_returns_503(client, monkeypatch):
    monkeypatch.setattr(get_settings(), "openweather_api_key", "")
    res = client.get("/api/weather/current", params={"lat": 28.62, "lon": 77.21})
    assert res.status_code == 503
    assert res.json()["error"]["code"] == "MISSING_API_KEY"


def test_geocoding_search_and_reverse(client, monkeypatch):
    _set_test_key(monkeypatch)

    async def mock_fetch_json(url, params, client=None):
        assert params["appid"] == "test_fake_key_not_real"
        if "/geo/1.0/direct" in url:
            return [
                {
                    "name": "New Delhi",
                    "lat": 28.6138954,
                    "lon": 77.2090057,
                    "country": "IN",
                    "state": "Delhi",
                },
                {
                    "name": "New Delhi",
                    "lat": 28.6138954,
                    "lon": 77.2090057,
                    "country": "IN",
                    "state": "Delhi",
                },
            ]
        return [
            {
                "name": "New Delhi",
                "lat": 28.62,
                "lon": 77.21,
                "country": "IN",
                "state": "Delhi",
            }
        ]

    monkeypatch.setattr(openweather, "fetch_json", mock_fetch_json)

    res = client.get(
        "/api/geocoding/search",
        params={"q": "New Delhi", "record_history": "true"},
        headers={"X-User-Id": "test_user_1234"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["count"] == 1  # deduplicated
    assert data["results"][0]["city"] == "New Delhi"
    assert data["results"][0]["country_code"] == "IN"
    assert data["results"][0]["provider"] == "openweathermap"
    assert data["cache"]["status"] == "miss"
    assert data["cache"]["is_live"] is True

    # Second call hits cache
    res2 = client.get("/api/geocoding/search", params={"q": "New Delhi"})
    assert res2.json()["cache"]["status"] == "hit"
    assert res2.json()["cache"]["is_live"] is False

    # History recorded
    hist = client.get("/api/history", headers={"X-User-Id": "test_user_1234"})
    assert hist.status_code == 200
    assert hist.json()["count"] == 1

    # Reverse geocoding
    rev = client.get("/api/geocoding/reverse", params={"lat": 28.62, "lon": 77.21})
    assert rev.status_code == 200
    assert rev.json()["location"]["city"] == "New Delhi"


def test_weather_current_hourly_daily_and_shared_forecast_cache(client, monkeypatch):
    _set_test_key(monkeypatch)
    calls = {"weather": 0, "forecast": 0}
    sample_fc = _build_sample_owm_forecast()

    async def mock_fetch_json(url, params, client=None):
        assert params["units"] == "metric"
        assert params["appid"] == "test_fake_key_not_real"
        if "/data/2.5/weather" in url:
            calls["weather"] += 1
            return SAMPLE_OWM_CURRENT
        calls["forecast"] += 1
        return sample_fc

    monkeypatch.setattr(openweather, "fetch_json", mock_fetch_json)

    cur = client.get("/api/weather/current", params={"lat": 28.62137, "lon": 77.2148})
    assert cur.status_code == 200
    body = cur.json()
    assert body["source"] == "OpenWeatherMap"
    assert body["current"]["temperature"] == 19
    assert body["current"]["apparent_temperature"] == 20
    assert body["current"]["humidity"] == 85
    assert body["current"]["wind_speed"] == 5  # 1.5 m/s * 3.6 = 5.4 -> 5 km/h
    assert body["current"]["wind_direction_label"] == "SW"
    assert body["current"]["visibility_km"] == 2.9
    assert body["current"]["pressure_msl"] == 1017
    assert body["current"]["condition"] == "Light Rain"
    assert body["current"]["uv_index_max"] is None  # not fabricated
    assert body["current"]["dew_point"] is None  # not fabricated
    assert body["derived"]["is_derived"] is True
    assert body["timezone"] == "+05:30"
    assert body["cache"]["status"] == "miss"

    # Second /current hits cache (no extra upstream calls)
    cur2 = client.get("/api/weather/current", params={"lat": 28.62137, "lon": 77.2148})
    assert cur2.json()["cache"]["status"] == "hit"
    assert cur2.json()["cache"]["is_live"] is False
    assert calls["weather"] == 1

    # /hourly and /forecast reuse the SAME cached forecast bundle!
    hr = client.get("/api/weather/hourly", params={"lat": 28.62137, "lon": 77.2148, "hours": 12})
    assert hr.status_code == 200
    assert hr.json()["interval"] == "3h"
    assert len(hr.json()["hours"]) == 12
    assert hr.json()["cache"]["status"] == "hit"

    dy = client.get("/api/weather/forecast", params={"lat": 28.62137, "lon": 77.2148, "days": 5})
    assert dy.status_code == 200
    assert len(dy.json()["daily"]) == 5
    assert dy.json()["cache"]["status"] == "hit"
    assert calls["forecast"] == 1


def test_air_quality_mapping(client, monkeypatch):
    _set_test_key(monkeypatch)

    async def mock_fetch_json(url, params, client=None):
        assert "/data/2.5/air_pollution" in url
        return SAMPLE_OWM_AQI

    monkeypatch.setattr(openweather, "fetch_json", mock_fetch_json)

    res = client.get("/api/air-quality", params={"lat": 28.62, "lon": 77.21})
    assert res.status_code == 200
    data = res.json()
    assert data["source"] == "OpenWeatherMap Air Pollution"
    assert data["available"] is True
    assert data["metrics"]["owm_aqi"] == 4
    assert data["metrics"]["category"] == "Poor"
    assert data["metrics"]["us_aqi"] is None  # not fabricated
    assert data["metrics"]["pm2_5"] == 52.3
    assert data["metrics"]["ammonia"] == 4.5


def test_invalid_coordinates_and_short_query(client):
    assert client.get("/api/weather/current", params={"lat": 999, "lon": 0}).status_code == 422
    assert client.get("/api/weather/forecast", params={"lat": 0, "lon": -200}).status_code == 422
    assert client.get("/api/geocoding/search", params={"q": "a"}).status_code == 422


def test_unauthorized_rate_limit_timeout_and_stale_fallback(client, monkeypatch):
    _set_test_key(monkeypatch)

    async def ok_fetch(url, params, client=None):
        if "/data/2.5/weather" in url:
            return SAMPLE_OWM_CURRENT
        return _build_sample_owm_forecast()

    async def unauth_fetch(url, params, client=None):
        raise ExternalAPIError(
            "OpenWeatherMap API key is invalid or unauthorized. Please verify OPENWEATHER_API_KEY.",
            code="INVALID_API_KEY",
            status_code=502,
        )

    async def rate_fetch(url, params, client=None):
        raise ExternalAPIError(
            "OpenWeatherMap API quota or rate limit reached. Please retry shortly.",
            code="RATE_LIMIT",
            status_code=429,
        )

    async def timeout_fetch(url, params, client=None):
        raise ExternalAPIError("OpenWeatherMap request timed out.", code="TIMEOUT", status_code=504)

    monkeypatch.setattr(openweather, "fetch_json", ok_fetch)
    first = client.get("/api/weather/current", params={"lat": 10.0, "lon": 20.0})
    assert first.status_code == 200

    # Force refresh while upstream times out -> stale cache served truthfully
    monkeypatch.setattr(openweather, "fetch_json", timeout_fetch)
    stale = client.get("/api/weather/current", params={"lat": 10.0, "lon": 20.0, "refresh": "true"})
    assert stale.status_code == 200
    assert stale.json()["cache"]["status"] == "stale"
    assert stale.json()["cache"]["is_stale"] is True
    assert stale.json()["cache"]["is_live"] is False

    # Uncached coords return exact upstream error codes
    fail_timeout = client.get("/api/weather/current", params={"lat": 51.5, "lon": -0.1})
    assert fail_timeout.status_code == 504
    assert fail_timeout.json()["error"]["code"] == "TIMEOUT"

    monkeypatch.setattr(openweather, "fetch_json", unauth_fetch)
    fail_auth = client.get("/api/weather/current", params={"lat": 48.8, "lon": 2.3})
    assert fail_auth.status_code == 502
    assert fail_auth.json()["error"]["code"] == "INVALID_API_KEY"

    monkeypatch.setattr(openweather, "fetch_json", rate_fetch)
    fail_rate = client.get("/api/weather/current", params={"lat": 35.6, "lon": 139.6})
    assert fail_rate.status_code == 429
    assert fail_rate.json()["error"]["code"] == "RATE_LIMIT"


def test_favorites_and_history_crud_and_isolation(client):
    u1 = {"X-User-Id": "anon_user_alpha"}
    u2 = {"X-User-Id": "anon_user_bravo"}

    assert client.get("/api/favorites").status_code == 400
    assert client.get("/api/favorites", headers={"X-User-Id": "bad!"}).status_code == 400

    created = client.post(
        "/api/favorites",
        json={"city": "Tokyo", "country": "JP", "latitude": 35.6895, "longitude": 139.69171},
        headers=u1,
    )
    assert created.status_code == 201
    fav_id = created.json()["id"]

    dup = client.post(
        "/api/favorites",
        json={"city": "Tokyo", "country": "JP", "latitude": 35.6895, "longitude": 139.69171},
        headers=u1,
    )
    assert dup.json()["id"] == fav_id

    assert client.get("/api/favorites", headers=u2).json()["count"] == 0
    assert client.delete(f"/api/favorites/{fav_id}", headers=u2).status_code == 404

    assert client.delete(f"/api/favorites/{fav_id}", headers=u1).status_code == 204
    assert client.get("/api/favorites", headers=u1).json()["count"] == 0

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
