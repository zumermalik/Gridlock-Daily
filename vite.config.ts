// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  root: "webroot", // Points to your game files
  build: {
    outDir: "../dist", // Output folder
    emptyOutDir: true,
  },
});