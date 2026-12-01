from collections.abc import Generator

from sqlalchemy.orm import Session

from app.db.session import SessionLocal


def get_db() -> Generator[Session, None, None]:
    """
    Provide a database session for the duration of a request.

    The session is always closed after the request, including
    when an exception occurs.
    """
    db = SessionLocal()

    try:
        yield db
    except Exception:
        # Roll back any unfinished transaction if the request fails.
        db.rollback()
        raise
    finally:
        db.close()