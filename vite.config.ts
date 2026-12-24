import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { buildVersion } from "@scholarkit/updates/vite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const { version } = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
) as { version: string };

// A browser app only, served at the root of its own host (logic.scholarkit.app). Documents
// stay in the browser; the server is only asked who is signed in.
// https://vite.dev/config/
export default defineConfig({
  base: "/",
  build: { outDir: "dist-web" },
  // The build names itself, for "A new version is available".
  plugins: [react(), tailwindcss(), buildVersion()],
  define: { __APP_VERSION__: JSON.stringify(version) },
  resolve: {
    alias: [
      { find: "@", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
    ],
  },
  clearScreen: false,
  server: {
    port: 1510,
    strictPort: true,
    // The account comes from a Scholarkit server on this computer (`pnpm dev` in apps/api).
    proxy: { "/api": process.env.LOGIC_SERVER ?? "http://localhost:4000" },
  },
});
