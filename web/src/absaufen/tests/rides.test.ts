// The fair and the cable car: everything carries its passengers to the end, can be boarded on foot, and never drives through a house.
import { describe, expect, it } from "vitest";
import { harbourLevel } from "../shared/level";
import { newBody, stepBody, type Body } from "../shared/movement";
import { CABLE, CAROUSEL, rideAt, ridePose, RIDES, TOWER, WHEEL } from "../shared/rides";
import type { Pose } from "../shared/wreck";
import { setup } from "./helpers";

const DT = 1 / 60, pose = (): Pose => ({ x: 0, y: 0, z: 0, on: true }), mods = (t: number) => ({ t, water: -1, boots: false, frozen: false, float: false });
const still = { mx: 0, mz: 0, yaw: 0, run: false, jump: false, crouch: false }, full = (i: number) => (RIDES[i].kind === "wheel" ? WHEEL.turn : RIDES[i].kind === "tower" ? TOWER.period * 2 : (CABLE.rest + CABLE.way) * 2);
describe("Rummelplatz und Seilbahn", () => {
  const level = harbourLevel(0);
  it("jede Kabine nimmt einen die ganze Runde mit, auch wenn ein langsames Gerät Schritte auslässt", () => {
    const bad: string[] = [];
    for (let i = 0; i < RIDES.length; i++) for (const lazy of [false, true]) {
      const t0 = 200; let t = t0; const a = ridePose(i, t, pose()), b = newBody(a.x + 0.3, a.y, a.z - 0.9 * RIDES[i].hz); let worst = 0; stepBody(level, b, { seq: 0, ...still }, mods(t), DT);
      for (let n = 1; t < t0 + full(i); n++) { t += lazy && n % 7 === 0 ? 0.25 : DT; stepBody(level, b, { seq: n, ...still }, mods(t), DT); const p = ridePose(i, t, pose()); worst = Math.max(worst, Math.abs(b.x - p.x - 0.3), Math.abs(b.y - p.y), Math.abs(b.z - p.z + 0.9 * RIDES[i].hz)); }
      if (worst > 0.35) bad.push(`${RIDES[i].kind} ${RIDES[i].n} ${lazy ? "langsam" : "schnell"}: ${worst.toFixed(2)}`);
    }
    expect(bad).toEqual([]);
  }, 60_000);
  it("keine Kabine und kein Mitfahrender berührt je ein Haus, einen Mast oder ein Dach", () => {
    const bad = new Set<string>(), p = pose();
    for (let i = 0; i < RIDES.length; i++) for (let t = 0; t < full(i); t += 0.1) { ridePose(i, t, p); const r = RIDES[i]; for (const w of level.walls) if (w.x0 < p.x + r.hx && w.x1 > p.x - r.hx && w.z0 < p.z + r.hz && w.z1 > p.z - r.hz && w.y0 < p.y + 2.1 && w.y1 > p.y + 0.05 && !(r.kind === "tower" && Math.abs(w.x0 + w.x1 - TOWER.x * 2) < 0.1)) bad.add(`${r.kind}: ${[w.x0, w.x1, w.z0, w.z1, w.y1].map((v) => v.toFixed(1)).join()}`); }
    expect([...bad]).toEqual([]);
  });
  it("man kann zu Fuß einsteigen: unten ist jede Kabine nur eine Stufe hoch und der Weg frei", () => {
    const walk = (from: [number, number], to: () => Pose, t0: number, seconds: number) => { const b: Body = newBody(from[0], 0, from[1]); let t = t0; for (let n = 0; n < seconds * 60; n++) { t += DT; const q = to(), dx = q.x - b.x, dz = q.z - b.z, far = Math.hypot(dx, dz) > 0.25; stepBody(level, b, { ...still, seq: n, mz: far ? 1 : 0, yaw: Math.atan2(-dx, -dz) }, mods(t), DT); } return rideAt(t, b.x, b.y, b.z); };
    const at = (x: number, z: number) => () => ({ x, y: 0, z, on: true });
    expect(walk([TOWER.x, TOWER.z + 5], at(TOWER.x, TOWER.z + 1.2), TOWER.period * 4, 3)).toBeGreaterThanOrEqual(0);
    const round = (CABLE.rest + CABLE.way) * 2; for (const [z, s, n] of [[CABLE.z0, -1, 0], [CABLE.z1, 1, 1]] as const) expect(RIDES[walk([CABLE.x + (n ? 3.6 : -3.6) + (n ? 1 : -1), z - s * 0.2], at(CABLE.x + (n ? CABLE.side : -CABLE.side), z), round * 4, 3)]?.n, `Seilbahn ${z}`).toBe(n);
    let got = 0; for (let t0 = 0; t0 < WHEEL.turn; t0 += 2.1) if (walk([WHEEL.x, WHEEL.z + 3], at(WHEEL.x, WHEEL.z), t0, 2.2) >= 0) got++; expect(got).toBeGreaterThan(4);
  });
  it("das Karussell dreht einen mit", () => {
    const b = newBody(CAROUSEL.x + 3, CAROUSEL.y, CAROUSEL.z); let turned = 0, was = 0; for (let n = 0; n < 60 * 8; n++) { stepBody(level, b, { seq: n, ...still }, mods(n * DT), DT); const a = Math.atan2(b.x - CAROUSEL.x, b.z - CAROUSEL.z); turned += Math.abs(Math.atan2(Math.sin(a - was), Math.cos(a - was))) * (n ? 1 : 0); was = a; }
    expect(turned).toBeGreaterThan(2); expect(Math.hypot(b.x - CAROUSEL.x, b.z - CAROUSEL.z)).toBeLessThan(CAROUSEL.r);
  });
  it("vom Turm fällt man weich, und der Server fährt mit, auch wenn die Leitung kurz schweigt", () => {
    const g = setup(2); g.toHarbour({}); const r = g.room as unknown as { players: Map<string, { body: Body }>; now: number }, b = r.players.get(g.ids[0])!.body, p = ridePose(8, r.now, pose()); Object.assign(b, newBody(p.x + 1, p.y, p.z + 1));
    for (let i = 0; i < TOWER.period * 10; i++) g.run(0.1); const me = g.room.state.players.find((q) => q.id === g.ids[0])!; expect(me.hp ?? 100).toBe(100); expect(rideAt(r.now, b.x, b.y, b.z, 0.4)).toBe(8);
  });
});
