// Set up once per account: the memory folder (with its rules) and the AI keys are handed to the PC through the account, as sealed changes
// (see cloud-sync.ts), and the PC applies them itself with its own rights. So nothing has to be typed a second time at the PC – and it works
// while the PC is off: the change waits in the cloud until the PC comes back. Only sent when it differs from what this device sent last.
import { memorySettings } from "./memory-config";
import { hasStoredLocalAiKeys, loadedLocalAi, whenLocalAiReady } from "./local-ai";
import { queueCloudOp } from "./cloud-sync";
import { session } from "./design-account";
import { client, readJson, writeJson } from "./rpc";

const SENT_KEY = "pgl.toPc.sent";
interface Sent { memory?: string; keys?: Record<string, string> }
/** A short fingerprint to notice a change – not the key itself. */
const fingerprint = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h >>> 0); };

/** Queues what changed since the last time; force = everything again (a new PC was linked). Returns how many changes were queued. */
export function sendAccountToPc(force = false): number {
  const acct = session();
  if (!acct?.cloud) return 0;
  const all = readJson<Record<string, Sent>>(SENT_KEY) ?? {};
  const mine: Sent = all[acct.user] ?? {};
  let n = 0;
  const m = memorySettings();
  if (m.path) {
    const tag = [m.path, m.enabled, m.writeEnabled, m.deleteEnabled, m.auto].join("|");
    if (force || mine.memory !== tag) {
      queueCloudOp("memory.configure", { path: m.path, enabled: m.enabled, writeEnabled: m.writeEnabled, deleteEnabled: m.deleteEnabled, auto: m.auto });
      mine.memory = tag; n++;
    }
  }
  const keys = { ...(mine.keys ?? {}) };
  const bundle = loadedLocalAi()?.exportKeyBundle() ?? null;   // not loaded = no key is open here
  for (const [provider, e] of Object.entries(bundle?.providers ?? {})) {
    if (!e) continue;
    const fp = fingerprint(provider + "\u0000" + e.key);
    if (!force && keys[provider] === fp) continue;
    queueCloudOp("ai.set", { provider, key: e.key, ...(provider !== "openrouter" ? { attested: e.attested } : {}) });
    keys[provider] = fp; n++;
  }
  // The web search keys (Tavily, Serper) take the same way.
  for (const [p, key] of Object.entries(bundle?.search ?? {})) {
    const provider = "search:" + p, fp = fingerprint(provider + "\u0000" + key);
    if (!key || (!force && keys[provider] === fp)) continue;
    queueCloudOp("ai.set", { provider, key }); keys[provider] = fp; n++;
  }
  mine.keys = keys;
  all[acct.user] = mine;
  writeJson(SENT_KEY, all);
  return n;
}

/**
 * The same without the cloud: connected to the PC, it gets the keys of this account that it does not have yet, sealed with the device key.
 * Only for devices that may manage the PC; a key that is set there already stays.
 */
export async function handKeysToPc(): Promise<number> {
  if (!session() || client.demo || client.status.phase !== "online" || client.status.auth !== "ok" || !client.status.me?.permissions?.includes("admin")) return 0;
  const bundle = loadedLocalAi()?.exportKeyBundle(); if (!bundle) return 0;
  const ai = await client.call<{ providers: { id: string; keySet: boolean }[] }>("ai.status"), as = await client.call<{ search?: { providers?: { id: string; keySet: boolean }[] } }>("assistant.status");
  const has = new Set([...ai.providers.filter((p) => p.keySet).map((p) => p.id), ...(as.search?.providers ?? []).filter((p) => p.keySet).map((p) => "search:" + p.id)]);
  let n = 0;
  const give = async (provider: string, key: string, more: object = {}) => {
    if (has.has(provider)) return;
    const sealed = client.sealSecret("ai.key:" + provider, key); if (!sealed && !client.status.me?.isLocal) return;
    await client.call("ai.set", { provider, ...(sealed ? { sealed } : { key }), ...more }); n++;
  };
  for (const [p, e] of Object.entries(bundle.providers)) if (e) await give(p, e.key, p === "openrouter" ? {} : { attested: e.attested });
  for (const [p, key] of Object.entries(bundle.search)) if (key) await give("search:" + p, key);
  return n;
}

let timer: number | undefined;
/** Sends after a short pause whenever the keys or the memory settings change, the account changes, or the app starts. */
export function startAccountToPc() {
  const soon = (ms = 2500) => { window.clearTimeout(timer); timer = window.setTimeout(() => {
    const send = () => { try { sendAccountToPc(); } catch { /* the next change tries again */ } void handKeysToPc().catch(() => undefined); };
    // Keys kept on this device: open them first (the key module loads only where keys exist).
    if (!loadedLocalAi() && hasStoredLocalAiKeys()) void whenLocalAiReady().then(send, send); else send();
  }, ms); };
  for (const ev of ["pgl-keys", "pgl-memory-config"]) window.addEventListener(ev, () => soon());
  window.addEventListener("pgl-account", () => soon(4000));
  let on = false;
  client.subscribe(() => { const now = client.status.phase === "online" && client.status.auth === "ok"; if (now && !on) soon(3000); on = now; });
  soon(6000);
}
