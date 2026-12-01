
import pytest
from datetime import date
from pydantic import ValidationError

from app.schemas.book import BookCreate, BookUpdate


def test_valid_book_creation():
    book = BookCreate(
        isbn="978-0-13-235088-4",
        title="Clean Code",
        authors=["Robert C. Martin"],
        publisher="Prentice Hall",
        publication_date=date(2008, 8, 1),
    )

    assert book.isbn == "9780132350884"
    assert book.title == "Clean Code"


def test_isbn_is_normalized():
    book = BookCreate(
        isbn="0-306-40615-2",
        title="Example Book",
        authors=["Author A"],
    )

    assert book.isbn == "0306406152"


def test_invalid_isbn_is_rejected():
    with pytest.raises(ValidationError):
        BookCreate(
            isbn="978-0-13-235088-5",
            title="Example Book",
            authors=["Author A"],
        )


def test_book_requires_at_least_one_author():
    with pytest.raises(ValidationError):
        BookCreate(
            title="Example Book",
            authors=[],
        )


def test_empty_update_is_rejected():
    with pytest.raises(ValidationError):
        BookUpdate()


def test_nullable_field_can_be_cleared():
    update = BookUpdate(publisher=None)

    data = update.model_dump(exclude_unset=True)

    assert data == {"publisher": None}


def test_omitted_field_is_not_in_update_data():
    update = BookUpdate(title="Updated title")

    data = update.model_dump(exclude_unset=True)

    assert data == {"title": "Updated title"}


def test_title_cannot_be_null():
    with pytest.raises(ValidationError):
        BookUpdate(title=None)

def test_isbn10_ending_with_x():
    """ISBN-10 can legitimately end with X as its check digit."""
    book = BookCreate(
        isbn="0-8044-2957-X",
        title="Example Book",
        authors=["Author A"],
    )

    assert book.isbn == "080442957X"


def test_isbn13_with_979_prefix():
    """ISBN-13 supports the 979 prefix."""
    book = BookCreate(
        isbn="979-10-90636-07-1",
        title="Example Book",
        authors=["Author A"],
    )

    assert book.isbn == "9791090636071"


def test_isbn_with_whitespace():
    """Whitespace should be removed during ISBN normalization."""
    book = BookCreate(
        isbn="978 0 13 235088 4",
        title="Example Book",
        authors=["Author A"],
    )

    assert book.isbn == "9780132350884"


def test_isbn_with_invalid_characters():
    """ISBN must not contain arbitrary characters."""
    with pytest.raises(ValidationError):
        BookCreate(
            isbn="978-0-13-ABC088-4",
            title="Example Book",
            authors=["Author A"],
        )


def test_isbn_can_be_omitted():
    """ISBN is optional."""
    book = BookCreate(
        title="Example Book",
        authors=["Author A"],
    )

    assert book.isbn is None

def test_author_with_surrounding_whitespace():
    """Surrounding whitespace should be stripped."""
    book = BookCreate(
        title="Example Book",
        authors=["  Author A  "],
    )

    assert book.authors == ["Author A"]


def test_author_with_only_whitespace():
    """An author name containing only whitespace must be rejected."""
    with pytest.raises(ValidationError):
        BookCreate(
            title="Example Book",
            authors=["   "],
        )


def test_author_name_exceeds_maximum_length():
    """Author names must not exceed 150 characters."""
    with pytest.raises(ValidationError):
        BookCreate(
            title="Example Book",
            authors=["A" * 151],
        )

def test_title_with_only_whitespace():
    """A title containing only whitespace must be rejected."""
    with pytest.raises(ValidationError):
        BookCreate(
            title="   ",
            authors=["Author A"],
        )


def test_title_exceeds_maximum_length():
    """Titles must not exceed 255 characters."""
    with pytest.raises(ValidationError):
        BookCreate(
            title="A" * 256,
            authors=["Author A"],
        )

def test_publisher_can_be_explicitly_null():
    """Publisher can be explicitly set to None."""
    book = BookCreate(
        title="Example Book",
        authors=["Author A"],
        publisher=None,
    )

    assert book.publisher is None


def test_publisher_exceeds_maximum_length():
    """Publisher names must not exceed 255 characters."""
    with pytest.raises(ValidationError):
        BookCreate(
            title="Example Book",
            authors=["Author A"],
            publisher="P" * 256,
        )

def test_update_can_clear_publisher():
    """An update can explicitly clear the publisher."""
    update = BookUpdate(publisher=None)

    data = update.model_dump(exclude_unset=True)

    assert data == {"publisher": None}


def test_update_can_clear_isbn():
    """An update can explicitly clear the optional ISBN."""
    update = BookUpdate(isbn=None)

    data = update.model_dump(exclude_unset=True)

    assert data == {"isbn": None}


def test_update_cannot_set_authors_to_empty_list():
    """A book must retain at least one author."""
    with pytest.raises(ValidationError):
        BookUpdate(authors=[])


def test_update_author_cannot_be_null():
    """Authors cannot be explicitly set to None."""
    with pytest.raises(ValidationError):
        BookUpdate(authors=None)

