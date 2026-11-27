# Secure API Lab

A hands-on learning playground for understanding, implementing, testing, and strengthening REST API security.

## 1. About the Project

**Secure API Lab** is a practical learning project focused on modern REST API security concepts and their real-world implementation.

The objective is to understand not just how different security mechanisms work, but also why they exist, when to use them, how to implement them correctly, and how they can be exploited when implemented incorrectly.

The project follows a progressive, hands-on approach:

1. Understand the security concept and its underlying principles.
2. Explore the technical implementation and HTTP interactions.
3. Implement the concept using Python and FastAPI.
4. Test the implementation using Postman, curl, and automated tests.
5. Explore potential security weaknesses through controlled experiments.
6. Apply security best practices and improve the implementation.

This is an evolving project. New concepts, modules, exercises, and documentation will be added as the learning progresses.

### Learning Objectives

- Understand authentication and authorization fundamentals.
- Implement different API authentication mechanisms.
- Understand token-based and session-based authentication.
- Learn OAuth 2.0 and OpenID Connect (OIDC).
- Integrate an external Identity Provider (IdP) using Okta.
- Implement Multi-Factor Authentication (MFA).
- Understand cryptographic mechanisms such as hashing and HMAC.
- Learn API security best practices and common vulnerabilities.
- Develop the ability to make sound API security and architecture decisions.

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

## 3. Project Structure

The project follows a modular structure to keep API endpoints, business logic, data models, and security components separate.

```text
secure-api-lab/
│
├── app/
│   ├── __init__.py
│   ├── main.py
│   │
│   ├── api/
│   │   └── __init__.py
│   │
│   ├── core/
│   │   └── __init__.py
│   │
│   ├── models/
│   │   └── __init__.py
│   │
│   └── services/
│       └── __init__.py
│
├── tests/
│   └── test_health.py
│
├── .gitignore
├── pytest.ini
├── requirements.txt
└── README.md
```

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

## 11. Current Learning Roadmap

The project will progressively cover the following subjects.

| Module | Topic | Status |
|---|---|---|
| 01 | Authentication fundamentals | In progress |
| 02 | Basic Authentication | Planned |
| 03 | Password security and hashing | Planned |
| 04 | Session-based authentication | Planned |
| 05 | JWT and token security | Planned |
| 06 | OAuth 2.0 | Planned |
| 07 | OpenID Connect | Planned |
| 08 | Okta integration | Planned |
| 09 | Multi-Factor Authentication | Planned |
| 10 | HMAC and request signing | Planned |
| 11 | API authorization and access control | Planned |
| 12 | API security testing and hardening | Planned |
| 13 | Production deployment and security | Planned |

The roadmap is not restrictive. Additional topics will be introduced when they become relevant to the learning objectives.

## 12. Learning Philosophy

This project prioritizes practical understanding over memorizing security terminology.

Every major topic should ideally include:

- Conceptual explanations and real-world examples.
- Mermaid diagrams illustrating workflows and interactions.
- Relevant protocol and standards references.
- Hands-on implementation.
- API testing using Postman and curl.
- Automated test cases.
- Security testing and controlled attack simulations.
- Real-world architecture considerations and best practices.

The ultimate goal is to develop the ability to design, implement, evaluate, and secure REST APIs in real-world engineering environments.

---

**Project:** Secure API Lab  
**Primary Language:** Python  
**Framework:** FastAPI  
**Purpose:** Hands-on REST API security learning and experimentation

*This README is an evolving document and will be updated as the project develops.*