# Testing Guide

## 1. Testing goals

The test suite protects three contracts:

1. **Schema contract** — accepted input and normalization.
2. **API contract** — HTTP status codes, response bodies and endpoint behavior.
3. **Persistence behavior** — constraints, relationships and transaction outcomes.

The current stack uses `pytest`, FastAPI's `TestClient` and SQLAlchemy against PostgreSQL.

## 2. Test layout

```text
backend/
└── tests/
    ├── conftest.py
    ├── test_health.py
    ├── test_book_schemas.py
    └── test_books_api.py
```

| File | Responsibility |
|---|---|
| `conftest.py` | Shared fixtures, PostgreSQL test engine, transaction isolation and dependency override |
| `test_health.py` | Health endpoint behavior |
| `test_book_schemas.py` | Pydantic validation, ISBN rules and update semantics |
| `test_books_api.py` | HTTP-level Books API behavior |

## 3. Configure the test database

Tests must use a dedicated PostgreSQL database whose name ends in `_test`. The fixture checks this suffix and refuses to run otherwise.

Example database name: `secure_api_lab_test`.

```bash
export TEST_DATABASE_URL='postgresql+psycopg://<username>:<URL_ENCODED_PASSWORD>@localhost:5432/secure_api_lab_test'
```

URL-encode reserved characters in the password. For example, `$` becomes `%24` and `@` becomes `%40`. Keep the complete URL in single quotes so the shell does not expand special characters.

The test fixture reads `TEST_DATABASE_URL` from the process environment. Do not assume that the application's `backend/.env` file is automatically loaded by the fixture.

## 4. Run the suite

From the repository root, with the project virtual environment activated:

```bash
export TEST_DATABASE_URL='postgresql+psycopg://<username>:<URL_ENCODED_PASSWORD>@localhost:5432/secure_api_lab_test'
pytest backend/tests -v
```

Useful variants:

```bash
# Run one test module
pytest backend/tests/test_book_schemas.py -v

# Run tests whose names contain a substring
pytest backend/tests -k isbn -v

# Stop after the first failure
pytest backend/tests -x -v

# Show print output
pytest backend/tests -s -v
```

## 5. How database isolation works

1. A session-scoped engine connects to `TEST_DATABASE_URL`.
2. The fixture checks that the database name ends in `_test`.
3. Test tables are created from SQLAlchemy metadata before tests run.
4. Each test gets a connection and an outer transaction.
5. The SQLAlchemy test session uses `join_transaction_mode="create_savepoint"`.
6. Application code can call `commit()` while the outer test transaction remains available for cleanup.
7. At the end of each test, the session closes and the outer transaction rolls back.
8. At session teardown, the fixture drops the metadata tables and disposes the engine.

This is why test data should not remain after a successful test run. The test database is also expected to be empty of these application tables afterwards.

**Important:** `Base.metadata.drop_all()` is destructive to tables represented in the imported SQLAlchemy metadata. Never point `TEST_DATABASE_URL` at development or production. The `_test` suffix guard is an additional safety check, not a replacement for verifying the URL.

## 6. What to test when changing the API

### Schema changes
- Required and optional fields.
- Minimum and maximum lengths.
- Whitespace-only strings.
- Null versus omitted values for PATCH.
- ISBN normalization and checksum edge cases.
- Empty author lists and invalid author names.

### Endpoint changes
- Success status and response schema.
- Invalid path, query and body values.
- Missing resource behavior.
- Duplicate ISBN behavior.
- Pagination boundaries and combined filters.
- Delete behavior and related-row cleanup.

### Database changes
- Primary and foreign keys.
- Unique constraints.
- Nullability.
- Cascade behavior.
- Migration upgrade and downgrade behavior.

## 7. Manual testing with curl

Automated tests should be the repeatable safety net. Use `curl` to inspect the HTTP interface directly while developing or debugging.

```bash
# Health
curl -i http://127.0.0.1:8000/health

# List books
curl -i "http://127.0.0.1:8000/api/v1/books"

# Inspect response headers and status
curl -v http://127.0.0.1:8000/api/v1/books
```

Use the [API Guide](api-guide.md) for create, retrieve, patch and delete examples.

## 8. Troubleshooting

| Symptom | Likely cause / check |
|---|---|
| `TEST_DATABASE_URL must be configured` | Export the variable in the same terminal session |
| Database name guard fails | Check the URL database name; do not bypass the guard to use a development DB |
| Connection refused | Confirm PostgreSQL is running and listening on the expected host/port |
| Authentication failed | Verify role, password and URL encoding |
| Missing tables | Check model imports and metadata registration; fixture creates tables at test startup |
| Tables disappear after tests | Expected: fixture drops metadata tables at session teardown |
| Tests use stale app DB settings | Fixture uses `TEST_DATABASE_URL`, not ordinary `DATABASE_URL` |

## 9. Testing principles

- Keep tests deterministic and independent.
- Never depend on test execution order.
- Use the dedicated test database.
- Add regression tests when fixing a bug.
- Test through the public API where practical; test schemas directly for focused validation rules.
- Keep test expectations aligned with the OpenAPI contract.
