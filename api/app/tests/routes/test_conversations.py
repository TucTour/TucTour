import json
import logging
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.core.ratelimit import RateLimiter
from app.main import app
from app.routes import conversations

client = TestClient(app)
GOLDEN = json.loads(
    (Path(__file__).parents[1] / "data" / "conversation_golden.json").read_text(encoding="utf-8")
)
CONTEXT: dict[str, Any] = GOLDEN["turns"][0]["request"]["context"]


@pytest.fixture(autouse=True)
def _no_rate_limit(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(conversations, "limiter", RateLimiter(limit=10_000))


def comparable(value: Any) -> Any:
    """Absent and null are the same; the web also tagged each message with its sender."""
    if isinstance(value, dict):
        return {k: comparable(v) for k, v in value.items() if v is not None and k != "from"}
    return [comparable(v) for v in value] if isinstance(value, list) else value


def reply(**body: Any) -> Any:
    return client.post("/conversations/replies", json={"context": CONTEXT, **body})


def test_same_replies_as_the_web_code_it_replaced() -> None:
    for turn in GOLDEN["turns"]:
        res = client.post("/conversations/replies", json=turn["request"])
        assert res.status_code == 200, (turn["request"], res.text)
        assert comparable(res.json()) == comparable(turn["response"]), turn["request"]


def test_stale_ids_in_the_context_are_forgotten() -> None:
    context = {**CONTEXT, "current": "atlantis", "seen": ["atlantis"]}
    res = client.post("/conversations/replies", json={"context": context, "text": "praia"})
    assert res.status_code == 200
    assert res.json()["context"]["seen"] == [res.json()["context"]["current"]]


@pytest.mark.parametrize(
    ("body", "status"),
    [
        ({}, 422),
        ({"text": "oi", "about": {"destination": "bonito"}}, 422),
        ({"text": "x" * 301}, 422),
        ({"text": "x" * 5000}, 413),
        ({"about": {"destination": "atlantis"}}, 404),
    ],
)
def test_rejects_bad_requests(body: dict[str, Any], status: int) -> None:
    assert reply(**body).status_code == status


def test_unknown_origin() -> None:
    context = {**CONTEXT, "prefs": {**CONTEXT["prefs"], "origin": "atlantis"}}
    res = client.post("/conversations/replies", json={"context": context, "text": "oi"})
    assert res.status_code == 422


def test_rate_limit_and_nothing_typed_reaches_the_log(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    monkeypatch.setattr(conversations, "limiter", RateLimiter(limit=1))
    with caplog.at_level(logging.DEBUG):
        assert reply(text="meu segredo de praia").status_code == 200
        assert reply(text="meu segredo de praia").status_code == 429
    assert "segredo" not in " ".join(str(r.__dict__) for r in caplog.records)


def test_chapada_diamantina_is_not_taken_for_veadeiros() -> None:
    context = {**CONTEXT, "current": None, "seen": []}

    def ask(text: str) -> Any:
        res = client.post("/conversations/replies", json={"context": context, "text": text})
        return res.json()["context"].get("current")

    assert ask("quero conhecer a chapada") == "veadeiros"
    assert ask("quero conhecer a chapada diamantina") != "veadeiros"
