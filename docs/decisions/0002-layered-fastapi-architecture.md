# ADR-0002: Separate API, schema, service, ORM and database responsibilities

- **Status:** Accepted
- **Date:** 2026-12-02

## Context
HTTP handling, input validation, business operations and persistence have different responsibilities. Combining them in route handlers would make the code harder to test and harder to extend with authentication and authorization.

## Decision
Use a lightweight layered FastAPI backend:
- **API:** HTTP routes, parameters, status codes and mapping application outcomes to HTTP.
- **Schemas:** Pydantic request validation and response serialization.
- **Services:** book use cases, queries and write transaction behavior.
- **ORM models:** SQLAlchemy mappings and relationships.
- **Database infrastructure:** engine, session factory and request-scoped dependency.
- **Configuration:** environment-backed settings.

Keep API schemas separate from SQLAlchemy ORM models.

## Alternatives considered
- Route-centric implementation with SQL and business logic in endpoint functions.
- Exposing ORM models directly as the API contract.
- Introducing repositories and heavier domain abstractions immediately.

## Consequences
**Benefits:** clearer responsibilities, focused testing, independent API/storage evolution and a clear place for future security dependencies.

**Trade-offs:** more files, schema-to-ORM translation and a need to avoid abstractions without a real use case.

## Follow-up
Keep the architecture lightweight. Add repositories or further layers only when complexity justifies them.
