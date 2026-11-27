```mermaid
flowchart TD
    A[pytest executes test_health.py]
    B[Python encounters from app.main import app]
    C{Is project root in sys.path?}
    D{Does app package exist?}
    E[Load app.main]
    F[ModuleNotFoundError]

    A --> B
    B --> C
    C -->|No| F
    C -->|Yes| D
    D -->|No| F
    D -->|Yes| E
```
