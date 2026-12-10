import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Vite configuration for the React application.
export default defineConfig({
  plugins: [react()],

  server: {
    // Expose Vite outside the frontend container.
    host: "0.0.0.0",

    // Forward API requests to the backend Compose service.
    proxy: {
      "/api": {
        target: "http://backend:8000",
        changeOrigin: true,
      },
    },
  },
});
