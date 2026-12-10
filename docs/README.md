# Secure API Lab — Documentation

This directory is the developer handbook for the current Books API foundation.

| Document | Purpose |
|---|---|
| [API Guide](api-guide.md) | Endpoints, request/response formats, validation and examples |
| [Testing Guide](testing-guide.md) | Test setup, execution, isolation and troubleshooting |
| [Architecture Overview](architecture/overview.md) | Application layers and responsibilities |
| [Request/Response Lifecycle](architecture/request-response-lifecycle.md) | How an HTTP request moves through the backend |
| [Data Models](data-models.md) | SQLAlchemy entities, constraints and relationships |
| [Database & Migrations](database-migrations.md) | PostgreSQL setup, Alembic workflow and migration safety |

## Diagrams

Editable Mermaid source files are in `diagrams/`:
- `architecture-layers.mmd`
- `request-response-flow.mmd`
- `data-models-erd.mmd`
- `create-book-sequence.mmd`

GitHub renders Mermaid in Markdown. The `.mmd` files can be reused in other documentation or diagram tools.

**Scope:** These documents describe the current unauthenticated Books API baseline. Authentication, authorization, sessions, token handling and production deployment controls are future milestones, not capabilities claimed by this baseline.

Update the API guide, data model documentation and diagrams alongside implementation or migration changes.
