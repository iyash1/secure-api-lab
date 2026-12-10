# Use Node.js 22 for the frontend development environment.
FROM node:22-alpine

# Set the working directory inside the container.
WORKDIR /app

# Copy dependency manifests first to improve Docker layer caching.
COPY package*.json ./

# Install dependencies from the lockfile.
RUN npm ci

# Copy the frontend source code.
COPY . .

# Vite development server port.
EXPOSE 5173

# Start Vite and make it accessible outside the container.
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]