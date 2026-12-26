import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Browser tests of the co-op game "ABSAUFEN!": own game server with remote control plus a bad line, no companion
// needed. Start: npm run test:absaufen
const chrome = "/opt/pw-browsers/chromium";
export default defineConfig({
  testDir: "e2e-absaufen",
  timeout: 150_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: 2,
  retries: 0,
  reporter: [["list"]],
  use: {
    locale: "de-DE", trace: "off", screenshot: "only-on-failure", baseURL: "http://localhost:5183/",
    launchOptions: {
      ...(existsSync(chrome) ? { executablePath: chrome } : {}),
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"],
    },
  },
  // Six 3D pages fill two cores by themselves: that test runs after all others, with nothing beside it, and may wait
  // longer for each step. To run it alone: `--project=crew --no-deps`.
  projects: [
    { name: "all", testIgnore: /six\.spec/ },
    { name: "crew", testMatch: /six\.spec/, dependencies: ["all"], expect: { timeout: 60_000 } },
  ],
  webServer: [
    { command: "npx esbuild src/absaufen/tests/test-server.ts --bundle --format=esm --platform=node --packages=external --outfile=dist-server/test-server-e2e.mjs --log-level=warning && node dist-server/test-server-e2e.mjs", env: { PORT: "2577" }, port: 2578, reuseExistingServer: false, stderr: "ignore" },
    { command: "node e2e-absaufen/bad-line.mjs", env: { PORT: "2579", TARGET: "2577", DELAY: "75", LOSS: "0.02" }, port: 2579, reuseExistingServer: false, stderr: "ignore" },
    { command: "npx vite --port 5183 --strictPort", env: { ABSAUFEN_SERVER: "http://127.0.0.1:2577" }, port: 5183, reuseExistingServer: false, stderr: "ignore", timeout: 60_000 },
  ],
});
