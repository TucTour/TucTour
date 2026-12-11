"""The one shape every error response has, plus optional error tracking (Sentry).

Nothing personal leaves the server: no submitted value is echoed back or sent to Sentry.
"""

from http import HTTPStatus
from typing import Any

import sentry_sdk
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.core.config import settings
from app.core.logging import request_id
from app.schemas.error import ErrorOut, FieldError

# Replaces the English reason phrase the framework uses when nobody wrote a message.
DEFAULT_MESSAGES = {404: "Não encontrado.", 405: "Método não permitido."}


def error_response(
    status: int,
    message: str,
    *,
    code: str | None = None,
    errors: list[FieldError] | None = None,
    headers: dict[str, str] | None = None,
) -> JSONResponse:
    body = ErrorOut(
        code=code or HTTPStatus(status).name.lower(),
        message=message,
        requestId=request_id.get(),
        errors=errors,
    )
    return JSONResponse(body.model_dump(exclude_none=True), status, headers)


async def http_error(_: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, HTTPException)
    status, message = error.status_code, str(error.detail)
    if message == HTTPStatus(status).phrase:
        message = DEFAULT_MESSAGES.get(status, message)
    headers = dict(error.headers) if error.headers else None
    code = "validation_error" if status == 422 else None
    return error_response(status, message, code=code, headers=headers)


async def validation_error(_: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, RequestValidationError)
    errors = [
        FieldError(
            field=".".join(str(part) for part in item["loc"]),
            message=item["msg"].removeprefix("Value error, "),
        )
        for item in error.errors()
    ]
    message = errors[0].message if errors else "Dados inválidos."
    return error_response(422, message, code="validation_error", errors=errors)


async def unavailable_error(_: Request, error: Exception) -> JSONResponse:
    return error_response(503, "Não foi possível carregar agora.")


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
