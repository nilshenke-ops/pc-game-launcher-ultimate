import * as THREE from "three";
import { expect, it } from "vitest";
import { Body, type Move } from "../player/body";
import { Kit } from "../render/kit";
import { COATS, figure, hipOf, Pilot, stance, type Doing, type PilotPose } from "../render/pilot";
import { put, world } from "./kit";
const base: Doing = { pose: "stand", speed: 0, walk: 0, ground: true, vy: 0, crouched: false, slide: 0, fwd: 1, t: 1, y: 0, dip: 0, lamp: false, swing: 0 };
const go: Move = { x: 0, y: 1, jump: false, jumpHit: false, sprint: false, crouch: false, crouchHit: false };
it("hat für jede Bewegung eine eigene Haltung", () => {
  const P: PilotPose[] = ["swim", "fly", "glide", "climb", "zip", "rope", "mantle"], l = [stance(base), stance({ ...base, speed: 5, walk: 0.4 }), stance({ ...base, speed: 8.4, walk: 0.7 }), stance({ ...base, crouched: true }), stance({ ...base, slide: 0.5 }), stance({ ...base, ground: false, vy: 5 }), stance({ ...base, ground: false, vy: -6 }), stance({ ...base, dip: 1 }), ...P.map((pose) => stance({ ...base, pose, speed: 3, ground: false }))];
  for (const a of l) for (const x of a) { expect(Number.isFinite(x)).toBe(true); expect(Math.abs(x)).toBeLessThan(3.2); } for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) expect(l[i].reduce((s, x, k) => s + Math.abs(x - l[j][k]), 0)).toBeGreaterThan(0.15);
});
it("steht beim Gehen mit der tieferen Sohle auf dem Boden", () => {
  const p = new Pilot(new THREE.Scene()), v = new THREE.Vector3(); for (let i = 0; i < 120; i++) { p.update(1 / 60, { x: 0, y: 3, z: 0 }, { ...base, speed: 5, walk: i / 12 }, 0, -5, 0, 0, false); p.root.updateMatrixWorld(true); let low = 9; p.root.traverse((o) => { if (o.name !== "shin") return; v.set(0, -0.475, 0).applyMatrix4(o.matrixWorld); low = Math.min(low, v.y); }); expect(low).toBeCloseTo(3, 1); } expect(hipOf(stance(base))).toBeGreaterThan(0.85); p.dispose();
});
it("baut Figur und Statue in allen Farben", () => { for (const o of [undefined, { c: "#ffffff" }]) { const k = new Kit(true); figure(k, o); expect(k.parts.length).toBeLessThanOrEqual(16); expect(k.P.every(Number.isFinite)).toBe(true); } const p = new Pilot(new THREE.Scene()); COATS.forEach((_, i) => p.dress(i)); p.dispose(); });
it("zieht sich an einer Kante hoch, aber nicht an einer hohen Wand", () => {
  for (const [n, up] of [[2, true], [4, false]] as const) { const s = world("frei"); for (let i = 0; i < n; i++) put(s, "fundament4", 40, 40, 0, { y: 9.5 + i }); const b = new Body(s); b.fly = false; let seen = false; b.on = (x) => { if (x === "mantle") seen = true; }; b.teleport(40, 46); for (let i = 0; i < 150; i++) b.update(1 / 60, { ...go, jump: true, jumpHit: i % 40 === 20 }, 0, 0); expect(seen).toBe(up); if (up) expect(b.p.y).toBeGreaterThanOrEqual(9.4); if (!up) expect(b.p.y).toBeLessThan(12); }
});
it("beschleunigt spürbar und federt nach einem Sprung ab", () => { const s = world("frei"), b = new Body(s); b.teleport(200, 200); b.fly = false; b.update(1 / 60, go, 0, 0); const v0 = b.speed; for (let i = 0; i < 60; i++) b.update(1 / 60, go, 0, 0); expect(v0).toBeLessThan(2); expect(b.speed).toBeGreaterThan(4.7); b.p.y += 4; b.ground = false; let dip = 0; for (let i = 0; i < 90; i++) { b.update(1 / 60, { ...go, y: 0 }, 0, 0); dip = Math.max(dip, b.dip); } expect(dip).toBeGreaterThan(0.3); expect(b.dip).toBe(0); });
