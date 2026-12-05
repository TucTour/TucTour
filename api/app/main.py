from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.bodylimit import BodyLimitMiddleware
from app.core.config import settings
from app.core.errors import init_error_tracking
from app.core.requests import RequestContextMiddleware
from app.routes import events, guides, health, interpret, leads, places, weather

init_error_tracking()
app = FastAPI(title="TucTour API")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins.split(","))
app.add_middleware(BodyLimitMiddleware, path_prefix="/v1/leads", max_bytes=leads.MAX_BODY_BYTES)
app.add_middleware(BodyLimitMiddleware, path_prefix="/v1/events", max_bytes=events.MAX_BODY_BYTES)
app.add_middleware(
    BodyLimitMiddleware, path_prefix="/v1/interpret", max_bytes=interpret.MAX_BODY_BYTES
)
app.add_middleware(
    BodyLimitMiddleware, path_prefix="/v1/places", max_bytes=places.MAX_BODY_BYTES
)
app.add_middleware(RequestContextMiddleware)  # added last, so it wraps all of the above
app.include_router(health.router)
app.include_router(health.router, prefix="/v1")
app.include_router(leads.router)
app.include_router(events.router)
app.include_router(interpret.router)
app.include_router(guides.router)
app.include_router(weather.router)
app.include_router(places.router)
