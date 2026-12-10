# ADR-0004: Use PATCH for partial book updates

- **Status:** Accepted
- **Date:** 2026-12-02

## Context
Callers need to update selected book fields without resending the complete resource. The API must distinguish an omitted property from one explicitly set to `null`.

## Decision
Expose `PATCH /api/v1/books/{book_id}`. Do not expose `PUT` in the current baseline. Use the Pydantic update schema and `model_dump(exclude_unset=True)` so only supplied fields are applied.

For nullable fields (`isbn`, `publisher`, `publication_date`), explicit `null` clears the value. Omitted fields remain unchanged. `title` and `authors` cannot be null; authors must contain at least one entry.

## Alternatives considered
- PUT replacement semantics, requiring the full representation.
- PATCH without explicit omission/null handling.
- Separate endpoint per field.

## Consequences
**Benefits:** focused updates, defined clearing behavior and concise API surface.

**Trade-offs:** update validation needs care; tests must cover omitted, null, empty and valid values; API documentation must explain the semantics.

## Follow-up
For every new field, decide nullability and PATCH behavior. Keep Pydantic validation, OpenAPI and tests aligned.
