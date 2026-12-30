// The wreck course: a runner has to make every jump with the physics of the game, in every section and at many moments of the clock.
import { describe, expect, it } from "vitest";
import { harbourLevel } from "../shared/level";
import { newBody, stepBody, type Body } from "../shared/movement";
import { beamHits, partAt, poseAt, WRECK, WRECK_COINS, WRECK_END, WRECK_PARTS, type Pose } from "../shared/wreck";

const DT = 1 / 60, pose = (): Pose => ({ x: 0, y: 0, z: 0, on: true });
const mods = (t: number) => ({ t, water: -1, boots: false, frozen: false, float: false });
/** From part `i` at the time `t0`: wait `wait` seconds, run to the next one, jump at the edge. */
function hop(section: number, i: number, t0: number, wait: number, run: boolean): boolean {
  const level = harbourLevel(section), w = level.wreck!, a = pose(), q = pose(), from = WRECK_PARTS[i], to = WRECK_PARTS[i + 1]; if (from.kind === "drum" || from.kind === "bridge") w.bridge = t0 + WRECK.bridge;
  poseAt(i, t0, w, w.tempo, a); if (!a.on) return false; const b: Body = newBody(a.x, a.y, a.z); let t = t0, jumped = false;
  if (from.kind === "rotten") w.fell[i] = t0;
  for (let n = 0; n < 60 * 14; n++) {
    t += DT; poseAt(i + 1, t + (b.grounded ? 0.35 : 0.1), w, w.tempo, q); poseAt(i, t, w, w.tempo, a);
    const go = t - t0 > wait, dx = q.x - b.x, dz = q.z - b.z, d = Math.hypot(dx, dz), yaw = Math.atan2(-dx, -dz), ux = dx / d, uz = dz / d;
    // the edge of what one stands on, seen in the direction of the run
    const edge = Math.min(ux ? (from.hx - Math.sign(ux) * (b.x - a.x)) / Math.abs(ux) : 99, uz ? (from.hz - Math.sign(uz) * (b.z - a.z)) / Math.abs(uz) : 99);
    const jump = go && !jumped && b.grounded && edge < 0.14; if (jump) jumped = true;
    stepBody(level, b, { seq: n, mx: 0, mz: go && d > 0.12 ? (jumped && d < 1 ? 0.5 : 1) : 0, yaw, run, jump, crouch: false }, mods(t), DT);
    if (b.y < WRECK.sea) return false;
    if (b.grounded && partAt(t, w, w.tempo, b.x, b.y, b.z) === i + 1) { for (let k = 0; k < 12; k++) { t += DT; stepBody(level, b, { seq: k, mx: 0, mz: 0, yaw, run: false, jump: false, crouch: false }, mods(t), DT); } return b.y > WRECK.sea && partAt(t, w, w.tempo, b.x, b.y, b.z) === i + 1 && to !== undefined; }
  }
  return false;
}
describe("Wrackweg", () => {
  for (const section of [0, 1, 2, 3]) it(`Abschnitt ${section + 1}: jeder Sprung ist zu schaffen, egal wann man ankommt`, () => {
    const bad: string[] = [];
    for (let i = 0; i < WRECK_END; i++) {
      const waits = WRECK_PARTS[i].kind === "rotten" ? [0, 0.1, 0.2] : WRECK_PARTS[i].kind === "hatch" ? [0, 0.1, 0.2, 0.3, 0.5, 0.8, 1.1] : Array.from({ length: 45 }, (_, k) => k * 0.2);
      let good = 0, all = 0; for (let t0 = 100; t0 < 108; t0 += 0.9) {
        // on a hatch or a hook nobody stands who did not come from the part before: only moments at which it is closed count
        const w = harbourLevel(section).wreck!, a = poseAt(i, t0, w, w.tempo, pose()); if (!a.on && WRECK_PARTS[i].kind !== "bridge") continue; all++;
        if (waits.some((s) => hop(section, i, t0, s, true) || hop(section, i, t0, s, false))) good++;
      }
      const need = WRECK_PARTS[i].kind === "hatch" ? 0.4 : 1; if (good < all * need) bad.push(`${i} ${WRECK_PARTS[i].kind} -> ${WRECK_PARTS[i + 1].kind}: ${good}/${all}`);
    }
    expect(bad).toEqual([]);
  }, 60_000);
  it("Floß, Haken und Aufzug nehmen einen genau mit, auch wenn ein langsames Gerät Schritte auslässt", () => {
    const level = harbourLevel(3), w = level.wreck!; for (const i of [1, 3, 10, 11, 12]) {
      let t = 60; const a = poseAt(i, t, w, w.tempo, pose()), b = newBody(a.x + 0.3, a.y, a.z - 0.2); stepBody(level, b, { seq: 0, mx: 0, mz: 0, yaw: 0, run: false, jump: false, crouch: false }, mods(t), DT);
      for (let n = 1; n < 400; n++) { t += n % 7 ? DT : 0.25; stepBody(level, b, { seq: n, mx: 0, mz: 0, yaw: 0, run: false, jump: false, crouch: false }, mods(t), DT); const p = poseAt(i, t, w, w.tempo, pose()); expect(Math.abs(b.x - p.x - 0.3), `${i} x`).toBeLessThan(0.02); expect(Math.abs(b.y - p.y), `${i} y`).toBeLessThan(0.02); }
    }
  });
  it("ohne Fuß auf der Platte kommt niemand über die Lücke", () => {
    const level = harbourLevel(0), a = WRECK_PARTS[WRECK_END - 3], z = WRECK_PARTS[WRECK_END]; const b = newBody(a.x - 1.8, a.y, a.z); let t = 50;
    for (let n = 0; n < 200; n++) { t += DT; stepBody(level, b, { seq: n, mx: 0, mz: 1, yaw: -Math.PI / 2, run: true, jump: b.x > a.x + a.hx - 0.12, crouch: false }, mods(t), DT); if (b.y < 3) break; }
    expect(b.y).toBeLessThan(z.y - 0.5);
  });
  it("der Balken trifft, wer steht, und nicht, wer springt; Münzen hängen in Reichweite", () => {
    const d = WRECK_PARTS.find((p) => p.kind === "drum")!; let hits = 0, over = 0; for (let t = 0; t < 9; t += DT) { if (beamHits(t, 1, { x: d.x + 1, y: d.y, z: d.z })) hits++; if (beamHits(t, 1, { x: d.x + 1, y: d.y + 0.6, z: d.z })) over++; }
    expect(hits).toBeGreaterThan(0); expect(over).toBe(0);
    for (const c of WRECK_COINS) expect(Math.min(...WRECK_PARTS.map((p) => Math.hypot(Math.max(0, Math.abs(c.x - p.x) - p.hx - (p.go ?? 0)), Math.max(0, Math.abs(c.z - p.z) - p.hz)) + Math.max(0, c.y - p.y - 2.2)))).toBeLessThan(1.2);
  });
});
