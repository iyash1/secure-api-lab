# Milestone 01 — Security Fundamentals and Threat Modelling

## 1. Milestone Objective

Understand the foundational security concepts required to design and implement Authentication and Authorization in the Books API.

The objective is to establish a security model before introducing authentication mechanisms and authorization controls.

By completing this milestone, we should be able to:
- Distinguish authentication from authorization.
- Understand identities, principals, and credentials.
- Identify trust boundaries and attack surfaces.
- Identify protected assets and security requirements.
- Apply STRIDE threat modelling.
- Assess and prioritize security risks.
- Translate threats into security requirements and controls.
- Record architectural decisions using ADRs.

## 2. Core Security Concepts

### 2.1 Authentication vs Authorization

**Authentication (AuthN)** establishes who is making a request.

**Authorization (AuthZ)** determines whether that authenticated identity is permitted to perform the requested action.

Example:

Alice authenticates successfully and attempts to delete Bob's book.

- Authentication establishes that the requester is Alice.
- Authorization checks whether Alice owns the book or has another applicable permission.
- If Alice does not have permission, the operation is denied.

HTTP response distinction:
- `401 Unauthorized`: Authentication credentials are missing or invalid. The response should include an appropriate `WWW-Authenticate` challenge.
- `403 Forbidden`: The request is understood, but the authenticated principal is not permitted to perform the operation.

### 2.2 Identification, Identity, Principal and Credentials

- **Identification:** Claiming an identity.
- **Identity:** The represented person, service, or entity.
- **Principal:** The security actor whose identity is evaluated when making access decisions.
- **Credential:** Evidence used to establish identity.

Common authentication factor categories:

| Factor | Meaning | Example |
|---|---|---|
| Knowledge | Something you know | Password |
| Possession | Something you have | Authenticator device |
| Inherence | Something you are | Fingerprint |

MFA requires multiple distinct factor categories. Two passwords do not constitute MFA.

### 2.3 Trust Boundaries

A trust boundary is where information or control crosses between components with different trust assumptions.

For our application:

- Browser to React frontend.
- Frontend to FastAPI backend.
- Backend to PostgreSQL.
- CI/CD pipeline to application deployment.
- External dependencies to application code.

The frontend is untrusted even though we develop it. A user can bypass frontend validation, modify browser code, and send requests directly to the API.

The backend must independently validate input and enforce security controls.

### 2.4 Attack Surface

The attack surface consists of all the points through which an attacker can interact with or influence the system.

Examples:
- API endpoints and HTTP methods.
- Path and query parameters.
- Request bodies and headers.
- Authentication and authorization endpoints.
- Database connections and permissions.
- CI/CD workflows and deployment credentials.
- Dependencies and build artifacts.

**Distinction:** An attack surface describes where an attacker can interact with the system. A trust boundary describes where trust assumptions change.

### 2.5 Security Assets and CIA Triad

The CIA triad describes three fundamental security objectives:

| Objective | Meaning | Books API example |
|---|---|---|
| Confidentiality | Prevent unauthorized disclosure | Protect password hashes |
| Integrity | Prevent unauthorized modification | Protect book ownership |
| Availability | Keep services accessible | Protect API from resource exhaustion |

Security requirements describe what the system must guarantee. Security controls describe how those guarantees are achieved.

Example:

- Requirement: Users must not modify books they do not own.
- Control: Backend resource-ownership authorization check.

## 3. Threat Modelling

Threat modelling is a systematic process for identifying what can go wrong, understanding its impact, and designing appropriate protections.

### 3.1 STRIDE

| Category | Meaning | Books API example |
|---|---|---|
| Spoofing | Impersonating an identity | Attacker uses stolen credentials |
| Tampering | Unauthorized modification | Attacker modifies another user's book |
| Repudiation | Denying an action without sufficient evidence | User denies performing a deletion |
| Information Disclosure | Unauthorized information exposure | Unauthenticated user accesses protected endpoints |
| Denial of Service | Preventing legitimate access | Excessive requests exhaust API resources |
| Elevation of Privilege | Gaining unauthorized permissions | Ordinary user performs an admin operation |

STRIDE identifies threat categories. It does not independently calculate or prioritize risk.

### 3.2 Threat, Vulnerability and Mitigation

- **Threat:** A potentially harmful event.
- **Vulnerability:** A weakness that could allow the threat to occur.
- **Mitigation:** A control that reduces the likelihood or impact.

Example:

- Threat: Alice modifies Bob's book.
- Vulnerability: The API does not verify resource ownership.
- Mitigation: Enforce ownership checks in the backend.

### 3.3 Threat Modelling Workflow

1. Understand the architecture.
2. Identify assets.
3. Identify trust boundaries and attack surfaces.
4. Identify threats using STRIDE.
5. Assess likelihood and impact.
6. Calculate and classify risk.
7. Prioritize threats.
8. Map threats to security requirements.
9. Define controls and architectural decisions.
10. Implement controls.
11. Verify controls.
12. Evaluate residual risk.
13. Document and review.

Threat modelling is iterative. Changes to architecture, requirements, and implementation can introduce new threats.

## 4. Risk Assessment

For this project, we use a simple qualitative scoring model.

Likelihood and impact are each scored from 1 to 3.

Risk score = Likelihood × Impact

| Score | Classification |
|---|---|
| 1–2 | Low |
| 3–4 | Medium |
| 6 | High |
| 9 | Critical |

The scores are initial engineering estimates, not precise predictions. They should be reassessed after controls are implemented.

Risk prioritization should consider:
- Likelihood and impact.
- Exposure of the affected component.
- Existing controls.
- Dependencies between security controls.
- Implementation feasibility.

## 5. Books API Security Model

### 5.1 Architecture

React frontend → FastAPI backend → PostgreSQL database.

The FastAPI backend is the authoritative security enforcement point.

SQLAlchemy runs inside the FastAPI process and connects directly to PostgreSQL; it is not a separate service.

### 5.2 Book Access Policy

The agreed access policy is:

| Operation | Permission |
|---|---|
| List books | Any authenticated user |
| Read books | Any authenticated user |
| Create books | Any authenticated user |
| Update books | Owner only |
| Delete books | Owner only |

Additional rules:
- Unauthenticated users cannot access protected book operations.
- Ownership is assigned by the backend using the authenticated principal.
- Client-supplied ownership information must not be trusted.
- Administrative permissions remain undecided.

### 5.3 Security Enforcement Principles

- The frontend is not a security boundary.
- The backend authenticates and authorizes requests.
- Authentication and authorization are separate responsibilities.
- Every protected operation must perform the required checks.
- All client-controlled input is validated by the backend.
- Apply least privilege to users, database accounts, and CI/CD workflows.
- Never store plaintext passwords.
- Never log passwords, tokens, or secrets.
- Production traffic must use HTTPS.

## 6. Security Requirements

| ID | Requirement |
|---|---|
| SEC-01 | Every protected operation must be associated with an authenticated principal. |
| SEC-02 | Users cannot modify or delete resources they do not own unless explicitly permitted. |
| SEC-03 | Administrative operations require appropriate privileges. |
| SEC-04 | Passwords must never be stored in plaintext. |
| SEC-05 | All client-controlled input must be validated by the backend. |
| SEC-06 | Credentials and sensitive information must be transmitted over protected connections. |
| SEC-07 | The application must protect against excessive and abusive requests. |
| SEC-08 | Relevant security events must be recorded without exposing secrets. |
| SEC-09 | Application secrets and credentials must be securely stored and access-controlled. |
| SEC-10 | Dependencies, CI/CD workflows, and build artifacts must be protected against unauthorized or malicious changes. |

## 7. Important Knowledge Check Corrections

1. Hiding a frontend button is a user-experience restriction, not an authorization control.
2. SHA-256 is a fast, one-way cryptographic hash, not encryption. It is unsuitable for password storage.
3. Argon2id is a dedicated password-hashing algorithm designed to make password guessing expensive.
4. Authorization checks do not directly prevent denial-of-service attacks. Rate limiting, request-size limits, pagination bounds, and timeouts are relevant controls.
5. STRIDE identifies threat categories; likelihood and impact are used for risk assessment and prioritization.
6. A valid JSON request can still contain unauthorized fields. Input validation must account for mass assignment and ownership manipulation.
7. Authentication and authorization are separated primarily to maintain clear responsibilities, testability, and maintainability.
8. Database credential compromise can affect confidentiality, integrity, and availability depending on the compromised account's privileges.

## 8. Authentication and Authorization Learning Strategy

The project will implement and evaluate the agreed mechanisms through isolated lesson branches in the same repository.

The learning objectives include:

- Basic Authentication.
- Session-based authentication.
- Token-based authentication using JWT.
- Role-Based Access Control.
- Resource ownership authorization.
- OAuth 2.0.
- OpenID Connect and Okta integration.
- Multi-Factor Authentication.
- HMAC.
- API key management.
- Rate limiting and abuse prevention.

Each mechanism will be implemented and tested independently.

The final application will retain the authentication architecture selected after evaluating the alternatives. Other implementations will remain available in their respective lesson branches.

## 9. Architecture Decision Records

The following initial decisions are documented in `architecture-decisions.md`:

- ADR-001: Backend as the security enforcement point.
- ADR-002: Separate authentication and authorization responsibilities.
- ADR-003: Book access and ownership policy.
- ADR-004: Argon2id password hashing (proposed).
- ADR-005: Least privilege.
- ADR-006: Security audit logging (proposed).
- ADR-007: Implement and evaluate both session-based and token-based authentication.
- ADR-008: HTTPS for production traffic.

ADRs record design reasoning and intended decisions; they do not automatically imply implementation completion.

## 10. Related Documents

- `threat-register.md` — Assets, components, trust boundaries, attack surfaces, threats, risk assessments, security requirements, and verification mapping.
- `architecture-decisions.md` — Architectural decisions and their rationale.

## 11. Milestone Completion Criteria

- [x] Understand authentication and authorization fundamentals.
- [x] Understand identity, principals, and credentials.
- [x] Identify trust boundaries and attack surfaces.
- [x] Identify protected assets and security requirements.
- [x] Apply STRIDE threat modelling.
- [x] Perform initial risk assessment and prioritization.
- [x] Map threats to security requirements and controls.
- [x] Record initial architectural decisions.
- [ ] Review and commit all Milestone 01 documentation to the repository.

**Milestone outcome:** The Books API now has a documented initial security model and a foundation for implementing Authentication and Authorization mechanisms in subsequent milestones.