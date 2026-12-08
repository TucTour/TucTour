from pydantic import NonNegativeInt, PositiveFloat, PositiveInt, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql://tuctour:tuctour@db:5432/tuctour"
    cors_origins: str = "http://localhost:3000"
    consent_text_version: str = "2026-12-v1"
    leads_per_minute: PositiveInt = 10
    events_per_minute: PositiveInt = 120
    interpret_per_minute: PositiveInt = 10
    places_per_minute: PositiveInt = 60
    conversations_per_minute: PositiveInt = 60
    supabase_url: str = ""  # https://<ref>.supabase.co: validates ES256/RS256 tokens via JWKS
    supabase_jwt_secret: str = ""  # only for projects still signing with the legacy HS256 secret
    sentry_dsn: str = ""  # empty: errors only in the logs
    environment: str = "dev"
    show_drafts: bool = False  # serve destinations nobody reviewed yet, only while reviewing
    weather_ttl_s: PositiveInt = 1800
    open_meteo_api_key: str = ""  # commercial plan; empty uses the non-commercial free one
    afiliado_ml_tool: str = ""  # Mercado Livre affiliate: links carry it only with both
    afiliado_ml_word: str = ""
    llm_api_key: str = ""  # empty: no model, the web uses its predefined answers
    llm_url: str = "https://api.groq.com/openai/v1/chat/completions"
    llm_model: str = "openai/gpt-oss-20b"
    llm_timeout_s: PositiveFloat = 4.0
    redis_url: str = ""  # empty: rate limit counts per process
    trusted_proxy_hops: NonNegativeInt = 0  # proxies that append X-Forwarded-For
    lead_retention_days: PositiveInt = 365  # /privacidade says "12 meses"; keep both in sync

    @field_validator("database_url")
    @classmethod
    def _database_url(cls, value: str) -> str:
        if not value.startswith(("postgresql://", "postgres://")):
            raise ValueError("DATABASE_URL must start with postgresql://")
        return value

    @field_validator("cors_origins")
    @classmethod
    def _cors_origins(cls, value: str) -> str:
        """Comma separated origins, without spaces or empty items."""
        origins = [origin.strip() for origin in value.split(",") if origin.strip()]
        if not origins or not all(
            o == "*" or o.startswith(("http://", "https://")) for o in origins
        ):
            raise ValueError("CORS_ORIGINS must list http(s) origins separated by commas")
        return ",".join(origins)


settings = Settings()
