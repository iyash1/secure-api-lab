# Architecture Decision Records

## Purpose

This document records important architectural and security decisions made during the design and development of the Secure API Lab Books API.

Each record captures the context, decision, alternatives, consequences, related security requirements, and verification approach.

**Status definitions:**
- **Proposed:** A recommendation that has not yet been formally accepted.
- **Accepted:** A decision agreed upon for the system's design.
- **Deferred:** A decision intentionally postponed until further learning or evidence is available.
- **Superseded:** A decision replaced by a later ADR.

> An accepted ADR records the intended design. It does not necessarily mean the corresponding implementation is complete.

---

## ADR-001: Backend as the Security Enforcement Point

**Status:** Accepted

### Context

The application consists of a React frontend, FastAPI backend, and PostgreSQL database.

The frontend is controlled by the client. Users can modify browser code, bypass UI restrictions, manipulate requests, and call API endpoints directly using tools such as cURL or Postman.

Therefore, frontend validation and UI restrictions cannot be trusted as security controls.

### Decision

The FastAPI backend will be the authoritative security enforcement point.

It must:
- Authenticate users before allowing access to protected operations.
- Authorize each operation based on the authenticated principal and applicable permissions.
- Validate all client-controlled input.
- Enforce resource ownership and privilege restrictions.
- Avoid trusting security-sensitive values supplied by the frontend.

The frontend may provide usability improvements, but it must not be responsible for enforcing security.

### Alternatives considered

1. Enforce security primarily in the frontend.
2. Divide security enforcement between frontend and backend.
3. Enforce security authoritatively in the backend.

Option 3 was selected.

### Consequences

- Security rules remain enforceable even when clients bypass the frontend.
- API endpoints can be tested independently using cURL or other HTTP clients.
- Backend implementation becomes responsible for consistent authentication, authorization, and validation.
- Frontend restrictions are treated as user-experience features, not security boundaries.

### Related requirements and threats

- SEC-01, SEC-02, SEC-03, SEC-05
- TH-01, TH-02, TH-04, TH-05, TH-07

### Verification

- Direct API requests cannot bypass authentication or authorization.
- Manipulated requests are rejected by backend validation and security checks.
- Hiding or changing frontend controls does not grant additional API access.

---

## ADR-002: Separate Authentication and Authorization Responsibilities

**Status:** Accepted

### Context

Authentication and authorization are related but distinct security responsibilities.

Authentication establishes the identity of the caller. Authorization determines whether that caller is permitted to perform a requested operation.

Combining these responsibilities can make security logic difficult to understand, test, and maintain.

### Decision

The application will maintain a clear separation between authentication and authorization.

- Authentication logic determines the current authenticated principal.
- Authorization logic evaluates whether that principal may perform a requested action.
- API endpoints and application services will use these responsibilities explicitly.

For example, retrieving the current user and checking whether that user owns a particular book are separate operations.

### Alternatives considered

1. Combine identity verification and permission checks into a single mechanism.
2. Separate authentication and authorization responsibilities.

Option 2 was selected.

### Consequences

- Authentication and authorization can be developed and tested independently.
- Permission rules can evolve without rewriting identity-verification logic.
- Authorization checks can be reused across endpoints.
- Developers must ensure that every protected operation performs the necessary authorization checks.

### Related requirements and threats

- SEC-01, SEC-02, SEC-03
- TH-01, TH-05, TH-07

### Verification

- Authentication dependencies establish the current principal.
- Authorization checks independently evaluate permissions and ownership.
- An authenticated user without the required permission receives an appropriate denial response.

---

## ADR-003: Book Access and Ownership Policy

**Status:** Accepted

### Context

The Books API needs an explicit resource-access policy before implementing authentication and authorization.

Without a defined policy, developers may implement inconsistent access rules across list, read, create, update, and delete operations.

### Decision

The following access policy will apply:

| Operation | Access policy |
|---|---|
| List books | Any authenticated user |
| Read a book | Any authenticated user |
| Create a book | Any authenticated user |
| Update a book | Only the book owner |
| Delete a book | Only the book owner |

Additional rules:

- Unauthenticated users cannot access protected book operations.
- A newly created book must be associated with the authenticated principal.
- The backend must derive ownership from the authenticated principal, not trust a client-supplied `owner_id`.
- Users cannot change ownership through ordinary book update requests.
- Administrative access is not defined yet and will be considered separately if required.

### Alternatives considered

1. Restrict every book operation to its owner.
2. Allow authenticated users to read all books while restricting modification and deletion to owners.
3. Allow all authenticated users to modify and delete all books.

Option 2 was selected.

### Consequences

- Book visibility is shared among authenticated users.
- Ownership is primarily an integrity and modification-control mechanism.
- Resource-level authorization is required for update and delete operations.
- Backend logic must prevent ownership manipulation and unauthorized modification.
- Administrative privileges remain outside the current scope.

### Related requirements and threats

- SEC-01, SEC-02, SEC-03, SEC-05
- TH-02, TH-05, TH-07

### Verification

- Two authenticated users can read the same book.
- A user can update and delete their own book.
- A user cannot update or delete another user's book.
- A client cannot assign a book to another user by supplying an arbitrary `owner_id`.
- Unauthenticated requests to protected operations are rejected.

---

## ADR-004: Use Argon2id for Password Hashing

**Status:** Proposed

### Context

The application will need to store user credentials when registration and authentication are introduced.

Storing plaintext passwords is unacceptable. General-purpose fast hashes such as SHA-256 are also unsuitable for password storage because attackers can test guesses at very high speed.

Password storage requires a dedicated password-hashing algorithm designed to make guessing attacks computationally expensive.

### Decision

Use Argon2id as the password-hashing algorithm for user passwords.

Implementation details, including parameters and library selection, will be finalized during the user and credential-management milestone.

Passwords must never be stored in plaintext or recoverable form.

### Alternatives considered

1. Store plaintext passwords.
2. Use a general-purpose hash such as SHA-256.
3. Use bcrypt.
4. Use Argon2id.

Option 4 is the proposed choice.

### Consequences

- Password verification requires computational resources.
- Hash parameters must be selected and periodically reviewed.
- Password hashes must be protected as sensitive credential data.
- The application will need a secure password-verification workflow.
- Hashing does not replace transport security, rate limiting, or other authentication protections.

### Related requirements and threats

- SEC-04, SEC-06
- TH-01, TH-08

### Verification

- Registration stores a password hash, never the original password.
- Password verification succeeds for the correct password and fails for an incorrect password.
- Hashes are generated using the approved Argon2id configuration.
- Passwords and hashes are not exposed in API responses or application logs.

---

## ADR-005: Apply Least Privilege

**Status:** Accepted

### Context

Application components and users require different levels of access to perform their responsibilities.

Excessive privileges increase the potential damage caused by compromised credentials, application vulnerabilities, or accidental operations.

### Decision

Apply the principle of least privilege across the application.

- Application users receive only the permissions required for their operations.
- Administrative privileges are separated from ordinary user permissions.
- The backend uses a restricted database account rather than a PostgreSQL superuser.
- CI/CD workflows receive only the permissions needed to build, test, and deploy.
- Secrets and credentials are accessible only to components and people that require them.

### Alternatives considered

1. Give users and application components broad permissions for convenience.
2. Grant only the minimum permissions required for each responsibility.

Option 2 was selected.

### Consequences

- Permissions must be explicitly designed and reviewed.
- Database and CI/CD configuration require more deliberate setup.
- Compromised credentials should have a smaller potential impact.
- New features may require carefully scoped permission changes.

### Related requirements and threats

- SEC-03, SEC-09, SEC-10
- TH-07, TH-08, TH-09

### Verification

- The application's database account does not have unnecessary administrative privileges.
- Ordinary users cannot perform administrative operations.
- CI/CD workflows use appropriately restricted permissions.
- Secrets are not unnecessarily exposed to application components or workflows.

---

## ADR-006: Introduce Security Audit Logging

**Status:** Proposed

### Context

Security-relevant activities need to be traceable for investigation, troubleshooting, and accountability.

Without suitable records, it may be difficult to establish which principal performed an operation or investigate suspicious activity.

### Decision

Introduce audit logging for relevant security events.

Potential events include:
- Successful and failed authentication attempts.
- Account status changes.
- Authorization failures.
- Important resource modifications and deletions.
- Administrative actions, if introduced.

Audit records should contain useful contextual information, such as the event type, timestamp, actor, and affected resource where appropriate.

Passwords, access tokens, session identifiers, and other secrets must never be written to logs.

The exact event schema, retention period, and storage strategy will be defined during implementation.

### Alternatives considered

1. Rely exclusively on ordinary application logs.
2. Introduce structured security audit events.

Option 2 is proposed.

### Consequences

- Security investigations become easier.
- Audit events introduce additional data and retention requirements.
- Logs must be protected against unauthorized access and tampering.
- Sensitive information must be excluded from audit records.

### Related requirements and threats

- SEC-08
- TH-03

### Verification

- Relevant security events generate audit records.
- Records contain sufficient context for investigation.
- Secrets and credentials are not logged.
- Audit records have appropriate access restrictions.

---

## ADR-007: Implement and Evaluate Both Session-Based and Token-Based Authentication

**Status:** Accepted

### Context

The primary objective of the Secure API Lab is to develop a practical understanding of modern Authentication and Authorization mechanisms through hands-on implementation.

The Books API will serve as the continuous application in which these mechanisms are designed, implemented, tested, and evaluated.

Selecting a single authentication mechanism prematurely would limit the learning objectives and prevent a meaningful comparison of different authentication architectures.

### Decision

The project will implement and evaluate the agreed Authentication and Authorization mechanisms through isolated lesson branches in the same Git repository.

The implementation strategy is:

1. Each major mechanism or learning exercise will have a dedicated lesson branch.
2. Each branch will build upon an appropriate, documented parent branch.
3. Implementations will be tested and documented independently.
4. Completed lesson branches will be retained for future reference and comparison.
5. Competing primary authentication implementations will not all be integrated into `main`.
6. After evaluating the alternatives, the mechanism best suited to the Books API will be selected and integrated into `main`.
7. Compatible supporting mechanisms, such as MFA or OAuth 2.0/OIDC integration, will be evaluated separately for inclusion in the final architecture.

The final architecture decision will be documented in a subsequent ADR after the relevant implementations and comparisons are complete.

### Consequences

- The repository preserves practical implementations of alternative mechanisms.
- The main branch remains focused on the selected application architecture.
- Lesson branches provide a historical record of implementation and experimentation.
- Branch parentage, milestones, tags, and merge decisions must be documented to avoid confusion.
- Only the selected primary authentication implementation becomes part of the integrated application.

### Alternatives considered

1. Implement only JWT-based authentication.
2. Implement only session-based authentication.
3. Implement both approaches, evaluate their security properties and trade-offs, and make an informed architectural decision.

Option 3 was selected.

### Consequences

- The project will provide practical experience with both stateful and token-based authentication.
- We can compare their security properties, implementation complexity, lifecycle management, and operational trade-offs.
- Additional implementation and testing effort is required.
- The learning exercises will remain focused on the existing Books API rather than creating separate demonstration applications.
- The final production architecture decision will be recorded after both approaches have been studied.

### Related requirements and threats

- SEC-01, SEC-04, SEC-06
- TH-01, TH-04

### Verification

- Both authentication approaches are implemented in the Books API.
- Both approaches are tested through API requests and automated tests.
- Their lifecycle, security controls, limitations, and trade-offs are documented.
- A final architecture decision is recorded after evaluation.

---

## ADR-008: Require HTTPS for Production Traffic

**Status:** Accepted

### Context

Authentication credentials, tokens, session identifiers, and other sensitive information may travel between the client and API.

Unprotected HTTP traffic can expose this information to interception or manipulation by attackers positioned on the network path.

### Decision

All production client-to-API communication must use HTTPS.

Security-sensitive information must not be transmitted over unprotected production HTTP connections.

Deployment configuration must also prevent insecure transport from becoming an unintended alternative to HTTPS.

### Alternatives considered

1. Permit HTTP for production communication.
2. Require HTTPS for production communication.

Option 2 was selected.

### Consequences

- Production deployment requires valid TLS configuration.
- Certificates must be provisioned and renewed.
- Application and infrastructure configuration must enforce secure transport.
- Local development may use HTTP in a controlled environment.

### Related requirements and threats

- SEC-06
- TH-01, TH-08

### Verification

- Production API endpoints are accessible over HTTPS.
- HTTP traffic is redirected to HTTPS or otherwise prevented from carrying sensitive application traffic.
- TLS certificates are valid and maintained.
- Sensitive authentication information is not transmitted over unprotected connections.

---

## Review and maintenance

ADRs should be revisited when:
- A design decision changes.
- New requirements invalidate an existing decision.
- Implementation reveals an important trade-off that was not previously considered.
- A decision is superseded by a later ADR.

When a decision changes, retain the original record and mark it as superseded rather than silently rewriting the historical reasoning.