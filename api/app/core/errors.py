"""Optional error tracking (Sentry). Nothing personal leaves the server."""

from typing import Any

import sentry_sdk

from app.core.config import settings
from app.core.logging import request_id


def scrub(event: Any, hint: Any = None) -> Any:
    """Keeps exception types and frames; drops everything that could carry what someone typed."""
    for key in ("request", "user", "breadcrumbs", "extra", "message", "logentry", "server_name"):
        event.pop(key, None)
    for exception in event.get("exception", {}).get("values", []):
        exception["value"] = "[removed]"
        for frame in exception.get("stacktrace", {}).get("frames", []):
            frame.pop("vars", None)
    return event


def init_error_tracking() -> None:
    if settings.sentry_dsn:
        sentry_sdk.init(
            dsn=settings.sentry_dsn,
            environment=settings.environment,
            default_integrations=False,  # only what we capture on purpose
            send_default_pii=False,
            include_local_variables=False,
            before_send=scrub,
        )


def capture(error: Exception) -> None:
    """No-op without a DSN."""
    sentry_sdk.set_tag("request_id", request_id.get())
    sentry_sdk.capture_exception(error)
