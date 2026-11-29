# Secure API Lab

A hands-on learning project for understanding, designing, building, testing, and securing REST APIs.

The project uses a Books API as its core application. We progressively introduce API design, authentication, session management, authorization, token security, and other API security mechanisms using practical implementations.

## 1. Objectives

- Design and implement APIs using Python and FastAPI.
- Learn session-based and token-based authentication.
- Implement Role-Based Access Control (RBAC) and explore other authorization models.
- Understand OAuth 2.0, OpenID Connect, MFA, JWT, and HMAC.
- Build a browser-based UI to exercise API functionality and security scenarios.
- Test APIs using Postman, curl, pytest, and HTTPX.
- Run the frontend and backend in separate Docker containers.
- Develop practical API security and software architecture skills.
- Maintain technical notes and implementation history for future reference and interview preparation.

## 2. Project Architecture

The project is organized as a monorepo containing independently developed frontend and backend applications.

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React, Vite, TypeScript | Browser-based application and security playground |
| UI components | Ant Design | Frontend component library |
| Backend | Python, FastAPI | REST API and security implementation |
| API specification | OpenAPI 3.1 | API contract |
| API testing | Postman, curl | Manual API testing |
| Automated testing | pytest, HTTPX | Backend and API tests |
| Containers | Docker, Docker Compose | Local application orchestration |
| Database | In-memory initially; PostgreSQL later | Application persistence |
| Session storage | Redis, when introduced | Server-side session management |
| Identity provider | Okta, when introduced | Identity and authentication integration |

## 3. Prerequisites

Ensure the following tools are installed before setting up the project locally.

| Tool | Purpose | Requirement |
|---|---|---|
| Python | Backend development | Python 3.12+ |
| PostgreSQL | Relational database | PostgreSQL 16+ |
| Node.js | Frontend development | Node.js 22 LTS+ |
| npm | Frontend package management | Bundled with Node.js |
| Git | Version control | Latest stable version |
| Docker | Containerization | Latest stable version |
| Docker Compose | Multi-container orchestration | V2 |
| Postman | API development and testing | Latest version |
| cURL | HTTP requests and API testing | Available on command line |

### Recommended development tools

- Visual Studio Code or another Python/TypeScript-compatible IDE.
- GitHub account for repository management and CI/CD.
- GitHub Actions for automated workflows and quality checks.
## 4. Repository Structure

The project follows a modular structure to keep API endpoints, business logic, data models, and security components separate.

```text
secure-api-lab/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── services/
│   │   └── main.py
│   ├── tests/
│   ├── requirements.txt
│   └── pytest.ini
│
├── frontend/
│
├── specs/
│   └── books-api.yml
│
├── docs/
│   ├── books-api-goals-and-design.md
│   ├── architecture/
│   ├── decisions/
│   ├── diagrams/
│   └── learning/
│
├── docker-compose.yml
├── README.md
└── LICENSE
```

The local Python virtual environment (`.venv`) is maintained at the repository root and is not committed to Git.

### 5. Directory Responsibilities

| Directory | Responsibility |
|---|---|
| `app/` | Main application package |
| `app/api/` | API routes and endpoint definitions |
| `app/core/` | Application configuration and security components |
| `app/models/` | Data models and validation schemas |
| `app/services/` | Business logic and service implementations |
| `tests/` | Automated tests |

The structure will evolve as additional security modules are introduced.

## 6. Development Environment Setup

We use Python's built-in `venv` module for environment isolation.

A virtual environment keeps project dependencies separate from other Python projects on the development machine.

### Step 1: Clone the repository

```bash
git clone <repository-url>

cd secure-api-lab
```

### Step 2: Create a virtual environment

```bash
python3.12 -m venv .venv
```

### Step 3: Activate the environment

**macOS / Linux**

```bash
source .venv/bin/activate
```

**Windows PowerShell**

```powershell
.venv\Scripts\Activate.ps1
```

Once activated, the terminal should display the environment name:

```text
(.venv)
```

### Step 4: Upgrade pip

```bash
python -m pip install --upgrade pip
```

### Step 5: Install project dependencies

```bash
pip install -r requirements.txt
```

If setting up the project for the first time and `requirements.txt` is not yet populated, install the packages directly:

```bash
pip install fastapi "uvicorn[standard]" pytest httpx
```

### Alternative: Conda Environment

Developers who prefer Conda can use the following commands instead of `venv`:

```bash
conda create -n secure-api-lab python=3.12 -y

conda activate secure-api-lab

pip install -r requirements.txt
```

Use either `venv` or Conda for the project environment, not both simultaneously.

## 7. Dependencies and Packages

For this learning project, `requirements.txt` currently serves as the dependency snapshot. A dedicated dependency-locking workflow may be introduced later.

## Environment Configuration

The application uses environment variables to manage configuration across development, testing, and production environments.

Sensitive configuration such as database credentials and authentication secrets must never be hardcoded into application code or committed to version control.

### Backend configuration

1. Create a local environment file by copying the example:

   ```bash
   cp .env.example backend/.env
   ```

   Run this command from the repository root.

2. Update `backend/.env` with your local configuration.

   Example:

   ```dotenv
   APP_NAME=Secure API Lab
   APP_ENV=development
   DEBUG=true

   DATABASE_URL=postgresql+psycopg://<username>:<password>@localhost:5432/secure_api_lab

   LOG_LEVEL=DEBUG
   ```

3. Ensure that the PostgreSQL database and application user exist before starting the backend.

4. Install the required dependencies and run database migrations before launching the application.

### Environment files

| File | Purpose | Committed to Git? |
|---|---|---|
| `.env.example` | Documents required environment variables and example values | Yes |
| `backend/.env` | Local backend configuration and credentials | No |
| `frontend/.env.local` | Local frontend configuration | No |

### Security guidelines

- Never commit `.env` files, database passwords, API keys, JWT signing keys, or other credentials.
- Keep `.env.example` updated whenever new configuration variables are introduced.
- Use separate configuration and credentials for development, testing, staging, and production.
- Production secrets must be supplied through an appropriate secrets-management mechanism rather than committed environment files.
- Never expose sensitive backend configuration through frontend environment variables.
- If a credential is accidentally committed or exposed, rotate it immediately. Removing it from the latest commit does not necessarily remove it from Git history.

## 7. Running the Application

Ensure the virtual environment is activated.

From the `backend/` directory, run:

```bash
uvicorn app.main:app --reload
```

The application will start at:

```text
http://127.0.0.1:8000
```

The `--reload` option automatically restarts the development server when application files change.

### Available Endpoints

The initial application exposes the following endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Application welcome message |
| GET | `/health` | Application health check |
| GET | `/docs` | Interactive Swagger UI documentation |
| GET | `/openapi.json` | OpenAPI specification |

### Test the application

Using curl:

```bash
curl -i http://127.0.0.1:8000/
```

Health check:

```bash
curl -i http://127.0.0.1:8000/health
```

Expected response:

```json
{
  "status": "healthy",
  "application": "Secure API Lab",
  "version": "0.1.0"
}
```

The interactive API documentation is available at:

http://127.0.0.1:8000/docs

## 8. Testing

The project uses pytest for automated testing.

Tests are maintained in the `tests/` directory.

### Running tests

From the project root:

```bash
python -m pytest -v
```

The `-v` option displays individual test results.

### Pytest Configuration

The project uses `pytest.ini`:

```ini
[pytest]
testpaths = tests
pythonpath = .
```

This configuration:

- Specifies the directory containing tests.
- Adds the project root to Python's import path.
- Allows test files to import application modules using imports such as:

```python
from app.main import app
```

### Development vs Production

This repository initially runs in a local development environment.

The current setup does not represent a production-ready deployment.

Production considerations such as HTTPS termination, secret management, hardened server configuration, logging, monitoring, rate limiting, and deployment packaging will be introduced as the project evolves.

## 10. Books API

The Books API is the central application used throughout the learning program.

The initial implementation provides book management operations:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/books` | List and search books |
| POST | `/api/v1/books` | Create a book |
| GET | `/api/v1/books/{book_id}` | Retrieve a book |
| PUT | `/api/v1/books/{book_id}` | Replace a book |
| PATCH | `/api/v1/books/{book_id}` | Partially update a book |
| DELETE | `/api/v1/books/{book_id}` | Delete a book |

The initial implementation will be an unauthenticated baseline. Security mechanisms and authorization policies will be introduced incrementally.

Refer to:

- `specs/books-api.yml` — OpenAPI contract.
- `docs/books-api-goals-and-design.md` — Goals, capabilities, personas, roles, and authorization design.

---

**Project:** Secure API Lab  
**Primary Language:** Python  
**Framework:** FastAPI  
**Purpose:** Hands-on REST API security learning and experimentation

*This README is an evolving document and will be updated as the project develops.*