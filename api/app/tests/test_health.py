import pytest
from fastapi.testclient import TestClient

from app.main import app

pytestmark = pytest.mark.unit


@pytest.mark.parametrize("path", ["/health", "/v1/health"])
def test_health_returns_ok(path: str) -> None:
    res = TestClient(app).get(path)
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}
