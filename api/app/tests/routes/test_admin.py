"""Every /admin route, present and future, answers 401 without a token and 403 without the role."""

import re
import uuid

import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app
from app.tests import route_inventory
from app.tests.test_auth import SECRET, bearer, token

ADMIN_ROUTES = sorted(r for r in route_inventory.declared() if r[1].startswith("/admin/"))


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(settings, "supabase_jwt_secret", SECRET)
    monkeypatch.setattr(settings, "supabase_url", "")
    return TestClient(app)


@pytest.mark.unit
@pytest.mark.parametrize(("method", "path"), ADMIN_ROUTES)
def test_admin_route_requires_the_admin_role(client: TestClient, method: str, path: str) -> None:
    url = re.sub(r"\{[^}]+\}", str(uuid.uuid4()), path)
    assert client.request(method, url).status_code == 401
    for role in (None, "guia"):
        response = client.request(method, url, headers=bearer(token(role=role)))
        assert response.status_code == 403


@pytest.mark.unit
def test_admin_reads_their_own_id(client: TestClient) -> None:
    user = uuid.uuid4()
    response = client.get("/admin/me", headers=bearer(token(user, "admin")))
    assert (response.status_code, response.json()) == (200, {"id": str(user)})
