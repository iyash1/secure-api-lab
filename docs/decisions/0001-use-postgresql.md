# ADR-0001: Use PostgreSQL

- **Status:** Accepted
- **Date:** 2026-12-02

## Context
The Books API needs persistent relational storage and the project is intended to exercise real constraints, transactions and schema migrations. The project requires PostgreSQL rather than an in-memory or SQLite substitute.

## Decision
Use PostgreSQL in development and the target architecture. Use SQLAlchemy 2.x for ORM/database interaction, Psycopg 3 as the driver, and Alembic for migrations. Development and automated tests use separate databases.

## Alternatives considered
- **SQLite:** lightweight, but does not exercise PostgreSQL behavior consistently with the target database.
- **In-memory storage:** useful for isolated examples, but unsuitable for persistence, relational constraints and migration practice.
- **Other relational databases:** viable alternatives, but PostgreSQL is selected for this project.

## Consequences
**Benefits:** real relational constraints and migrations; same engine in development and tests; direct practice with PostgreSQL behavior.

**Trade-offs:** developers must run PostgreSQL; tests need a dedicated database; credentials and connectivity require environment-specific configuration.

## Follow-up
Keep credentials out of source control. Never point automated tests at development or production databases.
