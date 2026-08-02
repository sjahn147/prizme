import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The GitHub Pages deploy workflow builds with BASE_PATH=/prizme/ (the repo
// name — this is a project site, not a user/org site) so built asset URLs
// resolve correctly under https://<user>.github.io/prizme/. Local dev,
// local builds, and `vite preview` default to "/" and are unaffected.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1500,
  },
});
