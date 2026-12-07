"""Integration tests use and clear a disposable PostgreSQL database."""

import os

import pytest

os.environ.setdefault("DATABASE_URL", "postgresql+psycopg://demo:demo@localhost:5432/taskdb")

from app.db.database import Base, SessionLocal, engine  # noqa: E402
from app.routers.health import Task  # noqa: E402,F401


@pytest.fixture(scope="session", autouse=True)
def database_schema():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(autouse=True)
def clean_tasks():
    from app.routers.health import Task

    with SessionLocal() as db:
        db.query(Task).delete()
        db.commit()
