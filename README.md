# Secure API Lab

A hands-on learning project for understanding, designing, building, testing, and securing REST APIs.

The project uses a Books API as its core application. We progressively introduce API design, authentication, session management, authorization, token security, and other API security mechanisms using practical implementations.

## Objectives

- Understand REST API design and HTTP fundamentals.
- Design and implement APIs using Python and FastAPI.
- Learn session-based and token-based authentication.
- Implement Role-Based Access Control (RBAC) and explore other authorization models.
- Understand OAuth 2.0, OpenID Connect, MFA, JWT, and HMAC.
- Build a browser-based UI to exercise API functionality and security scenarios.
- Test APIs using Postman, curl, pytest, and HTTPX.
- Run the frontend and backend in separate Docker containers.
- Develop practical API security and software architecture skills.
- Maintain technical notes and implementation history for future reference and interview preparation.

## 1. Project Architecture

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

## 2. Technology Stack

The project uses Python and FastAPI as its primary development stack.

| Technology | Purpose |
|---|---|
| Python 3.12 | Primary programming language |
| FastAPI | REST API development framework |
| Uvicorn | ASGI server for running the application |
| Pydantic | Data validation and serialization (through FastAPI) |
| pytest | Automated testing framework |
| HTTPX | HTTP client and testing support |
| Postman | Manual API testing and request inspection |
| curl | Command-line HTTP testing |
| Git | Version control |

Additional technologies will be introduced when relevant:

- PostgreSQL — persistent data storage.
- Docker — application containerization.
- Okta — identity and access management.
- Node.js LTS — alternative implementation and ecosystem comparisons.
- React or plain JavaScript — frontend testing when useful.

## 3. Repository Structure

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

### Directory Responsibilities

| Directory | Responsibility |
|---|---|
| `app/` | Main application package |
| `app/api/` | API routes and endpoint definitions |
| `app/core/` | Application configuration and security components |
| `app/models/` | Data models and validation schemas |
| `app/services/` | Business logic and service implementations |
| `tests/` | Automated tests |

The structure will evolve as additional security modules are introduced.

## 4. Prerequisites

Before setting up the project, ensure the following are installed:

- Python 3.12
- pip
- Git
- Postman (optional, but recommended)
- VS Code, PyCharm, or another Python-compatible IDE

Verify the installations:

```bash
python3.12 --version
python3.12 -m pip --version
git --version
```

## 5. Development Environment Setup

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

## 6. Dependencies and Packages

The following packages are currently used.

| Package | Purpose |
|---|---|
| `fastapi` | Provides the framework for building REST APIs |
| `uvicorn[standard]` | Runs the FastAPI application using an ASGI server |
| `pytest` | Executes automated tests |
| `httpx` | Provides HTTP client functionality and supports FastAPI test clients |

### Why these packages?

**FastAPI**

Our primary API framework. It provides routing, request handling, data validation, dependency injection, and OpenAPI documentation.

**Uvicorn**

FastAPI is an ASGI application. Uvicorn provides the server that receives HTTP requests and passes them to the application.

**pytest**

Used to automate functional and security tests, including positive and negative test cases.

**HTTPX**

Used by FastAPI's `TestClient` testing functionality to simulate HTTP requests without requiring the application to run on a separate server.

### Updating dependencies

When new dependencies are installed, update the dependency file:

```bash
pip freeze > requirements.txt
```

For this learning project, `requirements.txt` currently serves as the dependency snapshot. A dedicated dependency-locking workflow may be introduced later.

## 7. Running the Application

Ensure the virtual environment is activated.

From the project root directory, run:

```bash
uvicorn app.main:app --reload
```

The application will start at:

```text
http://127.0.0.1:8000
```

The `--reload` option automatically restarts the development server when application files change.

### Understanding the command

```text
uvicorn app.main:app --reload
        │   │    │
        │   │    └── FastAPI application instance
        │   └─────── main.py module
        └─────────── app package
```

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

### Current tests

The initial test suite contains:

| Test | Description |
|---|---|
| `test_health_check` | Verifies that the health endpoint returns HTTP 200 and the expected response |
| `test_root_endpoint` | Verifies that the root endpoint returns the expected welcome information |

Expected output:

```text
tests/test_health.py::test_health_check PASSED
tests/test_health.py::test_root_endpoint PASSED

==================== 2 passed ====================
```

### Why use `python -m pytest`?

Running pytest through the Python interpreter helps ensure that the currently activated Python environment is used.

It also helps avoid certain module import path issues that can occur when invoking the standalone `pytest` executable.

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

## 9. API Testing

We use two primary approaches for manual API testing.

### Postman

Postman is used to:

- Create and execute HTTP requests.
- Configure request headers.
- Test authentication mechanisms.
- Inspect request and response payloads.
- Manage tokens and environment variables.
- Create reusable API test collections.

### curl

curl is used to understand HTTP interactions at a lower level.

Example:

```bash
curl -i http://127.0.0.1:8000/health
```

The `-i` option displays response headers along with the response body.

Both tools will be used throughout the security exercises.

## 10. Security and Development Guidelines

The following principles apply throughout this project.

1. Never store passwords in plain text.
2. Never commit credentials, tokens, API keys, or private keys to Git.
3. Use environment variables or an appropriate secrets-management solution for sensitive configuration.
4. Validate all incoming requests.
5. Do not trust client-supplied headers, payloads, or identifiers.
6. Implement authorization checks independently of authentication.
7. Test invalid credentials and unauthorized access scenarios.
8. Use established cryptographic libraries rather than implementing cryptographic primitives ourselves.
9. Use HTTPS for non-local deployments.
10. Keep dependencies updated and review security advisories.

### Development vs Production

This repository initially runs in a local development environment.

The current setup does not represent a production-ready deployment.

Production considerations such as HTTPS termination, secret management, hardened server configuration, logging, monitoring, rate limiting, and deployment packaging will be introduced as the project evolves.

## Books API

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