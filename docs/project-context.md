# Secure API Lab — Project Context

> A compact, maintained reference for developers and AI coding agents working on this repository.

## 1. Project Overview

**Project name:** Secure API Lab

**Application:** Books API

**Primary objective:** Learn, implement, test, and evaluate modern API Authentication and Authorization mechanisms through a continuously evolving Books application.

This project is both:
1. A practical software engineering project.
2. A structured security learning environment.

The Books API is the common application used to experiment with different security mechanisms.

The goal is to understand the mechanisms by implementing them, not merely reading about them.

### Core principles

- Authentication and Authorization are the primary learning objectives.
- Build on the existing Books API rather than creating separate demonstration applications.
- Preserve alternative implementations in separate Git branches.
- Select only the mechanisms appropriate for the final application architecture.
- Maintain production-conscious engineering practices without unnecessary infrastructure or scope expansion.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Language | Python 3.12 |
| Backend framework | FastAPI |
| Validation | Pydantic v2 |
| ORM | SQLAlchemy 2.x |
| Database driver | Psycopg 3 |
| Database | PostgreSQL 15 |
| Migrations | Alembic |
| Backend testing | pytest |
| Frontend | React + TypeScript |
| Frontend build | Vite |
| UI library | Ant Design |
| Infrastructure | Docker Compose |
| CI/CD | GitHub Actions |
| Security tooling | GitHub Advanced Security |

### Architecture note

SQLAlchemy runs within the FastAPI backend process and connects directly to PostgreSQL.

There is no separate SQLAlchemy service.

Redis is not currently part of the architecture. Introduce it only when a justified requirement, such as distributed session storage or rate limiting, calls for it.

## 3. Repository Structure

```text
secure-api-lab/
├── AGENTS.md
├── README.md
├── README-Docker-Setup.md
├── SECURITY.md
├── backend/
│   ├── alembic/
│   │   ├── env.py
│   │   └── versions/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── scripts/
│   │   └── seed.py
│   ├── tests/
│   ├── alembic.ini
│   └── requirements.txt
├── docker/
│   └── postgres/
├── docs/
│   ├── architecture/
│   ├── decisions/
│   ├── diagrams/
│   ├── learning/
│   ├── security/
│   ├── data-models.md
│   ├── database-migrations.md
│   └── testing-guide.md
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── package.json
├── specs/
│   └── Books API.yml
└── docker-compose.yml
```

This is a condensed representation. Refer to the repository itself for the complete file structure.

## 4. Backend Architecture

The backend follows a layered architecture.

```text
HTTP Request
    |
    v
API Router
    |
    v
Pydantic Schema Validation
    |
    v
Service Layer
    |
    v
SQLAlchemy ORM
    |
    v
PostgreSQL
```

### Responsibilities

| Component | Responsibility |
|---|---|
| `api/` | HTTP endpoints, request handling, response mapping |
| `schemas/` | Request and response validation |
| `services/` | Business logic and persistence operations |
| `models/` | Database entities and relationships |
| `db/` | Declarative Base, engine, sessions and dependencies |
| `core/` | Application configuration |
| `tests/` | Automated verification |

### Existing conventions

- SQLAlchemy 2.x typed declarative mappings.
- Pydantic v2 schemas.
- Explicit service functions for database operations.
- PostgreSQL UUID identifiers for existing Book entities.
- Database-generated timestamps using SQLAlchemy server defaults.
- Alembic for schema versioning.
- pytest for automated backend testing.

Preserve these conventions when implementing new features.

## 5. Current Database State

### Existing tables

| Table | Purpose |
|---|---|
| `books` | Stores book records |
| `book_authors` | Stores book-author relationships |
| `alembic_version` | Tracks Alembic migration revision |

### Existing relationships

```text
Book
 └── BookAuthor (one-to-many)
```

`BookAuthor` uses a composite primary key consisting of `book_id` and `position`.

The relationship uses cascade deletion when its parent Book is deleted.

### Existing migration state

```text
Revision: e48b23ff3e1b
Description: create books tables
Status: Current head
```

No User table currently exists.

### Planned User relationship

```text
User (1) -------- (N) Book
```

Each book will belong to one user through `books.owner_id`.

The owner identifier will reference `users.id`.

The ownership relationship must be enforced through database constraints and backend authorization.

## 6. Seed Data

`backend/scripts/seed.py` contains predefined mock book data.

Current sample records include:

- Clean Code — Robert C. Martin.
- The Pragmatic Programmer — Andrew Hunt and David Thomas.
- Designing Data-Intensive Applications — Martin Kleppmann.
- Refactoring — Martin Fowler.
- Sample Book Without ISBN — Sample Author.

The seed script:
- Avoids duplicate records using ISBN where available.
- Uses title as a fallback for records without ISBN.
- Reuses `BookCreate` validation.
- Reuses the existing `create_book()` service.

Preserve these sample records because they provide useful data for frontend demonstrations and security exercises.

### Planned ownership adaptation

When user accounts are introduced:
- Establish a designated development/demo owner.
- Associate seeded books with that owner.
- Assign existing unowned books to an explicitly designated legacy owner.
- Preserve the existing sample book and author data.
- Do not introduce ownership through untrusted client-supplied identifiers.

The migration and seed process must be coordinated so that existing records are not lost and ownership constraints are enforced correctly.

## 7. Security Model

### Security enforcement point

FastAPI is the authoritative security enforcement point.

The React frontend is untrusted from a security perspective.

Users can bypass frontend restrictions and call API endpoints directly.

All authentication, authorization, and security-sensitive validation must be enforced on the backend.

### Book access policy

The agreed policy is:

| Operation | Access |
|---|---|
| List books | Any authenticated user |
| Read books | Any authenticated user |
| Create books | Any authenticated user |
| Update books | Owner only |
| Delete books | Owner only |

Additional rules:
- Unauthenticated users cannot access protected book operations.
- Book ownership is assigned using the authenticated principal.
- Client-supplied `owner_id` must not be trusted.
- Administrative permissions remain undecided.

### Security requirements

See `docs/security/01/threat-register.md` for the authoritative requirements SEC-01 through SEC-10.

### Threat modelling

The initial threat model uses STRIDE:

- Spoofing
- Tampering
- Repudiation
- Information Disclosure
- Denial of Service
- Elevation of Privilege

Threats, risk ratings, mitigations, and verification criteria are maintained in the threat register.

### Architecture decisions

See `docs/security/01/architecture-decisions.md`.

Important decisions include:
- Backend as security enforcement point.
- Separate authentication and authorization responsibilities.
- Explicit book ownership policy.
- Least privilege.
- HTTPS for production.
- Evaluation of both session-based and token-based authentication.

## 8. Authentication and Authorization Learning Strategy

The project will implement and evaluate the agreed mechanisms using the same Books API.

### Planned learning areas

| Area | Learning objectives |
|---|---|
| Basic Authentication | HTTP Basic, credential verification, authentication dependencies |
| User and credentials | Registration, password hashing, credential lifecycle |
| Session authentication | Sessions, cookies, CSRF, invalidation |
| JWT | Claims, signing, validation, expiry, refresh and revocation |
| Authorization | RBAC, permissions, ownership, IDOR |
| OAuth 2.0 | Authorization Code flow, PKCE, delegated authorization |
| OpenID Connect | Identity tokens, identity providers, Okta |
| MFA | Multiple authentication factors |
| HMAC | Message authentication and request integrity |
| API keys | API access credentials and lifecycle |
| Hardening | Rate limiting, abuse prevention and security testing |

### Important distinction

The learning objective is to implement and understand the agreed mechanisms.

The final application architecture will retain the mechanisms selected after evaluation.

Not every experimental mechanism must be enabled simultaneously in the final application.

## 9. Git Workflow

### General strategy

- One repository.
- Dedicated lesson branches for individual security mechanisms.
- Preserve completed lesson branches.
- Maintain a cumulative, selected application implementation in `main`.
- Use milestone tags.
- Document branch parentage and merge decisions.

### Integration policy

Experimental authentication implementations should not automatically be merged into `main`.

Only the selected implementation, after evaluation, should be integrated into the main application.

Compatible supporting mechanisms can be evaluated separately.

### Safety rule

Always inspect:
- Current branch.
- Working tree status.
- Local and remote divergence.

Before recommending Git operations.

Never assume repository state.

## 10. Engineering and Testing Practices

### General practices

- Make incremental changes.
- Preserve existing architecture.
- Prefer maintainable and testable code.
- Avoid unnecessary dependencies and infrastructure.
- Explain important security and architectural decisions.
- Maintain documentation alongside implementation.

### Testing

Use:
- pytest for backend automated testing.
- cURL for direct API exploration.
- Postman for API testing where useful.
- React frontend for application-level interaction.
- PostgreSQL constraints and integration tests for database behavior.

Security-focused testing must include unauthorized access, invalid input, ownership manipulation, and privilege escalation scenarios where relevant.

## 11. Current Learning Progress

### Milestone 00 — Books API Foundation

**Status:** Completed.

The application foundation includes:
- FastAPI backend.
- React frontend.
- PostgreSQL database.
- SQLAlchemy models.
- Alembic migrations.
- Books CRUD operations.
- Book-author relationships.
- Sample seed data.
- Automated tests.
- GitHub Actions and GHAS baseline.

### Milestone 01 — Security Fundamentals and Threat Modelling

**Status:** Learning and documentation work completed; repository commit status should be verified separately.

Covered:
- Authentication vs authorization.
- Identity, principals and credentials.
- Trust boundaries.
- Attack surfaces.
- Security assets and CIA.
- STRIDE threat modelling.
- Risk assessment and prioritization.
- Security requirements.
- Initial architecture decisions.

### Milestone 02 — Users and Credential Management

**Status:** In progress.

Current unit: User identity and data model.

Planned work:
1. Design the User model.
2. Implement SQLAlchemy User model.
3. Establish User–Book relationship.
4. Create Alembic migration.
5. Handle existing mock book ownership.
6. Implement password hashing and verification.
7. Implement user registration.
8. Test credential and account lifecycle behavior.

## 12. Current Implementation Priorities

The immediate task is to introduce user identity into the existing Books API.

### Planned User model fields

| Field | Purpose |
|---|---|
| `id` | UUID primary key |
| `username` | Unique username |
| `email` | Unique email |
| `password_hash` | Stored password hash |
| `is_active` | Account status |
| `created_at` | Creation timestamp |
| `updated_at` | Modification timestamp |

Use a stable UUID for internal identity.

Username and email are mutable account attributes and must not be used as ownership foreign keys.

### Important pending decisions

- Finalize handling of existing book ownership.
- Coordinate seed-data adaptation with User implementation.
- Finalize User model conventions.
- Review the Alembic migration before application.

Do not assume the User model, registration endpoints, password hashing, or authentication mechanisms are already implemented.

## 13. Documentation References

| Document | Purpose |
|---|---|
| `AGENTS.md` | Repository-wide AI agent instructions |
| `docs/project-context.md` | Current project context and implementation state |
| `docs/security/01/threat-register.md` | Security threats and requirements |
| `docs/security/01/architecture-decisions.md` | Security ADRs |
| `docs/security/01/secuirty-fundamentals.md` | Existing security fundamentals notes; verify filename |
| `docs/database-migrations.md` | Migration guidance |
| `docs/data-models.md` | Data model documentation |
| `docs/testing-guide.md` | Testing guidance |
| `docs/architecture/` | Architecture documentation |

## 14. Context Maintenance Rules

Update this document when:
- The architecture changes.
- New database entities or relationships are introduced.
- A security mechanism is implemented.
- A lesson branch is completed or integrated.
- An ADR is accepted, deferred, or superseded.
- A milestone is completed.
- A known limitation or important technical decision changes.

Keep this document concise and factual.

Do not turn it into a conversation transcript.

Clearly distinguish implemented, planned, proposed, deferred, and completed work.

When uncertain about implementation state, inspect the repository rather than assuming this document is current.

---

**End of project context.**