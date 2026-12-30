// Messages of the online mode. The server only passes on what passes these checks.
export const PROTO = 2, MAX_PLAYERS = 4, /** the same codes as in the friends list (lib/play-online.ts) */ CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", CODE_RX = /^[A-HJ-NP-Z2-9]{6}$/;
export interface RunSet { /** rest fires bring you back */ fires: boolean; flood: boolean; chain: "none" | "open" | "ring"; len: number }
export const DEFAULT_RUN: RunSet = { fires: true, flood: false, chain: "none", len: 6 };
export interface Who { id: number; name: string; skin: unknown; here: boolean; best: number }
/** x y z vx vy vz yaw mode climb high emote flags height-record */ export type State = number[];
export const STATE_N = 13;
export type ToServer = { t: "s"; d: State } | { t: "skin"; skin: unknown } | { t: "set"; set: RunSet } | { t: "go" } | { t: "lobby" } | { t: "touch"; i: number; at: number } | { t: "hub"; h: number } | { t: "tp"; h: number } | { t: "say"; text: string } | { t: "done"; time: number } | { t: "hb"; at: number };
export type ToClient = { t: "welcome"; you: number; code: string; host: number; now: number; start: number; set: RunSet; who: Who[]; hub: number } | { t: "who"; who: Who[]; host: number } | { t: "s"; id: number; d: State } | { t: "set"; set: RunSet } | { t: "go"; start: number; now: number } | { t: "lobby" } | { t: "touch"; i: number; at: number } | { t: "hub"; h: number; id: number } | { t: "tp"; h: number; id: number } | { t: "say"; id: number; text: string } | { t: "done"; id: number; time: number } | { t: "hb"; at: number; now: number } | { t: "no"; why: "full" | "none" | "taken" | "old" };
const num = (x: unknown, a: number, b: number): number | null => (typeof x === "number" && Number.isFinite(x) && x >= a && x <= b ? x : null);
export const cleanName = (s: unknown) => String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 16) || "Kletterer";
export function cleanSet(x: unknown): RunSet { const s = (x && typeof x === "object" ? x : {}) as Record<string, unknown>; return { fires: s.fires !== false, flood: s.flood === true, chain: s.chain === "open" || s.chain === "ring" ? s.chain : "none", len: num(s.len, 4, 9) ?? 6 }; }
export function parse(raw: unknown): ToServer | null {
  if (typeof raw !== "string" || raw.length > 2000) return null; let m: Record<string, unknown>; try { m = JSON.parse(raw) as Record<string, unknown>; } catch { return null; } if (!m || typeof m !== "object") return null;
  switch (m.t) {
    case "s": return Array.isArray(m.d) && m.d.length === STATE_N && m.d.every((v) => num(v, -5000, 5000) !== null) ? { t: "s", d: m.d as number[] } : null;
    case "skin": return m.skin && typeof m.skin === "object" && JSON.stringify(m.skin).length < 700 ? { t: "skin", skin: m.skin } : null; case "set": return { t: "set", set: cleanSet(m.set) }; case "go": return { t: "go" }; case "lobby": return { t: "lobby" };
    case "touch": { const i = num(m.i, 0, 5000), at = num(m.at, 0, 1e7); return i === null || at === null ? null : { t: "touch", i: Math.floor(i), at }; }
    case "hub": case "tp": { const h = num(m.h, 0, 60); return h === null ? null : { t: m.t, h: Math.floor(h) }; } case "say": { const x = String(m.text ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 120); return x ? { t: "say", text: x } : null; } case "done": { const x = num(m.time, 1, 1e6); return x === null ? null : { t: "done", time: x }; } case "hb": { const a = num(m.at, 0, 1e15); return a === null ? null : { t: "hb", at: a }; } default: return null;
  }
}
