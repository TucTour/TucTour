import io
import json
import urllib.request
from http.client import IncompleteRead
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.core.cidades import CIDADE_SLUGS
from app.core.config import settings
from app.main import app
from app.services import weather

pytestmark = pytest.mark.unit
client = TestClient(app)
COAST, INLAND = "joao-pessoa-pb", "bonito-ms"


class Source:
    """Fake Open-Meteo that records every outgoing request."""

    def __init__(self) -> None:
        self.urls: list[str] = []
        self.down = False
        self.marine_down = False
        self.error: Exception = TimeoutError()

    def __call__(self, request: urllib.request.Request, timeout: float) -> io.BytesIO:
        url = request.full_url
        self.urls.append(url)
        if self.down or (self.marine_down and "marine" in url):
            raise self.error
        daily: dict[str, Any] = {"time": ["2027-01-10"]}
        if "marine" in url:
            daily["wave_height_max"] = [1.25]
        else:
            daily |= {"weather_code": [0], "temperature_2m_max": [30.4]}
        return io.BytesIO(json.dumps({"daily": daily}).encode())


@pytest.fixture
def source(monkeypatch: pytest.MonkeyPatch) -> Source:
    fake = Source()
    monkeypatch.setattr(weather, "_cache", {})
    monkeypatch.setattr("urllib.request.urlopen", fake)
    monkeypatch.setattr(settings, "open_meteo_api_key", "")
    return fake


def test_every_known_city_has_coordinates() -> None:
    assert set(weather.CITIES) == CIDADE_SLUGS


def test_coastal_city_gets_waves(source: Source) -> None:
    day = client.get(f"/forecasts/{COAST}").json()["days"][0]
    assert (day["tempMaxC"], day["weatherLabel"], day["waveHeightMaxM"]) == (30, "Céu limpo", 1.25)
    assert len(source.urls) == 2


def test_inland_city_does_not_ask_for_waves(source: Source) -> None:
    assert client.get(f"/forecasts/{INLAND}").json()["days"][0]["waveHeightMaxM"] is None
    assert len(source.urls) == 1


def test_second_call_within_the_ttl_stays_inside(source: Source) -> None:
    client.get(f"/forecasts/{INLAND}")
    client.get(f"/forecasts/{INLAND}")
    assert len(source.urls) == 1


def test_source_failure_serves_the_old_answer_as_stale(
    source: Source, monkeypatch: pytest.MonkeyPatch
) -> None:
    assert client.get(f"/forecasts/{INLAND}").json()["stale"] is False
    monkeypatch.setattr(settings, "weather_ttl_s", 0)
    source.down = True
    res = client.get(f"/forecasts/{INLAND}")
    assert (res.status_code, res.json()["stale"]) == (200, True)


def test_failure_with_nothing_cached_is_503(source: Source) -> None:
    source.down = True
    assert client.get(f"/forecasts/{INLAND}").status_code == 503


def test_cut_off_response_is_a_source_failure(source: Source) -> None:
    source.down, source.error = True, IncompleteRead(b"")
    assert client.get(f"/forecasts/{INLAND}").status_code == 503


def test_waves_failing_keeps_the_weather(source: Source) -> None:
    source.marine_down = True
    res = client.get(f"/forecasts/{COAST}")
    assert (res.status_code, res.json()["days"][0]["waveHeightMaxM"]) == (200, None)


def test_commercial_key_uses_the_customer_host(
    source: Source, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(settings, "open_meteo_api_key", "k")
    client.get(f"/forecasts/{INLAND}")
    assert source.urls[0].startswith("https://customer-api.open-meteo.com/")
    assert "apikey=k" in source.urls[0]


def test_a_destination_id_forecasts_at_the_known_city_next_to_it(source: Source) -> None:
    assert client.get("/forecasts/gramado").status_code == 200
    assert "latitude=-29.3746" in source.urls[0]  # the city spot, not the destination's own point


def test_a_destination_far_from_every_city_uses_its_own_coordinates(source: Source) -> None:
    assert client.get("/forecasts/tiradentes").status_code == 200
    assert "latitude=-21.1100" in source.urls[0]
    assert len(source.urls) == 1  # no coast flag: no waves asked


def test_a_destination_on_the_coast_gets_waves_from_the_city_beside_it(source: Source) -> None:
    assert client.get("/forecasts/milagres").json()["days"][0]["waveHeightMaxM"] == 1.25


def test_unknown_city_is_404(source: Source) -> None:
    assert client.get("/forecasts/atlantida").status_code == 404
    assert source.urls == []
