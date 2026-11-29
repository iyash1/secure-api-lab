# Secure API Lab — Books API Goals & Design

**Version:** 0.1  
**Status:** Working design  
**Purpose:** Define the goals, initial API capabilities, personas, authorization model, and planned evolution of the Books API.

## 1. Purpose

The Books API is the central application for Secure API Lab. It provides a familiar resource-management domain through which we will learn REST API design, authentication, session management, authorization, token security, and API hardening. The domain is intentionally simple so that the learning effort can focus on API and security engineering.

The OpenAPI contract is the agreement between clients and the backend: it defines operations, inputs, outputs, validation, status codes, and error formats. FastAPI must implement that contract. The React UI, Postman requests, and automated tests will exercise the same API.

## 2. Project goals

- Build a REST API to create, view, search, update, and delete books.
- Use one consistent application to implement and compare security mechanisms.
- Learn session-based and token-based authentication in practice.
- Keep authentication (who is calling?) separate from authorization (what may they do?).
- Implement role-based access control (RBAC) and compare it with ACL, ABAC, and relationship-based access control.
- Test through both a browser UI and Postman/curl; automate tests with pytest and HTTPX.
- Practice positive, negative, and adversarial security testing.
- Maintain understandable Git branches, milestone tags, architecture diagrams, and decision records.
- Run frontend and backend as separate containers orchestrated by Docker Compose.

## 3. Initial API capabilities

The first implementation is an unauthenticated baseline. We will establish correct API behaviour and tests before adding security. This is a deliberate learning baseline, not a recommendation to expose an unauthenticated production API.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/books` | List books with pagination and optional search |
| `POST` | `/api/v1/books` | Create a book |
| `GET` | `/api/v1/books/{book_id}` | Retrieve a book by UUID |
| `PUT` | `/api/v1/books/{book_id}` | Replace all editable book fields |
| `PATCH` | `/api/v1/books/{book_id}` | Partially update supplied fields |
| `DELETE` | `/api/v1/books/{book_id}` | Delete a book |

## 4. Book resource

A book contains:

| Field | Description |
|---|---|
| `id` | Server-generated UUID identifying the resource |
| `isbn` | ISBN-10 or ISBN-13 value; unique in the catalogue |
| `title` | Book title |
| `authors` | One or more author names |
| `publisher` | Publisher name |
| `publication_date` | ISO 8601 calendar date (`YYYY-MM-DD`) |
| `created_at` | Server-managed creation timestamp |
| `updated_at` | Server-managed last-update timestamp |

Create and replace requests supply editable fields; the server generates the ID and timestamps. The API uses JSON, explicit validation, and consistent Problem Details-style errors. Successful creation returns `201 Created` with a `Location` header; successful deletion returns `204 No Content`.

## 5. Personas and proposed roles

A **persona** is an actor in a usage scenario; a **role** is an authorization construct. They may map one-to-one in simple examples, but they are not synonymous. These roles are planned for later modules and are not enforced by the initial unauthenticated baseline.

| Persona | Proposed role | Intended responsibilities |
|---|---|---|
| Anonymous visitor | None | Use endpoints explicitly designated public |
| Alice — reader | `reader` | View and search the catalogue |
| Bob — librarian | `librarian` | View, create, and update books |
| Administrator | `admin` | Manage books, users, and role assignments |
| Catalog integration | `service` | Perform narrowly scoped machine-to-machine operations |

## 6. Proposed authorization policy

This is the teaching policy to implement when we reach RBAC. The backend must enforce every protected operation. Hiding a UI button is a usability feature, not a security control.

| Operation | Anonymous | Reader | Librarian | Admin | Service |
|---|---:|---:|---:|---:|---:|
| List/view books | Yes | Yes | Yes | Yes | Yes |
| Create book | No | No | Yes | Yes | Scoped |
| Update book | No | No | Yes | Yes | Scoped |
| Delete book | No | No | No | Yes | No |
| Manage users/roles | No | No | No | Yes | No |

The service identity receives only explicitly granted permissions; it does not inherit admin privileges. Later we will compare role checks with resource ownership, attributes, and relationships.

## 7. Security learning plan

1. **Baseline:** unauthenticated CRUD behaviour, contract validation, and tests.
2. **Basic Auth:** HTTP Basic, `Authorization` and `WWW-Authenticate` headers, TLS, credential verification, and password hashing.
3. **Session management:** server-side sessions, cookies, session IDs, expiry, rotation, logout, invalidation, CSRF, and Redis.
4. **RBAC:** users, roles, permissions, least privilege, central authorization checks, and negative tests.
5. **Token-based authentication:** opaque tokens, JWT, claims, signing, validation, expiry, refresh, rotation, revocation, and token theft.
6. **OAuth 2.0:** delegated authorization, Authorization Code with PKCE, Client Credentials, scopes, and refresh tokens.
7. **OIDC:** identity layer, ID tokens, discovery, JWKS, UserInfo, and an identity-provider integration such as Okta.
8. **MFA:** TOTP, authenticator apps, recovery methods, and WebAuthn/passkeys.
9. **HMAC:** request signing, canonicalization, timestamps, nonces, integrity, and replay protection.
10. **Hardening:** OWASP API risks, rate limiting, audit logging, secrets management, and threat modelling.

## 8. Frontend and testing

The frontend will use **React, Vite, TypeScript, and Ant Design**. It will begin with the book catalogue and CRUD forms, then gain persona views, authentication flows, and security-learning panels as the relevant modules are reached.

The UI is an API client, not a trusted security boundary: the backend must enforce authentication and authorization regardless of what the UI displays.

We will test through the browser UI and directly through Postman and curl. Automated tests will use pytest and HTTPX. This helps distinguish UI problems, API contract problems, and backend security failures.

## 9. Containers and repository

We will use one Git repository (a **monorepo**) with independently containerized frontend and backend applications. Docker Compose will run them together.

- `backend/`: FastAPI application, tests, dependencies, and Dockerfile.
- `frontend/`: React application, package manifest, and Dockerfile.
- `specs/`: OpenAPI contract and any retained course reference.
- `docs/`: goals, architecture, learning notes, branch register, and decision records.
- `docker-compose.yml`: local multi-container orchestration.

The frontend production build will be served by Nginx; the backend will run FastAPI with Uvicorn. PostgreSQL will be introduced after the in-memory baseline; Redis may be added for server-side session storage.

## 10. Working principles

- Review the OpenAPI contract before implementation and evolve it deliberately.
- Establish a working, tested baseline before adding security.
- Keep authentication and authorization as separate concerns.
- Treat the backend as authoritative for all security decisions.
- For every module, provide objectives, a concept checklist, implementation, tests, and interview notes.
- Document each lesson branch's parent and starting point; merge completed work into `main` and tag milestones.
- Maintain diagrams and decision records so the system can be understood and revisited later.

## 11. Deliberate exclusions from the initial contract

The initial contract does not define user registration, login, session endpoints, token issuance, role administration, or identity-provider integration. We will design these interfaces when their learning modules arrive rather than prematurely choosing an approach.

The first persistence layer will be in-memory; PostgreSQL and Redis will be introduced when their concepts become relevant.

## 12. Architecture summary

The browser UI and API tools call the FastAPI backend. The backend owns validation, business rules, persistence, and all security enforcement. The frontend is served separately and communicates over HTTP. Docker Compose orchestrates the local containers.
