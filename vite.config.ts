import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";


/**
 * A Vercel production build must call the Railway API directly: without VITE_API_BASE_URL the app would call /api on
 * Vercel itself (answered by the SPA fallback). Local builds and previews are unaffected.
 */
function requireApiUrlOnVercel(mode: string) {
  if (process.env.VERCEL_ENV !== "production") return;
  const url = loadEnv(mode, process.cwd(), "VITE_").VITE_API_BASE_URL ?? "";
  if (!/^https:\/\/[^/\s]+$/.test(url)) throw new Error(`VITE_API_BASE_URL must be the https API origin (e.g. https://api.vaastava.com) for Vercel production builds; got "${url}".`);
}

export default defineConfig(({ mode }) => {
  requireApiUrlOnVercel(mode);
  return {
  plugins: [react(), tailwindcss()],
  // Booking API (backend/) during development. In production set VITE_API_BASE_URL or serve /api on the same origin.
  server: {
    // Cloudflare quick tunnels (`cloudflared tunnel --url http://localhost:5173`) get a random *.trycloudflare.com host.
    allowedHosts: [".trycloudflare.com"],
    proxy: { "/api": { target: process.env.VITE_DEV_API_PROXY ?? "http://localhost:8787", changeOrigin: false } } },
  build: {
    target: "es2022",
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/gsap") || id.includes("node_modules/lenis")) return "motion";
          if (id.includes("node_modules/react")) return "react";
        },
      },
    },
  },
};
});
