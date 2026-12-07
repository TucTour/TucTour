import pytest

from app.tests import route_inventory


@pytest.mark.unit
def test_inventory_sees_the_declared_routes() -> None:
    routes = route_inventory.declared()
    assert ("GET", "/health") in routes
    assert not any(method in route_inventory.SKIPPED_METHODS for method, _ in routes)


@pytest.mark.unit
def test_inventory_reports_what_was_not_reached() -> None:
    everything = route_inventory.declared()
    assert route_inventory.missing(everything) == []
    dropped = next(iter(everything))
    assert route_inventory.missing(everything - {dropped}) == [dropped]
