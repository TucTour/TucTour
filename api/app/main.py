from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException

from app.core.bodylimit import BodyLimitMiddleware
from app.core.config import settings
from app.core.errors import (
    http_error,
    init_error_tracking,
    unavailable_error,
    validation_error,
)
from app.core.requests import RequestContextMiddleware
from app.routes import (
    admin,
    budgets,
    conversations,
    destinations,
    events,
    guides,
    health,
    holidays,
    interpret,
    leads,
    places,
    products,
    rankings,
    weather,
)
from app.schemas.error import ErrorOut
from app.services.destinations import CatalogUnavailable

init_error_tracking()
app = FastAPI(title="TucTour API", responses={422: {"model": ErrorOut}})
app.add_exception_handler(HTTPException, http_error)
app.add_exception_handler(RequestValidationError, validation_error)
app.add_exception_handler(CatalogUnavailable, unavailable_error)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins.split(","))
app.add_middleware(BodyLimitMiddleware, path_prefix="/leads", max_bytes=leads.MAX_BODY_BYTES)
app.add_middleware(BodyLimitMiddleware, path_prefix="/events", max_bytes=events.MAX_BODY_BYTES)
app.add_middleware(
    BodyLimitMiddleware, path_prefix="/interpretations", max_bytes=interpret.MAX_BODY_BYTES
)
app.add_middleware(
    BodyLimitMiddleware, path_prefix="/conversations", max_bytes=conversations.MAX_BODY_BYTES
)
app.add_middleware(BodyLimitMiddleware, path_prefix="/places", max_bytes=places.MAX_BODY_BYTES)
app.add_middleware(RequestContextMiddleware)  # added last, so it wraps all of the above
app.include_router(health.router, tags=["health"], prefix="/health")
app.include_router(leads.router, tags=["leads"], prefix="/leads")
app.include_router(events.router, tags=["events"], prefix="/events")
app.include_router(interpret.router, tags=["interpretations"], prefix="/interpretations")
app.include_router(guides.router, tags=["guides"], prefix="/guides")
app.include_router(weather.router, tags=["forecasts"], prefix="/forecasts")
app.include_router(places.router, tags=["places"], prefix="/places")
app.include_router(destinations.router, tags=["destinations"], prefix="/destinations")
app.include_router(destinations.origins_router, tags=["origins"], prefix="/origins")
app.include_router(holidays.router, tags=["holidays"], prefix="/holidays")
app.include_router(rankings.router, tags=["rankings"], prefix="/rankings")
app.include_router(budgets.router, tags=["budgets"], prefix="/budgets")
app.include_router(products.router, tags=["products"], prefix="/products")
app.include_router(conversations.router, tags=["conversations"], prefix="/conversations")
app.include_router(admin.router, tags=["admin"], prefix="/admin")
