
# backend/scripts/seed.py

from datetime import date

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.book import Book
from app.schemas.book import BookCreate
from app.services.book import create_book


# Predefined sample data for local development.
SAMPLE_BOOKS = [
    {
        "isbn": "9780132350884",
        "title": "Clean Code",
        "authors": ["Robert C. Martin"],
        "publisher": "Prentice Hall",
        "publication_date": date(2008, 8, 1),
    },
    {
        "isbn": "9780201616224",
        "title": "The Pragmatic Programmer",
        "authors": ["Andrew Hunt", "David Thomas"],
        "publisher": "Addison-Wesley",
        "publication_date": date(1999, 10, 20),
    },
    {
        "isbn": "9781449373320",
        "title": "Designing Data-Intensive Applications",
        "authors": ["Martin Kleppmann"],
        "publisher": "O'Reilly Media",
        "publication_date": date(2017, 3, 16),
    },
    {
        "isbn": "9780134757599",
        "title": "Refactoring",
        "authors": ["Martin Fowler"],
        "publisher": "Addison-Wesley",
        "publication_date": date(2018, 11, 19),
    },
    {
        "isbn": None,
        "title": "Sample Book Without ISBN",
        "authors": ["Sample Author"],
        "publisher": None,
        "publication_date": None,
    },
]


def seed_database() -> None:
    """Insert sample books that do not already exist."""

    created = 0
    skipped = 0

    with SessionLocal() as db:
        for book_data in SAMPLE_BOOKS:

            # ISBN is our preferred unique identifier.
            if book_data["isbn"] is not None:
                existing = db.scalar(
                    select(Book.id).where(
                        Book.isbn == book_data["isbn"]
                    )
                )
            else:
                # Fallback for books without an ISBN.
                existing = db.scalar(
                    select(Book.id).where(
                        Book.title == book_data["title"]
                    )
                )

            if existing is not None:
                print(f"[SKIPPED] {book_data['title']}")
                skipped += 1
                continue

            # Reuse the same schema validation and service
            # used by the normal API.
            payload = BookCreate(**book_data)

            create_book(db, payload)

            print(f"[CREATED] {book_data['title']}")
            created += 1

    print("\nSeed completed.")
    print(f"Created: {created}")
    print(f"Skipped: {skipped}")


if __name__ == "__main__":
    print("Starting database seed...\n")
    seed_database()
