// How a sound gets to the ear: straight, or round the corners and through open doors, whichever is louder. No browser needed.
// A flood over the walk net of the map runs outwards from the ear; the last place on the way that the ear can see is where the sound seems to come from.
import { Heap } from "../sim/world";
import type { World } from "../sim/world";

type P = { x: number; y: number; z: number };
export interface Way { /** where it seems to come from */ x: number; y: number; z: number; /** metres it has travelled */ d: number; /** 1 = clear, less = muffled by walls or bends */ open: number; gain: number }
export type Room = "out" | "room" | "hall" | "pipe";
const FAR = 46, SHUT = 9, /** through a wall: what is left of the volume */ WALL = 0.42;

export class Echo {
  private dist = new Float32Array(0); private from = new Int32Array(0); private seen = new Uint32Array(0); private run = 0; private ear: P = { x: 0, y: 0, z: 0 }; private key = ""; private root = -1; private shut = new Set<number>(); private heap = new Heap();
  constructor(public w: World) {}
  /** Tells where the ear is. */
  listen(x: number, y: number, z: number) { this.ear = { x, y, z }; }
  /** The flood, only worked out when a sound out of view needs it and the ear has moved to another square or a door has moved. */
  private flood() {
    const { x, y, z } = this.ear, w = this.w, k = `${Math.floor(x)},${Math.floor(z)},${Math.round(y / 1.5)},${w.state.join("")}`; if (k === this.key) return; this.key = k;
    const nav = w.nav, n = nav.y.length; if (this.dist.length !== n) { this.dist = new Float32Array(n); this.from = new Int32Array(n); this.seen = new Uint32Array(n); this.run = 0; }
    this.shut.clear(); (w.m.parts ?? []).forEach((d, i) => { if (d.k === "vent" || w.state[i]) return; const at = Math.round(d.at), a = Math.floor(d.from), b = Math.ceil(d.to); for (let q = a; q < b; q++) for (const o of [-1, 0]) { this.shut.add(d.x ? q * w.w + at + o : (at + o) * w.w + q); } });
    const run = ++this.run, s = this.root = nav.near(x, z, y - 1.6), { dist, from, seen, heap } = this; if (s < 0) return; heap.clear(); seen[s] = run; dist[s] = 0; from[s] = -1; heap.push(s, 0);
    while (heap.size) { const c = heap.pop(), l = nav.links[c]; for (let i = 0; i < l.length; i += 3) { const m = l[i], a = this.shut.has(nav.cell[m]) !== this.shut.has(nav.cell[c]) ? SHUT / 2 : 0, d = dist[c] + Math.min(l[i + 1], 1.5 + Math.abs(nav.y[m] - nav.y[c])) + a; if (d > FAR || (seen[m] === run && dist[m] <= d)) continue; seen[m] = run; dist[m] = d; from[m] = c; heap.push(m, d); } }
  }
  /** The way from a place to the ear. */
  way(x: number, y: number, z: number): Way {
    const e = this.ear, w = this.w, d = Math.hypot(x - e.x, y - e.y, z - e.z), clear = (a: P) => w.los(e.x, e.y, e.z, a.x, a.y, a.z, false, false); if (d < 1.5 || clear({ x, y, z })) return { x, y, z, d, open: 1, gain: 1 };
    this.flood(); const wall: Way = { x, y, z, d, open: 0.12, gain: WALL }, n = this.root < 0 ? -1 : w.nav.near(x, z, y); if (n < 0 || this.seen[n] !== this.run) return wall;
    const path: number[] = []; for (let c = n; c >= 0 && path.length < 200; c = this.from[c]) path.push(c); let at = -1; const point = (c: number) => { const p = w.nav.point(c); return { x: p.x, y: p.y + 1.4, z: p.z }; };
    for (let i = 0; i < path.length; i += path.length > 24 ? 2 : 1) if (clear(point(path[i]))) { at = path[i]; break; } if (at < 0) return wall;
    const p = point(at), rest = this.dist[n] - this.dist[at], len = Math.hypot(p.x - e.x, p.y - e.y, p.z - e.z) + rest, bend = Math.max(0.3, 0.92 - rest * 0.035); // the longer the part behind the corner, the duller
    return level(len) * bend > level(d) * WALL ? { ...p, d: Math.max(d, len), open: bend, gain: bend } : wall;
  }
  /** What the place around the ear sounds like. */
  room(): Room {
    const { x, y, z } = this.ear, w = this.w, top = w.ceiling(x, z, 0.1, y); if (top - y > 14) return "out";
    const r: number[] = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 8; r.push(w.trace(x, y, z, Math.cos(a), 0, Math.sin(a), 40, true).dist + w.trace(x, y, z, -Math.cos(a), 0, -Math.sin(a), 40, true).dist); }
    const wide = Math.max(...r), slim = Math.min(...r); return slim < 4.5 && wide > slim * 3.2 && top - y < 3 ? "pipe" : slim > 9 || top - y > 3.4 ? "hall" : "room";
  }
}
/** Volume over the distance: full up to 2.5 m, then falling. */
export const level = (d: number) => 2.5 / (2.5 + 1.2 * Math.max(0, d - 2.5));
/** The same with the end of the reach: the last quarter fades out, beyond it is silence – for people and bots at the same metre. */
export const reachLevel = (d: number, reach: number) => (d >= reach ? 0 : level(d) * Math.min(1, (reach - d) / (reach * 0.25) + 0.25));
