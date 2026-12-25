// Marked places for grenades: where to stand, where to look, how to throw, where it lands. The ones of the map are worked out with
// the same flight as the real grenade; own ones are written down from a throw that really happened.
import type { Game, Player } from "./game";
import { GRENADES, THROW, type GrenadeId } from "./data";
import { MAPS, type MapId } from "./map";

export interface Help { id: string; map: MapId; name: string; en: string; kind: GrenadeId; x: number; y: number; z: number; yaw: number; pitch: number; power: number; duck: boolean; jump: boolean; to: { x: number; y: number; z: number }; own: boolean }
export const POWERS: [number, string, string][] = [[THROW.far, "weit", "far"], [THROW.mid, "mittel", "medium"], [THROW.short, "kurz", "short"]];
/** Standing here counts, looking there counts (metres, radians). */
export const ON_SPOT = 0.35, ON_AIM = 0.012;
const KIND: Record<GrenadeId, [string, string]> = { nebel: ["Nebel", "Smoke"], blitz: ["Blitz", "Flash"], spreng: ["Sprengboje", "Frag"], brand: ["Brandöl", "Fire oil"], koeder: ["Köder", "Decoy"] };
export const kindName = (k: GrenadeId, en: boolean) => KIND[k][en ? 1 : 0];

/** The throw from here that lands closest to there; null if none comes near enough. */
export function solveThrow(g: Game, from: { x: number; z: number; eye: number }, to: { x: number; z: number; y: number }, kind: GrenadeId, ok = kind === "blitz" ? 3.5 : 2.2) {
  const D = Math.hypot(to.x - from.x, to.z - from.z), dy = to.y - from.eye, yaw = Math.atan2(-(to.x - from.x), -(to.z - from.z)); let best: { yaw: number; pitch: number; power: number; miss: number; x: number; y: number; z: number } | null = null;
  const look = (power: number, pitch: number) => { const e = g.lob(from, kind, power, yaw, pitch), miss = Math.hypot(e.x - to.x, e.z - to.z) + Math.abs(e.y - to.y) * (kind === "blitz" ? 0.2 : 1.2); if (!best || miss < best.miss) best = { yaw, pitch, power, miss, x: e.x, y: e.y, z: e.z }; };
  for (const [power] of POWERS) {
    const v2 = (THROW.base + THROW.span * power) ** 2, disc = v2 * v2 - 9.81 * (9.81 * D * D + 2 * dy * v2); if (disc < 0) continue;
    for (const root of [-1, 1]) { const mid = Math.atan((v2 + root * Math.sqrt(disc)) / (9.81 * D)) - THROW.up; for (let i = -10; i <= 5; i++) { const p = mid + i * 0.035; if (p > -1.1 && p < 1.25) look(power, p); } }
  }
  const b = best as { yaw: number; pitch: number; power: number; miss: number; x: number; y: number; z: number } | null; return b && b.miss <= ok ? b : null;
}
const STEPS: [number, number][] = [0, 1, 2, 3, 4].flatMap((r) => (r ? Array.from({ length: 8 }, (_, i) => [Math.round(Math.cos(i * Math.PI / 4) * r * 10) / 10, Math.round(Math.sin(i * Math.PI / 4) * r * 10) / 10] as [number, number]) : [[0, 0] as [number, number]]));
/** What the map itself knows. */
export function mapHelps(g: Game): Help[] {
  const w = g.world, out: Help[] = [];
  for (const [i, n] of w.m.nadeSpots.entries()) {
    // not every wall lets a throw past: then a step or two to the side
    const ty = w.top(n.to.x, n.to.z, (n.to.y ?? 0) + 0.6); let t: ReturnType<typeof solveThrow> = null, x = 0, y = 0, z = 0;
    for (const [dx, dz] of STEPS) { x = n.from.x + dx; z = n.from.z + dz; y = w.top(x, z, (n.from.y ?? 0) + 0.6); if (y <= w.waterAt(x, z) || Math.abs(y - (n.from.y ?? y)) > 0.7 || !w.room(x, z, 0.4, y, 1.85)) continue; t = solveThrow(g, { x, z, eye: y + g.eyeHeight }, { ...n.to, y: ty }, n.kind); if (t) break; }
    if (!t) continue;
    const de = w.zoneName(x, z, false, y), en = w.zoneName(x, z, true, y); // where to stand; the site already says where it lands
    out.push({ id: `${w.m.id}-${i}`, map: w.m.id, name: `${kindName(n.kind, false)} ${n.site}${de ? ` · ab ${de}` : ""}`, en: `${kindName(n.kind, true)} ${n.site}${en ? ` · from ${en}` : ""}`, kind: n.kind, x, y, z, yaw: t.yaw, pitch: t.pitch, power: t.power, duck: false, jump: false, to: { x: t.x, y: t.y, z: t.z }, own: false });
  }
  return out;
}

/** Writes down throws of one person: the place, the look and how strong, then where it went off. */
export class ThrowLog {
  last: Omit<Help, "id" | "name" | "en" | "own"> | null = null; /** thrown while running: nobody could repeat it */ ran = false;
  private open = new Map<number, { h: Omit<Help, "id" | "name" | "en" | "own" | "to">; ran: boolean }>();
  constructor(private g: Game, private me: Player) {}
  step() {
    const { g, me } = this;
    for (const e of g.events) {
      if (e.t === "throw" && e.id === me.id) {
        const n = g.nades[g.nades.length - 1], q = g.lastThrow; if (!n || !q || n.owner !== me.id) continue; const jump = !me.onGround;
        this.open.set(n.id, { h: { map: g.world.m.id, kind: e.kind, x: me.x, y: jump ? me.jumpY : me.y, z: me.z, yaw: me.yaw, pitch: me.pitch, power: q.power, duck: me.crouch > 0.5, jump }, ran: Math.hypot(me.vx, me.vz) > 0.6 });
      }
      if (e.t === "pop") { const o = this.open.get(e.id); if (o) { this.open.delete(e.id); this.last = { ...o.h, to: { x: e.x, y: e.y, z: e.z } }; this.ran = o.ran; } }
    }
  }
}

const num = (v: unknown, lo: number, hi: number) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
/** Own places as text to pass on: numbers in centimetres and ten-thousandths, nothing else goes in. */
export function helpCode(l: Help[]): string {
  const c = (v: number) => Math.round(v * 100), r = (v: number) => Math.round(v * 1e4);
  return "NPH1-" + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(l.map((h) => [h.map, h.kind, h.name, c(h.x), c(h.y), c(h.z), r(h.yaw), r(h.pitch), POWERS.findIndex(([p]) => p === h.power), (h.duck ? 1 : 0) + (h.jump ? 2 : 0), c(h.to.x), c(h.to.y), c(h.to.z)]))))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
/** Reads such a text; whatever does not fit is left out, a foreign text gives null. */
export function readHelps(code: string): Help[] | null {
  const m = /^NPH1-([\w-]{4,60000})$/.exec(code.trim()); if (!m) return null; let rows: unknown;
  try { rows = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), (q) => q.charCodeAt(0)))); } catch { return null; }
  if (!Array.isArray(rows)) return null; const out: Help[] = [];
  for (const q of rows.slice(0, 60)) {
    if (!Array.isArray(q) || q.length !== 13 || typeof q[0] !== "string" || !Object.hasOwn(MAPS, q[0]) || typeof q[1] !== "string" || !Object.hasOwn(GRENADES, q[1]) || typeof q[2] !== "string") continue;
    if (![3, 4, 5, 10, 11, 12].every((i) => num(q[i], -5000, 30000)) || !num(q[6], -1e7, 1e7) || !num(q[7], -15000, 15000) || !POWERS[q[8]] || !num(q[9], 0, 3)) continue;
    const name = clean(q[2]); out.push({ id: "", map: q[0] as MapId, kind: q[1] as GrenadeId, name, en: name, x: q[3] / 100, y: q[4] / 100, z: q[5] / 100, yaw: q[6] / 1e4, pitch: q[7] / 1e4, power: POWERS[q[8]][0], duck: !!(q[9] & 1), jump: !!(q[9] & 2), to: { x: q[10] / 100, y: q[11] / 100, z: q[12] / 100 }, own: true });
  }
  return out;
}
export const clean = (s: string) => s.replace(/[^\p{L}\p{N} .,·!?()+-]/gu, "").trim().slice(0, 40) || "Wurf";
