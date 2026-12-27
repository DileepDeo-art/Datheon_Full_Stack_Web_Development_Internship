import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.mark.live
def test_live_open_meteo_pipeline():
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

        aqi = client.get("/api/air-quality", params={"lat": lat, "lon": lon})
        assert aqi.status_code == 200
        assert "metrics" in aqi.json()
