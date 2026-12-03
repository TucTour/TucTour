from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql://tuctour:tuctour@db:5432/tuctour"
    cors_origins: str = "http://localhost:3000"
    consent_text_version: str = "2026-12-v1"
    leads_per_minute: int = 10
    events_per_minute: int = 120
    redis_url: str = ""  # empty: rate limit counts per process
    trusted_proxy_hops: int = 0  # proxies in front of the API that append X-Forwarded-For
    lead_retention_days: int = 365  # /privacidade says "12 meses"; keep both in sync


settings = Settings()
