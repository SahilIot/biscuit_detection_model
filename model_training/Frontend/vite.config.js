import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Optional: uncomment so the browser can call /api without CORS problems
    // proxy: { "/api": "http://localhost:8000" },
  },
});
