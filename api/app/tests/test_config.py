from typing import Any

import pytest
from pydantic import ValidationError

from app.core.config import Settings

pytestmark = pytest.mark.unit


def build(**values: Any) -> Settings:
    return Settings(_env_file=None, **values)  # type: ignore[call-arg]


def test_defaults_are_valid() -> None:
    assert build().cors_origins == "http://localhost:3000"


def test_cors_origins_lose_spaces_and_empty_items() -> None:
    got = build(cors_origins=" https://a.com , ,https://b.com ").cors_origins
    assert got == "https://a.com,https://b.com"


@pytest.mark.parametrize(
    "bad",
    [
        {"database_url": "mysql://x"},
        {"database_url": ""},
        {"cors_origins": ""},
        {"cors_origins": "localhost:3000"},
        {"leads_per_minute": 0},
        {"weather_ttl_s": -1},
        {"llm_timeout_s": 0},
        {"trusted_proxy_hops": -1},
    ],
)
def test_invalid_values_stop_the_startup(bad: dict[str, Any]) -> None:
    with pytest.raises(ValidationError):
        build(**bad)
