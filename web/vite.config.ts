import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync, readFileSync } from "node:fs";
import motionQueries from "./postcss-motion.mjs";

// Single version source shared with the companion build.
const version = readFileSync(new URL("../VERSION", import.meta.url), "utf8").trim();

// During development the companion (headless or Windows) runs on port 8787; Vite proxies the WebSocket and downloads.
const companion = process.env.PGL_COMPANION ?? "http://127.0.0.1:8787";

// Writes the list of all built files so the service worker can store the complete app for offline use.
function offlineManifest() {
  return {
    name: "pgl-offline-manifest",
    // "post": Vite first drops chunks that held nothing but styles – a name without a file would spoil the whole offline store
    generateBundle: { order: "post" as const, handler(_: unknown, bundle: Record<string, unknown>) {
      // the 3D game ABSAUFEN! is only stored when the player asks for it (absaufen-files.json, see src/absaufen/client/download.ts)
      const files = Object.keys(bundle).filter((f) => f.startsWith("assets/") && !f.startsWith("assets/absaufen") && (!f.startsWith("assets/hoehenrausch") || f.endsWith(".webp")) && (!f.startsWith("assets/nullpegel") || f.endsWith(".webp"))); // the cover pictures belong to the app
      (this as unknown as { emitFile: (f: object) => void }).emitFile({ type: "asset", fileName: "offline-files.json", source: JSON.stringify(files) });
      const own = (readdirSync(new URL("./public/absaufen", import.meta.url), { recursive: true, withFileTypes: true })).filter((f) => f.isFile() && !f.name.endsWith(".txt") && !f.name.endsWith(".mp4") /* without a network the film shows its texts over a still picture */ && !f.parentPath.endsWith("absaufen/app") /* the Windows program is no part of the page */ && !f.parentPath.endsWith("film/voice") /* the narrator loads scene by scene when the film runs */).map((f) => `${f.parentPath}/${f.name}`.replace(/^.*\/public\//, ""));
      (this as unknown as { emitFile: (f: object) => void }).emitFile({ type: "asset", fileName: "absaufen-files.json", source: JSON.stringify([...Object.keys(bundle).filter((f) => f.startsWith("assets/absaufen")), "absaufen.webmanifest", ...own]) });
      // the same for the shooter Nullpegel (src/games/nullpegel/client/store.ts)
      const np = (readdirSync(new URL("./public/nullpegel", import.meta.url), { recursive: true, withFileTypes: true })).filter((f) => f.isFile() && !f.name.endsWith(".txt")).map((f) => `${f.parentPath}/${f.name}`.replace(/^.*\/public\//, ""));
      (this as unknown as { emitFile: (f: object) => void }).emitFile({ type: "asset", fileName: "nullpegel-files.json", source: JSON.stringify([...Object.keys(bundle).filter((f) => f.startsWith("assets/nullpegel")), "nullpegel.webmanifest", ...np]) });
      // and for the climbing game (src/games/hoehenrausch/ui/Store.tsx)
      const hr = (readdirSync(new URL("./public/hoehenrausch", import.meta.url), { recursive: true, withFileTypes: true })).filter((f) => f.isFile() && !f.name.endsWith(".txt") && !f.parentPath.endsWith("hoehenrausch/app")).map((f) => `${f.parentPath}/${f.name}`.replace(/^.*\/public\//, ""));
      (this as unknown as { emitFile: (f: object) => void }).emitFile({ type: "asset", fileName: "hoehenrausch-files.json", source: JSON.stringify([...Object.keys(bundle).filter((f) => f.startsWith("assets/hoehenrausch")), "hoehenrausch.webmanifest", ...hr]) });
    } },
  };
}

const demo = process.env.VITE_DEMO === "1";
const hosted = process.env.VITE_HOSTED === "1";

export default defineConfig({
  plugins: [react(), offlineManifest()],
  // A new build id makes the browser install a fresh service worker, which stores the new app files.
  define: { __BUILD_ID__: JSON.stringify(Date.now().toString(36)), __APP_VERSION__: JSON.stringify(version) },
  css: { postcss: { plugins: [motionQueries()] } },
  base: "./",
  server: {
    port: 5173,
    fs: { allow: [".."] },
    proxy: {
      "/ws": { target: companion.replace(/^http/, "ws"), ws: true },
      "/download": companion,
      "/healthz": companion,
      "/api/hoehenrausch": { target: process.env.HOEHENRAUSCH_SERVER ?? "http://127.0.0.1:2568", ws: true },
      "/api/absaufen": { target: process.env.ABSAUFEN_SERVER ?? "http://127.0.0.1:2567", ws: true },
    },
  },
  build: {
    outDir: demo ? "dist-demo" : hosted ? "dist-hosted" : "dist",
    assetsDir: "assets",
    // The voice changer's audio worklet must stay a real file (a worklet cannot be loaded from a data: address under the page's security rules).
    assetsInlineLimit: (file: string) => (file.includes("voice-pitch-worklet") ? false : undefined),
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      // The hosted demo is one script file (simpler to publish); the real app splits pages into chunks.
      output: demo ? { inlineDynamicImports: true, entryFileNames: "assets/app.js", assetFileNames: "assets/[name][extname]" } : {
        // The icons go into one file: shared ones would otherwise become a file each (a page loaded about 50 of them, 300 bytes apiece).
        manualChunks: (id: string) => (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(id) ? "react" : /node_modules\/lucide-react\/dist\/esm\/icons\//.test(id) ? "icons" : undefined),
        chunkFileNames: (c: { moduleIds: string[] }) => (c.moduleIds.some((id) => id.includes("/src/absaufen/")) ? "assets/absaufen-[hash].js" : c.moduleIds.some((id) => id.includes("/src/games/nullpegel/")) ? "assets/nullpegel-[hash].js" : c.moduleIds.some((id) => id.includes("/src/games/hoehenrausch/")) ? "assets/hoehenrausch-[hash].js" : c.moduleIds.some((id) => id.includes("/src/games/gezeitenwerk/")) ? "assets/gezeitenwerk-[hash].js" : "assets/[name]-[hash].js"),
        assetFileNames: (a: { originalFileNames?: string[]; names?: string[] }) => ((a.originalFileNames ?? []).some((n) => n.includes("absaufen")) || (a.names ?? []).some((n) => n.includes("absaufen")) ? "assets/absaufen-[name]-[hash][extname]" : (a.originalFileNames ?? []).some((n) => n.includes("games/nullpegel/")) || (a.names ?? []).some((n) => n.startsWith("Nullpegel")) ? "assets/nullpegel-[name]-[hash][extname]" : (a.originalFileNames ?? []).some((n) => n.includes("games/hoehenrausch/")) || (a.names ?? []).some((n) => n.startsWith("Hoehenrausch") || n.startsWith("barlow")) ? "assets/hoehenrausch-[name]-[hash][extname]" : "assets/[name]-[hash][extname]"),
      },
      // The small windows of the Windows companion (island, overlay, desktop widgets) start from their own slim page (widget.html).
      ...(demo ? {} : { input: { main: new URL("./index.html", import.meta.url).pathname, widget: new URL("./widget.html", import.meta.url).pathname } }),
    },
  },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
} as never);
