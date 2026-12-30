import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
const own = "/opt/pw-browsers/chromium", port = 5197;
export default defineConfig({
  testDir: "./e2e-hoehenrausch", timeout: 90_000, workers: 2, fullyParallel: true, reporter: "list",
  use: { baseURL: `http://localhost:${port}`, viewport: { width: 640, height: 400 }, launchOptions: { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"], ...(existsSync(own) ? { executablePath: own } : {}) } },
  webServer: [{ command: `npx vite --port ${port} --strictPort`, port, reuseExistingServer: true, env: { HOEHENRAUSCH_SERVER: "http://127.0.0.1:2569" } }, { command: "npm run hoehenrausch:server", port: 2569, reuseExistingServer: true, env: { PORT: "2569" } }],
});
