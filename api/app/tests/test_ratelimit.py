import os
import uuid

import pytest
import redis
from fastapi.testclient import TestClient

from app.core.config import settings
from app.core.ratelimit import RateLimiter
from app.main import app
from app.routes import leads

REDIS_URL = os.environ.get("TEST_REDIS_URL", "redis://localhost:6379/15")
HONEYPOT = {
    "nome": "Bot",
    "whatsapp": "83999991234",
    "lgpd_opt_in": True,
    "cidade_slug": "joao-pessoa-pb",
    "website": "x",
}


def post(client: TestClient, forwarded: str) -> int:
    headers = {"X-Forwarded-For": forwarded}
    return client.post("/v1/leads", json=HONEYPOT, headers=headers).status_code


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(leads, "limiter", RateLimiter(limit=1))
    return TestClient(app)


@pytest.mark.unit
def test_forwarded_header_is_ignored_without_a_trusted_proxy(client: TestClient) -> None:
    assert [post(client, "1.1.1.1"), post(client, "2.2.2.2")] == [200, 429]


@pytest.mark.unit
def test_behind_a_proxy_each_client_has_its_own_limit(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(settings, "trusted_proxy_hops", 1)
    assert [post(client, "1.1.1.1"), post(client, "2.2.2.2")] == [200, 200]
    # A forged entry on the left does not buy a new limit.
    assert post(client, "9.9.9.9, 1.1.1.1") == 429


@pytest.mark.unit
def test_redis_down_falls_back_to_memory() -> None:
    limiter = RateLimiter(limit=1, redis_url="redis://localhost:1/0")
    assert [limiter.allow("a"), limiter.allow("a")] == [True, False]


@pytest.mark.integration
def test_limit_is_shared_between_processes() -> None:
    try:
        redis.Redis.from_url(REDIS_URL, socket_connect_timeout=1).ping()
    except redis.RedisError:
        pytest.skip("Redis not reachable")
    name = uuid.uuid4().hex
    first = RateLimiter(limit=2, name=name, redis_url=REDIS_URL)
    second = RateLimiter(limit=2, name=name, redis_url=REDIS_URL)
    assert [first.allow("ip"), second.allow("ip"), first.allow("ip")] == [True, True, False]
