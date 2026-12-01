import pytest

from app.openapi import PATH, render


@pytest.mark.unit
def test_openapi_json_is_in_sync() -> None:
    assert (
        PATH.read_text(encoding="utf-8") == render()
    ), "api/openapi.json is stale: run `poetry run python -m app.openapi`"
