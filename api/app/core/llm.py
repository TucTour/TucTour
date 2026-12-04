"""Chat completion on an OpenAI-compatible endpoint (Groq by default). The key stays server-side."""

import json
import urllib.request
from http.client import HTTPException

from app.core.config import settings


class ModelUnavailable(Exception):
    """No key, timeout, quota, network error or an answer that is not what we asked for."""


def complete_json(system: str, user: str) -> dict[str, object]:
    if not settings.llm_api_key:
        raise ModelUnavailable("no key")
    body = {
        "model": settings.llm_model,
        "temperature": 0,
        "response_format": {"type": "json_object"},
        "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
    }
    request = urllib.request.Request(
        settings.llm_url,
        data=json.dumps(body).encode(),
        headers={
            "Authorization": f"Bearer {settings.llm_api_key}",
            "Content-Type": "application/json",
            "User-Agent": "tuctour-api",  # the default urllib agent is often blocked
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=settings.llm_timeout_s) as response:
            content = json.load(response)["choices"][0]["message"]["content"]
        answer = json.loads(content)
    except (OSError, HTTPException, ValueError, KeyError, IndexError, TypeError) as error:
        raise ModelUnavailable(type(error).__name__) from None
    if not isinstance(answer, dict):
        raise ModelUnavailable("not an object")
    return answer
