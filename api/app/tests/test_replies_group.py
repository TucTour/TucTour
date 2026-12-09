"""The conversation talks in the group's total when the traveller gave a group."""

from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.main import app

pytestmark = pytest.mark.unit
client = TestClient(app)
PREFS: dict[str, Any] = {
    "origin": "sao", "budget": 3000, "month": 6, "days": 4, "profile": "casal",
}  # fmt: skip


def price_answer(prefs: dict[str, Any]) -> str:
    body = {
        "context": {"prefs": prefs, "interests": [], "current": "bonito", "seen": ["bonito"]},
        "text": "quanto custa?",
    }
    res = client.post("/conversations/replies", json=body)
    assert res.status_code == 200, res.text
    return str(res.json()["messages"][0]["text"])


def test_price_is_per_person_without_a_group_and_total_with_one() -> None:
    assert "por pessoa" in price_answer(PREFS)
    family = price_answer({**PREFS, "budget": 12_000, "group": {"adults": 2, "children": 2}})
    assert "no total" in family and "por pessoa" not in family
