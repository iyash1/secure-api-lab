# Secure API Lab — Docker Development Guide

This guide explains how to configure, run, inspect, test, and maintain the local Docker development environment. It also records why the services are configured this way.

> **Scope:** This is a local development setup. It is not a production deployment. The frontend service is not included yet because the React/Vite application has not been scaffolded.

## 1. What runs in Docker?

The current Compose project contains two services:

| Service | Container | Purpose | Host access |
|---|---|---|---|
| `backend` | `secure-api-backend` | FastAPI application, Alembic and pytest | `http://localhost:8000` |
| `db` | `secure-api-db` | PostgreSQL 15 development and test databases | `localhost:5433` |

The backend and database communicate over the private Docker Compose network. The backend uses `db:5432` as the database address. Developers and desktop tools such as DBeaver connect through the published host port `localhost:5433`.

```mermaid
flowchart LR
    Dev["Developer machine"]
    DBeaver["DBeaver"]
    Curl["cURL / Postman"]
    subgraph Compose["Docker Compose network"]
        API["backend\nFastAPI :8000"]
        DB[("db\nPostgreSQL :5432")]
        API -->|"db:5432"| DB
    end
    Dev -->|"localhost:8000"| API
    Curl -->|"localhost:8000"| API
    DBeaver -->|"localhost:5433"| DB
    Dev -. "host port 5433 → container port 5432" .-> DB
```

### Repository files

```text
secure-api-lab/
├── backend/
│   ├── .dockerignore
│   ├── Dockerfile
│   └── ...
├── docker/
│   └── postgres/
│       └── init/
│           └── 01-create-test-db.sql
├── docker-compose.yml
├── .env.docker.example
├── .env.docker                 # Local secret file; never commit
├── README.md
├── README-Docker-Setup.md
└── docs/
    └── decisions/
        └── 0006-docker-compose-development-environment.md
```

## 2. Prerequisites

Install and start Docker Desktop (or Docker Engine) with Docker Compose V2.

Check the tools:

```bash
# Display Docker Engine version.
docker --version

# Display Docker Compose version.
docker compose version

# Confirm that the Docker daemon is running.
docker info
```

The API and database use host ports `8000` and `5433`. The project's Docker PostgreSQL deliberately does not use host port `5432`.

If a port is already occupied, inspect it before changing the Compose configuration:

```bash
# Check whether the API port is already in use.
lsof -nP -iTCP:8000 -sTCP:LISTEN

# Check whether the Docker PostgreSQL host port is already in use.
lsof -nP -iTCP:5433 -sTCP:LISTEN
```

## 3. Configure Docker environment variables

Compose reads `.env` automatically by default. It does **not** automatically load `.env.docker`. Therefore, use `--env-file .env.docker` with every Compose command in this guide.

Create the local file from the committed template:

```bash
# Run from the repository root.
cp .env.docker.example .env.docker
```

Generate local values:

```bash
# Generate a URL-safe PostgreSQL password (hexadecimal characters only).
openssl rand -hex 24

# Generate a separate application signing secret.
openssl rand -hex 32
```

Put the first value in `POSTGRES_PASSWORD` and the second in `JWT_SECRET_KEY`. Keep `.env.docker` out of Git. Add this exact entry to the root `.gitignore` if it is not already covered:

```gitignore
# Local Docker credentials and configuration.
.env.docker
```

### Environment variable reference

| Variable | Required? | Purpose |
|---|---|---|
| `POSTGRES_DB` | Yes | Development database name; currently `secure_api_lab` |
| `POSTGRES_USER` | Yes | PostgreSQL application role; currently `secure_api_user` |
| `POSTGRES_PASSWORD` | Yes | Local database password |
| `JWT_SECRET_KEY` | Yes | Required by the current application settings; use a random local secret even though JWT authentication is not implemented yet |
| `APP_NAME` | No | Application display name |
| `APP_ENV` | No | Environment label |
| `DEBUG` | No | Development debug setting |
| `LOG_LEVEL` | No | Application log level |

The Compose file constructs `DATABASE_URL` from the database username, password, service name and database name. The example uses a hexadecimal password to avoid URL-encoding problems with reserved URL characters. If you change this convention, URL-encode credentials before constructing a database URL.

The PostgreSQL initialization SQL currently names `secure_api_user` explicitly as the owner of the test database. If you change `POSTGRES_USER`, update `docker/postgres/init/01-create-test-db.sql` to use the same role.

## 4. Validate, build and start the environment

```bash
# Validate Compose syntax and variable interpolation.
# Be careful not to publish this output because it can contain resolved secrets.
docker compose --env-file .env.docker config

# Build the backend image and start both services in the background.
docker compose --env-file .env.docker up --build -d

# Show service state and published ports.
docker compose --env-file .env.docker ps

# Follow backend logs; press Ctrl+C to stop following logs.
docker compose --env-file .env.docker logs -f backend
```

Expected published ports:

- FastAPI: `localhost:8000`
- PostgreSQL for DBeaver: `localhost:5433`

The `db` service has a health check. Compose waits for PostgreSQL to become healthy before starting the backend. The backend itself does not currently have a Docker health check; `Up` in `docker compose ps` means its container process is running, not that every API route has been checked.

## 5. Apply database migrations

Migrations are run explicitly rather than automatically during container startup. This keeps schema changes visible and avoids hiding migration failures inside the application startup process.

```bash
# Apply all pending migrations to the Docker development database.
docker compose --env-file .env.docker exec backend alembic upgrade head

# Display the current database revision.
docker compose --env-file .env.docker exec backend alembic current
```

The expected current revision for the present Books API baseline is:

```text
e48b23ff3e1b (head)
```

On a newly initialized database, `alembic current` may initially show no revision. After `upgrade head`, it should report the revision above.

## 6. Verify the application

```bash
# Check that the Swagger UI endpoint responds.
curl -I http://localhost:8000/docs

# Check the health endpoint.
curl -i http://localhost:8000/health

# List books from the Docker-backed database.
curl -i http://localhost:8000/api/v1/books
```

The Books collection may initially be empty. Use Swagger UI, cURL or Postman to create a book and verify the CRUD endpoints.

## 7. Connect DBeaver to Docker PostgreSQL

Create a separate DBeaver connection for the Docker-managed database:

| Setting | Value |
|---|---|
| Driver | PostgreSQL |
| Host | `localhost` |
| Port | `5433` |
| Database | `secure_api_lab` |
| Username | `secure_api_user` |
| Password | Value in your local `.env.docker` |

The existing host PostgreSQL installation on port `5432` remains separate and is not modified by this Compose setup.

The Docker PostgreSQL data is stored in the named volume `postgres_data`, not in the container's writable layer.

## 8. Run the backend tests

Compose sets `TEST_DATABASE_URL` to the separate `secure_api_lab_test` database.

```bash
# Run the complete backend test suite inside the backend container.
docker compose --env-file .env.docker exec backend pytest -v
```

The test setup checks that the database name ends in `_test`. It creates the schema for the test session and drops the tables at the end of the session. Individual tests use transaction rollback for isolation.

**Never point `TEST_DATABASE_URL` at `secure_api_lab` or any database containing data you need to keep.** The test fixture is intentionally destructive to the schema in the configured test database.

The test database is created by `docker/postgres/init/01-create-test-db.sql`. PostgreSQL executes files in `/docker-entrypoint-initdb.d` only when the data directory is initialized for the first time (that is, when the named volume is empty).

If the Docker volume already existed before the init script was added, the test database will not be created by simply restarting the containers. Check databases:

```bash
# List databases in the Docker PostgreSQL instance.
docker compose --env-file .env.docker exec db \
  psql -U secure_api_user -d postgres -c '\l'
```

If `secure_api_lab_test` is missing, create it manually:

```bash
# Create the dedicated test database without deleting the existing volume.
docker compose --env-file .env.docker exec db \
  psql -U secure_api_user -d postgres \
  -c 'CREATE DATABASE secure_api_lab_test OWNER secure_api_user;'
```

## 9. Everyday Docker commands

Run all commands from the repository root and include `--env-file .env.docker`.

```bash
# Show running services.
docker compose --env-file .env.docker ps

# Follow logs for both services.
docker compose --env-file .env.docker logs -f

# Follow only backend logs.
docker compose --env-file .env.docker logs -f backend

# Follow only PostgreSQL logs.
docker compose --env-file .env.docker logs -f db

# Open a shell in the backend container.
docker compose --env-file .env.docker exec backend sh

# Open a PostgreSQL interactive shell.
docker compose --env-file .env.docker exec db \
  psql -U secure_api_user -d secure_api_lab

# Stop and remove containers and the Compose network, preserving database data.
docker compose --env-file .env.docker down

# Start existing services again.
docker compose --env-file .env.docker up -d

# Rebuild the backend image after changing backend dependencies or the Dockerfile.
docker compose --env-file .env.docker up --build -d backend
```

### Important: preserve or delete database data

`docker compose down` removes containers and the Compose network but keeps the named `postgres_data` volume.

`docker compose down -v` also deletes the named volume and therefore deletes the Docker PostgreSQL databases and their data. Do not use `-v` as a routine cleanup command. Only use it when you deliberately intend to destroy and recreate the Docker database environment.

## 10. Design decisions and trade-offs

| Decision | Why this approach was selected | Consequence / trade-off |
|---|---|---|
| PostgreSQL runs in Docker | Gives the project a repeatable database environment without replacing the developer's existing local PostgreSQL | Developers need Docker resources and a separate DBeaver connection |
| Host port `5433` maps to container port `5432` | Avoids colliding with the existing host PostgreSQL on `5432` | Host tools must use `5433`; containers use `db:5432` |
| Compose service DNS name `db` | Services communicate through Compose's private network and stable service discovery | `localhost` is incorrect as the backend's database host |
| Named volume `postgres_data` | Keeps database files across container recreation | Data remains until the volume is explicitly removed |
| Separate `_test` database | Prevents the test fixture from operating on development data | The test database must exist and remain disposable |
| PostgreSQL init script | Creates the test database on first initialization | Init scripts do not rerun when the volume already contains a database cluster |
| Explicit Alembic command | Makes schema changes deliberate and visible | Developers must apply migrations after starting a fresh database |
| Backend source bind mount and Uvicorn reload | Supports rapid local code changes without rebuilding for every source edit | This is a development-only setup |
| `.env.docker` supplied with `--env-file` | Keeps Docker-specific settings distinct from the backend's local `.env` | Every Compose command must specify the env file |
| No frontend service yet | The frontend application has not been scaffolded | Add the frontend service after its package and Docker setup exist |

See [ADR 0006 — Docker Compose development environment](docs/decisions/0006-docker-compose-development-environment.md) for the decision record.

## 11. Troubleshooting

### Compose says `POSTGRES_USER` is missing

You probably ran `docker compose ps` without specifying the Docker environment file. Compose auto-loads `.env`, not `.env.docker`.

Use:

```bash
docker compose --env-file .env.docker ps
```

### Port 5433 is already in use

Find the process listening on the port:

```bash
lsof -nP -iTCP:5433 -sTCP:LISTEN
```

Stop or reconfigure the conflicting service, or deliberately change the host-side port mapping in `docker-compose.yml`. If you change it, update the DBeaver instructions too. The container-side PostgreSQL port remains `5432`.

### Backend cannot connect to PostgreSQL

Check that the database service is healthy and inspect its logs:

```bash
docker compose --env-file .env.docker ps
docker compose --env-file .env.docker logs db
docker compose --env-file .env.docker logs backend
```

Inside the Compose network, the backend must use host `db` and port `5432`, not `localhost:5433`.

### Alembic reports no current revision

On a newly created development database, this is expected before the first migration. Apply migrations:

```bash
docker compose --env-file .env.docker exec backend alembic upgrade head
```

### Test database does not exist

The initialization script runs only for a fresh PostgreSQL data volume. Follow the manual test-database creation instructions in section 8. Do not delete the volume merely to rerun initialization unless you intend to lose its data.

### Backend dependency changes are not reflected

The backend dependencies are installed when the image is built. Rebuild after changing `backend/requirements.txt`:

```bash
docker compose --env-file .env.docker up --build -d backend
```

## 12. Known issue / TODO

### TODO — Investigate Starlette TestClient deprecation warning

**Observed:** 2 December 2026, after running the backend test suite in Docker.

```text
StarletteDeprecationWarning:
Using `httpx` with `starlette.testclient` is deprecated;
install `httpx2` instead.
```

**Observed test result:** `58 passed, 1 warning`.

**Versions visible in the warning context / uploaded dependency set:**

- FastAPI `0.165.0`
- Starlette `1.10.0`
- HTTPX `0.29.0`

**Current impact:** Non-blocking deprecation warning. The test suite passes; this is not a failing test.

**Follow-up work:**

- [ ] Check the FastAPI and Starlette compatibility guidance for the installed versions.
- [ ] Confirm the supported test-client transport/dependency combination before changing packages.
- [ ] Evaluate the warning's suggested `httpx2` package and its compatibility with the current FastAPI/Starlette versions.
- [ ] Make the smallest compatible dependency change, if required.
- [ ] Rebuild the backend image and rerun all tests.
- [ ] Record the final dependency decision and remove this TODO only after the warning is resolved or an explicit decision is documented.

Do not install or upgrade testing dependencies blindly just to silence the warning. Preserve the currently passing test baseline while investigating.

## 13. Current scope and future changes

- The current Compose file runs PostgreSQL and the FastAPI backend only.
- The React + Vite + TypeScript + Ant Design frontend is planned but not yet scaffolded. Add a frontend service once the application exists.
- Redis will be introduced when the session-authentication lessons require server-side session storage.
- This configuration uses a development bind mount and Uvicorn auto-reload. A production deployment would need a separate configuration, secret handling, process model, network exposure policy, health checks and operational controls.
- Keep Docker work proportional to the project's main goal: learning and implementing Authentication and Authorization correctly.
