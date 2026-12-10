# ADR 0006: Docker Compose development environment

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision owners:** Secure API Lab maintainers

## Context

Secure API Lab needs a repeatable local environment for the existing FastAPI Books API and PostgreSQL database. The developer already has a host PostgreSQL installation listening on port `5432`, and uses DBeaver to inspect database state.

The project also needs an isolated test database because the pytest fixture creates and drops tables during a test session. The environment should be straightforward for contributors to start, inspect and reset without risking the host database or development data.

The frontend has not yet been scaffolded, so it is not part of the current Compose application.

## Decision

Use Docker Compose for the local development backend and database, with these services:

- `db`: PostgreSQL 15.
- `backend`: Python 3.12 / FastAPI application.

Use the following configuration:

1. Publish PostgreSQL container port `5432` on host port `5433`.
2. Connect the backend to PostgreSQL using Compose DNS name `db` and container port `5432`.
3. Persist PostgreSQL data in a named volume called `postgres_data`.
4. Create a separate `secure_api_lab_test` database through a PostgreSQL initialization script on first volume initialization.
5. Provide Docker-specific environment variables through root `.env.docker.example` and a local, ignored `.env.docker` file.
6. Require `docker compose --env-file .env.docker` for Compose commands.
7. Bind-mount the backend source directory and use Uvicorn reload for local development.
8. Apply Alembic migrations explicitly with `alembic upgrade head`, not automatically during container startup.
9. Run tests against `secure_api_lab_test`, never the development database.
10. Defer the frontend service until the React/Vite application has been scaffolded. Add Redis when the session-authentication work requires it.

## Rationale

- Host port `5433` avoids changing or conflicting with the existing host PostgreSQL service on `5432`.
- Compose service discovery gives the backend a stable database hostname (`db`) independent of host port mappings.
- A named volume preserves database state when containers are recreated.
- A dedicated test database protects development data from destructive test fixture setup.
- Explicit migrations make schema changes visible and failures easier to diagnose.
- A bind mount and reload mode shorten the backend development feedback loop.
- Keeping Docker-specific variables in `.env.docker` separates container configuration from the backend's local `.env` configuration.

## Consequences

### Positive

- Contributors can run the backend and database with one Compose command.
- The host PostgreSQL installation remains untouched.
- DBeaver can inspect the Docker database through `localhost:5433`.
- Development and test databases are separate.
- Database state survives ordinary `docker compose down` and container recreation.
- Backend source changes are available inside the running container.

### Trade-offs and constraints

- Contributors must use `--env-file .env.docker`; plain `docker compose` will not load that file automatically.
- The PostgreSQL initialization script runs only when the data volume is first initialized. Existing volumes do not rerun it.
- The initialization SQL currently assumes the database role is named `secure_api_user`; changing `POSTGRES_USER` requires updating the SQL.
- `docker compose down -v` deletes the database volume and its data.
- The current Compose setup is for local development, not production.
- The frontend is not yet included.
- The test fixture drops tables in the configured test database; that database must remain disposable.

## Alternatives considered

### Use the existing host PostgreSQL instance

Not selected for the default Docker workflow. It would couple the containerized application to a host-specific service and require contributors to provision PostgreSQL manually. The host instance remains available as a separate non-Docker development option.

### Publish container PostgreSQL on host port 5432

Not selected because the developer already uses host port `5432`.

### Run database migrations automatically when the backend starts

Not selected. Explicit migration execution makes schema changes visible and avoids coupling every application startup to migration execution.

### Add frontend and Redis containers immediately

Deferred. The frontend application does not exist yet, and Redis is not needed until server-side session authentication is introduced. Adding them now would increase setup complexity without supporting the current learning milestone.

## Operational references

See [README-Docker-Setup.md](../../README-Docker-Setup.md) for setup, commands, verification, DBeaver connection, test database safety, troubleshooting and known issues.
