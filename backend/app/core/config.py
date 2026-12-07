"""Application settings loaded from environment variables."""

import os


def database_url_from_env() -> str:
    url = os.getenv(
        "DATABASE_URL", "postgresql+psycopg://demo:demo@db:5432/taskdb"
    )
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql+psycopg://", 1)
    if url.startswith("postgresql://"):
        return url.replace("postgresql://", "postgresql+psycopg://", 1)
    return url


class Settings:
    database_url: str = database_url_from_env()
    cors_origins: list[str] = os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://localhost:8080"
    ).split(",")


settings = Settings()
