from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routes import health, leads

app = FastAPI(title="TucTour API")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins.split(","))
app.include_router(health.router)
app.include_router(leads.router)
