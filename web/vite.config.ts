import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: process.env.VITE_BASE || "/",
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: {
      // Docker mappe l’hôte 8100 → conteneur 8090 (évite le conflit avec 8080)
      "/api": "http://127.0.0.1:8100",
      "/admin": "http://127.0.0.1:8100",
      "/assets": "http://127.0.0.1:8100",
      "/css": "http://127.0.0.1:8100",
      "/fonts": "http://127.0.0.1:8100",
      "/images": "http://127.0.0.1:8100",
      "/js": "http://127.0.0.1:8100",
      "/videos": "http://127.0.0.1:8100",
      "/menu.pdf": "http://127.0.0.1:8100",
    },
  },
});
