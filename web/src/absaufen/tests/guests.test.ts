import { describe, expect, it } from "vitest";
import { buildLevel } from "../shared/halls";
import { CABIN, deskAt, GALLERY, hallY } from "../shared/level";
import { freeCells, guestAt, guestsOf } from "../shared/guests";

describe("guests", () => {
  for (const section of [0, 1, 2, 3]) it(`section ${section}: every hall is lively, nobody walks through things or blocks the crew`, () => {
    for (let seed = 1; seed <= 12; seed++) {
      const l = buildLevel(seed * 7919, section);
      for (let h = 0; h < l.halls; h++) {
        const list = guestsOf(l, h, seed), say = `seed ${seed}, hall ${h}`; expect(list.length, say).toBeGreaterThanOrEqual(12); expect(list.length, say).toBeLessThanOrEqual(20);
        expect(guestsOf(l, h, seed)).toBe(list); expect(new Set(list.map((g) => g.id)).size).toBe(list.length); expect(list.filter((g) => g.staff).length).toBe(3);
        const free = [0, 1].map((w) => freeCells(l, hallY(h) + w * GALLERY, w > 0));
        for (const g of list) if (!g.staff) for (let t = 0; t < g.tour; t += 0.7) {
          const p = guestAt(g, t); if (p.act !== "walk") continue;
          const up = p.y > hallY(h) + 3 ? 1 : 0, i = Math.floor((p.z + 15) / 0.5) * 80 + Math.floor((p.x + 20) / 0.5);
          // the last step onto a seat is the only one that leaves the free floor
          const seat = g.stops.some((s) => Math.hypot(s.x - p.x, s.z - p.z) < 1.7); if (!seat && !free[up][i]) throw new Error(`${say}: ${g.id} walks through something at ${p.x.toFixed(1)} ${p.z.toFixed(1)}`);
        }
        for (const g of list) for (const s of g.stops) if (!g.staff) {
          expect(Math.abs(s.x) < CABIN.half + 0.6 && s.z > 8 && s.y < hallY(h) + 2, `${say}: ${g.id} waits at the lift`).toBe(false);
          for (const t of l.tables) { const [dx, dz] = deskAt(t.game); expect(Math.abs(t.y - s.y) < 1 && Math.hypot(t.x + dx - s.x, t.z + dz + 0.8 - s.z) < 0.6, `${say}: ${g.id} stands in front of ${t.id}`).toBe(false); }
        }
      }
    }
  });
  it("is quick enough to work out while the lift is moving", () => {
    const l = buildLevel(4711, 3), at = performance.now(); for (let h = 0; h < 4; h++) guestsOf(l, h, 1); expect(performance.now() - at).toBeLessThan(400);
  });
});
