/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600, // recharts alone is ~555 kB (157 kB gzipped)
    rollupOptions: {
      // Keep the large charting library in its own cacheable file.
      output: { manualChunks: { charts: ["recharts"] } },
    },
  },
  server: {
    // In development, /api/* is forwarded to the FastAPI backend (no CORS needed).
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
  },
});
