# Request and Response Lifecycle

## 1. Overview

A request passes through the HTTP layer, validation, dependency injection, application logic and persistence. The response travels back through serialization and the HTTP layer.

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant F as FastAPI
    participant V as Pydantic schema
    participant D as get_db dependency
    participant R as API route
    participant S as Book service
    participant DB as PostgreSQL

    C->>F: HTTP request
    F->>V: Validate path/query/body
    alt Request invalid
        V-->>F: Validation errors
        F-->>C: 422 JSON response
    else Request valid
        F->>D: Resolve database dependency
        D->>DB: Create/use DB session
        D-->>R: Inject SQLAlchemy Session
        R->>S: Invoke book use case
        S->>DB: SELECT / INSERT / UPDATE / DELETE
        DB-->>S: Rows / constraint result
        S-->>R: ORM object or domain exception
        R->>V: Response model validation/serialization
        V-->>F: JSON-compatible response
        F-->>C: HTTP response
        F-->>D: Dependency cleanup
        D->>DB: Close session
    end
```

This is a conceptual flow. Dependency resolution and response serialization are framework-managed; exact internal call order can vary by endpoint and failure path.

## 2. Step-by-step

1. **Client sends an HTTP request.** It includes a method, URL, headers and, for write operations, usually a JSON body.
2. **FastAPI matches the route.** It selects the endpoint based on HTTP method and path.
3. **Pydantic validates inputs.** Path parameters, query parameters and request bodies are parsed and validated against declared types and schemas.
4. **FastAPI resolves dependencies.** The `get_db` dependency provides the endpoint with a SQLAlchemy `Session`.
5. **The route delegates to a service.** The route handles HTTP concerns; the service performs the book use case.
6. **The service interacts with PostgreSQL.** SQLAlchemy translates ORM operations into SQL. Write operations commit when successful.
7. **The service returns data or raises a domain exception.** For example, a missing book becomes `BookNotFoundError`.
8. **The route maps domain outcomes to HTTP.** A missing book maps to `404`; a duplicate ISBN maps to `409`.
9. **FastAPI serializes the response.** The declared response schema controls the public response shape.
10. **The dependency cleans up.** The request-scoped database session is closed.

## 3. Example: create-book flow

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant Route as POST /api/v1/books
    participant Schema as BookCreate
    participant Service as create_book()
    participant DB as PostgreSQL

    Client->>Route: POST JSON payload
    Route->>Schema: Validate title, authors, ISBN
    alt Invalid payload
        Schema-->>Client: 422 Validation Error
    else Valid payload
        Schema-->>Route: BookCreate object
        Route->>Service: create_book(db, payload)
        Service->>DB: Check existing ISBN
        alt ISBN already exists
            DB-->>Service: Existing book found
            Service-->>Route: DuplicateISBNError
            Route-->>Client: 409 Conflict
        else ISBN available
            Service->>DB: INSERT books and book_authors
            DB-->>Service: Commit successful
            Service->>DB: Refresh persisted book
            DB-->>Service: Book with generated values
            Service-->>Route: Book ORM object
            Route-->>Client: 201 Created + BookResponse
        end
    end
```

The database unique constraint is still necessary. Two concurrent requests can both pass the initial existence check; the database constraint prevents both from inserting the same non-null ISBN.

## 4. Where failures occur

| Failure | Detected by | Expected HTTP result |
|---|---|---|
| Invalid UUID path parameter | FastAPI validation | `422` |
| Invalid body or query parameter | Pydantic / FastAPI | `422` |
| Book ID does not exist | Service | `404` |
| ISBN already belongs to another book | Service / database constraint handling | `409` |
| Unexpected database or programming error | Application/runtime | Server error; should not be disguised as a client error |

## 5. Security note for future lessons

Authentication and authorization are not part of the current baseline. When introduced, identity verification and access-policy enforcement will be inserted into the request path before protected service operations are allowed to proceed. The frontend must never be the only enforcement point.
