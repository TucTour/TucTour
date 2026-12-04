import io
import json
import urllib.request
from http.client import IncompleteRead
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.core.ratelimit import RateLimiter
from app.main import app
from app.routes import interpret

pytestmark = pytest.mark.unit
PHRASE = {"text": "quero praia em julho com 4 mil"}


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(interpret, "limiter", RateLimiter(limit=50))
    monkeypatch.setattr(settings, "llm_api_key", "test-key")
    return TestClient(app)


def model_says(monkeypatch: pytest.MonkeyPatch, content: str) -> list[urllib.request.Request]:
    sent: list[urllib.request.Request] = []

    def fake(request: urllib.request.Request, timeout: float) -> io.BytesIO:
        sent.append(request)
        return io.BytesIO(json.dumps({"choices": [{"message": {"content": content}}]}).encode())

    monkeypatch.setattr("urllib.request.urlopen", fake)
    return sent


def test_phrase_becomes_preferences(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    sent = model_says(monkeypatch, '{"vibes": ["praia"], "month": 6, "budget": 4000, "days": null}')
    got: dict[str, Any] = client.post("/v1/interpret", json=PHRASE).json()["preferences"]
    assert (got["vibes"], got["month"], got["budget"], got["days"]) == (["praia"], 6, 4000, None)
    assert sent[0].get_header("Authorization") == "Bearer test-key"


def test_places_made_up_by_the_model_are_dropped(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    model_says(monkeypatch, '{"destination": "atlantida", "month": 6}')
    res = client.post("/v1/interpret", json=PHRASE)
    assert "atlantida" not in res.text
    assert res.json()["preferences"]["month"] == 6


@pytest.mark.parametrize(
    "content",
    ["not json", "[1]", "{}", '{"destination": "x"}', '{"month": 99}', '{"vibes": ["lua"]}'],
)
def test_unusable_answer_falls_back(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, content: str
) -> None:
    model_says(monkeypatch, content)
    res = client.post("/v1/interpret", json=PHRASE)
    assert (res.status_code, res.json()) == (200, {"preferences": None})


@pytest.mark.parametrize("failure", [TimeoutError(), OSError("429 quota"), IncompleteRead(b"")])
def test_slow_or_out_of_quota_model_falls_back(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, failure: Exception
) -> None:
    def boom(request: urllib.request.Request, timeout: float) -> io.BytesIO:
        raise failure

    monkeypatch.setattr("urllib.request.urlopen", boom)
    assert client.post("/v1/interpret", json=PHRASE).json() == {"preferences": None}


def test_without_a_key_nothing_is_sent(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "llm_api_key", "")
    sent = model_says(monkeypatch, '{"month": 6}')
    assert client.post("/v1/interpret", json=PHRASE).json() == {"preferences": None}
    assert sent == []


def test_input_limits_and_rate_limit(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    assert client.post("/v1/interpret", json={"text": "x" * 301}).status_code == 422
    assert client.post("/v1/interpret", json={"text": "x" * 3000}).status_code == 413
    monkeypatch.setattr(interpret, "limiter", RateLimiter(limit=1))
    model_says(monkeypatch, '{"month": 6}')
    codes = [client.post("/v1/interpret", json=PHRASE).status_code for _ in range(2)]
    assert codes == [200, 429]
