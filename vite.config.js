import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // TensorFlow.js is large; it is already split into the Practice page only.
  build: { chunkSizeWarningLimit: 1000 },
});
