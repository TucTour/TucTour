import pytest
from fastapi.testclient import TestClient

from app.main import app

pytestmark = pytest.mark.unit
client = TestClient(app)


def next_on(date: str) -> dict[str, str]:
    res = client.get("/holidays/next", params={"date": date})
    assert res.status_code == 200
    body: dict[str, str] = res.json()
    return body


def test_skips_holidays_closer_than_two_weeks() -> None:
    assert next_on("2026-12-15")["name"] == "Ano-Novo"
    assert next_on("2026-12-02") == {"name": "Natal", "date": "2026-12-25"}


def test_after_the_last_holiday_it_wraps_to_the_first_one_listed() -> None:
    assert next_on("2028-01-01")["name"] == "Natal"


def test_without_a_date_it_uses_today_and_rejects_garbage() -> None:
    assert client.get("/holidays/next").status_code == 200
    assert client.get("/holidays/next", params={"date": "ontem"}).status_code == 422
