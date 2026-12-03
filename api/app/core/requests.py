import re
import time
import uuid

from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.core.errors import capture
from app.core.logging import get_logger, request_id

log = get_logger("http")
SAFE_ID = re.compile(r"[A-Za-z0-9-]{8,64}")


class RequestContextMiddleware:
    """Request id, one log line per request and a plain JSON 500 for anything unhandled."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        incoming = dict(scope["headers"]).get(b"x-request-id", b"").decode("latin-1")
        current = incoming if SAFE_ID.fullmatch(incoming) else uuid.uuid4().hex
        token = request_id.set(current)
        started = time.perf_counter()
        status = 500
        sent = False

        async def tagged_send(message: Message) -> None:
            nonlocal status, sent
            if message["type"] == "http.response.start":
                status, sent = message["status"], True
                message["headers"] = [*message["headers"], (b"x-request-id", current.encode())]
            await send(message)

        try:
            try:
                await self.app(scope, receive, tagged_send)
            except Exception as error:
                log.exception("unhandled error")
                capture(error)
                if sent:
                    raise
                body = {"detail": "Erro interno. Tente de novo.", "request_id": current}
                await JSONResponse(body, status_code=500)(scope, receive, tagged_send)
        finally:
            ms = round((time.perf_counter() - started) * 1000)
            ctx = {"method": scope["method"], "path": scope["path"], "status": status, "ms": ms}
            log.info("request", extra={"ctx": ctx})
            request_id.reset(token)
