import pytest
from fastapi.testclient import TestClient

from app.config import get_settings
from app.main import app


@pytest.mark.live
def test_live_openweathermap_pipeline():
    if not get_settings().openweather_api_key.strip():
        pytest.skip("OPENWEATHER_API_KEY is not configured in the environment.")

    with TestClient(app) as client:
        geo = client.get("/api/geocoding/search", params={"q": "London", "count": 3})
        assert geo.status_code == 200
        results = geo.json()["results"]
        assert len(results) >= 1
        lat = results[0]["latitude"]
        lon = results[0]["longitude"]

        cur = client.get("/api/weather/current", params={"lat": lat, "lon": lon})
        assert cur.status_code == 200
        assert isinstance(cur.json()["current"]["temperature"], int)

        fc = client.get("/api/weather/forecast", params={"lat": lat, "lon": lon, "days": 5})
        assert fc.status_code == 200
        assert len(fc.json()["daily"]) >= 1

        aqi = client.get("/api/air-quality", params={"lat": lat, "lon": lon})
        assert aqi.status_code == 200
        assert "metrics" in aqi.json()
