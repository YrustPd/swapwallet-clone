import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // SPA: every path serves index.html; static assets (/img, /fonts, /hero, /xst, /blog, /brands, /css) pass through
  preview: { historyApiFallback: true },
});
