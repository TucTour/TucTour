import json
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
GOLDEN = json.loads(
    (Path(__file__).parents[1] / "data" / "budget_golden.json").read_text(encoding="utf-8")
)
QUERY: dict[str, Any] = GOLDEN[0]["query"]


@pytest.mark.parametrize("case", GOLDEN, ids=lambda c: "-".join(map(str, c["query"].values())))
def test_same_figures_as_the_web_code_it_replaced(case: dict[str, Any]) -> None:
    res = client.get("/budgets", params=case["query"])
    assert res.status_code == 200
    assert res.json()["options"] == case["options"]


@pytest.mark.parametrize(
    ("change", "status"),
    [({"destination": "atlantis"}, 404), ({"origin": "atlantis"}, 422), ({"people": 0}, 422)],
)
def test_rejects_what_it_cannot_estimate(change: dict[str, Any], status: int) -> None:
    assert client.get("/budgets", params={**QUERY, **change}).status_code == status
