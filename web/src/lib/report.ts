// "Bericht schicken": what happened on this device lately, in words, for whoever helps. Kept only on this device, nothing is sent by itself; names, codes,
// keys, addresses and links are taken out before anything is written down.
import { client } from "./rpc";
const MAX = 120, KEY = "pgl.report";
interface Line { at: number; kind: string; text: string; n: number }
let lines: Line[] = []; try { lines = (JSON.parse(sessionStorage.getItem(KEY) ?? "[]") as Line[]).slice(-MAX); } catch { /* none yet */ }
export const clean = (s: string) => String(s).replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[E-Mail]").replace(/\b(https?|wss?):\/\/([^/\s?#]+)[^\s]*/g, "$1://$2/…").replace(/\b(\d{1,3})\.(\d{1,3})\.\d{1,3}\.\d{1,3}\b/g, "$1.$2.x.x").replace(/\b(Bearer|token|key|passwor[dt])\b[\s:=]*\S+/gi, "$1 […]").replace(/[A-Za-z0-9_+/=-]{20,}/g, "[…]").replace(/\b[0-9a-f]{12,}\b/gi, "[…]").slice(0, 300);
export function note(kind: string, text: string, now = Date.now()) {
  const x = clean(text), l = lines.at(-1); if (l && l.kind === kind && l.text === x) { l.n++; l.at = now; } else lines = [...lines, { at: now, kind, text: x, n: 1 }].slice(-MAX);
  try { sessionStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* full */ }
}
export const resetReport = () => { lines = []; };
export interface ReportFacts { version: string; app: string; device: string; steps: { label: string; state: string; text: string }[]; more?: string[] }
export function buildReport(f: ReportFacts, now = new Date()): string {
  const time = (at: number) => new Date(at).toLocaleTimeString("de-DE");
  return [`Nexus-Bericht vom ${now.toLocaleString("de-DE")}`, `Version: ${f.version}${f.app ? ` · App ${f.app}` : ""}`, `Gerät: ${clean(f.device)}`, ...(f.more ?? []).map(clean), "", "Prüfung:", ...f.steps.map((s) => `${s.state === "ok" ? "✓" : s.state === "bad" ? "✗" : "…"} ${s.label}: ${clean(s.text)}`), "", "Ablauf:", ...(lines.length ? lines.map((l) => `${time(l.at)} ${l.kind}: ${l.text}${l.n > 1 ? ` (${l.n}×)` : ""}`) : ["(nichts Auffälliges)"])].join("\n");
}
/** Writes down connection changes and errors from the start of the page on. */
export function startReport() {
  let was = ""; const look = () => { const s = client.status, x = [s.phase, s.auth !== "ok" && s.auth !== "none" ? "Zugang " + s.auth : "", s.via ? "über " + s.via : "", s.cloudLink ? "Cloud " + s.cloudLink : "", s.lastError ?? ""].filter(Boolean).join(", "); if (x !== was) { was = x; note("Verbindung", x); } };
  client.subscribe(look); look(); note("Start", "Seite geöffnet");
  window.addEventListener("error", (e) => { if (e.message) note("Fehler", `${e.message} (${String(e.filename ?? "").split("/").pop()}:${e.lineno})`); });
  window.addEventListener("unhandledrejection", (e) => note("Fehler", e.reason instanceof Error ? `${e.reason.name}: ${e.reason.message}` : String(e.reason)));
  window.addEventListener("online", () => note("Netz", "wieder da")); window.addEventListener("offline", () => note("Netz", "weg"));
  document.addEventListener("visibilitychange", () => note("Seite", document.hidden ? "im Hintergrund" : "im Vordergrund"));
}
export const deviceWords = () => { const u = navigator.userAgent, os = /Android [\d.]+/.exec(u)?.[0] ?? (/iPhone|iPad/.test(u) ? "iOS " + (/OS ([\d_]+)/.exec(u)?.[1] ?? "").replace(/_/g, ".") : /Windows/.test(u) ? "Windows" : /Mac OS/.test(u) ? "macOS" : "anderes System"), b = /(Edg|Firefox|OPR|SamsungBrowser|Chrome|Version)\/([\d]+)/.exec(u); return `${os}, ${b ? `${b[1] === "Version" ? "Safari" : b[1]} ${b[2]}` : "Browser"}, ${innerWidth}×${innerHeight}`; };
