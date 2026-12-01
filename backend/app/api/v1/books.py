from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status, Query, Response
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.schemas.book import BookCreate, BookResponse, BookUpdate, BookListResponse
from app.services.book import (
    BookNotFoundError,
    DuplicateISBNError,
    create_book,
    get_book,
    list_books,
    update_book,
    delete_book,
)

from app.api.responses import (
    BOOK_NOT_FOUND_RESPONSE,
    DUPLICATE_ISBN_RESPONSE,
)

router = APIRouter(
    prefix="/books",
    tags=["Books"],
)


@router.post(
    "",
    response_model=BookResponse,
    status_code=status.HTTP_201_CREATED,
    responses=DUPLICATE_ISBN_RESPONSE
)
def create_book_endpoint(
    payload: BookCreate,
    db: Session = Depends(get_db),
):
    """
    Create a new book.

    FastAPI validates the request body using BookCreate and
    injects a database session using get_db.
    """

    try:
        return create_book(db, payload)

    except DuplicateISBNError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A book with this ISBN already exists.",
        )

@router.get("", response_model=BookListResponse)
def list_books_endpoint(
    page: int = Query(
        default=1,
        ge=1,
        description="Page number to retrieve. Starts at 1.",
        examples=[1, 2],
    ),

    page_size: int = Query(
        default=20,
        ge=1,
        le=100,
        description="Number of books per page. Maximum is 100.",
        examples=[10, 20, 50],
    ),
    search: str | None = Query(
        default=None,
        description="Search books by title or ISBN.",
        examples=["Clean Code", "9780132350884"],
    ),

    author: str | None = Query(
        default=None,
        description="Filter books by author name. Partial matches are supported.",
        examples=["Robert C. Martin"],
    ),
    db: Session = Depends(get_db),
):
    """List books with pagination and optional filters."""

    return list_books(
        db,
        page=page,
        page_size=page_size,
        search=search,
        author=author,
    )


@router.get("/{book_id}", response_model=BookResponse, responses=BOOK_NOT_FOUND_RESPONSE)
def get_book_endpoint(
    book_id: UUID,
    db: Session = Depends(get_db),
):
    """Retrieve a book by its UUID."""

    try:
        return get_book(db, book_id)
    except BookNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found.",
        )


@router.patch("/{book_id}", response_model=BookResponse, responses={
        **BOOK_NOT_FOUND_RESPONSE,
        **DUPLICATE_ISBN_RESPONSE,
    })
def update_book_endpoint(
    book_id: UUID,
    payload: BookUpdate,
    db: Session = Depends(get_db),
):
    """Partially update an existing book."""

    try:
        return update_book(db, book_id, payload)
    except BookNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found.",
        )
    except DuplicateISBNError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A book with this ISBN already exists.",
        )


@router.delete(
    "/{book_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses=BOOK_NOT_FOUND_RESPONSE,
)
def delete_book_endpoint(
    book_id: UUID,
    db: Session = Depends(get_db),
):
    """Delete a book."""

    try:
        delete_book(db, book_id)
    except BookNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found.",
        )

    return Response(status_code=status.HTTP_204_NO_CONTENT)
