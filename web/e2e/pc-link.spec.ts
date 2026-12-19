// The PC's own cloud link – no cloud account. Real parts: the Cloudflare Worker with its Durable Object (workerd), a headless companion and a
// browser on the hosted website. The device is paired once over the direct address; afterwards it finds the PC through the cloud alone
// (direct address dead – like an iPad without Tailscale, away from home). A wrong key gets nothing; switching the cloud link off at the PC ends it.
//
// Needs a wrangler binary: PGL_WRANGLER=/path/to/node_modules/.bin/wrangler (skipped without it).
import { expect, test, devices } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { HOSTED_SITE } from "./env";
import { ACCESS_HASH } from "../src/lib/access";

const WRANGLER = process.env.PGL_WRANGLER;
test.skip(!WRANGLER, "PGL_WRANGLER fehlt (Pfad zu wrangler) – der Test braucht den echten Worker");
test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const WORKER_PORT = 18795, PC_PORT = 18794;
const API = `http://127.0.0.1:${WORKER_PORT}`, PC = `http://127.0.0.1:${PC_PORT}`;
const work = mkdtempSync(join(tmpdir(), "pgl-pclink-"));
const dataDir = join(work, "pc-data");
let worker: ChildProcess | null = null, pc: ChildProcess | null = null;

async function waitFor(url: string, ms = 60_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { try { if ((await fetch(url)).ok) return; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 300)); }
  throw new Error("Timeout: " + url);
}
async function startWorker() {
  const cfg = join(work, "wrangler.json");
  writeFileSync(cfg, JSON.stringify({ name: "nexus-e2e-pclink", main: join(ROOT, "cloud-account-worker/src/index.js"), compatibility_date: "2026-11-01", vars: { ALLOWED_ORIGINS: "*" },
    d1_databases: [{ binding: "DB", database_name: "nexus-e2e", database_id: "00000000-0000-0000-0000-000000000000" }],
    durable_objects: { bindings: [{ name: "PC_LINK", class_name: "PcLink" }] }, migrations: [{ tag: "v1", new_sqlite_classes: ["PcLink"] }] }));
  worker = spawn(WRANGLER!, ["dev", "-c", cfg, "--local", "--port", String(WORKER_PORT), "--ip", "127.0.0.1", "--persist-to", join(work, "d1")], { cwd: work, stdio: "ignore", detached: true });
  await waitFor(`${API}/api/account/health`);
}
async function startPc() {
  const dll = join(ROOT, "companion/src/Companion.Headless/bin/Debug/net8.0/pgl-companion-headless.dll");
  const dotnet = process.env.DOTNET ?? (existsSync("/opt/dotnet/dotnet") ? "/opt/dotnet/dotnet" : "dotnet");
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(join(dataDir, "settings.json"), JSON.stringify({ port: PC_PORT, lanAccess: false, pcName: "PCLINK-TEST-PC", webAppUrl: HOSTED_SITE, pluginCatalogUrl: "", updateManifestUrl: "" }));
  pc = spawn(dotnet, [dll, "--data", dataDir], { env: { ...process.env, PGL_WEB_DIR: join(ROOT, "web/dist"), PGL_ADMIN_TOKEN_FILE: join(work, "admin.txt"), PGL_PCLINK_API: API }, stdio: "ignore", detached: true });
  await waitFor(`${PC}/healthz`);
}
const kill = (p: ChildProcess | null, sig: NodeJS.Signals = "SIGKILL") => { if (p?.pid) { try { process.kill(-p.pid, sig); } catch { /* gone */ } } };

async function rpc<T = any>(method: string, params: object = {}): Promise<T> {
  const ws = new WebSocket(PC.replace(/^http/, "ws") + "/ws");
  await new Promise<void>((res, rej) => { ws.once("open", () => res()); ws.once("error", rej); });
  let id = 0;
  const call = (m: string, p: object) => new Promise<{ ok: boolean; r?: any; e?: { message: string } }>((res, rej) => {
    const n = ++id, t = setTimeout(() => rej(new Error(`${m}: keine Antwort`)), 20_000);
    const on = (raw: WebSocket.RawData) => { const msg = JSON.parse(String(raw)); if (msg.id !== n) return; clearTimeout(t); ws.off("message", on); res(msg); };
    ws.on("message", on); ws.send(JSON.stringify({ v: 1, id: n, m, p }));
  });
  try {
    await call("hello", {});
    const login = await call("auth.login", { adminToken: readFileSync(join(work, "admin.txt"), "utf8").trim() });
    if (!login.ok) throw new Error("Anmeldung: " + login.e?.message);
    const r = await call(method, params);
    if (!r.ok) throw new Error(`${method}: ${r.e?.message}`);
    return r.r as T;
  } finally { ws.close(); }
}

/** A device at the cloud link with a given key: what does the link answer? */
async function linkAnswer(url: string, key: string): Promise<string> {
  const ws = new WebSocket(url);
  return new Promise((res) => {
    const done = (s: string) => { try { ws.close(); } catch { /* gone */ } res(s); };
    ws.once("open", () => ws.send(JSON.stringify({ type: "link-auth", token: key })));
    ws.once("message", (raw) => { try { done(JSON.parse(String(raw)).state ?? "?"); } catch { done("?"); } });
    ws.once("close", () => done("closed"));
    ws.once("error", () => done("error"));
    setTimeout(() => done("timeout"), 10_000);
  });
}

test.beforeAll(async () => { await startWorker(); await startPc(); });
test.afterAll(async () => { kill(pc, "SIGTERM"); kill(worker); });

test("einmal koppeln – danach findet das iPad den PC über die Cloud, ohne Konto und ohne erreichbare Adresse", async ({ browser }) => {
  const ctx = await browser.newContext({ ...devices["iPad (gen 7)"], locale: "de-DE" });
  await ctx.addInitScript((hash) => { try { localStorage.setItem("pgl.access", hash as string); } catch { /* ignore */ } }, ACCESS_HASH);
  const p = await ctx.newPage();
  const { code } = await rpc("pairing.create");
  await p.goto(`${HOSTED_SITE}/#/pair?code=${code}&pc=127.0.0.1:${PC_PORT}`);
  await p.getByRole("button", { name: "PC verbinden", exact: true }).last().click();
  await expect.poll(async () => (await rpc("pairing.pending")).pending.length, { timeout: 15_000 }).toBeGreaterThan(0);
  await rpc("pairing.decide", { requestId: (await rpc("pairing.pending")).pending[0].requestId, approve: true, permissions: ["view", "launch"] });
  await expect(p.getByText("Gaming-Zentrale").first()).toBeVisible({ timeout: 20_000 });
  // The device keeps the PC's cloud ticket with its pairing.
  const ticket = await expect.poll(async () => (await p.evaluate(() => JSON.parse(localStorage.getItem("pgl.cred") ?? "null")?.link?.url ?? null)), { timeout: 15_000 }).toMatch(/^ws:\/\/127\.0\.0\.1:18795\/api\/link\/ws\?pc=[a-f0-9]{32}$/);
  void ticket;
  const link = await p.evaluate(() => JSON.parse(localStorage.getItem("pgl.cred")!).link as { url: string; key: string });

  // Away from home: the direct address no longer answers (like the Tailscale name without the Tailscale app). Reload.
  await p.evaluate(() => localStorage.setItem("pgl.server", JSON.stringify("ws://127.0.0.1:9/ws")));
  await p.reload();
  await expect.poll(async () => (await rpc("devices.list")).devices.filter((d: { online: boolean; transport: string | null }) => d.online && d.transport === "relay").length, { timeout: 60_000 }).toBe(1);
  await expect(p.getByText("Gaming-Zentrale").first()).toBeVisible();
  await expect(p.getByText(/Offline – kein PC verbunden|PC ist aus oder nicht erreichbar/)).toHaveCount(0);

  // Only the PC's key opens the link.
  expect(await linkAnswer(link.url, "x".repeat(43))).toBe("auth-failed");
  expect(await linkAnswer(link.url, link.key)).toBe("companion-online");

  // Switched off at the PC: the PC leaves the link, the ticket is no longer handed out.
  await rpc("settings.saveSecurity", { cloudLink: false });
  await expect.poll(() => linkAnswer(link.url, link.key), { timeout: 20_000 }).toBe("companion-offline");
  expect(await rpc("link.ticket")).toBeNull();
  await ctx.close();
});
