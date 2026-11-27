```mermaid
flowchart TD
    A[Developer] --> B[Postman / curl]
    B -->|HTTP Request| C[Uvicorn Server]
    C --> D[FastAPI Application]

    D --> E[GET /health]
    D --> F[GET /]

    E --> G[JSON Response]
    F --> G

    D --> H[OpenAPI Documentation]

    I[pytest] -->|Automated Tests| D

    style D fill:#d1fae5,stroke:#059669,color:#000
    style I fill:#dbeafe,stroke:#2563eb,color:#000
```