import { describe, expect, it } from "vitest";
import { CABIN, deskAt, GALLERY, HALL_X, HALL_Z, hallY, setGates, TABLE_SOLID, tablesAt, type Level } from "../shared/level";
import { buildLevel, HALL_TABLES } from "../shared/halls";
import { waterLevel } from "../shared/movement";
import { FLOOD, PLAYER } from "../shared/balance";

// A quick second opinion to the walk in walk.test.ts: floor and gallery of every hall as grids of 25 cm, for a thousand ships per section.
const S = 0.25, W = Math.round((2 * HALL_X) / S), H = Math.round((2 * HALL_Z) / S), r = PLAYER.radius;
const cell = (x: number, z: number) => Math.floor((z + HALL_Z) / S) * W + Math.floor((x + HALL_X) / S);
/** Foot and head of every way up, half a metre before and behind it. */
const ways = (l: Level, y: number) => l.ramps.filter((q) => Math.min(q.y0, q.y1) === y).map((q) => {
  const at = (low: boolean) => { const first = q.y0 < q.y1 === low; return q.axis === "z" ? cell((q.x0 + q.x1) / 2, first ? q.z0 + (low ? 0.4 : 0.3) : q.z1 - (low ? 0.4 : 0.3)) : cell(first ? q.x0 + 0.4 : q.x1 - 0.4, (q.z0 + q.z1) / 2); };
  return { q, foot: at(true), head: at(false) };
});
/** What of a floor can be reached on foot from these places. */
function walk(l: Level, y: number, from: number[], hall: number): Uint8Array {
  const free = new Uint8Array(W * H), base = hallY(hall);
  const fill = (x0: number, x1: number, z0: number, z1: number, v: number) => { for (let j = Math.max(0, Math.ceil((z0 + HALL_Z) / S - 0.5)); j < H && (j + 0.5) * S - HALL_Z < z1; j++) for (let i = Math.max(0, Math.ceil((x0 + HALL_X) / S - 0.5)); i < W && (i + 0.5) * S - HALL_X < x1; i++) free[j * W + i] = v; };
  for (const p of l.platforms) if (Math.abs(p.y - y) < 0.01) fill(p.x0, p.x1, p.z0, p.z1, 1);
  for (const { q } of ways(l, base)) { // the first and the last metre are as good as the floor, what lies between is not
    const up = y > base, first = (q.y0 > q.y1) === up, z = q.axis === "z";
    if (z) fill(q.x0, q.x1, first ? q.z0 : q.z1 - 1, first ? q.z0 + 1 : q.z1, 1); else fill(first ? q.x0 : q.x1 - 1, first ? q.x0 + 1 : q.x1, q.z0, q.z1, 1);
    if (!up) { if (z) fill(q.x0, q.x1, first ? q.z0 + 1 : q.z0, first ? q.z1 : q.z1 - 1, 0); else fill(first ? q.x0 + 1 : q.x0, first ? q.x1 : q.x1 - 1, q.z0, q.z1, 0); }
  }
  for (const w of l.walls) if (!w.off && w.y0 < y + 1.5 && w.y1 > y + 0.46) fill(w.x0 - r, w.x1 + r, w.z0 - r, w.z1 + r, 0);
  const reached = new Uint8Array(W * H), stack = from.slice(); for (const c of from) reached[c] = 1;
  while (stack.length) { const c = stack.pop()!, i = c % W; for (const n of [i ? c - 1 : -1, i < W - 1 ? c + 1 : -1, c - W, c + W]) if (n >= 0 && n < W * H && free[n] && !reached[n]) { reached[n] = 1; stack.push(n); } }
  return reached;
}
const near = (g: Uint8Array, x: number, z: number, d: number) => { for (let j = 0; j < H; j++) { const dz = (j + 0.5) * S - HALL_Z - z; if (Math.abs(dz) > d) continue; for (let i = 0; i < W; i++) if (g[j * W + i] && Math.hypot((i + 0.5) * S - HALL_X - x, dz) < d) return true; } return false; };
/** Does anything solid stand between two points? */
const hidden = (l: Level, a: number[], b: number[]) => l.walls.some((w) => {
  let t0 = 0, t1 = 1;
  for (const [o, d, lo, hi] of [[a[0], b[0] - a[0], w.x0, w.x1], [a[1], b[1] - a[1], w.y0, w.y1], [a[2], b[2] - a[2], w.z0, w.z1]]) {
    if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return false; continue; }
    const p = (lo - o) / d, q = (hi - o) / d; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q));
  }
  return t0 < t1;
});

describe.each([0, 1, 2, 3])("a thousand ships of section %i", (section) => {
  it("have nothing in the way, a free first view, visible signs, enough dry tables, and everything can be reached", { timeout: 90_000 }, () => {
    for (let seed = 1; seed <= 1000; seed++) {
      const l = buildLevel(seed * 104729, section), say = `${section}/${seed}`; setGates(l, undefined, true, 0);
      expect(l.halls).toBe(section + 1); expect(l.tables.length, say).toBe(HALL_TABLES[section][0] * l.halls);
      const box = l.tables.map((t) => { const [hx, hz, dz] = TABLE_SOLID[t.game]; const [dx] = deskAt(t.game); return { id: t.id, desk: t.x + dx, z: t.z, y: t.y, x0: t.x - hx, x1: t.x + hx, z0: t.z + dz - hz, z1: t.z + dz + hz }; });
      const others = l.walls.filter((w) => !box.some((b) => w.x0 === b.x0 && w.z0 === b.z0 && w.x1 === b.x1));
      for (const [i, a] of box.entries()) {
        for (const b of box.slice(i + 1)) if (a.y === b.y && a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0) throw new Error(`${say}: ${a.id} in ${b.id}`);
        for (const w of others) if (!(w.y0 === a.y && Math.abs((w.x0 + w.x1) / 2 - a.desk) < 0.01 && w.z0 < a.z1 && w.z1 > a.z0) && w.y0 < a.y + 1.8 && w.y1 > a.y + 0.05 && a.x0 < w.x1 && a.x1 > w.x0 && a.z0 < w.z1 && a.z1 > w.z0) throw new Error(`${say}: ${a.id} in ${JSON.stringify(w)}`);
      }
      // whoever stands in front of a table plays at that one, also with the back to another
      for (const t of l.tables) if (tablesAt(l.tables, { x: t.x, y: t.y, z: t.z + 2.2 })[0] !== t.id) throw new Error(`${say}: in front of ${t.id} the hands are at ${tablesAt(l.tables, { x: t.x, y: t.y, z: t.z + 2.2 })[0]}`);
      for (const [i, c] of l.chores.entries()) {
        for (const d of l.chores.slice(i + 1)) if (c.deck === d.deck && Math.hypot(c.x - d.x, c.z - d.z) < 1.5) throw new Error(`${say}: ${c.id} next to ${d.id}`);
        for (const w of l.walls) if (Math.abs(w.y0 - c.y) < 0.1 && c.x > w.x0 && c.x < w.x1 && c.z > w.z0 && c.z < w.z1) throw new Error(`${say}: ${c.id} in ${JSON.stringify(w)}`);
      }
      for (let deck = 0; deck < l.halls; deck++) {
        const base = hallY(deck), stairs = ways(l, base), low = walk(l, base, [cell(0, 10.6)], deck);
        for (const w of stairs) if (!w.q.slide && !low[w.foot]) throw new Error(`${say}: a stair of hall ${deck} cannot be reached`);
        const top = walk(l, base + GALLERY, stairs.filter((w) => !w.q.slide).map((w) => w.head), deck);
        for (const w of stairs) if (w.q.slide && !top[w.head]) throw new Error(`${say}: the slide of hall ${deck} cannot be reached`);
        const must = (what: string, x: number, y: number, z: number, d: number) => { if (!near(y > base + 1 ? top : low, x, z, d)) throw new Error(`${say}: ${what} in hall ${deck} cannot be reached at ${x}/${z}`); };
        for (const t of l.tables) if (t.deck === deck) { must(t.id, t.x, t.y, t.z + TABLE_SOLID[t.game][2] + TABLE_SOLID[t.game][1], 0.8); const [dx, dz] = deskAt(t.game); must(`console of ${t.id}`, t.x + dx, t.y, t.z + dz + 0.7, 0.45); }
        for (const c of l.chores) if (c.deck === deck) must(c.id, c.x, c.y, c.z, 1.2);
        for (const c of l.spots!) if (c.deck === deck) must("event place", c.x, c.y, c.z, 1.2);
        for (const c of l.zones) if (c.deck === deck) must(c.id, c.x, c.y, c.z, 1.6);
        must("lift", 0, base, CABIN.z0 - 0.6, 0.5);
        // whoever steps out looks down the hall: nothing taller than the knee for eight metres
        for (const x of [-1.2, 0, 1.2]) if (hidden(l, [0, base + PLAYER.eye, 10.6], [x * 1.6, base + PLAYER.eye, 2.6])) throw new Error(`${say}: the first view of hall ${deck} is blocked`);
        // every sign can be read from somewhere far across the hall
        const eyes = [[0, 10], [0, 4], [0, -3], [-8, 8], [8, 8], [13.6, -3], [-13.6, -3]].map(([x, z]) => [x, base + PLAYER.eye, z]).concat([[-15, base + GALLERY + 1.45, 8], [15, base + GALLERY + 1.45, 8]]);
        for (const t of l.tables) if (t.deck === deck && !eyes.some((e) => Math.hypot(e[0] - t.x, e[2] - t.z) > 8 && e[2] > t.z && !hidden(l, e, [t.x, t.y + 3, t.z]))) throw new Error(`${say}: nobody sees the sign of ${t.id}`);
      }
      if (l.secret) { const y = l.secret.clue.y, g = walk(l, y, [cell(0, 10.6)], l.secret.deck); if (!near(g, l.secret.clue.x, l.secret.clue.z + 0.5, 0.5) || !near(g, l.secret.chest.x, l.secret.chest.z, 1.4)) throw new Error(`${say}: the hidden room cannot be reached`); }
      for (const at of [l.lift, l.bell, l.spawn]) if (!near(walk(l, l.spawn.y, [cell(0, 10.6)], section), at.x, at.z, 1.2)) throw new Error(`${say}: start`);
      // even in the last second at least four tables are dry
      expect(l.tables.filter((t) => waterLevel(1, 300, t.deck, l.halls) - t.y <= FLOOD.depth).length, say).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("moving floors", () => {
  it("and partitions leave room in front of every table: nobody who stands there is carried off, thrown or walled in", () => {
    const bad = new Set<string>();
    for (const section of [0, 1, 2, 3]) for (let seed = 1; seed <= 100; seed++) {
      const l = buildLevel(seed * 31, section);
      const moving = [...(l.push ?? []), ...(l.bounce ?? []).filter((b) => b.push).map((b) => ({ ...b, y: b.y0 + 0.1 })), ...(l.blocks ?? []).map((b) => ({ ...b, y: b.y0 }))];
      for (const t of l.tables) {
        const [hx, hz, dz] = TABLE_SOLID[t.game], x0 = t.x - hx - 0.2, x1 = t.x + hx + 0.9, z0 = t.z + dz + hz - 0.1, z1 = Math.max(t.z + dz + hz + 1.4, t.z + 2.55);
        for (const m of moving) if (Math.abs(m.y - t.y) < 0.6 && m.x0 < x1 && m.x1 > x0 && m.z0 < z1 && m.z1 > z0) bad.add(`hall ${section} row ${t.z}: x ${m.x0.toFixed(1)}..${m.x1.toFixed(1)} z ${m.z0.toFixed(2)}..${m.z1.toFixed(2)} (table ${t.x})`);
      }
    }
    expect([...bad].sort()).toEqual([]);
  });
});
