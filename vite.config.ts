import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Static site. Vercel detects Vite and publishes dist/ with no extra config.
export default defineConfig({
  plugins: [react()],
});
