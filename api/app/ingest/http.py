"""Download for importers: timeout, retry with backoff and respect for the server's limits."""

import time
import urllib.request
from http.client import HTTPException
from urllib.error import HTTPError

USER_AGENT = "tuctour-api"
MAX_WAIT_S = 60.0


def fetch(url: str, *, timeout: float = 30.0, attempts: int = 4) -> bytes:
    """GET `url`. Retries 429, 5xx and network errors; other HTTP errors fail at once."""
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for attempt in range(attempts):
        wait = float(2**attempt)
        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                body: bytes = response.read()
                return body
        except HTTPError as error:
            if (error.code != 429 and error.code < 500) or attempt == attempts - 1:
                raise
            asked = error.headers.get("Retry-After", "")
            if asked.isdigit():
                wait = float(asked)
        except (OSError, HTTPException):
            if attempt == attempts - 1:
                raise
        time.sleep(min(wait, MAX_WAIT_S))
    raise ValueError("attempts must be at least 1")
