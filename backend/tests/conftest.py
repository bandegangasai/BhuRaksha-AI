"""
Pytest configuration and database fixtures for BhuRaksha AI.
"""
import pytest
from app.database.session import Base, engine
from app.seed_data import init_db


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    Base.metadata.create_all(bind=engine)
    init_db()
    yield
