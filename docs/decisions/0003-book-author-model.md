# ADR-0003: Model author names as book-owned rows in the initial schema

- **Status:** Accepted for initial scope
- **Date:** 2026-12-02

## Context
Books support one or more authors and preserve author order. The API accepts and returns authors as a list of strings. The initial milestone does not require global author identities, biographies or author resources.

## Decision
Store author entries in `book_authors` with `book_id`, `position` and `name`. Use `(book_id, position)` as the composite primary key, `(book_id, name)` as a unique constraint, and a foreign key to `books.id` with `ON DELETE CASCADE`. Keep the API representation as a JSON string array.

## Alternatives considered
- Store author names in a JSON array in `books`: simpler, but weaker relational constraints and less convenient author filtering.
- Create global `authors` plus a many-to-many table: more reusable, but adds identity/lifecycle questions outside initial scope.
- Store one author string: does not support multiple authors.

## Consequences
**Benefits:** multiple ordered authors, relational author filtering, simple API shape and referential integrity.

**Trade-offs:** the same real-world author may appear in multiple rows; no global author identity or centralized rename operation.

## Revisit when
Author profiles, shared author identity, author endpoints or cross-book author management become requirements. Consider a dedicated `authors` table and association table through an Alembic migration.
