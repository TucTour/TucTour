import time
from collections import defaultdict, deque

import redis
from starlette.requests import Request

from app.core.config import settings
from app.core.logging import get_logger

log = get_logger("ratelimit")


class RateLimiter:
    """Per-key limit, shared across processes when REDIS_URL is set.

    Without Redis (or while it is down) each process counts on its own, in a sliding window.
    ponytail: the Redis side is a fixed window (up to 2x the limit at a boundary);
    use a sorted-set sliding window if that matters.
    """

    def __init__(
        self, limit: int, window_s: float = 60.0, name: str = "default", redis_url: str = ""
    ) -> None:
        self.limit = limit
        self.window_s = window_s
        self.name = name
        self._redis = (
            redis.Redis.from_url(redis_url, socket_timeout=0.5, socket_connect_timeout=0.5)
            if redis_url
            else None
        )
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        if self._redis is None:
            return self._allow_local(key)
        full_key = f"ratelimit:{self.name}:{key}"
        try:
            pipe = self._redis.pipeline()
            pipe.set(full_key, 0, ex=max(1, int(self.window_s)), nx=True)
            pipe.incr(full_key)
            count = int(pipe.execute()[1])
        except redis.RedisError:
            log.warning("redis unavailable, limiting in memory", extra={"ctx": {"name": self.name}})
            return self._allow_local(key)
        return count <= self.limit

    def _allow_local(self, key: str) -> bool:
        now = time.monotonic()
        hits = self._hits[key]
        while hits and now - hits[0] > self.window_s:
            hits.popleft()
        if len(hits) >= self.limit:
            return False
        hits.append(now)
        return True


def client_ip(request: Request) -> str:
    """Peer address, or the X-Forwarded-For entry added by the outermost trusted proxy.

    Entries left of that one are written by the caller and can be forged.
    """
    hops = settings.trusted_proxy_hops
    if hops > 0:
        header = ",".join(request.headers.getlist("x-forwarded-for"))
        forwarded = [part.strip() for part in header.split(",") if part.strip()]
        if len(forwarded) >= hops:
            return forwarded[-hops]
    return request.client.host if request.client else "unknown"
