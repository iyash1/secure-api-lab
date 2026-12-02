FROM python:3.12-slim

# Keep Python output visible in container logs and avoid bytecode clutter.
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Install dependencies separately so Docker can cache this layer.
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# Copy the application, Alembic configuration, and migrations.
COPY . .

EXPOSE 8000

# Compose overrides this command for development with auto-reload.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
