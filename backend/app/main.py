from fastapi import FastAPI
from app.api.v1.books import router as books_router

# FastAPI creates our application
app = FastAPI(
    title="Secure API Lab",
    description="Hands-on playground for REST API security",
    version="0.1.0",
)

app.include_router(
    books_router,
    prefix="/api/v1",
)

# HTTP GET endpoint for simple health check
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "application": "Secure API Lab",
        "version": "0.1.0"
    }


@app.get("/")
async def root():
    return {
        "message": "Welcome to Secure API Lab",
        "documentation": "/docs"
    }
