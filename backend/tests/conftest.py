
import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

from app.db.base import Base
from app.db.dependencies import get_db
from app.main import app

# Import models so SQLAlchemy registers their tables with Base.metadata.
from app.models.book import Book, BookAuthor  # noqa: F401


@pytest.fixture(scope="session")
def test_engine():
    """
    Create an engine for the dedicated test database.

    Destructive table operations are permitted only when the database
    name explicitly identifies it as a test database.
    """
    database_url = os.environ.get("TEST_DATABASE_URL")

    if not database_url:
        raise RuntimeError("TEST_DATABASE_URL must be configured.")

    url = make_url(database_url)

    if not url.database or not url.database.endswith("_test"):
        raise RuntimeError(
            "Refusing to run tests: database name must end with '_test'."
        )

    engine = create_engine(database_url, pool_pre_ping=True)

    Base.metadata.create_all(bind=engine)

    yield engine

    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture
def db_session(test_engine):
    """
    Provide a database session isolated within a rollback-able transaction.

    Each test gets its own transaction. Changes are rolled back after
    the test, keeping test data independent.
    """
    connection = test_engine.connect()
    transaction = connection.begin()

    TestingSessionLocal = sessionmaker(
        bind=connection,
        autoflush=False,
        autocommit=False,
        join_transaction_mode="create_savepoint",
    )

    session = TestingSessionLocal()

    try:
        yield session
    finally:
        session.close()
        transaction.rollback()
        connection.close()


@pytest.fixture
def client(db_session):
    """
    Provide a FastAPI TestClient using the isolated test database.
    """

    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
