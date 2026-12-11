import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // In development, send /api requests to the Express server.
  server: { proxy: { "/api": "http://localhost:3001" } },
  // TensorFlow.js is large; it is already split into the Practice page only.
  build: { chunkSizeWarningLimit: 1000 },
});
