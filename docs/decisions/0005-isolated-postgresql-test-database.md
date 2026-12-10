# ADR-0005: Isolate automated tests in a PostgreSQL test database

- **Status:** Accepted
- **Date:** 2026-12-02

## Context
Integration tests exercise SQLAlchemy persistence and database constraints. They must not modify the developer's working database. The current fixture creates test tables, wraps each test in an outer transaction, rolls it back, and drops the test schema at session teardown.

## Decision
Use a dedicated PostgreSQL database configured through `TEST_DATABASE_URL`. Require its name to end in `_test`; refuse to run if the variable is missing or the name fails the guard.

Use a SQLAlchemy test session with `join_transaction_mode="create_savepoint"` inside each test's outer transaction. Roll back after each test and drop metadata tables at session teardown.

## Alternatives considered
- Use the development database: risks contaminating developer data.
- Use SQLite: does not exercise the selected PostgreSQL engine.
- Create a separate database for every test: stronger physical isolation but unnecessary setup overhead for the current suite.

## Consequences
**Benefits:** tests use the same engine as development; test writes are rolled back; the database-name guard reduces accidental destructive operations.

**Trade-offs:** a test database must be provisioned; environment configuration matters; the suffix guard is not a substitute for checking the URL.

## Follow-up
Keep test, development and production databases separate. If tests become parallel, use separate schemas or databases per worker.
