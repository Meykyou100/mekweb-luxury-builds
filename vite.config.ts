import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import type { Plugin } from "vite";

// In dev, serve the Studio entry for /admin/* (Vercel does the same with a rewrite).
const adminEntry = (): Plugin => ({
  name: "mekweb-admin-entry",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url && /^\/admin(\/|$|\?)/.test(req.url) && !req.url.includes(".")) req.url = "/admin.html";
      next();
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  cacheDir: "node_modules/.vite-mekweb",
  server: {
    host: "::",
    port: 8080,
    proxy: { "/api": "http://127.0.0.1:8081" },
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), adminEntry(), mode === "development" && componentTagger()].filter(Boolean),
  build: {
    target: "es2020",
    rollupOptions: {
      // index.html = public website (src/site), admin.html = private Studio / CRM (src/App.tsx)
      input: {
        main: path.resolve(__dirname, "index.html"),
        admin: path.resolve(__dirname, "admin.html"),
      },
      output: {
        manualChunks: (id) => (/node_modules[\\/](gsap|@gsap|lenis)[\\/]/.test(id) ? "motion" : undefined),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@site": path.resolve(__dirname, "./src/site"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));
