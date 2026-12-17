# Threat Modelling Methodology

Threat modelling is a systematic and iterative process used to identify potential threats against an application, assess their risks, and determine appropriate security controls.

## Threat Modelling Lifecycle

1. **Understand system architecture:** Identify application components, data flows, interfaces, and dependencies.
2. **Identify protected assets:** Determine which data, services, credentials, and operational capabilities require protection.
3. **Identify trust boundaries and attack surfaces:** Establish where trust assumptions change and where attackers can interact with the system.
4. **Identify threats:** Examine the application using a structured framework such as STRIDE.
5. **Assess likelihood and impact:** Evaluate how plausible each threat is and how much damage it could cause.
6. **Calculate and classify risk:** Use a consistent risk assessment methodology.
7. **Prioritize threats:** Determine which risks require attention first, considering impact, exposure, and architectural dependencies.
8. **Map threats to security requirements:** Translate identified threats into explicit security outcomes.
9. **Define security controls and design decisions:** Select appropriate technical and architectural protections.
10. **Implement controls:** Build the required application functionality and security configurations.
11. **Verify controls:** Use automated tests, security testing, and configuration reviews to establish that protections work.
12. **Evaluate residual risk:** Assess what exposure remains after controls have been implemented.
13. **Document and review:** Maintain the threat register and revisit the model when architecture, functionality, or deployment changes.

## Process Flow

```mermaid
flowchart TD
    A["Understand architecture"] --> B["Identify assets"]
    B --> C["Identify trust boundaries and attack surfaces"]
    C --> D["Identify threats using STRIDE"]
    D --> E["Assess likelihood and impact"]
    E --> F["Classify risk"]
    F --> G["Prioritize threats"]
    G --> H["Map to security requirements"]
    H --> I["Define controls and design decisions"]
    I --> J["Implement controls"]
    J --> K["Verify controls"]
    K --> L["Assess residual risk"]
    L --> M["Document and review"]
    M -.->|"Iterative review"| A
```

## Three Core Activities

| Activity | Key question | Output |
|---|---|---|
| Threat modelling | What can go wrong? | Threat catalogue |
| Risk assessment | How serious is it? | Risk ratings |
| Risk treatment | What should we do about it? | Mitigation, avoidance, transfer, or documented acceptance |

## Threat-to-Control Traceability

A threat should be traceable through the security engineering lifecycle:

**Threat → Risk → Security Requirement → Security Control → Implementation → Verification → Residual Risk**

Example:

| Stage | Example |
|---|---|
| Threat | Alice modifies Bob's book |
| Risk | Unauthorized modification of application data |
| Requirement | SEC-02: Resource ownership |
| Control | Backend ownership verification |
| Implementation | FastAPI authorization checks |
| Verification | Integration test denying Alice's update |
| Residual risk | Potential authorization defects in other operations |

## Important Principles

- Threat modelling is iterative, not a one-time activity.
- STRIDE identifies threat categories; it does not calculate risk.
- Risk scores are estimates and depend on documented assumptions.
- Security requirements describe outcomes; controls are mechanisms.
- Implemented controls must be verified.
- Risk is not necessarily eliminated after mitigation.
- Threat models must evolve with application architecture and deployment changes.