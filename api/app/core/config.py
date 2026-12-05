from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql://tuctour:tuctour@db:5432/tuctour"
    cors_origins: str = "http://localhost:3000"
    consent_text_version: str = "2026-12-v1"
    leads_per_minute: int = 10
    events_per_minute: int = 120
    interpret_per_minute: int = 10
    places_per_minute: int = 60
    supabase_url: str = ""  # https://<ref>.supabase.co: validates ES256/RS256 tokens via JWKS
    supabase_jwt_secret: str = ""  # only for projects still signing with the legacy HS256 secret
    sentry_dsn: str = ""  # empty: errors only in the logs
    environment: str = "dev"
    weather_ttl_s: int = 1800
    open_meteo_api_key: str = ""  # commercial plan; empty uses the non-commercial free one
    llm_api_key: str = ""  # empty: no model, the web uses its predefined answers
    llm_url: str = "https://api.groq.com/openai/v1/chat/completions"
    llm_model: str = "openai/gpt-oss-20b"
    llm_timeout_s: float = 4.0
    redis_url: str = ""  # empty: rate limit counts per process
    trusted_proxy_hops: int = 0  # proxies in front of the API that append X-Forwarded-For
    lead_retention_days: int = 365  # /privacidade says "12 meses"; keep both in sync


settings = Settings()
