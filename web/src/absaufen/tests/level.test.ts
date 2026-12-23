import { describe, expect, it } from "vitest";
import { buildLevel, CABIN, DECK_HEIGHT, DECK_X, setGates, STAIR_Z, TABLE_SOLID, type Level } from "../shared/level";
import { PLAYER } from "../shared/balance";

// A quick second opinion to the slow walk in flow.test.ts: every deck as a grid of 25 cm, for a thousand ships per section.
const S = 0.25, W = Math.round((2 * DECK_X) / S), H = Math.round((2 * STAIR_Z) / S);
/** What of a deck can be reached on foot from the foot or the head of a stair. */
function walk(l: Level, deck: number): { reached: Uint8Array; landings: number[] } {
  const y = deck * DECK_HEIGHT, r = PLAYER.radius, free = new Uint8Array(W * H), cell = (x: number, z: number) => Math.floor((z + STAIR_Z) / S) * W + Math.floor((x + DECK_X) / S);
  const fill = (x0: number, x1: number, z0: number, z1: number, v: number) => { for (let j = Math.max(0, Math.ceil((z0 + STAIR_Z) / S - 0.5)); j < H && (j + 0.5) * S - STAIR_Z < z1; j++) for (let i = Math.max(0, Math.ceil((x0 + DECK_X) / S - 0.5)); i < W && (i + 0.5) * S - DECK_X < x1; i++) free[j * W + i] = v; };
  for (const p of l.platforms) if (Math.abs(p.y - y) < 0.01) fill(p.x0, p.x1, p.z0, p.z1, 1);
  for (const q of l.ramps) if (Math.abs(q.y1 - y) < 0.01) fill(q.x1 - 1, q.x1, q.z0, q.z1, 1); // the last step is as good as the deck
  for (const w of l.walls) if (!w.off && w.y0 < y + 1.5 && w.y1 > y + 0.5) fill(w.x0 - r, w.x1 + r, w.z0 - r, w.z1 + r, 0);
  const landings: number[] = [];
  for (const q of l.ramps) { const z = (q.z0 + q.z1) / 2; if (Math.abs(q.y0 - y) < 0.01) { fill(q.x0 + 1, q.x1, q.z0, q.z1, 0); landings.push(cell(q.x0 + 0.5, z)); } if (Math.abs(q.y1 - y) < 0.01) landings.push(cell(q.x1 - 0.4, z)); }
  const reached = new Uint8Array(W * H), stack = [landings[0]]; reached[landings[0]] = 1;
  while (stack.length) { const c = stack.pop()!, i = c % W; for (const n of [i ? c - 1 : -1, i < W - 1 ? c + 1 : -1, c - W, c + W]) if (n >= 0 && n < W * H && free[n] && !reached[n]) { reached[n] = 1; stack.push(n); } }
  return { reached, landings };
}
const near = (g: Uint8Array, x: number, z: number, d: number) => { for (let j = 0; j < H; j++) { const dz = (j + 0.5) * S - STAIR_Z - z; if (Math.abs(dz) > d) continue; for (let i = 0; i < W; i++) if (g[j * W + i] && Math.hypot((i + 0.5) * S - DECK_X - x, dz) < d) return true; } return false; };

describe.each([0, 1, 2, 3])("a thousand ships of section %i", (section) => {
  it("have no table, job or door in the way of another, and everything can be reached", { timeout: 60_000 }, () => {
    for (let seed = 1; seed <= 1000; seed++) {
      const l = buildLevel(seed * 104729, section), say = `${section}/${seed}`; setGates(l, undefined, true, 0);
      const box = l.tables.map((t) => { const [hx, hz, dz] = TABLE_SOLID[t.game]; return { id: t.id, deck: t.deck, x0: t.x - hx, x1: t.x + hx, z0: t.z + dz - hz, z1: t.z + dz + hz }; });
      const others = l.walls.filter((w) => !box.some((b) => w.x0 === b.x0 && w.z0 === b.z0 && w.x1 === b.x1));
      for (const [i, a] of box.entries()) {
        for (const b of box.slice(i + 1)) if (a.deck === b.deck && a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0) throw new Error(`${say}: ${a.id} in ${b.id}`);
        for (const w of others) if (Math.abs(w.y0 - a.deck * DECK_HEIGHT) < 0.1 && a.x0 < w.x1 && a.x1 > w.x0 && a.z0 < w.z1 && a.z1 > w.z0) throw new Error(`${say}: ${a.id} in ${JSON.stringify(w)}`);
      }
      for (const [i, c] of l.chores.entries()) {
        for (const d of l.chores.slice(i + 1)) if (c.deck === d.deck && Math.hypot(c.x - d.x, c.z - d.z) < 1.5) throw new Error(`${say}: ${c.id} next to ${d.id}`);
        for (const w of l.walls) if (Math.abs(w.y0 - c.y) < 0.1 && c.x > w.x0 && c.x < w.x1 && c.z > w.z0 && c.z < w.z1) throw new Error(`${say}: ${c.id} in ${JSON.stringify(w)}`);
      }
      for (let deck = 0; deck < 3; deck++) {
        const { reached, landings } = walk(l, deck), must = (what: string, x: number, z: number, d: number) => { if (!near(reached, x, z, d)) throw new Error(`${say}: ${what} on deck ${deck} cannot be reached`); };
        for (const c of landings) if (!reached[c]) throw new Error(`${say}: stairs of deck ${deck} are cut off`);
        for (const t of l.tables) if (t.deck === deck) must(t.id, t.x, t.z + TABLE_SOLID[t.game][2] + TABLE_SOLID[t.game][1], 1.4);
        for (const c of l.chores) if (c.deck === deck) must(c.id, c.x, c.z, 1.4);
        must("lift", 0, CABIN.z0 - 0.6, 0.5);
        if (l.secret!.deck === deck) { must("loose wall", l.secret!.clue.x, 7.4, 0.5); must("chest", l.secret!.chest.x, l.secret!.chest.z, 1.6); }
        if (deck === 1) { must("hatch", l.lift.x, l.lift.z, 1.2); must("bell", l.bell.x, l.bell.z, 1.2); must("start", l.spawn.x, l.spawn.z, 0.5); }
      }
    }
    expect(true).toBe(true);
  });
});
