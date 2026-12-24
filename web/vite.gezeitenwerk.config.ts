// Builds GEZEITENWERK as one HTML file that runs by double click, without internet: npm run build:gezeitenwerk
import { defineConfig } from "vite";

interface Out { type: "chunk" | "asset"; code?: string; source?: string | Uint8Array }
const single = {
  name: "gezeitenwerk-single-file",
  enforce: "post" as const,
  generateBundle: { order: "post" as const, handler(_: unknown, bundle: Record<string, Out>) {
    const page = bundle["gezeitenwerk.html"]; let html = String(page.source);
    for (const [name, o] of Object.entries(bundle)) {
      if (o.type === "chunk") { html = html.replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/, "").replace("</body>", () => `<script type="module">${o.code!.replace(/<\/script/g, "<\\/script").replace(/<!--/g, "\\x3c!--")}</script>\n</body>`); delete bundle[name]; }
      else if (name.endsWith(".css")) { html = html.replace(/<link[^>]*rel="stylesheet"[^>]*>/, "").replace("</head>", () => `<style>${String(o.source)}</style>\n</head>`); delete bundle[name]; }
    }
    page.source = html;
  } },
};

export default defineConfig({
  plugins: [single as never],
  base: "./",
  publicDir: false,
  build: { outDir: "dist-gezeitenwerk", assetsInlineLimit: () => true, cssCodeSplit: false, modulePreload: false, chunkSizeWarningLimit: 4000, rollupOptions: { input: "gezeitenwerk.html", output: { inlineDynamicImports: true } } },
});
