from typing import Any

import pytest
from pydantic import ValidationError

from app.core.config import settings
from app.schemas.destination import DestinationOut
from app.services import destinations

# Live before reviews existed. Never add to this list: a new destination needs a real review.
PENDING = {
    "gramado", "florianopolis", "foz", "urubici", "milagres", "veadeiros", "bonito", "tiradentes",
}  # fmt: skip
REVIEW: dict[str, Any] = {
    "reviewedBy": "Pessoa Revisora",
    "reviewedAt": "2026-12-08",
    "sources": [{"label": "IBGE", "url": "https://cidades.ibge.gov.br/"}],
}


def draft(**extra: Any) -> DestinationOut:
    data = destinations.catalog().destinations[0].model_dump(by_alias=True)
    data.update({"reviewedBy": None, "reviewedAt": None, "sources": []})
    return DestinationOut.model_validate({**data, **extra})


def test_only_the_old_destinations_may_skip_the_review() -> None:
    pending = {d.id for d in destinations.catalog().destinations if d.review_pending}
    assert pending <= PENDING


def test_a_draft_is_not_published() -> None:
    assert not draft().published
    assert draft(**REVIEW).published


@pytest.mark.parametrize("missing", ["reviewedAt", "sources", "gallery"])
def test_a_review_needs_date_and_sources(missing: str) -> None:
    with pytest.raises(ValidationError):
        draft(**{**REVIEW, missing: [] if missing in ("sources", "gallery") else None})


def test_drafts_stay_out_of_the_catalogue(monkeypatch: pytest.MonkeyPatch) -> None:
    file = destinations.catalog()
    hidden = file.model_copy(update={"destinations": [draft(), *file.destinations[1:]]})
    monkeypatch.setattr(destinations, "catalog", lambda: hidden)
    assert destinations.destination(file.destinations[0].id) is None
    assert len(destinations.destinations()) == sum(d.published for d in hidden.destinations)


def test_an_oceanic_island_is_inside_the_country() -> None:
    assert draft(lat=-3.85, lng=-32.42).lng == -32.42  # Fernando de Noronha


def test_drafts_are_served_only_while_the_switch_is_on(monkeypatch: pytest.MonkeyPatch) -> None:
    everything = destinations.catalog().destinations
    monkeypatch.setattr(settings, "show_drafts", False)
    assert all(d.published for d in destinations.destinations())
    monkeypatch.setattr(settings, "show_drafts", True)
    assert destinations.destinations() == everything
