```mermaid
sequenceDiagram
    actor Dev as Developer
    participant Test as Postman / curl
    participant API as FastAPI
    participant TestSuite as pytest

    Dev->>API: Start Uvicorn
    Dev->>Test: GET /health
    Test->>API: HTTP Request
    API-->>Test: 200 OK + JSON
    Dev->>TestSuite: Run pytest
    TestSuite->>API: Execute automated tests
    API-->>TestSuite: Responses
    TestSuite-->>Dev: Test results
```