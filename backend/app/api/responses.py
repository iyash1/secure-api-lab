
from pydantic import BaseModel


class ErrorResponse(BaseModel):
    """Standard error response returned by the API."""

    detail: str


BOOK_NOT_FOUND_RESPONSE = {
    404: {
        "model": ErrorResponse,
        "description": "The requested book was not found.",
    }
}

DUPLICATE_ISBN_RESPONSE = {
    409: {
        "model": ErrorResponse,
        "description": "A book with this ISBN already exists.",
    }
}
