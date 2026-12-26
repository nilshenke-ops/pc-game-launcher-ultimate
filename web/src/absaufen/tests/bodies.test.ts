import { describe, expect, it } from "vitest";
import { buildLevel } from "../shared/halls";
import { PLAYER } from "../shared/balance";
import { GALLERY, hallY, PIT } from "../shared/level";
import { newBody, stepBody, type Body } from "../shared/movement";

const DT = 1 / 30, mods = (frozen: boolean) => ({ water: -99, boots: false, frozen, float: false });
const still = { seq: 0, mx: 0, mz: 0, yaw: 0, pitch: 0, run: false, jump: false, crouch: false };
describe("falling, being carried and being thrown", () => {
  for (const hall of [0, 1, 2, 3]) it(`hall ${hall}: 200 places, nobody stays stuck`, () => {
    const l = buildLevel(4242 + hall, hall), base = hallY(hall); let n = 0, r = 7 + hall; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, bad: string[] = [];
    while (n < 200) {
      // a start on the floor, on the gallery or in the air above somebody's head
      const up = rnd() < 0.3, b: Body = newBody((rnd() - 0.5) * 37, base + (up ? GALLERY : 0) + rnd() * 1.8, (rnd() - 0.5) * 27);
      for (let i = 0; i < 6; i++) stepBody(l, b, still, mods(true), DT); // pushed out of whatever it was in, as the server does
      const from = `${b.x.toFixed(1)} ${(b.y - base).toFixed(1)} ${b.z.toFixed(1)}`, a = rnd() * 6.283, v = PLAYER.throwFriend * (0.4 + rnd()); n++;
      b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v; b.vy = 2 + rnd() * 4; b.grounded = false;
      for (let t = 0; t < PLAYER.ragdoll + 1; t += DT) stepBody(l, b, still, mods(true), DT);
      const at = `${from} -> ${b.x.toFixed(1)} ${(b.y - base).toFixed(1)} ${b.z.toFixed(1)}`;
      // the sunken plaza of a hall is floor too, two steps down; nowhere else may anybody end up lower than the hall
      const sunk = l.pits?.some((p) => p.y === base && Math.abs(b.x) < p.x && b.z > p.z0 && b.z < p.z1) ? PIT.drop * 2 : 0;
      if (!b.grounded || b.y < base - sunk - 0.1 || b.y > base + 13 || Math.abs(b.x) > 21 || Math.abs(b.z) > 17) { bad.push(`${at} fell out`); continue; }
      // on the own feet again: some way must lead two metres away
      let best = 0; for (let d = 0; d < 8 && best < 2; d++) { const c = { ...b }, yaw = (d / 8) * Math.PI * 2; for (let t = 0; t < 2.5; t += DT) stepBody(l, c, { ...still, mz: 1, yaw, jump: t % 0.8 < 0.05 && t > 0.3 }, mods(false), DT); best = Math.max(best, Math.hypot(c.x - b.x, c.z - b.z)); }
      if (best < 2) bad.push(`${at} stuck (${best.toFixed(1)} m)`);
    }
    expect(bad).toEqual([]);
  });
});
