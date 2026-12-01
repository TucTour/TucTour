from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql://tuctour:tuctour@db:5432/tuctour"
    cors_origins: str = "http://localhost:3000"


settings = Settings()
