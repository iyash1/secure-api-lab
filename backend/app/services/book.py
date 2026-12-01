import math
from uuid import UUID

from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.models.book import Book, BookAuthor
from app.schemas.book import BookCreate, BookUpdate

class DuplicateISBNError(Exception):
    """Raised when a book with the supplied ISBN already exists."""

class BookNotFoundError(Exception):
    """Raised when a requested book does not exist."""

def is_duplicate_isbn_error(exc: IntegrityError) -> bool:
    """
    Determine whether a PostgreSQL integrity error was caused
    by the unique constraint on books.isbn.
    """

    # Psycopg 3 exposes PostgreSQL diagnostic information through diag.
    original_error = exc.orig
    diagnostics = getattr(original_error, "diag", None)
    constraint_name = getattr(diagnostics, "constraint_name", None)

    return constraint_name == "books_isbn_key"

def create_book(db: Session, payload: BookCreate) -> Book:
    """
    Create and persist a book.

    The service translates the API input schema into SQLAlchemy
    objects and manages the database transaction.
    """

    # Check for an existing ISBN before attempting insertion.
    if payload.isbn is not None:
        existing_book = db.scalar(
            select(Book.id).where(Book.isbn == payload.isbn)
        )

        if existing_book is not None:
            raise DuplicateISBNError(payload.isbn)

    # Convert author names into SQLAlchemy relationship objects.
    authors = [
        BookAuthor(name=name, position=position)
        for position, name in enumerate(payload.authors)
    ]

    book = Book(
        isbn=payload.isbn,
        title=payload.title,
        publisher=payload.publisher,
        publication_date=payload.publication_date,
        authors=authors,
    )

    db.add(book)

    try:
        db.commit()
        db.refresh(book)

    except IntegrityError as exc:
        db.rollback()

        if is_duplicate_isbn_error(exc):
            raise DuplicateISBNError(payload.isbn) from exc

        # Preserve unrelated database integrity errors.
        raise

    return book

def get_book(db: Session, book_id: UUID) -> Book:
    """Retrieve a book by ID, including its authors."""

    statement = (
        select(Book)
        .options(selectinload(Book.authors))
        .where(Book.id == book_id)
    )

    book = db.scalar(statement)

    if book is None:
        raise BookNotFoundError(book_id)

    return book


def list_books(
    db: Session,
    page: int = 1,
    page_size: int = 20,
    search: str | None = None,
    author: str | None = None,
) -> dict:
    """Return a paginated list of books with optional filters."""

    statement = select(Book)
    search = search.strip() if search else None
    author = author.strip() if author else None

    if search:
        term = f"%{search.strip()}%"
        statement = statement.where(
            or_(
                Book.title.ilike(term),
                Book.isbn.ilike(term),
            )
        )

    if author:
        statement = statement.where(
            Book.authors.any(BookAuthor.name.ilike(f"%{author.strip()}%"))
        )

    # Count matching records before applying pagination.
    count_statement = select(func.count()).select_from(
        statement.order_by(None).subquery()
    )
    total = db.scalar(count_statement) or 0

    books_statement = (
        statement
        .options(selectinload(Book.authors))
        .order_by(Book.created_at.desc(), Book.id)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )

    items = list(db.scalars(books_statement).all())

    return {
        "items": items,
        "page": page,
        "page_size": page_size,
        "total": total,
        "total_pages": math.ceil(total / page_size),
    }


def update_book(
    db: Session,
    book_id: UUID,
    payload: BookUpdate,
) -> Book:
    """Apply a partial update to an existing book."""

    book = get_book(db, book_id)

    updates = payload.model_dump(exclude_unset=True)

    if "isbn" in updates and updates["isbn"] is not None:
        existing = db.scalar(
            select(Book.id).where(
                Book.isbn == updates["isbn"],
                Book.id != book_id,
            )
        )

        if existing is not None:
            raise DuplicateISBNError(updates["isbn"])

    # Replace authors only when the request explicitly includes them.
    if "authors" in updates:
        book.authors = [
            BookAuthor(name=name, position=position)
            for position, name in enumerate(updates.pop("authors"))
        ]

    for field, value in updates.items():
        setattr(book, field, value)

    try:
        db.commit()
        db.refresh(book)
    except IntegrityError as exc:
        db.rollback()

        if is_duplicate_isbn_error(exc):
            raise DuplicateISBNError(updates.get("isbn")) from exc

        # Preserve unrelated database integrity errors.
        raise

    return book


def delete_book(db: Session, book_id: UUID) -> None:
    """Delete a book and its associated authors."""

    book = get_book(db, book_id)

    db.delete(book)
    db.commit()
