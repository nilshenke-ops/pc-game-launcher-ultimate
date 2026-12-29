import { loginProof, sha256, toHex, utf8 } from "./sha256";
import { sealSecret as seal, type Sealed } from "./seal";
import { t } from "./i18n";
import { clearCaches } from "./offline-cache";
import { outdatedCompanionMessage } from "./conn-state";
import { outbox, QUEUEABLE } from "./outbox";
import { deviceNameNow } from "./device-id";
import { startLanLink, type LanSocket } from "./lan-link";

export const PROTOCOL_VERSION = 1;

export interface Hello {
  protocol: number;
  nonce: string;
  transport: "local" | "relay" | "lan";
  /** `account`: a short mark of the cloud account this PC is linked to (not its name) – a device in the same account can sign in without pairing. */
  info: { app: string; version: string; pcName: string; platform: string; features: Record<string, boolean>; account?: string | null };
}

export interface Me { isLocal: boolean; permissions: string[]; device?: { id: string; name: string } | null }

/** Hosted build: the web app lives on a static host and connects to the PC address the user scans or types. */
export const HOSTED = import.meta.env.VITE_HOSTED === "1";

export interface ConnStatus {
  phase: "connecting" | "online" | "offline";
  attempt: number;
  retryAt?: number;
  lastError?: string;
  everConnected: boolean;
  relayCompanion?: "online" | "offline";
  /** How this page talks to the PC right now: straight (Wi-Fi, Tailscale, own relay) or through the account's cloud link. */
  via?: "direct" | "cloud" | "lan";
  /**
   * The account's cloud link (only while the PC is not reachable directly): "waiting" – the cloud is connected and tells this page the moment the
   * PC comes online (nothing is retried meanwhile); "down" – the cloud itself did not answer.
   */
  cloudLink?: "waiting" | "down";
  /** The user opened the app without a PC connection (design/layout can be changed, connects automatically later). */
  offlineShell?: boolean;
  /** Hosted build without a saved PC address: show "PC verbinden" instead of connecting anywhere. */
  needsServer?: boolean;
  /** "paused": the PC is in privacy mode and keeps other devices out for now – still paired, retried every 10 s. */
  auth: "none" | "checking" | "ok" | "failed" | "revoked" | "paused";
  /** This page has been logged in to a real PC at least once (no example data after that). */
  everAuthed?: boolean;
  authError?: string;
  hello?: Hello;
  me?: Me;
  latencyMs?: number;
  url: string;
}

export class RpcError extends Error {
  constructor(public code: string, message: string) { super(message); }
}

/** link: the PC's account-free cloud link (see PcLinkService) – with it this device finds its PC from any network. */
interface Credentials { deviceId: string; token: string; pcName?: string; link?: { url: string; key: string } }
type Listener = (data: unknown) => void;

const CRED_KEY = "pgl.cred";
const OFFLINE_KEY = "pgl.offlineShell";
const SERVER_KEY = "pgl.server";
const ADMIN_KEY = "pgl.admin";
const REQUEST_TIMEOUT_MS = 20000;

// Without a logged-in PC every section can be opened, but shows "Offline" instead of content (no example data).
/** Requests that pages make by themselves (loading data); they fail quietly instead of opening the "PC verbinden" hint. */
const QUIET = /\.(list|get|status|state|logs|subscribe|unsubscribe|diagnose|run|me|pending|getPrefs|now)$/;
// Requests that work without login (connection setup and pairing) always go to the PC.
const NO_LOGIN = new Set(["hello", "ping", "auth.login", "pairing.request", "pairing.claim", "pairing.handoff", "pairing.account",
  // QR transfer (3.64): the phone has no account – every call is tied to a share it proved and the PC allowed (checked at the PC).
  "share.hello", "share.join", "share.info", "share.read", "share.done", "share.uploadBegin", "share.uploadChunk", "share.uploadEnd", "share.finish"]);
const HANDOFF_KEY = "pgl.handoff";

function store(kind: "local" | "session") {
  try { return kind === "local" ? window.localStorage : window.sessionStorage; } catch { return null; }
}

export function readJson<T>(key: string, kind: "local" | "session" = "local"): T | null {
  try { const v = store(kind)?.getItem(key); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
}
export function writeJson(key: string, value: unknown, kind: "local" | "session" = "local") {
  try { if (value === null) store(kind)?.removeItem(key); else store(kind)?.setItem(key, JSON.stringify(value)); } catch { /* storage blocked (private mode) */ }
}

/** Default: the server that delivered this page. Can be overridden per browser (e.g. relay address). */
export function defaultServerUrl(): string {
  const base = new URL("ws", location.origin + location.pathname);
  base.protocol = location.protocol === "https:" ? "wss:" : "ws:";
  const pc = new URLSearchParams(location.search).get("pc");
  if (pc) base.searchParams.set("pc", pc);
  return base.toString();
}

export function serverUrl(): string {
  return readJson<string>(SERVER_KEY) || defaultServerUrl();
}

// The website (https) cannot talk to the PC's plain http address in the Wi-Fi. When the PC page was opened from here
// once, its address is remembered so the website can send the user there instead of only saying "offline".
const LAN_PC_KEY = "pgl.lanPc";
export function rememberLanPc(httpBase: string) {
  try { const u = new URL(httpBase); if (u.protocol === "http:") writeJson(LAN_PC_KEY, u.origin); } catch { /* not an address */ }
}
export function lanPc(): string | null { return readJson<string>(LAN_PC_KEY); }

export function serverConfigured() { return !!readJson<string>(SERVER_KEY); }

// ------------------------------------------------------------------ the account's cloud link
// Signed in to a cloud account, this device holds the account's data key and its own cloud token (lib/cloud-sync.ts). With them it can meet the
// PC at the account's cloud link (cloud-account-worker/src/link.js) – from any network, without a QR code. The PC keeps an outbound connection
// there while its companion runs; the link only forwards, the login at the PC stays end to end.
const ACCOUNT_KEY = "pgl.designAccount", SYNC_TOKEN_KEY = "pgl.cloudSync.token";
export interface LinkTarget { url: string; user: string; token: string; enc: string }
/** The account's cloud link, else the paired PC's own cloud link (no account needed – the device logs in with its pairing). */
export function cloudLinkTarget(): LinkTarget | null { return accountLinkTarget() ?? pcLinkTarget(); }
export function pcLinkTarget(): LinkTarget | null {
  const link = readJson<Credentials>(CRED_KEY)?.link;
  if (!link?.url || !link.key) return null;
  try {
    const u = new URL(link.url);
    if (u.protocol !== "wss:" && !(u.protocol === "ws:" && !(typeof location !== "undefined" && location.protocol === "https:"))) return null;
    return { url: u.toString(), user: "", token: link.key, enc: "" };
  } catch { return null; }
}
export function accountLinkTarget(): LinkTarget | null {
  const acc = readJson<{ user?: string; enc?: string }>(ACCOUNT_KEY), tok = readJson<{ user?: string; api?: string; token?: string }>(SYNC_TOKEN_KEY);
  if (!acc?.user || !acc.enc || !tok?.token || !tok.api || tok.user !== acc.user) return null;
  try {
    const u = new URL(tok.api);
    u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
    if (typeof location !== "undefined" && location.protocol === "https:" && u.protocol === "ws:") return null; // blocked as mixed content
    u.pathname = u.pathname.replace(/\/+$/, "") + "/api/link/ws";
    u.search = "?user=" + encodeURIComponent(acc.user);
    return { url: u.toString(), user: acc.user, token: tok.token, enc: acc.enc };
  } catch { return null; }
}
/** The mark a PC shows for the account it is linked to (see CloudSyncService.AccountMark). */
export const accountMark = (user: string) => toHex(sha256(utf8("pgl-account:" + user.trim().toLowerCase()))).slice(0, 16);
/** Failed direct tries in a row after which the cloud link takes over (the direct address is tried again whenever the page comes back). */
export const DIRECT_TRIES = 2;

export function setServerUrl(url: string | null) {
  writeJson(SERVER_KEY, url && url.trim() ? url.trim() : null);
}

// ------------------------------------------------------------------ several PCs
// Every paired PC is remembered with its own address and device key. Only one is connected at a time; profiles,
// games and sounds stay on the respective PC. Switching clears the data cache of the previous PC on this device.

const PCS_KEY = "pgl.pcs";
const PERMS_KEY = "pgl.lastPermissions";
export interface SavedPc { id: string; name: string; server: string | null; cred: Credentials; lastUsed: number }

export function savedPcs(): SavedPc[] { return readJson<SavedPc[]>(PCS_KEY) ?? []; }

function rememberPc(name: string | undefined) {
  const cred = readJson<Credentials>(CRED_KEY);
  if (!cred) return;
  const server = readJson<string>(SERVER_KEY);
  const list = savedPcs().filter((p) => p.cred.deviceId !== cred.deviceId);
  const id = savedPcs().find((p) => p.cred.deviceId === cred.deviceId)?.id ?? Math.random().toString(36).slice(2, 10);
  writeJson(PCS_KEY, [{ id, name: name || cred.pcName || "PC", server, cred, lastUsed: Date.now() }, ...list].slice(0, 10));
}

export function forgetPc(id: string) { writeJson(PCS_KEY, savedPcs().filter((p) => p.id !== id)); }

export function isActivePc(p: SavedPc) { return readJson<Credentials>(CRED_KEY)?.deviceId === p.cred.deviceId; }

/** Reads the PC session token (injected by the companion window or passed as #admin=... from the tray menu). */
export function captureAdminToken() {
  const w = window as unknown as { __PGL_ADMIN__?: string };
  if (w.__PGL_ADMIN__) writeJson(ADMIN_KEY, w.__PGL_ADMIN__, "session");
  const m = location.hash.match(/^#admin=([A-Za-z0-9_-]{20,})/);
  if (m) {
    writeJson(ADMIN_KEY, m[1], "session");
    history.replaceState(null, "", location.pathname + location.search + "#/");
  }
}

/**
 * "Zugang übertragen": a link with ?handoff=… (from a paired device) adds this browser/home-screen app as a further
 * access. The code is taken out of the address at once and kept only for this tab until it is used.
 */
export function captureHandoff() {
  const q = new URLSearchParams(location.search);
  const code = q.get("handoff");
  if (!code || !/^[A-Za-z0-9_-]{20,64}$/.test(code)) return;
  writeJson(HANDOFF_KEY, code, "session");
  q.delete("handoff");
  const rest = q.toString();
  history.replaceState(null, "", location.pathname + (rest ? `?${rest}` : "") + location.hash);
}

/** Asks the browser not to clear this site's storage on its own (the pairing lives there). Harmless if refused. */
const FAIL_KEY = "pgl.loginFails";
/** Counts a failed login; true only from the third one in a row – then the saved pairing is really gone (the PC no longer knows this device). */
export function noteLoginFailure(): boolean {
  const n = (readJson<number>(FAIL_KEY) ?? 0) + 1;
  writeJson(FAIL_KEY, n);
  return n >= 3;
}
export function resetLoginFailures() { if ((readJson<number>(FAIL_KEY) ?? 0) !== 0) writeJson(FAIL_KEY, 0); }

function askPersistentStorage() { try { void navigator.storage?.persist?.().catch(() => {}); } catch { /* not supported */ } }

function opId() {
  try { return crypto.randomUUID().replace(/-/g, "").slice(0, 24); } catch { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
}

/** Clear words for the defined error answers of the PC (the PC's own message is kept as detail). */
export function friendlyError(e: RpcError): RpcError {
  if (!(e instanceof RpcError)) return e;
  switch (e.code) {
    case "invalid-target": return new RpcError(e.code, t("Programm nicht installiert oder nicht gefunden: {m}", { m: e.message }));
    case "not-found": return new RpcError(e.code, e.message || t("Eintrag nicht gefunden."));
    case "unauthenticated": case "auth-failed": return new RpcError(e.code, t("Gerät nicht autorisiert – bitte neu koppeln."));
    case "unknown-method": return new RpcError(e.code, outdatedCompanionMessage(client.status.hello?.info.version, e.message.replace(/^Unbekannte Aktion:\s*/, "")));
    case "forbidden": return new RpcError(e.code, t("Aktion nicht erlaubt: {m}", { m: e.message }));
    case "start-failed": case "launch-failed": return new RpcError(e.code, t("Aktion fehlgeschlagen: {m}", { m: e.message }));
    default: return e;
  }
}

/** Platform name for the device list (no fingerprinting, only what the browser says anyway). */
export function platformName() {
  const ua = navigator.userAgent;
  if (/iPad|Macintosh.*Mobile/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "iPad";
  if (/iPhone/.test(ua)) return "iPhone";
  if (/Android/.test(ua)) return "Android";
  return navigator.platform || "web";
}

class Client {
  private ws: WebSocket | null = null;
  private nextId = 1;
  private pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: unknown) => void; timer: number }>();
  private listeners = new Map<string, Set<Listener>>();
  private statusListeners = new Set<() => void>();
  private retryTimer: number | null = null;
  private pingTimer: number | null = null;
  private pingNow: (() => void) | null = null;
  private attempt = 0;
  private started = false;
  private closeReason: string | null = null;
  status: ConnStatus = { phase: "connecting", attempt: 0, everConnected: false, auth: "none", url: "", offlineShell: readJson<boolean>(OFFLINE_KEY) === true };

  /** True while the app shows example data instead of a real PC (preview link or "Demo ansehen"). */
  demo = false;
  private demoMod: Promise<typeof import("./demo")> | null = null;

  /** Starts the demo: no network connection, every request is answered by lib/demo.ts. */
  startDemo() {
    this.demo = true;
    this.started = true;
    // The example data is only downloaded when the demo is used.
    this.demoMod = import("./demo").then((m) => { m.attachDemo((ev, d) => this.emit(ev, d)); return m; });
    const permissions = ["view", "launch", "soundboard", "manage", "admin"];
    this.set({
      phase: "online", everConnected: true, auth: "ok", url: "demo",
      hello: { protocol: PROTOCOL_VERSION, nonce: "", transport: "local", info: { app: "Nexus Gaming Hub", version: "1.0.0", pcName: "Demo-PC", platform: "Demo", features: { audio: true, hotkeys: true, autostart: true, pickFile: false, installUpdates: true } } },
      me: { isLocal: false, permissions, device: { id: "demo", name: "Dieses Gerät" } },
    });
    queueMicrotask(() => this.emit("authenticated", this.status.me));
  }

  start() {
    if (this.started) return;
    this.started = true;
    window.addEventListener("online", () => this.reconnectNow());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      // Back from sleep/background: reconnect at once, or check right away that the open connection still works.
      if (this.status.phase === "offline") this.reconnectNow();
      else if (this.status.phase === "online") this.pingNow?.();
    });
    // Safari restores pages from its back/forward cache with closed sockets and without "visibilitychange".
    window.addEventListener("pageshow", (e) => { if ((e as PageTransitionEvent).persisted) { if (this.status.phase === "online") this.pingNow?.(); else this.reconnectNow(); } });
    this.connect();
    startLanLink(() => readJson<{ enc?: string }>(ACCOUNT_KEY)?.enc ?? null, (ws) => this.takeLan(ws));
  }

  subscribe = (fn: () => void) => { this.statusListeners.add(fn); return () => this.statusListeners.delete(fn); };
  getStatus = () => this.status;

  private set(patch: Partial<ConnStatus>) {
    this.status = { ...this.status, ...patch };
    this.statusListeners.forEach((l) => l());
  }

  on(event: string, fn: Listener) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(fn);
    return () => { this.listeners.get(event)?.delete(fn); };
  }

  private emit(event: string, data: unknown) {
    this.listeners.get(event)?.forEach((l) => { try { l(data); } catch (e) { console.error(e); } });
    if (event !== "launch.local") this.listeners.get("*")?.forEach((l) => l({ event, data }));
  }

  get credentials(): Credentials | null { return readJson<Credentials>(CRED_KEY); }
  /** A secret typed on this device (an API key), sealed for the PC with the device key and this session (see lib/seal.ts); null on the PC itself or without a session. */
  sealSecret(purpose: string, secret: string): Sealed | null {
    const cred = this.credentials, nonce = this.status.hello?.nonce;
    if (!cred || !nonce || this.status.me?.isLocal) return null;
    return seal(cred.token, nonce, purpose, secret);
  }
  /** This device can sign in by itself (paired, or the PC window with its session token). */
  get canSignIn() { return !!this.credentials || !!readJson<string>(ADMIN_KEY, "session"); }
  get hasAdminToken() { return !!readJson<string>(ADMIN_KEY, "session"); }

  reconnectNow() {
    if (this.retryTimer) { clearTimeout(this.retryTimer); this.retryTimer = null; }
    if (this.ws && this.ws.readyState <= 1) {
      if (this.status.cloudLink !== "waiting") return;
      // Waiting at the cloud link for the PC: where a direct address exists, it is tried first again (the phone may be back in the Wi-Fi);
      // otherwise only check that the waiting connection is still alive.
      if (!this.hasDirect()) { this.linkBeat(); return; }
      this.dropSocket();
    }
    this.attempt = 0;
    this.directFails = 0;
    this.connect();
  }

  /** The account or its cloud token changed (signed in, signed out, token renewed): use the cloud link now, or leave it. */
  linkChanged() {
    if (this.demo || !this.started) return;
    const link = cloudLinkTarget();
    if (this.via === "cloud" && this.ws && (!link || link.url !== this.status.url)) { this.dropSocket(); this.set({ cloudLink: undefined, via: undefined }); this.attempt = 0; this.connect(); return; }
    if (link && this.status.phase !== "online" && !(this.ws && this.ws.readyState <= 1)) { this.cloudBlockedUntil = 0; this.reconnectNow(); }
  }

  /** The PC answered in the same Wi-Fi (same account, lib/lan-link.ts): that way is taken over every other one – it needs neither cloud nor address. */
  private takeLan(ws: LanSocket) {
    if (this.demo || readJson<string>(ADMIN_KEY, "session")) { ws.close(); return; }
    if (this.retryTimer) { clearTimeout(this.retryTimer); this.retryTimer = null; }
    this.tryId++; this.dropSocket(); this.attempt = 0; this.via = "lan"; this.lanRenewed = false; this.nextId = 1;
    const s = ws as unknown as WebSocket; this.ws = s;
    this.set({ phase: "connecting", url: "lan", needsServer: false, cloudLink: undefined, relayCompanion: undefined, retryAt: undefined, attempt: 0, via: "lan" });
    ws.onmessage = (e) => { if (this.ws === s) this.onMessage(String(e.data)); };
    ws.onclose = () => { if (this.ws !== s) return; const reason = this.closeReason ?? t("Verbindung unterbrochen"); this.closeReason = null; this.onClosed(reason); };
    void this.openSession(s);
  }

  private lanRenewed = false;   // once per connection
  private via: "direct" | "cloud" | "lan" = "direct";
  private directFails = 0;
  private cloudBlockedUntil = 0;
  private linkTimer: number | null = null;
  private linkPongAt = 0;
  private hasDirect() { return !(HOSTED && !serverConfigured()); }
  /** Closes the current socket without the "connection lost" handling (a new attempt follows right away). */
  private dropSocket() {
    const ws = this.ws; this.ws = null;
    this.stopLinkTimer();
    if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
    for (const [, p] of this.pending) { clearTimeout(p.timer); p.reject(new RpcError("offline", t("Verbindung unterbrochen"))); }
    this.pending.clear();
    try { ws?.close(); } catch { /* already closed */ }
  }
  private stopLinkTimer() { if (this.linkTimer) { clearInterval(this.linkTimer); this.linkTimer = null; } }
  /** One heartbeat of the waiting cloud connection; no answer within 8 s = dead socket (sleep, network change) → reconnect. */
  private linkBeat() {
    const ws = this.ws;
    if (!ws || ws.readyState !== WebSocket.OPEN || this.via !== "cloud") return;
    const sent = Date.now();
    try { ws.send('{"type":"link-ping"}'); } catch { /* closing */ }
    window.setTimeout(() => { if (this.ws === ws && this.status.cloudLink === "waiting" && this.linkPongAt < sent) { this.closeReason = t("Die Cloud antwortet nicht mehr."); ws.close(); } }, 8000);
  }
  /** While waiting for the PC at the cloud: a heartbeat every 25 s and, where a direct address exists, a tiny check whether the PC answers there again. */
  private startLinkTimer() {
    this.stopLinkTimer();
    this.linkTimer = window.setInterval(() => {
      if (this.status.cloudLink !== "waiting" || this.via !== "cloud") { this.stopLinkTimer(); return; }
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return; // the cloud wakes this page anyway when the PC arrives
      this.linkBeat();
      const probe = this.hasDirect() ? this.probeUrl(serverUrl()) : null;
      if (probe) void fetch(probe, { mode: "no-cors", cache: "no-store", signal: AbortSignal.timeout?.(1500) }).then(() => { if (this.status.cloudLink === "waiting") this.reconnectNow(); }, () => { /* still off */ });
    }, 25000);
  }
  /** The PC is not at the cloud link (off, or its companion is not running): keep the socket and wait – the cloud says when it arrives. */
  private waitForPc() {
    if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
    for (const [, p] of this.pending) { clearTimeout(p.timer); p.reject(new RpcError("relay-companion-offline", t("Der PC ist gerade nicht erreichbar."))); }
    this.pending.clear();
    this.attempt = 0;
    const auth = this.status.auth === "revoked" ? "revoked" : this.status.auth === "ok" ? "checking" : this.status.auth;
    this.set({ phase: "offline", cloudLink: "waiting", via: "cloud", relayCompanion: undefined, retryAt: undefined, attempt: 0, auth, lastError: t("PC offline – verbindet sich von selbst, sobald er läuft") });
    this.startLinkTimer();
  }
  /** The socket is open and leads to the PC: start a session (hello → login → heartbeat). */
  private async openSession(ws: WebSocket) {
    try {
      this.nextId = 1;
      const hello = await this.call<Hello>("hello");
      if (this.ws !== ws) return;
      this.set({ phase: "online", hello, everConnected: true, lastError: undefined, cloudLink: undefined, via: this.via });
      await this.authenticate();
      this.startPing();
    } catch (e) {
      if ((e as RpcError).code === "relay-companion-offline") return;
      // e.g. incompatible protocol version: show the reason and retry later instead of spinning forever.
      this.closeReason = (e as RpcError).code === "protocol" ? t("Companion-Version passt nicht zu dieser Web-App: {m}", { m: (e as Error).message }) : (e as Error).message;
      ws.close();
    }
  }

  /** No PC paired on this device yet: pages show "Offline", actions ask to connect the PC first. */
  get preview() { return !this.demo && this.status.auth !== "ok" && !this.status.everAuthed && !this.credentials; }

  /** Opens the app shell while the PC is off. Paired devices log in automatically once the PC is reachable. */
  openOffline() { writeJson(OFFLINE_KEY, true); this.set({ offlineShell: true }); }
  closeOffline() { writeJson(OFFLINE_KEY, null); this.set({ offlineShell: false }); }

  /** Closes and reopens the connection, e.g. after the server address was changed. */
  restart() {
    this.ws?.close();
    this.ws = null;
    this.reconnectNow();
  }

  /** Plain HTTP check whether the PC answers. Browsers slow down repeated WebSocket attempts to a host that keeps
   * failing (Chrome waits seconds), a normal request is not slowed down – so while the PC is off only this runs. */
  private probeUrl(url: string): string | null {
    try {
      const u = new URL(url);
      const http = u.protocol === "wss:" ? "https:" : "http:";
      if (location.protocol === "https:" && http === "http:") return null; // blocked as mixed content – WebSocket only
      return `${http}//${u.host}/healthz`;
    } catch { return null; }
  }
  private tryId = 0;
  /** When the PC last answered the heartbeat (every 15 s on screen). Not part of the status: no re-render per ping. */
  lastPong = 0;

  private async connect() {
    // The PC's own window never needs the cloud; everywhere else the account's cloud link takes over when the PC does not answer directly.
    const link = readJson<string>(ADMIN_KEY, "session") ? null : cloudLinkTarget();
    const direct = this.hasDirect();
    if (!direct && !link) {
      // Nothing to connect to yet – the user signs in to the account, scans the QR code or types the PC address.
      this.set({ phase: "offline", needsServer: true, url: "", lastError: undefined, retryAt: undefined, cloudLink: undefined, via: undefined });
      return;
    }
    if (this.status.needsServer) this.set({ needsServer: false });
    const cloud = !!link && (!direct || (this.directFails >= DIRECT_TRIES && Date.now() >= this.cloudBlockedUntil));
    this.via = cloud ? "cloud" : "direct";
    const url = cloud ? link!.url : serverUrl();
    // Every attempt has its own number: an older attempt that is still waiting for its check never opens a second socket.
    const my = ++this.tryId;
    this.set({ phase: "connecting", url, attempt: this.attempt, retryAt: undefined });
    const probe = this.attempt >= 1 && !cloud ? this.probeUrl(url) : null;
    if (probe) {
      const ok = await fetch(probe, { mode: "no-cors", cache: "no-store", signal: AbortSignal.timeout?.(1500) }).then(() => true, () => false);
      if (my !== this.tryId || this.retryTimer != null || (this.ws && this.ws.readyState <= 1)) return; // a newer attempt took over
      if (!ok) { this.directFails++; this.onClosed(this.status.everConnected ? t("Verbindung unterbrochen") : t("Companion nicht erreichbar")); return; }
    }
    if (this.ws && this.ws.readyState <= 1) return; // one connection at a time
    let ws: WebSocket;
    try { ws = new WebSocket(url); }
    catch (e) { this.onClosed(t("Ungültige Serveradresse: {e}", { e: String(e) })); return; }
    this.ws = ws;
    this.nextId = 1;
    const openTimeout = window.setTimeout(() => { if (ws.readyState === WebSocket.CONNECTING) ws.close(); }, 10000);
    let opened = false;
    ws.onopen = async () => {
      clearTimeout(openTimeout);
      opened = true;
      this.attempt = 0;
      if (cloud) {
        // First the cloud checks this device's token; it answers whether the PC is there ("relay" message) – the session starts then.
        this.linkPongAt = Date.now();
        try { ws.send(JSON.stringify({ type: "link-auth", token: link!.token })); } catch { ws.close(); }
        return;
      }
      this.directFails = 0;
      await this.openSession(ws);
    };
    ws.onmessage = (ev) => this.onMessage(String(ev.data));
    ws.onclose = (ev) => {
      clearTimeout(openTimeout);
      if (this.ws !== ws) return;
      if (!cloud && !opened) this.directFails++;
      // The cloud itself did not answer: the direct address gets its turn again before the cloud is asked anew (growing pause, at most a minute).
      if (cloud && !opened) { this.cloudFails++; this.cloudBlockedUntil = Date.now() + Math.min(60000, 2000 * 2 ** Math.min(this.cloudFails, 5)); this.directFails = 0; this.set({ cloudLink: "down" }); }
      else if (cloud) { this.cloudFails = 0; if (this.status.cloudLink) this.set({ cloudLink: undefined }); }
      const reason = this.closeReason ?? (ev.reason || (this.status.everConnected ? t("Verbindung unterbrochen") : t("Companion nicht erreichbar")));
      this.closeReason = null;
      this.onClosed(reason);
    };
    ws.onerror = () => { /* onclose follows */ };
  }

  /** Keeps the PC's cloud link ticket with this pairing (older PCs without it: nothing changes). */
  private async fetchLinkTicket() {
    try {
      const t = await this.call<{ url: string; key: string } | null>("link.ticket", {});
      const cur = readJson<Credentials>(CRED_KEY);
      if (!cur) return;
      const link = t && typeof t.url === "string" && typeof t.key === "string" ? { url: t.url, key: t.key } : undefined;
      if (JSON.stringify(cur.link ?? null) === JSON.stringify(link ?? null)) return;
      writeJson(CRED_KEY, { ...cur, link });
      rememberPc(this.status.hello?.info?.pcName);
    } catch { /* PC without the cloud link (older version or switched off) */ }
  }

  private cloudFails = 0;
  private onClosed(reason: string) {
    this.ws = null;
    this.stopLinkTimer();
    if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
    for (const [, p] of this.pending) { clearTimeout(p.timer); p.reject(new RpcError("offline", t("Verbindung unterbrochen"))); }
    this.pending.clear();
    // While the app is on screen: 0.25 s, then every 0.5 s a tiny HTTP check (see probeUrl) – the phone is back within
    // about half a second after the PC's companion is up. Only while the app is visible.
    // In the background: exponential backoff 1, 2, 4, 8, 15 s, so a hidden tab does not keep the phone busy.
    // Long outage on screen: after ~10 s every 2 s, after ~2 min every 5 s – the phone does not keep working for nothing.
    const visible = typeof document !== "undefined" && document.visibilityState === "visible";
    const base = visible ? (this.attempt === 0 ? 250 : this.attempt < 20 ? 500 : this.attempt < 80 ? 2000 : 5000) : Math.min(15000, 1000 * 2 ** Math.min(this.attempt, 4));
    const delay = base * (0.8 + Math.random() * 0.4);
    this.attempt++;
    const auth = this.status.auth === "revoked" ? "revoked" : this.status.auth === "ok" ? "checking" : this.status.auth;
    this.set({ phase: "offline", lastError: reason, retryAt: Date.now() + delay, attempt: this.attempt, auth, relayCompanion: undefined });
    this.retryTimer = window.setTimeout(() => { this.retryTimer = null; this.connect(); }, delay);
  }

  private startPing() {
    if (this.pingTimer) clearInterval(this.pingTimer);
    let last = 0;
    const ping = async (force?: boolean) => {
      // Hidden tab / screen off: only every 60 s (keeps the connection, saves battery); visible: every 15 s.
      if (force !== true && document.visibilityState === "hidden" && Date.now() - last < 55_000) return;
      last = Date.now();
      const started = performance.now();
      try {
        await this.call("ping");
        this.lastPong = Date.now();
        // Only a noticeable change is published – every published status re-renders all views that show the connection.
        const ms = Math.round(performance.now() - started);
        if (this.status.latencyMs == null || Math.abs(ms - this.status.latencyMs) >= Math.max(5, this.status.latencyMs * 0.2)) this.set({ latencyMs: ms });
      }
      catch (e) {
        // No answer (e.g. the iPad slept, Wi-Fi changed, PC went off without closing): the socket is dead even if
        // the browser has not noticed yet. Closing it starts the automatic reconnect with a clear reason.
        if ((e as RpcError).code === "timeout") { this.closeReason = t("Der PC antwortet nicht mehr (keine Antwort auf Ping)."); this.ws?.close(); }
      }
    };
    this.pingNow = () => ping(true);
    void ping(true);
    this.pingTimer = window.setInterval(() => void ping(), 15000);
  }

  private onMessage(text: string) {
    let msg: { v?: number; id?: number; ok?: boolean; r?: unknown; e?: { code: string; message: string }; ev?: string; d?: unknown; type?: string; state?: string };
    try { msg = JSON.parse(text); } catch { return; }
    if (msg.type === "link-pong") { this.linkPongAt = Date.now(); return; }
    if (msg.type === "relay" && this.via === "cloud") {
      // The account's cloud link: it keeps this socket and says when the PC comes and goes – no reconnecting, no polling.
      const ws = this.ws;
      if (!ws) return;
      if (msg.state === "companion-online") { this.stopLinkTimer(); this.set({ phase: "connecting", cloudLink: undefined, via: "cloud" }); void this.openSession(ws); }
      else if (msg.state === "auth-failed") {
        // The cloud does not know this device's token any more: the sync gets a new one (lib/cloud-sync.ts) and calls linkChanged().
        this.cloudBlockedUntil = Date.now() + 30000;
        this.emit("link-auth-failed", null);
      }
      else this.waitForPc();
      return;
    }
    if (msg.type === "relay") {
      // Status messages from the relay itself (not from the companion).
      const online = msg.state === "companion-online";
      const wasOffline = this.status.relayCompanion === "offline";
      this.set({ relayCompanion: online ? "online" : "offline" });
      // The PC came back: start a fresh session (new hello/nonce) through the relay.
      if (online && wasOffline) { this.restart(); return; }
      if (!online) for (const [, p] of this.pending) p.reject(new RpcError("relay-companion-offline", t("Der PC ist gerade nicht mit dem Relay verbunden.")));
      return;
    }
    if (msg.ev) {
      if (msg.ev === "auth.paused") {
        this.set({ auth: "paused", me: undefined, authError: (msg.d as { reason?: string })?.reason });
        this.retryPaused();
      }
            if (msg.ev === "auth.revoked") {
        writeJson(CRED_KEY, null);
        clearCaches();
        this.set({ auth: "revoked", me: undefined, everAuthed: false, authError: (msg.d as { reason?: string })?.reason });
      }
      this.emit(msg.ev, msg.d);
      return;
    }
    if (typeof msg.id === "number") {
      const p = this.pending.get(msg.id);
      if (!p) return;
      this.pending.delete(msg.id);
      clearTimeout(p.timer);
      if (msg.ok) p.resolve(msg.r);
      else p.reject(new RpcError(msg.e?.code ?? "error", msg.e?.message ?? t("Unbekannter Fehler")));
    }
  }

  /** opts.op: id of a queued change – the PC applies it only once, even if it is sent again after a lost answer. */
  call<T = unknown>(method: string, params?: unknown, opts?: { op?: string }): Promise<T> {
    // Every command gets its own id: should it reach the PC twice (lost answer), the PC carries it out only once.
    const op = opts?.op ?? (!QUIET.test(method) && !NO_LOGIN.has(method) && !this.demo ? opId() : undefined);
    const o = op ? { op } : undefined;
    const result = this.send<T>(method, params, o).catch(async (e: RpcError) => {
      // The PC ended an old session before running anything: sign in again (new nonce) and send it once more.
      if (e.code === "session-expired") { await this.renewSession(); return this.send<T>(method, params, o); }
      throw friendlyError(e);
    });
    // Every start (tiles, deck, palette, plugins …) goes through here: the start animation only watches, it never waits in between.
    if (method === "library.launch") this.emit("launch.local", { id: (params as { id?: string } | undefined)?.id, result });
    return result;
  }

  private send<T>(method: string, params?: unknown, opts?: { op?: string }): Promise<T> {
    if (this.demo) return this.demoMod!.then((m) => m.demoCall(method, (params ?? {}) as Record<string, unknown>)) as Promise<T>;
    if (this.status.auth !== "ok" && !NO_LOGIN.has(method) && !this.status.me) {
      if (method === "ui.savePrefs" || method === "ui.getPrefs") return Promise.resolve((method === "ui.getPrefs" ? { prefs: null } : true) as T); // design stays on this device
      if (QUEUEABLE[method]) return Promise.resolve(this.queue(method, params) as T);
      if (!QUIET.test(method)) this.emit("needs-pc", { method });
      return Promise.reject(new RpcError("needs-pc", needsPcMessage()));
    }
    return new Promise<T>((resolve, reject) => {
      const ws = this.ws;
      if (!ws || ws.readyState !== WebSocket.OPEN || this.status.cloudLink === "waiting") {
        // Configuration changes wait on this device; actions (start, play …) need the PC: explain instead of a bare error.
        if (QUEUEABLE[method]) { resolve(this.queue(method, params) as T); return; }
        if (!QUIET.test(method) && !NO_LOGIN.has(method)) this.emit("needs-pc", { method });
        // The tap itself is not kept for later (a game must never start by surprise), but the next try connects at once.
        if (!QUIET.test(method)) this.reconnectNow();
        reject(new RpcError("offline", needsPcMessage()));
        return;
      }
      const id = this.nextId++;
      const timer = window.setTimeout(() => {
        this.pending.delete(id);
        // Commands (start, keys, power …) are never sent twice by themselves – say that the outcome is unknown.
        reject(new RpcError("timeout", QUIET.test(method) || method === "ping" ? t("Der PC hat nicht rechtzeitig geantwortet.") : t("Der PC hat nicht rechtzeitig geantwortet. Ob der Befehl ausgeführt wurde, ist unklar – er wird nicht automatisch wiederholt.")));
      }, method === "ping" ? 8000 : method === "assistant.ask" || method === "assistant.bingo" || method === "jarvis.execute" ? 180000 : method === "network.diagnose" || method === "jarvis.plan" || method === "updates.download" || method === "sounds.importUrl" || method === "wol.setup" ? 90000 : REQUEST_TIMEOUT_MS);
      this.pending.set(id, { resolve: resolve as (v: unknown) => void, reject, timer });
      ws.send(JSON.stringify({ v: PROTOCOL_VERSION, id, m: method, p: params ?? {}, ...(opts?.op ? { op: opts.op } : {}) }));
    });
  }

  private renewing: Promise<void> | null = null;
  /** New session on the same connection: fresh hello (nonce) and login with the device key. Only one at a time. */
  renewSession(): Promise<void> {
    this.renewing ??= (async () => {
      try {
        const hello = await this.send<Hello>("hello");
        this.set({ hello, auth: "checking" });
        await this.authenticate();
      } finally { this.renewing = null; }
    })();
    return this.renewing;
  }

  async authenticate(): Promise<void> {
    const hello = this.status.hello;
    if (!hello) return;
    const admin = readJson<string>(ADMIN_KEY, "session");
    const handoff = readJson<string>(HANDOFF_KEY, "session");
    if (handoff) writeJson(HANDOFF_KEY, null, "session"); // single use – never tried twice
    // Only where this address has no access yet (e.g. the new home-screen app) – a paired tab just drops the code.
    if (handoff && !admin && !this.credentials) {
      try {
        const standalone = typeof matchMedia !== "undefined" && matchMedia("(display-mode: standalone)").matches;
        const r = await this.call<{ deviceId: string; token: string }>("pairing.handoff", { code: handoff, deviceName: `${deviceNameNow()} (${standalone ? t("App") : new URL(location.href).host})`.slice(0, 40), platform: platformName() });
        writeJson(CRED_KEY, { deviceId: r.deviceId, token: r.token, pcName: hello.info?.pcName });
        askPersistentStorage();
      } catch (e) {
        this.set({ authError: (e as Error).message });
        this.emit("handoff-failed", (e as Error).message);
      }
    }
    // Signed in to the same cloud account as this PC and not paired here yet: the account is the key – the PC gives this device its own access
    // (a normal, removable entry in its device list). The proof is bound to this connection; the account's data key itself is never sent.
    const acc = !admin && !this.credentials && this.status.auth !== "revoked" ? readJson<{ user?: string; enc?: string }>(ACCOUNT_KEY) : null;
    if (acc?.user && acc.enc && (this.via === "lan" || (hello.info?.account && hello.info.account === accountMark(acc.user)))) {
      try {
        const r = await this.call<{ deviceId: string; token: string }>("pairing.account", { user: acc.user, proof: loginProof(acc.enc, hello.nonce), deviceName: `${deviceNameNow()} (${t("Konto")})`.slice(0, 40), platform: platformName() });
        writeJson(CRED_KEY, { deviceId: r.deviceId, token: r.token, pcName: hello.info?.pcName });
        askPersistentStorage();
        this.emit("account-paired", hello.info?.pcName);
      } catch (e) { this.set({ authError: (e as Error).message }); }
    }
    const cred = this.credentials;
    if (!admin && !cred) {
      // Keep "revoked" so the pairing screen can explain why the device was signed out.
      this.set({ auth: this.status.auth === "revoked" ? "revoked" : "none", me: undefined });
      return;
    }
    this.set({ auth: "checking" });
    try {
      const me = admin
        ? await this.call<Me>("auth.login", { adminToken: admin })
        : await this.call<Me>("auth.login", { deviceId: cred!.deviceId, proof: loginProof(cred!.token, hello.nonce) });
      resetLoginFailures(); this.loginRetries = 0; if (this.loginRetryTimer) { clearTimeout(this.loginRetryTimer); this.loginRetryTimer = null; }
      this.set({ auth: "ok", me, authError: undefined, everAuthed: true });
      askPersistentStorage(); // the browser may then keep the saved state even when space gets short
      if (!admin) { rememberPc(hello.info?.pcName); void this.fetchLinkTicket(); }
      writeJson(PERMS_KEY, me.permissions);
      this.emit("authenticated", me);
    } catch (e) {
      const err = e as RpcError;
      if (err.code === "paused") { this.set({ auth: "paused", authError: err.message, me: undefined }); this.retryPaused(); return; }
      if (err.code === "auth-failed") {
        // In the Wi-Fi the account is proven already: a key of an earlier PC or installation is replaced at once.
        if (this.via === "lan" && !admin && !this.lanRenewed && this.credentials) { this.lanRenewed = true; writeJson(CRED_KEY, null); return this.authenticate(); }
        if (admin) writeJson(ADMIN_KEY, null, "session");
        else if (noteLoginFailure()) writeJson(CRED_KEY, null);          // one failed login (wrong PC behind the address, restart, relay hiccup) must not sign the device out for good
      }
      this.set({ auth: err.code === "auth-failed" ? "failed" : "none", authError: err.message, me: undefined });
      // A saved pairing must never leave the device signed out by itself: whatever stopped this login (PC still starting, relay hiccup,
      // "too many attempts", a wrong PC behind the address) – try again by itself with growing pauses until it works or the PC says
      // for sure that the device is gone (3 refusals in a row clear the pairing above, "auth.revoked" clears it at once).
      if (!admin && this.credentials) this.scheduleLoginRetry(err.code === "rate-limited" ? 30000 : undefined);
    }
  }

  private loginRetryTimer: number | null = null;
  private loginRetries = 0;
  private scheduleLoginRetry(minDelay = 0) {
    if (this.loginRetryTimer) return;
    const delay = Math.max(minDelay, Math.min(60000, 2000 * 2 ** Math.min(this.loginRetries, 5)));
    this.loginRetries++;
    this.loginRetryTimer = window.setTimeout(() => {
      this.loginRetryTimer = null;
      if (this.status.auth === "ok" || !this.credentials || this.status.auth === "revoked" || this.status.auth === "paused") return;
      this.restart();                                   // a fresh connection = a fresh hello/nonce, then the saved pairing logs in again
    }, delay);
  }

  private pausedTimer: number | null = null;
  /** Privacy mode on the PC: try to sign in again every 10 s while the connection is open (nothing is sent otherwise). */
  private retryPaused() {
    if (this.pausedTimer != null || typeof window === "undefined") return;
    this.pausedTimer = window.setTimeout(() => {
      this.pausedTimer = null;
      if (this.status.auth === "paused" && this.status.phase === "online") void this.authenticate();
    }, 10_000);
  }

  /** Connects to another remembered PC (its own address and device key). */
  switchPc(id: string) {
    const pc = savedPcs().find((p) => p.id === id);
    if (!pc) return;
    writeJson(CRED_KEY, pc.cred);
    writeJson(SERVER_KEY, pc.server);
    clearCaches();
    this.set({ auth: "none", me: undefined, everAuthed: false });
    this.restart();
  }

  /** Keeps all remembered PCs, but leaves the current one so a further PC can be paired. */
  addAnotherPc() {
    writeJson(CRED_KEY, null);
    if (HOSTED) setServerUrl(null);
    clearCaches();
    this.set({ auth: "none", me: undefined, everAuthed: false });
    this.restart();
  }

  /** Keeps a configuration change on this device until the PC is connected (see lib/outbox.ts). */
  async queue(method: string, params: unknown) {
    const { enqueue } = await import("./outbox-apply");   // loaded only when something is actually queued
    const result = enqueue(method, (params ?? {}) as Record<string, unknown>);
    this.emit("queued", { method });
    return result;
  }

  async savePairing(token: string, deviceId: string) {
    writeJson(CRED_KEY, { deviceId, token, pcName: this.status.hello?.info.pcName });
    askPersistentStorage();
    await this.authenticate();
  }

  async logout() {
    if (this.demo) { exitDemo(); return; }
    try { await this.call("auth.logout"); } catch { /* ignore */ }
    const cur = readJson<Credentials>(CRED_KEY);
    if (cur) writeJson(PCS_KEY, savedPcs().filter((p) => p.cred.deviceId !== cur.deviceId)); // signed out = this PC is forgotten here
    writeJson(CRED_KEY, null);
    writeJson(ADMIN_KEY, null, "session");
    clearCaches();
    if (HOSTED) { setServerUrl(null); this.restart(); }
    this.set({ auth: "none", me: undefined, everAuthed: false });
  }

  can(permission: string) {
    if (this.status.me) return this.status.me.permissions.includes(permission);
    // Offline: the rights this device had at its last login (changes are queued and checked by the PC again).
    const last = readJson<string[]>(PERMS_KEY);
    if (last && this.credentials) return last.includes(permission);
    // Never connected: everything can be prepared (except PC-only things); the PC decides when it is connected.
    return permission !== "local" && permission !== "admin";
  }
}

export const client = new Client();
outbox.setCurrentPc(() => readJson<Credentials>(CRED_KEY)?.deviceId ?? null);

export function needsPcMessage() { return t("Dafür muss zuerst dein PC verbunden sein."); }

const DEMO_KEY = "pgl.demo";
export function demoRequested() { return readJson<boolean>(DEMO_KEY, "session") === true; }
export function enterDemo() { writeJson(DEMO_KEY, true, "session"); location.hash = "#/"; location.reload(); }
export function exitDemo() { writeJson(DEMO_KEY, null, "session"); location.hash = "#/"; location.reload(); }
