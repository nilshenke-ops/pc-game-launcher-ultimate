// The passengers of the ship. They decide nothing: where each of them is follows from the seed of the round and the
// clock alone, so every page shows the same crowd without a single message. Only a guest somebody has picked up, thrown
// or robbed of a hat is known to the server.
import { deskAt, GALLERY, hallY, mulberry32, shuffled, TABLE_SOLID, type Level } from "./level";

export const SPECIES = ["fish", "crab", "gull", "salt", "seal"] as const;
export type Species = (typeof SPECIES)[number];
export const HATS = ["none", "sailor", "top", "straw", "fez", "shades", "bow"] as const;
/** What a guest does at a stop. "serve" and "guard" are the staff. */
export type Act = "watch" | "play" | "drink" | "dance" | "sit" | "look" | "serve" | "guard" | "walk";
export interface Stop { x: number; y: number; z: number; yaw: number; act: Act; stay: number; /** table it belongs to */ table?: string }
export interface Guest {
  id: string; hall: number; kind: Species; hat: number; tint: number; size: number; staff?: "bar" | "guard";
  stops: Stop[]; /** way from each stop to the next, first and last point included */ ways: [number, number][][];
  /** when each stop begins and how long the whole tour takes */ at: number[]; tour: number;
}
export interface Place { x: number; y: number; z: number; yaw: number; act: Act; /** metres walked, for the legs */ step: number; table?: string }
export const GUESTS = { min: 10, more: 3, speed: 1.15, tints: 8 };

// ───────────────────────── ways ─────────────────────────
const CELL = 0.5, W = 80, H = 60;
const cx = (x: number) => Math.max(0, Math.min(W - 1, Math.floor((x + 20) / CELL))), cz = (z: number) => Math.max(0, Math.min(H - 1, Math.floor((z + 15) / CELL)));
const px = (c: number) => (c % W) * CELL - 20 + CELL / 2, pz = (c: number) => Math.floor(c / W) * CELL - 15 + CELL / 2, cellOf = (x: number, z: number) => cz(z) * W + cx(x);
/** Where a guest can stand on one floor of a hall: 1 = free. */
export function freeCells(l: Level, base: number, upper: boolean): Uint8Array {
  const f = new Uint8Array(W * H), r = 0.34;
  if (!upper) f.fill(1);
  for (const p of upper ? l.platforms : []) if (Math.abs(p.y - base) < 0.05) for (let z = cz(p.z0 + r); z <= cz(p.z1 - r); z++) for (let x = cx(p.x0 + r); x <= cx(p.x1 - r); x++) f[z * W + x] = 1;
  const shut = (x0: number, x1: number, z0: number, z1: number) => { for (let z = cz(z0 - r); z <= cz(z1 + r); z++) for (let x = cx(x0 - r); x <= cx(x1 + r); x++) { const c = z * W + x, dx = px(c), dz = pz(c); if (dx > x0 - r && dx < x1 + r && dz > z0 - r && dz < z1 + r) f[c] = 0; } };
  for (const w of l.walls) if (w.y0 < base + 1.5 && w.y1 > base + 0.25) shut(w.x0, w.x1, w.z0, w.z1);
  for (const q of l.ramps) if (Math.min(q.y0, q.y1) < base + 1 && Math.max(q.y0, q.y1) > base - 0.5) shut(q.x0, q.x1, q.z0, q.z1);
  for (const b of l.bounce ?? []) if (Math.abs(b.y0 - base) < 1) shut(b.x0, b.x1, b.z0, b.z1);
  for (const p of upper ? [] : l.platforms) if (p.y > base + 0.2 && p.y < base + 1.5) shut(p.x0, p.x1, p.z0, p.z1);
  return f;
}
/** Shortest ways from one cell to everywhere: the cell before each cell, -1 = cannot be reached. */
function ways(f: Uint8Array, from: number): Int32Array {
  const prev = new Int32Array(W * H).fill(-1); if (!f[from]) return prev;
  prev[from] = from; const q = [from];
  for (let i = 0; i < q.length; i++) {
    const c = q[i], x = c % W, z = (c - x) / W;
    for (const [dx, dz] of STEPS) {
      const nx = x + dx, nz = z + dz, n = nz * W + nx; if (nx < 0 || nz < 0 || nx >= W || nz >= H || !f[n] || prev[n] >= 0) continue;
      if (dx && dz && (!f[z * W + nx] || !f[nz * W + x])) continue;
      prev[n] = c; q.push(n);
    }
  }
  return prev;
}
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
/** A straight line between two cells crosses free cells only. */
function sight(f: Uint8Array, a: number, b: number): boolean {
  const ax = px(a), az = pz(a), bx = px(b), bz = pz(b), n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.01);
  for (let i = 1; i < n; i++) { const c = cellOf(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n); if (!f[c]) return false; }
  return true;
}
function track(f: Uint8Array, prev: Int32Array, to: number): number[] {
  const all = [to]; while (prev[all[0]] !== all[0]) all.unshift(prev[all[0]]);
  const out = [all[0]]; let i = 0;
  while (i < all.length - 1) { let k = Math.min(all.length - 1, i + 24); while (k > i + 1 && !sight(f, all[i], all[k])) k--; out.push(all[k]); i = k; }
  return out;
}
const nearest = (f: Uint8Array, prev: Int32Array | null, x: number, z: number, far = 1.6): number => {
  let best = -1, d = far; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const nx = cx(x) + i, nz = cz(z) + j; if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue; const c = nz * W + nx; if (!f[c] || (prev && prev[c] < 0)) continue; const e = Math.hypot(px(c) - x, pz(c) - z); if (e < d) { d = e; best = c; } }
  return best;
};

// ───────────────────────── who does what ─────────────────────────
export const SEATS: Record<string, [h: number, out: number]> = { sofa: [0.5, 0.05], armchair: [0.46, 0], bench: [0.48, 0], deck_chair: [0.42, 0], x_cork: [0.48, 0], stool: [0.72, 0] };
/** Where one can sit on a piece of furniture: a long one has two places. */
export function placesOn(d: { model: string; x: number; y: number; z: number; rot: number }): { x: number; y: number; z: number }[] {
  const seat = SEATS[d.model]; if (!seat) return [];
  const s = Math.sin(d.rot), c = Math.cos(d.rot);
  return (d.model === "sofa" || d.model === "bench" ? [-0.5, 0.5] : [0]).map((a) => ({ x: d.x + s * seat[1] + c * a, y: d.y + seat[0], z: d.z + c * seat[1] - s * a }));
}
const crowds = new WeakMap<Level, Guest[][]>();
/** The guests of one hall. Worked out the first time somebody asks. */
export function guestsOf(l: Level, hall: number, seed: number): Guest[] {
  let all = crowds.get(l); if (!all) crowds.set(l, all = []);
  return (all[hall] ??= draw(l, hall, seed));
}
function draw(l: Level, hall: number, seed: number): Guest[] {
  const m = l.modules.find((x) => x.deck === hall); if (!m || !l.tables.length) return [];
  const rnd = mulberry32((seed ^ 0x6a09e667) + hall * 977), out: Guest[] = [], y = hallY(hall), taken: [number, number, number][] = [];
  const near = (a: { y: number }, b: number) => Math.abs(a.y - b) < 0.6, open = (x: number, z: number, w: number) => !taken.some((t) => t[2] === w && Math.hypot(t[0] - x, t[1] - z) < 0.8);
  // Nobody stands in the way of the crew: not in front of the consoles, not where it steps out of the lift.
  const keep = (x: number, z: number, w: number) => (w > 0 || Math.abs(x) > 2.4 || z < 5) && !l.tables.some((t) => { const [dx, dz] = deskAt(t.game); return Math.abs(t.y - (w ? y + GALLERY : y)) < 1 && Math.abs(t.x + dx - x) < 1.1 && z > t.z + dz && z < t.z + dz + 1.7; });
  const total = GUESTS.min + Math.floor(rnd() * GUESTS.more);
  const guest = (n: number, kind: Species, hat: number, stops: Stop[], ways: Guest["ways"], staff?: Guest["staff"], size = 0.9 + rnd() * 0.22) => {
    const at: number[] = []; let t = 0; stops.forEach((s, i) => { at.push(t); t += s.stay; const w = ways[i] ?? []; for (let k = 1; k < w.length; k++) t += Math.hypot(w[k][0] - w[k - 1][0], w[k][1] - w[k - 1][1]) / GUESTS.speed; });
    out.push({ id: `g${hall}n${n}`, hall, kind, hat, tint: Math.floor(rnd() * GUESTS.tints), size, ...(staff ? { staff } : {}), stops, ways, at, tour: t });
  };
  // staff: a seal behind the bar, two crabs at the lift
  const bar = l.decor.find((d) => d.model === "bar_counter" && near(d, y)); if (bar) guest(0, "seal", 6, [{ x: bar.x, y: y + 0.4, z: bar.z - 0.85, yaw: Math.PI, act: "serve", stay: 60 }], [[]], "bar", 1.05);
  for (const s of [-1, 1]) { guest(out.length, "crab", 5, [{ x: s * 2.5, y, z: 13.4, yaw: 0, act: "guard", stay: 60 }], [[]], "guard", 1.32); taken.push([s * 2.5, 13.4, 0]); }
  for (const w of [0, 1]) {
    const base = y + w * GALLERY, f = freeCells(l, base, w > 0), here = l.tables.filter((t) => t.deck === hall && Math.abs(t.y - base) < 0.5), first = here.length ? here[0] : null; if (!first && w) continue;
    const start = w ? nearest(f, null, first!.x, first!.z + 1.9, 2.2) : cellOf(0, 9.6); if (start < 0) continue;
    const prev = ways(f, start), stops: Stop[] = [], add = (x: number, z: number, yaw: number, act: Act, stay: number, table?: string, seat?: { x: number; y: number; z: number }) => {
      const c = nearest(f, prev, x, z, act === "sit" ? 1.5 : 0.9); if (c < 0 || !keep(px(c), pz(c), w)) return;
      stops.push({ x: seat?.x ?? px(c), y: seat?.y ?? base, z: seat?.z ?? pz(c), yaw, act, stay, ...(table ? { table } : {}) });
    };
    for (const t of here) {
      const [hx, hz, dz] = TABLE_SOLID[t.game], stay = 14 + rnd() * 16;
      add(t.x - hx - 0.75, t.z + dz, -Math.PI / 2, "watch", stay, t.id); add(t.x - hx * 0.4, t.z + dz - hz - 0.75, Math.PI, "watch", stay * 0.8, t.id); add(t.x + hx * 0.5, t.z + dz - hz - 0.75, Math.PI, "watch", stay, t.id);
      add(t.x - hx * 0.75, t.z + dz + hz + 0.65, 0, "play", stay * 0.7, t.id);
    }
    for (const d of l.decor) if (near(d, base)) {
      const seat = SEATS[d.model]; if (seat && hallAt(d.y) === hall) { const s = Math.sin(d.rot), c = Math.cos(d.rot); add(d.x + s * 0.9, d.z + c * 0.9, d.rot + Math.PI, d.model === "stool" ? "drink" : "sit", 18 + rnd() * 20, undefined, { x: d.x + s * seat[1], y: base + seat[0], z: d.z + c * seat[1] }); }
      if (d.model === "x_popcorn" || d.model === "x_statue" || d.model === "fish_tank" || d.model === "piano" || d.model === "globe") add(d.x + (rnd() - 0.5), d.z + 1.3, 0, "look", 8 + rnd() * 8);
    }
    if (!w) { const r = hall === 2 ? 1.9 : 1.5, z = hall === 2 ? 3.4 : hall === 0 ? -3.4 : -1.6; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + rnd(); add(Math.cos(a) * r, z + Math.sin(a) * r, Math.atan2(Math.cos(a), Math.sin(a)), "dance", 16 + rnd() * 18); } }
    else for (const s of [-1, 1]) add(s * 14.9, -3 + rnd() * 6, s * Math.PI / 2, "look", 12 + rnd() * 10);
    const want = w ? Math.min(4, Math.round(total * 0.25)) : total - Math.min(4, Math.round(total * 0.25)), pool = shuffled(stops, rnd);
    for (let i = 0; i < want && pool.length > 1; i++) {
      const mine: Stop[] = []; for (let k = 0; k < pool.length && mine.length < 4; k++) { const s = pool[(k + i * 3) % pool.length]; if (!mine.includes(s) && (mine.length || open(s.x, s.z, w))) { if (!mine.length) taken.push([s.x, s.z, w]); mine.push({ ...s, stay: s.stay * (0.75 + rnd() * 0.6) }); } }
      if (mine.length < 2) break;
      const path = mine.map((s, k): [number, number][] => { const to = mine[(k + 1) % mine.length], a = nearest(f, prev, s.x, s.z, 1.6), b = nearest(f, prev, to.x, to.z, 1.6), w2 = a < 0 || b < 0 ? null : ways(f, a); return !w2 || w2[b] < 0 ? [[s.x, s.z], [to.x, to.z]] : [[s.x, s.z], ...track(f, w2, b).map((c): [number, number] => [px(c), pz(c)]), [to.x, to.z]]; });
      const kind = (["fish", "fish", "crab", "gull", "gull", "salt", "salt"] as const)[Math.floor(rnd() * 7)];
      guest(out.length, kind, kind === "salt" ? 1 : Math.floor(rnd() * 5), mine, path);
    }
  }
  return out;
}
const hallAt = (y: number) => Math.floor((y + 1.6) / 14);

/** Where a guest is at a moment. `out` is filled again, so that nothing is thrown away sixty times a second. */
export function guestAt(g: Guest, time: number, out: Place = { x: 0, y: 0, z: 0, yaw: 0, act: "watch", step: 0 }): Place {
  // everybody begins at the own first stop, but not in step with the others
  const t = ((time % g.tour) + g.tour) % g.tour; let i = g.at.length - 1; while (i > 0 && g.at[i] > t) i--;
  const s = g.stops[i], gone = t - g.at[i] - s.stay; out.table = s.table; out.step = 0;
  if (gone < 0 || g.stops.length < 2) { out.x = s.x; out.y = s.y; out.z = s.z; out.yaw = s.yaw; out.act = s.act; return out; }
  const w = g.ways[i], to = g.stops[(i + 1) % g.stops.length];
  let left = gone * GUESTS.speed; out.act = "walk"; out.step = left; out.table = undefined;
  const floor = Math.min(s.y, to.y);
  for (let k = 1; k < w.length; k++) {
    const dx = w[k][0] - w[k - 1][0], dz = w[k][1] - w[k - 1][1], d = Math.hypot(dx, dz); if (left > d && k < w.length - 1) { left -= d; continue; }
    const q = d ? Math.min(1, left / d) : 1; out.x = w[k - 1][0] + dx * q; out.z = w[k - 1][1] + dz * q; if (d > 0.01) out.yaw = Math.atan2(-dx, -dz);
    out.y = k === 1 ? s.y + (floor - s.y) * q : k === w.length - 1 ? floor + (to.y - floor) * q : floor; return out;
  }
  out.x = to.x; out.y = to.y; out.z = to.z; return out;
}
/** A way for a guest who runs: from here to there on the floor it stands on. */
export function escape(l: Level, x: number, y: number, z: number, tx: number, tz: number): [number, number][] {
  const hall = hallAt(y), base = hallY(hall), up = y > base + 2, f = freeCells(l, up ? base + GALLERY : base, up), a = nearest(f, null, x, z, 2.4), b = nearest(f, null, tx, tz, 2.4);
  if (a < 0 || b < 0) return [[x, z], [tx, tz]]; const w = ways(f, a);
  return w[b] < 0 ? [[x, z], [tx, tz]] : [[x, z], ...track(f, w, b).map((c): [number, number] => [px(c), pz(c)])];
}
