import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Served from https://mishab339.github.io/portfolio_new/ on GitHub Pages.
// Change this if the site moves to a custom domain ("/") or a user page.
export default defineConfig({
  base: "/portfolio_new/",
  plugins: [react()],
});
