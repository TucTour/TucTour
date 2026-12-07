"""Every route of the app must be called by at least one passing test.

conftest.py wires this in: `record` notes each (METHOD, path) a test reaches and `missing` lists
the routes no passing test reached. The check fails the run only on CI (or with ROUTE_INVENTORY=1),
because tests that need Postgres are skipped on a machine without it.
"""

import os

from fastapi.routing import APIRoute

from app.main import app

Route = tuple[str, str]

SKIPPED_METHODS = {"HEAD", "OPTIONS"}  # added by Starlette, not declared by us


def declared() -> set[Route]:
    return {
        (method, route.path)
        for route in app.routes
        if isinstance(route, APIRoute)
        for method in route.methods - SKIPPED_METHODS
    }


def missing(reached: set[Route]) -> list[Route]:
    return sorted(declared() - reached)


def enforced() -> bool:
    return bool(os.environ.get("CI") or os.environ.get("ROUTE_INVENTORY"))
