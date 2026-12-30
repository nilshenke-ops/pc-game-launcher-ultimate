// Loose things lie on the floor, on tables and on rides: never in them, however they are thrown.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { proc } from "../client/engine/kit";
import { layDown } from "../client/engine/things";
import { hallY, HARBOUR } from "../shared/level";
import { groundAt } from "../shared/movement";
import { CAROUSEL, ridePose } from "../shared/rides";
import { LITTER, thingOf } from "../shared/things";
import type { Prop } from "../server/base";
import { setup } from "./helpers";

type Inner = { props: Prop[]; now: number; level: import("../shared/level").Level; prop(k: string, x: number, y: number, z: number): Prop };
/** How deep a thing sticks in a wall, a counter or the floor. */
const deep = (r: Inner, o: Prop) => {
  const foot = o.y - 0.2, R = thingOf(o.kind).r - 0.02, bad: string[] = [], g = groundAt(r.level, o.x, o.z, foot + 0.1);
  if (foot < g - 0.03) bad.push(`${o.kind} im Boden ${(g - foot).toFixed(2)}`);
  for (const w of r.level.walls) if (!w.off && o.x > w.x0 - R && o.x < w.x1 + R && o.z > w.z0 - R && o.z < w.z1 + R && o.y > w.y0 && foot < w.y1 - 0.13) bad.push(`${o.kind} in ${[w.x0, w.x1, w.z0, w.z1, w.y0, w.y1].map((v) => v.toFixed(1)).join()} bei ${[o.x, o.y, o.z].map((v) => v.toFixed(2)).join()}`);
  return bad;
};
const KINDS = [...new Set(LITTER.flat()), "glass", "soda", "helm_ball"];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
describe("Lose Dinge", () => {
  it("in allen vier Hallen liegt zu Beginn alles frei und fest, und wild geworfen bleibt nichts stecken", () => {
    const bad = new Set<string>();
    for (const round of [1, 4, 7, 10]) {
      const g = setup(1); g.toHarbour({ minutes: 8 }); const r = g.room as unknown as Inner & { toHarbour(n: number): void; briefing(): void }; r.toHarbour(round); r.briefing(); g.run(8); const start = r.props.map((o) => ({ o, x: o.x, z: o.z })); g.run(3);
      for (const { o, x, z } of start) { for (const b of deep(r, o)) bad.add(`Runde ${round} Anfang: ${b}`); if (Math.hypot(o.x - x, o.z - z) > 0.6 && !r.level.push?.length) bad.add(`Runde ${round}: ${o.kind} ist gewandert`); }
      const y = hallY(r.level.halls - 1); expect(g.room.state.phase).toBe("round"); r.props.length = 0;
      for (let i = 0; i < 60; i++) { const o = r.prop(KINDS[i % KINDS.length], (rnd() - 0.5) * 34, y + 1 + rnd() * 2, (rnd() - 0.5) * 24); o.vx = (rnd() - 0.5) * 26; o.vz = (rnd() - 0.5) * 26; o.vy = rnd() * 5; r.props.push(o); }
      g.run(14); for (const o of r.props) for (const b of deep(r, o)) bad.add(`Runde ${round} geworfen: ${b}`);
    }
    expect([...bad]).toEqual([]);
  }, 60_000);
  it("in der ganzen Stadt auch nicht", () => {
    const g = setup(1); g.toHarbour({}); const r = g.room as unknown as Inner, bad: string[] = []; r.props.length = 0;
    for (let i = 0; i < 150; i++) { const o = r.prop(KINDS[i % KINDS.length], (rnd() - 0.5) * 84, 1 + rnd() * 3, HARBOUR.north + 2 + rnd() * 100); o.vx = (rnd() - 0.5) * 26; o.vz = (rnd() - 0.5) * 26; r.props.push(o); }
    g.run(16); for (const o of r.props) if (o.z < 19) bad.push(...deep(r, o)); expect(bad).toEqual([]);
  }, 60_000);
  it("Karussell, Riesenrad und Turm nehmen einen Ball mit, statt durch ihn hindurchzufahren", () => {
    const g = setup(1); g.toHarbour({}); const r = g.room as unknown as Inner; r.props.length = 0; const pose = { x: 0, y: 0, z: 0, on: true };
    const on = [0, 8, 9].map((i) => { const p = ridePose(i, r.now, pose), o = r.prop("crate", p.x + 0.2, p.y + 0.25, p.z + 0.2); if (i === 8) o.x += 1; r.props.push(o); return [i, o] as const; }), c = r.prop("crate", CAROUSEL.x + 3, CAROUSEL.y + 0.2, CAROUSEL.z); r.props.push(c);
    for (let n = 0; n < 300; n++) { g.run(0.1); for (const [i, o] of on) { const p = ridePose(i, r.now, pose); expect(Math.abs(o.y - 0.2 - p.y), `Fahrt ${i} nach ${n}`).toBeLessThan(0.1); expect(Math.abs(o.z - p.z)).toBeLessThan(0.4); } }
    expect(Math.hypot(c.x - CAROUSEL.x, c.z - CAROUSEL.z)).toBeLessThan(CAROUSEL.r); expect(c.y).toBeCloseTo(CAROUSEL.y + 0.2, 1);
  }, 30_000);
  it("gezeichnet reicht nichts unter den Boden, auch nicht im Rollen", () => {
    const ball = new THREE.SphereGeometry(0.33, 24, 16).translate(0, 0.3, 0), low = (m: THREE.Mesh) => { m.updateMatrixWorld(); const v = new THREE.Vector3(), p = m.geometry.getAttribute("position"); let y = 9; for (let i = 0; i < p.count; i++) y = Math.min(y, v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).y); return y; };
    for (const [kind, geo] of [["ball", ball], ["die", proc("die", 0)], ["tophat", proc("tophat", 0)], ["cushion", proc("cushion", 0)]] as const) {
      const m = new THREE.Mesh(geo); let x = 0, z = 0; for (let i = 0; i < 200; i++) { const dx = Math.sin(i * 0.3) * 0.09, dz = Math.cos(i * 0.17) * 0.07; x += dx; z += dz; layDown(m, kind, x, 2, z, dx, dz, 1 / 60); expect(low(m), kind).toBeGreaterThan(1.985); expect(low(m), kind).toBeLessThan(2.1); /* the corners of the die are rounded */ }
      for (let i = 0; i < 90; i++) layDown(m, kind, x, 2, z, 0, 0, 1 / 60); expect(low(m), kind).toBeGreaterThan(1.985); expect(low(m)).toBeLessThan(2.03);
    }
  });
});
