# Architecture Overview

## 1. Current architecture

The backend uses a layered structure. Each layer has a focused responsibility, making the application easier to test and giving future security features a clear place to live.

```mermaid
flowchart TB
    Client["HTTP client<br/>curl / Postman / future UI"]
    Routes["API layer<br/>FastAPI routes"]
    Schemas["Schema layer<br/>Pydantic v2"]
    Services["Service layer<br/>Book use cases"]
    Dependency["DB dependency<br/>get_db"]
    Session["SQLAlchemy Session"]
    Engine["SQLAlchemy Engine / pool"]
    DB[("PostgreSQL")]

    Client --> Routes
    Routes --> Schemas
    Routes --> Dependency
    Routes --> Services
    Dependency --> Session
    Services --> Session
    Session --> Engine
    Engine --> DB
```

## 2. Layer responsibilities

| Layer | Current location | Responsibility |
|---|---|---|
| Application entry point | `app/main.py` | Creates the FastAPI application and includes routers |
| API / transport | `app/api/` | Defines HTTP paths, parameters, dependencies and status codes |
| Input/output schemas | `app/schemas/` | Validates incoming data and shapes outgoing representations |
| Services | `app/services/` | Implements book use cases, queries and transaction behavior |
| ORM models | `app/models/` | Maps Python classes to database tables and relationships |
| Database infrastructure | `app/db/` | Defines metadata base, engine, session factory and request dependency |
| Configuration | `app/core/` | Loads application settings |
| Migrations | `alembic/` | Tracks and applies database schema changes |
| Tests | `backend/tests/` | Verifies schemas, endpoints and persistence behavior |

## 3. Why separate schemas from ORM models?

They represent different boundaries:

- A **Pydantic schema** describes what the API accepts or returns.
- A **SQLAlchemy model** describes how data is stored and related in the database.

For example, the API accepts author names as a simple JSON array:

```json
{"title": "Clean Code", "authors": ["Robert C. Martin"]}
```

The database stores those names as rows in `book_authors`, linked to the parent book. `BookResponse` converts the ORM relationship back into a list of strings.

This separation prevents the database representation from becoming the public API contract by accident.

## 4. Request-scoped database sessions

The API obtains a database session through the `get_db` dependency. The dependency yields a session and closes it when request processing is complete. The service layer uses that session to query and persist data.

The SQLAlchemy `Engine` is a long-lived process-level object that manages database connectivity and pooling. A `Session` is a shorter-lived unit-of-work object; it is not the same thing as an HTTP session.

## 5. Transaction ownership

The current service functions perform commits for write operations and roll back when a database integrity failure must be handled. This keeps transaction behavior close to the use case that knows whether the operation succeeded.

When future use cases span multiple services or aggregates, revisit transaction boundaries deliberately rather than adding commits indiscriminately.

## 6. Error translation

The service layer raises domain-oriented exceptions such as `BookNotFoundError` and `DuplicateISBNError`. The API layer translates these into HTTP responses such as `404 Not Found` and `409 Conflict`. This keeps HTTP-specific status codes out of core book operations.

## 7. Current boundaries and future evolution

Current baseline:
- One FastAPI backend.
- PostgreSQL persistence.
- SQLAlchemy ORM and Alembic migrations.
- Pydantic request/response validation.
- No authentication or authorization yet.

Planned future additions should preserve separation of concerns:
- Authentication dependencies establish the caller's identity.
- Authorization policy checks decide whether that identity may perform an operation.
- The service layer remains responsible for the business operation and persistence.
- Security-sensitive decisions must be enforced by the backend, not only by a future frontend.
