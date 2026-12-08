import io
import json
import urllib.request
from http.client import IncompleteRead
from typing import Any, get_args

import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.core.ratelimit import RateLimiter
from app.ingest.osm import RULES
from app.main import app
from app.routes import interpret
from app.schemas.preferences import PlaceCategory

pytestmark = pytest.mark.unit
PHRASE = {"text": "quero praia em julho com 4 mil"}
BY_THE_WORDS = {"budget": 4000, "month": 6, "vibes": ["praia"], "categories": ["beach"]}


def said(body: dict[str, Any]) -> dict[str, Any]:
    return {k: v for k, v in body["preferences"].items() if v is not None}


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
    got: dict[str, Any] = client.post("/interpretations", json=PHRASE).json()["preferences"]
    assert (got["vibes"], got["month"], got["budget"], got["days"]) == (["praia"], 6, 4000, None)
    assert sent[0].get_header("Authorization") == "Bearer test-key"


def test_outing_filters_pass_through(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    said = {"categories": ["waterfall"], "when": "today", "radius_km": 50, "hours": 3}
    said |= {"price": "free", "children": True, "accessible": True}
    model_says(monkeypatch, json.dumps(said))
    got: dict[str, Any] = client.post("/interpretations", json=PHRASE).json()["preferences"]
    assert {key: got[key] for key in said} == said
    assert (got["budget"], got["month"], got["vibes"]) == (None, None, None)  # not said


def test_categories_match_what_the_import_writes() -> None:
    written = {category for _, _, category in RULES} | {"square"}  # parks named "Praça"
    assert set(get_args(PlaceCategory)) == written


def test_places_made_up_by_the_model_are_dropped(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    model_says(monkeypatch, '{"destination": "atlantida", "month": 6}')
    res = client.post("/interpretations", json=PHRASE)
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
    res = client.post("/interpretations", json=PHRASE)
    assert (res.status_code, said(res.json())) == (200, BY_THE_WORDS)


@pytest.mark.parametrize("failure", [TimeoutError(), OSError("429 quota"), IncompleteRead(b"")])
def test_slow_or_out_of_quota_model_falls_back(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, failure: Exception
) -> None:
    def boom(request: urllib.request.Request, timeout: float) -> io.BytesIO:
        raise failure

    monkeypatch.setattr("urllib.request.urlopen", boom)
    assert said(client.post("/interpretations", json=PHRASE).json()) == BY_THE_WORDS


def test_without_a_key_nothing_is_sent(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "llm_api_key", "")
    sent = model_says(monkeypatch, '{"month": 6}')
    assert said(client.post("/interpretations", json=PHRASE).json()) == BY_THE_WORDS
    assert sent == []


def test_input_limits_and_rate_limit(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    assert client.post("/interpretations", json={"text": "x" * 301}).status_code == 422
    assert client.post("/interpretations", json={"text": "x" * 3000}).status_code == 413
    monkeypatch.setattr(interpret, "limiter", RateLimiter(limit=1))
    model_says(monkeypatch, '{"month": 6}')
    codes = [client.post("/interpretations", json=PHRASE).status_code for _ in range(2)]
    assert codes == [200, 429]


@pytest.mark.parametrize(
    ("text", "read"),
    [("r$ 50 na praia", {"vibes": ["praia"], "categories": ["beach"]}), ("oi", None)],
)
def test_the_words_leave_out_what_is_out_of_range(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, text: str, read: dict[str, Any] | None
) -> None:
    monkeypatch.setattr(settings, "llm_api_key", "")
    body = client.post("/interpretations", json={"text": text}).json()
    assert (said(body) if body["preferences"] else None) == read
