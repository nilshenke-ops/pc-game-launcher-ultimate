import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { GROOMED, HAIR, readLocks, tintScalp, wearLocks } from "../client/locks";
const dir = resolve(__dirname, "../../../../public/hoehenrausch"), bytes = (n: string) => { const b = readFileSync(`${dir}/h_${n}.bin`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; };
describe("hair files", () => {
  for (const n of [...GROOMED, "bjoernbeard"]) it(`${n}: complete, on the head, light enough`, () => {
    const f = readLocks(bytes(n)), p = f.geo.attributes.position, ix = f.geo.index!; expect(Array.from(p.array).every(Number.isFinite)).toBe(true); let far = 0, top = 0; for (let i = 0; i < p.count; i++) far = Math.max(far, Math.hypot(p.getX(i), p.getY(i), p.getZ(i))); for (let i = 0; i < ix.count; i++) top = Math.max(top, ix.getX(i));
    expect(far).toBeLessThan(.6); expect(top).toBeLessThan(p.count); expect(ix.count / 3).toBeLessThan(30000); expect(f.roots.length).toBeGreaterThan(3000); expect(existsSync(`${dir}/h_${n}.webp`)).toBe(true); expect(statSync(`${dir}/h_${n}.webp`).size).toBeLessThan(3.2e6);
  });
  it("refuses a broken file", () => { expect(() => readLocks(new ArrayBuffer(64))).toThrow(); });
  it("has one layer on low quality, two above", () => { const f = { file: readLocks(bytes("lena")), map: new THREE.Texture() }; HAIR.share = .35; expect(wearLocks(f, new THREE.Bone()).group.children.length).toBe(1); HAIR.share = 1; const h = wearLocks(f, new THREE.Bone()); expect(h.group.children.length).toBe(2); expect(h.soft).toBeTruthy(); });
  it("tints the skin only where hair grows, with a soft edge", () => {
    const h = new THREE.Bone(); h.name = "Head"; const sk = new THREE.Skeleton([h]), g = new THREE.SphereGeometry(.1, 60, 40), n = g.attributes.position.count; g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : 1)), 4)); const m = new THREE.SkinnedMesh(g, new THREE.MeshBasicMaterial()); m.bind(sk, new THREE.Matrix4());
    const r: number[] = []; for (let i = 0; i < 6000; i++) { const y = 1 - (i / 6000) * .9, a = i * 2.39996, q = Math.sqrt(1 - y * y); r.push(Math.cos(a) * q * .1, y * .1, Math.sin(a) * q * .1); } tintScalp(m, new Float32Array(r)); const s = Array.from(g.attributes.aScalp.array); expect(Math.max(...s)).toBeGreaterThan(.7); expect(s.some((x) => x > .1 && x < .6)).toBe(true); expect(s.filter((x) => x === 0).length).toBeGreaterThan(n / 3);
  });
});
