# TODO: TEMPORARY FILE -- TO BE DELETED
from sqlalchemy import text

from app.db.session import engine

try:
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT current_database(), current_user")
        )
        database, user = result.one()

        print(f"Database: {database}")
        print(f"User: {user}")
        print("PostgreSQL connection successful.")

except Exception as exc:
    print(f"Database connection failed: {exc}")
    raise

finally:
    engine.dispose()
