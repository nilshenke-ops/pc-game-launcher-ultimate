import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { HAIR } from "../client/hair";
import { growHair, grows } from "../client/scalp";
const bones = () => { const h = new THREE.Bone(), n = new THREE.Bone(); h.name = "Head"; n.name = "Neck"; h.position.y = 1.7; n.add(h); n.updateMatrixWorld(true); return new THREE.Skeleton([n, h]); };
function ball(r: number, cap: number, sk: THREE.Skeleton) { const g = new THREE.SphereGeometry(r, 60, 40, 0, Math.PI * 2, 0, cap); g.translate(0, 1.7, 0); const n = g.attributes.position.count; g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(new Uint16Array(n * 4).fill(1), 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : 1)), 4)); const m = new THREE.SkinnedMesh(g, new THREE.MeshBasicMaterial()); m.bind(sk, new THREE.Matrix4()); return m; }
describe("hair out of the skin", () => {
  for (const fig of ["lena", "jonas", "kenji", "sofia", "bjoern", "yuki"]) it(`${fig}: valid, close to the head, softly tinted scalp`, () => {
    HAIR.share = 1; const sk = bones(), skin = ball(.1, Math.PI, sk), g = growHair(fig, skin, ball(.101, 1.5, sk))!; expect(grows(fig)).toBe(true); expect(g).toBeTruthy(); const geo = (g.group.children[0] as THREE.Mesh).geometry;
    for (const k of ["position", "normal", "aT", "aFree"]) expect(Array.from(geo.attributes[k].array).every(Number.isFinite), k).toBe(true);
    const p = geo.attributes.position; let far = 0; for (let i = 0; i < p.count; i++) far = Math.max(far, Math.hypot(p.getX(i), p.getY(i), p.getZ(i))); expect(far).toBeLessThan(.5);
    const s = Array.from(skin.geometry.attributes.aScalp.array); expect(Math.max(...s)).toBeGreaterThan(.6); expect(s.some((x) => x > .1 && x < .6)).toBe(true); expect(s.filter((x) => x === 0).length).toBeGreaterThan(500);
  });
  it("leaves out the soft second layer on low quality", () => { HAIR.share = .35; const sk = bones(); expect(growHair("yuki", ball(.1, Math.PI, sk), ball(.101, 1.5, sk))!.group.children.length).toBe(1); HAIR.share = 1; });
  it("grows once per figure and shares the result", () => { const sk = bones(), skin = ball(.1, Math.PI, sk), mark = ball(.101, 1.5, sk), t0 = performance.now(), a = growHair("lena", skin, mark)!, t1 = performance.now(), b = growHair("lena", skin, mark)!, t2 = performance.now(), ga = (a.group.children[0] as THREE.Mesh).geometry, gb = (b.group.children[0] as THREE.Mesh).geometry; if (process.env.HAIR_TIME) console.log("grow ms", Math.round(t1 - t0), "again", Math.round(t2 - t1)); expect(gb.attributes.position).toBe(ga.attributes.position); expect(gb).not.toBe(ga); });
  it("knows which figures keep their modelled hair", () => { expect(grows("amara")).toBe(false); expect(grows("tunde")).toBe(false); });
});
