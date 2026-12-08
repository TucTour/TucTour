import json
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app

client = TestClient(app)
GOLDEN = json.loads(
    (Path(__file__).parents[1] / "data" / "products_golden.json").read_text(encoding="utf-8")
)
QUERY: dict[str, Any] = {"destination": "bonito", "month": 6}


def test_same_suggestions_as_the_web_code_it_replaced() -> None:
    for case in GOLDEN:
        res = client.get(
            "/products", params={"destination": case["destination"], "month": case["month"]}
        )
        assert res.json() == {"affiliate": False, "products": case["products"]}, case


@pytest.mark.parametrize(
    ("tool", "word", "affiliate"), [("123", "a b", True), ("123", "", False), ("", "ab", False)]
)
def test_affiliate_parameters_need_both_ids(
    monkeypatch: pytest.MonkeyPatch, tool: str, word: str, affiliate: bool
) -> None:
    monkeypatch.setattr(settings, "afiliado_ml_tool", tool)
    monkeypatch.setattr(settings, "afiliado_ml_word", word)
    body = client.get("/products", params=QUERY).json()
    assert body["affiliate"] is affiliate
    suffix = "?matt_tool=123&matt_word=a%20b"
    assert all(p["url"].endswith(suffix) is affiliate for p in body["products"])


@pytest.mark.parametrize(
    ("change", "status"), [({"destination": "atlantis"}, 404), ({"month": 12}, 422)]
)
def test_rejects_what_it_does_not_know(change: dict[str, Any], status: int) -> None:
    assert client.get("/products", params={**QUERY, **change}).status_code == status
