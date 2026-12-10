
import re
from datetime import date, datetime
from typing import Annotated
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    WithJsonSchema,
    field_validator,
    model_validator,
)


# Reusable type for author names.
AuthorName = Annotated[
    str,
    Field(min_length=1, max_length=150),
]

# Non-nullable values for PATCH fields.
# None remains accepted internally to distinguish an omitted
# field from an explicitly supplied null value.
PatchTitle = Annotated[
    str | None,
    Field(min_length=1, max_length=255),
    WithJsonSchema({
        "type": "string",
        "minLength": 1,
        "maxLength": 255,
    }),
]

PatchAuthors = Annotated[
    list[AuthorName] | None,
    Field(min_length=1),
    WithJsonSchema({
        "type": "array",
        "items": {
            "type": "string",
            "minLength": 1,
            "maxLength": 150,
        },
        "minItems": 1,
    }),
]

def normalize_isbn(value: str | None) -> str | None:
    """
    Normalize and validate an ISBN-10 or ISBN-13.

    Hyphens and whitespace are removed so that equivalent ISBN
    representations are stored consistently.
    """
    if value is None:
        return None

    isbn = re.sub(r"[\s-]", "", value).upper()

    # ISBN-10: weighted checksum must be divisible by 11.
    if re.fullmatch(r"\d{9}[\dX]", isbn):
        digits = [
            10 if char == "X" else int(char)
            for char in isbn
        ]

        checksum = sum(
            digit * weight
            for digit, weight in zip(digits, range(10, 0, -1))
        )

        if checksum % 11 != 0:
            raise ValueError("Invalid ISBN-10 checksum")

        return isbn

    # ISBN-13: ISBN identifiers use the 978 or 979 prefix.
    if re.fullmatch(r"\d{13}", isbn) and isbn.startswith(
        ("978", "979")
    ):
        digits = [int(char) for char in isbn]

        checksum = sum(
            digit * (1 if index % 2 == 0 else 3)
            for index, digit in enumerate(digits[:12])
        )

        expected_check_digit = (10 - checksum % 10) % 10

        if digits[12] != expected_check_digit:
            raise ValueError("Invalid ISBN-13 checksum")

        return isbn

    raise ValueError("ISBN must be a valid ISBN-10 or ISBN-13")


class BookCreate(BaseModel):
    """Data accepted when creating a book."""

    model_config = ConfigDict(str_strip_whitespace=True)

    isbn: str | None = Field(
        default=None,
        description=(
            "ISBN-10 or ISBN-13. ISBN-13 must start with 978 or 979. "
            "Hyphens and whitespace are removed before storage. "
            "The ISBN checksum is validated."
        ),
        examples=["9780132350884", "0-306-40615-2"],
    )
    title: str = Field(min_length=1, max_length=255)
    authors: list[AuthorName] = Field(min_length=1)
    publisher: str | None = Field(default=None, max_length=255)
    publication_date: date | None = None

    @field_validator("isbn")
    @classmethod
    def validate_isbn(cls, value: str | None) -> str | None:
        return normalize_isbn(value)


class BookUpdate(BaseModel):
    """Fields that may be supplied when partially updating a book."""

    model_config = ConfigDict(str_strip_whitespace=True)

    isbn: str | None = Field(
        default=None,
        description=(
            "ISBN-10 or ISBN-13. ISBN-13 must start with 978 or 979. "
            "Hyphens and whitespace are removed before storage. "
            "The ISBN checksum is validated."
        ),
        examples=["9780132350884", "0-306-40615-2"],
    )
    title: PatchTitle = None
    authors: PatchAuthors = None
    publisher: str | None = Field(default=None, max_length=255)
    publication_date: date | None = None

    @field_validator("isbn")
    @classmethod
    def validate_isbn(cls, value: str | None) -> str | None:
        return normalize_isbn(value)

    @model_validator(mode="after")
    def validate_update(self):
        """
        Reject empty updates and null values for non-nullable fields.

        Optional fields such as publisher can explicitly be cleared.
        """
        if not self.model_fields_set:
            raise ValueError("At least one field must be supplied")

        if "title" in self.model_fields_set and self.title is None:
            raise ValueError("Title cannot be null")

        if "authors" in self.model_fields_set and self.authors is None:
            raise ValueError("Authors cannot be null")

        return self


class BookResponse(BaseModel):
    """Data returned when representing an individual book."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    isbn: str | None
    title: str
    authors: list[str]
    publisher: str | None
    publication_date: date | None
    created_at: datetime
    updated_at: datetime

    @field_validator("authors", mode="before")
    @classmethod
    def extract_author_names(cls, value):
        """
        Convert SQLAlchemy BookAuthor objects into API author names.
        """
        return [
            author if isinstance(author, str) else author.name
            for author in value
        ]


class BookListResponse(BaseModel):
    """Paginated collection of books."""

    items: list[BookResponse]
    page: int = Field(ge=1)
    page_size: int = Field(ge=1)
    total: int = Field(ge=0)
    total_pages: int = Field(ge=0)
