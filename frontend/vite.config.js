// frontend/vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true, // This allows access from other devices on the network
    open: true, // This automatically opens the browser
  },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
});
