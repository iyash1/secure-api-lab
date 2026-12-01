
from uuid import uuid4


def create_book(client, **overrides):
    """Helper for creating a valid book during tests."""

    payload = {
        "isbn": "9780132350884",
        "title": "Clean Code",
        "authors": ["Robert C. Martin"],
        "publisher": "Prentice Hall",
        "publication_date": "2008-08-01",
    }

    payload.update(overrides)

    return client.post("/api/v1/books", json=payload)


def test_create_book(client):
    """A valid request should create a book."""

    response = create_book(client)

    assert response.status_code == 201

    body = response.json()
    assert body["title"] == "Clean Code"
    assert body["isbn"] == "9780132350884"
    assert body["authors"] == ["Robert C. Martin"]
    assert body["id"] is not None


def test_create_book_without_optional_fields(client):
    """Optional fields can be omitted."""

    response = create_book(
        client,
        isbn=None,
        publisher=None,
        publication_date=None,
    )

    assert response.status_code == 201

    body = response.json()
    assert body["isbn"] is None
    assert body["publisher"] is None


def test_duplicate_isbn_returns_conflict(client):
    """The same ISBN cannot be assigned to two books."""

    first = create_book(client)
    second = create_book(client, title="Another Book")

    assert first.status_code == 201
    assert second.status_code == 409


def test_invalid_isbn_returns_validation_error(client):
    response = create_book(client, isbn="9780132350885")

    assert response.status_code == 422


def test_missing_required_field_returns_validation_error(client):
    response = client.post(
        "/api/v1/books",
        json={"authors": ["Robert C. Martin"]},
    )

    assert response.status_code == 422


def test_get_book(client):
    created = create_book(client)
    book_id = created.json()["id"]

    response = client.get(f"/api/v1/books/{book_id}")

    assert response.status_code == 200
    assert response.json()["id"] == book_id


def test_get_nonexistent_book_returns_404(client):
    response = client.get(f"/api/v1/books/{uuid4()}")

    assert response.status_code == 404


def test_invalid_book_id_returns_422(client):
    response = client.get("/api/v1/books/not-a-uuid")

    assert response.status_code == 422


def test_list_books(client):
    create_book(client)
    create_book(
        client,
        isbn="9781491950296",
        title="Fluent Python",
        authors=["Luciano Ramalho"],
    )

    response = client.get("/api/v1/books")

    assert response.status_code == 200

    body = response.json()
    assert body["total"] == 2
    assert len(body["items"]) == 2


def test_list_books_pagination(client):
    create_book(client)
    create_book(
        client,
        isbn="9781491950296",
        title="Fluent Python",
        authors=["Luciano Ramalho"],
    )

    response = client.get(
        "/api/v1/books",
        params={"page": 1, "page_size": 1},
    )

    assert response.status_code == 200

    body = response.json()
    assert len(body["items"]) == 1
    assert body["total"] == 2
    assert body["total_pages"] == 2


def test_list_books_search(client):
    create_book(client)
    create_book(
        client,
        isbn="9781491950296",
        title="Fluent Python",
        authors=["Luciano Ramalho"],
    )

    response = client.get(
        "/api/v1/books",
        params={"search": "fluent"},
    )

    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert response.json()["items"][0]["title"] == "Fluent Python"


def test_invalid_page_size_returns_422(client):
    response = client.get(
        "/api/v1/books",
        params={"page_size": 500},
    )

    assert response.status_code == 422


def test_patch_book(client):
    created = create_book(client)
    book_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/books/{book_id}",
        json={"title": "Clean Code - Revised"},
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Clean Code - Revised"
    assert response.json()["publisher"] == "Prentice Hall"


def test_patch_can_clear_nullable_field(client):
    created = create_book(client)
    book_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/books/{book_id}",
        json={"publisher": None},
    )

    assert response.status_code == 200
    assert response.json()["publisher"] is None


def test_patch_can_replace_authors(client):
    created = create_book(client)
    book_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/books/{book_id}",
        json={"authors": ["Author One", "Author Two"]},
    )

    assert response.status_code == 200
    assert response.json()["authors"] == ["Author One", "Author Two"]


def test_patch_duplicate_isbn_returns_conflict(client):
    create_book(client)

    second = create_book(
        client,
        isbn="9781491950296",
        title="Fluent Python",
        authors=["Luciano Ramalho"],
    )

    book_id = second.json()["id"]

    response = client.patch(
        f"/api/v1/books/{book_id}",
        json={"isbn": "9780132350884"},
    )

    assert response.status_code == 409


def test_patch_nonexistent_book_returns_404(client):
    response = client.patch(
        f"/api/v1/books/{uuid4()}",
        json={"title": "Updated"},
    )

    assert response.status_code == 404


def test_delete_book(client):
    created = create_book(client)
    book_id = created.json()["id"]

    response = client.delete(f"/api/v1/books/{book_id}")

    assert response.status_code == 204

    get_response = client.get(f"/api/v1/books/{book_id}")
    assert get_response.status_code == 404


def test_delete_nonexistent_book_returns_404(client):
    response = client.delete(f"/api/v1/books/{uuid4()}")

    assert response.status_code == 404


from sqlalchemy import select, func

from app.models.book import BookAuthor


# ---------------------------------------------------------
# PATCH behaviour
# ---------------------------------------------------------

def test_patch_empty_payload_returns_422(client):
    """An empty PATCH request must not be accepted."""

    created = create_book(client)
    book_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/books/{book_id}",
        json={},
    )

    assert response.status_code == 422


def test_patch_can_clear_isbn(client):
    """A nullable ISBN can explicitly be cleared."""

    created = create_book(client)
    book_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/books/{book_id}",
        json={"isbn": None},
    )

    assert response.status_code == 200
    assert response.json()["isbn"] is None


def test_patch_can_clear_publisher_and_isbn(client):
    """Multiple nullable fields can be cleared together."""

    created = create_book(client)
    book_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/books/{book_id}",
        json={
            "isbn": None,
            "publisher": None,
        },
    )

    assert response.status_code == 200
    assert response.json()["isbn"] is None
    assert response.json()["publisher"] is None


# ---------------------------------------------------------
# Author validation and relationships
# ---------------------------------------------------------

def test_patch_empty_authors_returns_422(client):
    """A book must retain at least one author."""

    created = create_book(client)
    book_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/books/{book_id}",
        json={"authors": []},
    )

    assert response.status_code == 422


def test_patch_null_authors_returns_422(client):
    """Authors cannot be explicitly set to null."""

    created = create_book(client)
    book_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/books/{book_id}",
        json={"authors": None},
    )

    assert response.status_code == 422


def test_multiple_authors_are_returned_in_order(client):
    """Author order should be preserved."""

    response = create_book(
        client,
        authors=["Author One", "Author Two", "Author Three"],
    )

    assert response.status_code == 201
    assert response.json()["authors"] == [
        "Author One",
        "Author Two",
        "Author Three",
    ]


def test_list_books_by_author(client):
    """Author filtering should find matching books."""

    create_book(
        client,
        isbn="9781491950296",
        title="Fluent Python",
        authors=["Luciano Ramalho"],
    )

    create_book(
        client,
        isbn="9780134685991",
        title="Effective Java",
        authors=["Joshua Bloch"],
    )

    response = client.get(
        "/api/v1/books",
        params={"author": "luciano"},
    )

    assert response.status_code == 200
    body = response.json()

    assert body["total"] == 1
    assert body["items"][0]["title"] == "Fluent Python"


def test_list_books_by_second_author(client):
    """Filtering should work for any author in a multi-author book."""

    create_book(
        client,
        isbn="9781491950296",
        title="Collaborative Book",
        authors=["Author One", "Author Two"],
    )

    response = client.get(
        "/api/v1/books",
        params={"author": "Author Two"},
    )

    assert response.status_code == 200
    assert response.json()["total"] == 1


# ---------------------------------------------------------
# Search and pagination boundaries
# ---------------------------------------------------------

def test_list_books_beyond_last_page_returns_empty_items(client):
    """A page beyond the available results should be empty."""

    create_book(client)

    response = client.get(
        "/api/v1/books",
        params={"page": 10, "page_size": 1},
    )

    assert response.status_code == 200

    body = response.json()
    assert body["items"] == []
    assert body["total"] == 1
    assert body["total_pages"] == 1


def test_list_books_with_no_matches(client):
    """A search with no matching records returns an empty result."""

    create_book(client)

    response = client.get(
        "/api/v1/books",
        params={"search": "book-that-does-not-exist"},
    )

    assert response.status_code == 200

    body = response.json()
    assert body["items"] == []
    assert body["total"] == 0
    assert body["total_pages"] == 0


def test_list_books_page_zero_returns_422(client):
    """Page numbers must start at one."""

    response = client.get(
        "/api/v1/books",
        params={"page": 0},
    )

    assert response.status_code == 422


def test_list_books_page_size_zero_returns_422(client):
    """Page size must be at least one."""

    response = client.get(
        "/api/v1/books",
        params={"page_size": 0},
    )

    assert response.status_code == 422


# ---------------------------------------------------------
# Database relationship and deletion behaviour
# ---------------------------------------------------------

def test_delete_book_also_deletes_authors(client, db_session):
    """Deleting a book should remove its associated author records."""

    created = create_book(
        client,
        authors=["Author One", "Author Two"],
    )

    book_id = created.json()["id"]

    response = client.delete(f"/api/v1/books/{book_id}")

    assert response.status_code == 204

    remaining_authors = db_session.scalar(
        select(func.count())
        .select_from(BookAuthor)
        .where(BookAuthor.book_id == book_id)
    )

    assert remaining_authors == 0
