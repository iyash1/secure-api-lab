# Books API — Security Threat Register

**Document:** Threat Register  
**Milestone:** 01 — Security Fundamentals and Threat Modelling  
**Version:** 0.1  
**Status:** Initial draft — under review

## 1. Purpose

This document identifies and tracks potential security threats affecting the Books API.

It uses the STRIDE threat-modelling framework to classify threats, assesses their likelihood and impact, and records proposed mitigations.

The register will evolve as the application gains authentication, authorization, user ownership, and additional security capabilities.

## 2. Scope

### In scope

- React frontend and browser interactions
- FastAPI backend and API endpoints
- PostgreSQL database
- Authentication and credential management planned for the application
- Authorization, resource ownership, and administrative privileges
- CI/CD pipeline and application dependencies
- Availability and resource-consumption risks
- Security logging and auditability

### Out of scope for this initial assessment

- Detailed infrastructure penetration testing
- Formal compliance assessment
- Production infrastructure security certification
- Exhaustive third-party dependency assessment

These may be addressed separately as the project evolves.

## 3. System assumptions

1. The browser and frontend are untrusted.
2. The backend is responsible for enforcing security policies.
3. All client-controlled input is untrusted.
4. The application will support authenticated users.
5. Books will eventually be associated with their owners.
6. Administrative privileges may be introduced.
7. PostgreSQL stores application data and user account information.
8. Production API traffic will use HTTPS.

**Current implementation note:** Authentication, user ownership, and role-based authorization are planned capabilities. Their presence must not be assumed in the current application.

### Book access policy

The Books API follows the following initial access policy:

- All authenticated users can list and read all books.
- Any authenticated user can create a new book.
- Only the owner of a book can update or delete it.
- Unauthenticated users cannot access protected book operations.
- Administrative access rules are deferred until the role and permission model is designed.

|Operation	| Book owner	| Other authenticated user	| Unauthenticated user |
|---|---|---|---|
|List books	| Allow	| Allow	| Deny |
|Read a book	| Allow |	Allow |	Deny |
|Create a book	| Allow |	Allow	|Deny |
|Update a book	| Allow	| Deny	| Deny |
|Delete a book	| Allow	| Deny	| Deny |

```mermaid
flowchart TD
    A["Authenticated user requests book"] --> B{"Operation?"}
    B -->|"Read"| C["Allow"]
    B -->|"Create"| D["Create with authenticated user as owner"]
    B -->|"Update / Delete"| E{"Is requester the owner?"}
    E -->|Yes| F["Allow"]
    E -->|No| G["403 Forbidden"]
```

The backend must enforce these rules independently of frontend behavior.

**Security implications:**

- Confidentiality protection is required for user account information, credentials, tokens, and other sensitive data.
- Book records are readable by all authenticated users under the initial policy.
- Book ownership and modification permissions must be protected against unauthorized changes.
- Users must not be able to transfer ownership by manipulating request fields.

## 4. Protected assets

The following assets have been identified as requiring protection.

| Asset ID | Asset | Category | Confidentiality | Integrity | Availability |
|---|---|---|---|---|---|
| A-01 | User account information | Identity | High | High | Medium |
| A-02 | Password hashes | Credentials | High | High | Low |
| A-03 | Authentication tokens and session data | Credentials | High | High | Medium |
| A-04 | Book records | Application data | Low | High | Medium |
| A-05 | User-book ownership relationships | Application data | Medium | High | Medium |
| A-06 | Roles and permissions | Security configuration | Medium | High | High |
| A-07 | Database credentials and application secrets | Security configuration | High | High | High |
| A-08 | API and database availability | Operational | Low | Medium | High |
| A-09 | CI/CD workflows and deployment configuration | Operational | Medium | High | High |
| A-10 | Security audit records | Operational | Medium | High | Medium |

### 4.1 Asset classification notes

- Confidentiality indicates the importance of preventing unauthorized disclosure.
- Integrity indicates the importance of preventing unauthorized modification.
- Availability indicates the importance of keeping the asset accessible when required.
- Ratings are preliminary qualitative assessments. They should be revisited when actual data sensitivity and business requirements are established.
- Password hashes are sensitive even though they are not plaintext passwords.
- Authentication tokens and secrets must never be exposed through application logs.

### 4.2 Key assets requiring particular attention

The following deserve special attention:

1. **User accounts and credentials:** Compromise can allow identity impersonation.
2. **Book records and ownership:** Unauthorized access or modification can violate confidentiality and integrity.
3. **Roles and permissions:** Incorrect modification can enable privilege escalation.
4. **Database credentials:** Compromise can expose or damage multiple application assets.
5. **API availability:** Resource exhaustion can affect all users.

## 5. System components

| Component ID | Component | Responsibility | Trust assumption |
|---|---|---|---|
| C-01 | User / Browser | Initiates requests and displays data | Untrusted |
| C-02 | React Frontend | User interface and client-side validation | Untrusted |
| C-03 | FastAPI Backend | API processing and security enforcement | Trusted application component; validates all inputs |
| C-04 | PostgreSQL | Stores application data | Restricted-access data store |
| C-05 | CI/CD Pipeline | Builds, tests, and deploys the application | Privileged operational component |
| C-06 | External Dependencies | Third-party libraries and packages | External supply-chain dependency |

### Database access architecture

The FastAPI backend accesses PostgreSQL directly using SQLAlchemy.

SQLAlchemy operates within the backend application process and manages database connectivity, SQL execution, and ORM operations.

There is no intermediary database service or separate data-access API.

```mermaid
flowchart LR
    API["FastAPI Backend"] --> ORM["SQLAlchemy"]
    ORM -->|"Database connection / SQL"| DB[("PostgreSQL")]
```

**Security implications:**

- Database credentials are managed by the backend application.
- SQLAlchemy database operations must use safe query construction and parameter binding.
- The application database account must follow least-privilege principles.
- Database access should be restricted to authorized application processes and administrative users.
- Database connection configuration and secrets must be protected.

## 6. Trust boundaries

| Boundary ID | From → To | Security concerns |
|---|---|---|
| TB-01 | Frontend → Backend | Forged requests, manipulated input, missing authentication, unauthorized operations |
| TB-02 | Backend → Database | Credential compromise, excessive privileges, unsafe queries, data exposure |
| TB-03 | CI/CD → Application | Unauthorized deployment, exposed secrets, compromised workflows |
| TB-04 | Dependencies → Application | Vulnerable packages, malicious packages, supply-chain compromise |

### 6.1 Trust-boundary diagram

```mermaid
flowchart TD
    U["User / Browser"] --> FE["React Frontend"]
    FE -->|"TB-01"| API["FastAPI Backend"]
    API -->|"TB-02"| DB[("PostgreSQL")]
    CI["CI/CD Pipeline"] -->|"TB-03"| API
    DEP["External Dependencies"] -->|"TB-04"| API
```

## 7. Attack surfaces

### 7.1 Frontend

| Surface ID | Attack surface | Potential concern |
|---|---|---|
| AS-01 | User input fields | Malicious or malformed input |
| AS-02 | Client-side validation | Validation bypass |
| AS-03 | Browser storage | Exposure of tokens or sensitive data |
| AS-04 | Frontend API calls | Manipulated requests and identifiers |

### 7.2 Backend

| Surface ID | Attack surface | Potential concern |
|---|---|---|
| AS-05 | API endpoints | Unauthorized access or abuse |
| AS-06 | Path parameters | Resource ID manipulation |
| AS-07 | Query parameters | Excessive pagination or expensive queries |
| AS-08 | Request bodies | Mass assignment, malformed input, protected-field modification |
| AS-09 | HTTP headers | Forged or manipulated headers |
| AS-10 | Authentication endpoints (planned) | Credential attacks and account impersonation |
| AS-11 | Authorization checks (planned) | BOLA and privilege escalation |
| AS-12 | Error responses | Information leakage |

### 7.3 Database

| Surface ID | Attack surface | Potential concern |
|---|---|---|
| AS-13 | Database connection | Credential exposure |
| AS-14 | Database permissions | Excessive privileges |
| AS-15 | SQL operations | Unsafe query construction or unauthorized data operations |
| AS-16 | Database backups and stored data | Data exposure or tampering |

### 7.4 CI/CD and dependencies

| Surface ID | Attack surface | Potential concern |
|---|---|---|
| AS-17 | GitHub Actions workflows | Unauthorized workflow modification |
| AS-18 | Deployment credentials and secrets | Credential compromise |
| AS-19 | Dependency installation | Vulnerable or malicious packages |
| AS-20 | Build artifacts | Artifact tampering |

## 8. Modelling assumptions and limitations

- The frontend is not a security enforcement boundary.
- The backend is responsible for authentication, authorization, and input validation.
- Database access is restricted to authorized application components.
- Authentication and resource ownership are planned capabilities, not assumed to exist in the current implementation.
- The actual exposure of database, CI/CD, and dependency interfaces depends on deployment configuration.
- This is an initial architectural threat model, not a penetration-test report or a complete infrastructure security assessment.

## 9. STRIDE threat catalogue

The following threats have been identified from the system architecture, trust boundaries, attack surfaces, protected assets, and agreed book-access policy.

| Threat ID | STRIDE | Threat scenario | Application scope |
|---|---|---|---|
| TH-01 | Spoofing | Attacker impersonates a registered user using stolen credentials | Planned |
| TH-02 | Tampering | Attacker modifies protected book fields or ownership through manipulated requests | Current / Planned |
| TH-03 | Repudiation | User denies performing a destructive operation because sufficient audit evidence is unavailable | Planned |
| TH-04 | Information Disclosure | Unauthenticated users access protected book endpoints | Current |
| TH-05 | Information Disclosure | Attacker manipulates resource identifiers to access or modify another user's book | Planned |
| TH-06 | Denial of Service | Attacker overwhelms API or database resources with excessive or expensive requests | Current / Planned |
| TH-07 | Elevation of Privilege | Ordinary user performs an administrator-only operation | Planned |
| TH-08 | Information Disclosure | Database credentials or sensitive configuration are exposed | Current / Planned |
| TH-09 | Tampering | Attacker modifies application code or deployment artifacts through a compromised CI/CD workflow | Current / Planned |
| TH-10 | Tampering | Malicious or compromised dependency introduces unauthorized code into the application | Current / Planned |

## 10. Detailed threat register

| ID | Affected assets | Component / attack surface | Trust boundary | Attack scenario | Potential impact | Proposed mitigation |
|---|---|---|---|---|---|---|
| TH-01 | A-01, A-02, A-03 | Backend / AS-10 | TB-01 | Attacker obtains a user's credentials and authenticates as that user | Account compromise; unauthorized access and modifications | Argon2id, secure authentication, MFA where appropriate, login abuse protection |
| TH-02 | A-04, A-05 | Backend / AS-08 | TB-01 | Attacker modifies `owner_id` or other protected fields in a book request | Unauthorized ownership changes; integrity compromise | Explicit request schemas, field allowlisting, server-side ownership enforcement |
| TH-03 | A-10 | Backend / API operations | TB-01 | A user performs a destructive operation and the application cannot establish who performed it | Insufficient accountability and investigation evidence | Security audit logging, actor identification, timestamps, protected audit records |
| TH-04 | A-04 | Backend / AS-05 | TB-01 | Unauthenticated client accesses book endpoints that should require authentication | Unauthorized access to application functionality and data | Authentication dependencies on protected endpoints |
| TH-05 | A-04, A-05 | Backend / AS-06, AS-11 | TB-01 | Attacker changes a resource identifier and accesses or modifies another user's book | Unauthorized data access or modification | Resource-level authorization and ownership checks |
| TH-06 | A-08 | Backend / AS-05, AS-07, AS-08 | TB-01, TB-02 | Attacker sends excessive requests, large payloads, or expensive queries | API slowdown, database overload, service disruption | Rate limiting, request size limits, pagination bounds, query timeouts |
| TH-07 | A-06, A-04 | Backend / AS-05, AS-11 | TB-01 | Ordinary user invokes an administrator-only operation | Unauthorized administrative privileges and actions | Server-side RBAC/permission checks, least privilege, authorization tests |
| TH-08 | A-07 | Backend / AS-13, AS-18 | TB-02, TB-03 | Attacker obtains database credentials or application secrets | Database compromise, data disclosure, modification or disruption | Secret management, restricted access, credential rotation, least privilege |
| TH-09 | A-09, A-07 | CI/CD / AS-17, AS-18, AS-20 | TB-03 | Attacker modifies a workflow or deployment artifact to introduce unauthorized code | Application compromise, secret exposure, malicious deployment | Protected branches, workflow permissions, trusted deployment processes, artifact integrity checks |
| TH-10 | A-09 | Dependencies / AS-19 | TB-04 | A compromised or malicious dependency introduces unauthorized code | Data theft, application compromise, supply-chain attack | Dependency review, version control, vulnerability scanning, trusted package sources |

## 11. Threat modelling observations

### 11.1 Threats can have multiple security consequences

A single attack can result in more than one security consequence.

For example, manipulating a book's `owner_id` is a tampering threat. If that modification subsequently allows the attacker to access or modify another user's resources, it can also lead to information disclosure or privilege escalation.

The primary STRIDE classification should be recorded while relevant secondary consequences are considered during risk assessment.

### 11.2 Current and planned application threats

The application currently provides Books CRUD functionality without the planned user authentication and ownership model.

Threats relating to account impersonation, resource ownership, and administrative privileges are therefore prospective threats associated with the target architecture.

Their inclusion does not establish that those specific vulnerabilities have been discovered in the current implementation.

### 11.3 Book access policy implications

The agreed book-access policy is:

- All authenticated users can list and read all books.
- All authenticated users can create books.
- Only the owner can update or delete a book.
- Unauthenticated users cannot access protected book operations.
- Administrative access rules remain undecided.

Consequently, accessing another user's book for reading is permitted under the current design policy. Unauthorized modification or deletion is not.

### 11.4 Threat register limitations

This is an initial architectural threat model. It is not a penetration-test report or a complete security assessment.

The threats and mitigations must be refined as authentication, authorization, deployment, and operational capabilities are implemented.

## 12. Next steps

The next activity is to assess each threat using likelihood and impact, determine its risk level, and prioritize mitigations.

Risk ratings should be based on documented assumptions and actual application exposure rather than treating every identified threat as equally severe.

## 13. Risk assessment methodology

Threats are assessed using a qualitative likelihood and impact model.

Risk score:

Risk = Likelihood × Impact

### 13.1 Likelihood scale

| Rating | Level | Description |
|---|---|---|
| 1 | Low | Requires unusual circumstances, significant access, or a difficult attack |
| 2 | Medium | Plausible under realistic conditions; some prerequisites exist |
| 3 | High | Relatively easy to attempt, exposed, or likely to occur |

### 13.2 Impact scale

| Rating | Level | Description |
|---|---|---|
| 1 | Low | Limited disruption or exposure with little lasting damage |
| 2 | Medium | Meaningful data, functionality, or operational impact |
| 3 | High | Major compromise, sensitive data exposure, extensive modification, or significant service disruption |

### 13.3 Risk classification

| Score | Risk level |
|---|---|
| 1–2 | Low |
| 3–4 | Medium |
| 6 | High |
| 9 | Critical |

These ratings are qualitative prioritization aids, not precise predictions of financial loss or attack probability.

## 14. Initial risk assessment

The following are provisional inherent risk ratings, assessed before relying on proposed mitigations.

| Threat ID | Likelihood | Impact | Score | Risk level |
|---|---:|---:|---:|---|
| TH-01 | 2 | 3 | 6 | High |
| TH-02 | 2 | 3 | 6 | High |
| TH-03 | 2 | 2 | 4 | Medium |
| TH-04 | 3 | 3 | 9 | Critical |
| TH-05 | 2 | 3 | 6 | High |
| TH-06 | 2 | 3 | 6 | High |
| TH-07 | 2 | 3 | 6 | High |
| TH-08 | 2 | 3 | 6 | High |
| TH-09 | 2 | 3 | 6 | High |
| TH-10 | 2 | 3 | 6 | High |

### 14.1 Rating assumptions

- TH-04 assumes protected API endpoints are reachable by untrusted clients without authentication.
- TH-05 and TH-07 are prospective risks associated with the planned multi-user and administrative capabilities.
- TH-06 assumes the API can be reached by clients capable of sending excessive or expensive requests.
- TH-08 assumes compromised credentials could provide meaningful database access; actual impact depends on account privileges.
- TH-09 and TH-10 have provisional ratings pending review of the actual CI/CD and dependency controls.
- TH-01 assumes future credential-based authentication and the possibility of credential compromise.

These ratings must be reviewed when implementation details and deployment exposure are verified.

## 15. Initial risk prioritization

| Priority | Threat IDs | Reason |
|---|---|---|
| 1 | TH-04 | Authentication is a prerequisite for protected API operations |
| 2 | TH-01, TH-02, TH-05, TH-07 | Identity, data integrity, resource ownership, and privilege protection |
| 3 | TH-08, TH-09, TH-10 | Application, database, and supply-chain compromise |
| 4 | TH-06 | Availability and resource-consumption protection |
| 5 | TH-03 | Accountability and investigation capability |

This is an initial engineering implementation order. It considers architectural dependencies and not only numerical risk scores.

## 16. Risk assessment limitations

- Ratings are initial estimates, not verified vulnerability findings.
- Likelihood and impact must be revisited when the application's deployment exposure and existing controls are confirmed.
- Risk ratings describe inherent risk before proposed mitigations.
- Residual risk must be evaluated after controls are implemented and tested.
- The prioritization order may change as new evidence becomes available.

## 17. Threat-to-requirement mapping

| Threat ID | Requirement | Proposed control | Implementation milestone |
|---|---|---|---|
| TH-01 | SEC-01, SEC-04, SEC-06 | Password hashing, credential verification, secure authentication and token/session handling | 02, 03, 04 or 06 |
| TH-02 | SEC-02, SEC-05 | Request schema allowlisting and protection of ownership fields | 02, 05 |
| TH-03 | SEC-08 | Audit logging with actor, action, resource, timestamp and outcome | Incrementally |
| TH-04 | SEC-01 | Authentication dependencies on protected endpoints | 03 |
| TH-05 | SEC-02 | Resource ownership checks and authorization enforcement | 05 |
| TH-06 | SEC-07 | Rate limiting, pagination bounds, request limits and query timeouts | 08 |
| TH-07 | SEC-03 | Role and permission checks on administrative operations | 05 |
| TH-08 | SEC-09 | Secret management, restricted access, credential rotation and least privilege | Foundation and ongoing |
| TH-09 | SEC-10 | Protected workflows, restricted permissions and trusted deployment processes | Foundation and ongoing |
| TH-10 | SEC-10 | Dependency review, vulnerability scanning and controlled package updates | Foundation and ongoing |

## 18. Updated security requirements catalogue

| ID | Requirement | Expected outcome |
|---|---|---|
| SEC-01 | Identity | Every protected operation must be associated with an authenticated principal |
| SEC-02 | Resource ownership | Users cannot modify or delete resources they do not own unless explicitly permitted. Read access follows the application's defined access policy |
| SEC-03 | Privilege separation | Administrative operations require appropriate privileges |
| SEC-04 | Credential protection | Passwords must never be stored in plaintext |
| SEC-05 | Input validation | All client-controlled input must be validated by the backend |
| SEC-06 | Transport security | Credentials and sensitive information must be transmitted over protected connections |
| SEC-07 | Availability | Protections must exist against excessive or abusive requests |
| SEC-08 | Auditability | Relevant security events must be recorded without exposing secrets |
| SEC-09 | Secrets management | Application secrets and credentials must be securely stored, access-controlled, and rotated when necessary |
| SEC-10 | Software supply-chain security | Application dependencies, CI/CD workflows, and build artifacts must be protected against unauthorized or malicious changes |

## 19. Security requirement verification matrix

| Requirement | Verification example |
|---|---|
| SEC-01 | Unauthenticated request to a protected endpoint returns 401 |
| SEC-02 | Alice cannot update or delete Bob's book |
| SEC-03 | Ordinary user cannot invoke an administrator-only operation |
| SEC-04 | Database contains password hashes, never plaintext passwords |
| SEC-05 | Invalid or protected-field input is rejected |
| SEC-06 | Production API uses HTTPS |
| SEC-07 | Excessive requests are limited and expensive inputs are bounded |
| SEC-08 | Security events contain useful audit context without secrets |
| SEC-09 | Secrets are not committed to source control and access is restricted |
| SEC-10 | Dependency and workflow changes are reviewed and checked |

These are candidate verification criteria. They will become automated tests, configuration checks, and review evidence as controls are implemented.

## 20. Threat modelling conclusions

The initial threat-modelling exercise has established:

1. The assets that require protection.
2. The components, trust boundaries, and attack surfaces of the Books API.
3. Ten candidate threats classified using STRIDE.
4. Initial likelihood, impact, and risk ratings.
5. A mapping between threats and security requirements.
6. Proposed security controls and implementation milestones.
7. Verification criteria for the security requirements.

The threat model is an evolving design artefact. It must be revisited as the architecture, implementation, and deployment environment change.

## 21. Residual risks and open questions

_To be completed during review._

## 22. Revision history

| Version | Date | Changes |
|---|---|---|
| 0.1 | 2026-12-16 | Initial document structure and scope |