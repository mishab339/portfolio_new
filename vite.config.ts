import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Served from https://mishab339.github.io/portfolio_new/ on GitHub Pages.
// Change this if the site moves to a custom domain ("/") or a user page.
export default defineConfig(({ command }) => ({
  // GitHub Pages serves the project from a subpath; dev stays at the root.
  base: command === "build" ? "/portfolio_new/" : "/",
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // three.js is only used by the lazily loaded card, keep it out of the main bundle
        manualChunks: { three: ["three"] },
      },
    },
  },
}));
