// Whatever looks solid in the town is solid: the drawn shapes are compared with the walls, cell by cell.
// New buildings: `BAKE=1 npx vitest run src/absaufen/tests/solid.test.ts` writes shared/solid-town.ts anew.
import { LAND_STILLS } from "../client/engine/lands";
import { WORLD } from "../shared/lands";
import { WOOD_STILLS } from "../client/engine/explore";
import { SPORT_STILLS } from "../client/engine/sport";
import { readFileSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { STILLS } from "../client/engine/fair";
import { proc, PROCS } from "../client/engine/kit";
import { CITY_HOUSES } from "../shared/city";
import { harbourLevel, HOUSES, type Box } from "../shared/level";
import { TOWN_SOLID } from "../shared/solid-town";

const C = 0.2, NAMES = Object.keys(PROCS).filter((n) => /^(c_|ci_|l_|q_|fair_staff)/.test(n) && !/garland|q_ground|q_cheer|q_fame/.test(n));
interface Cell { i: number; j: number; top: number }
/** All cells of the ground plan where something stands between knee and chest. */
async function drawn(): Promise<Map<string, Cell>> {
  const all = new Map<string, Cell>(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  // the models from Blender, where the game puts them
  const load = async (n: string) => { const file = readFileSync(new URL(`../../../absaufen-assets/models/${n}.glb`, import.meta.url)), g = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer, ""); g.scene.updateMatrixWorld(true); return g.scene.children; }, models = [...await load("park"), ...await load("inside"), ...await load("sport"), ...await load("wood"), ...await load("lands")];
  const shapes: { p: THREE.BufferAttribute; ix: THREE.BufferAttribute }[] = NAMES.map((n) => { const g = proc(n, 0); return { p: g.getAttribute("position") as THREE.BufferAttribute, ix: g.index! }; });
  for (const q of [...STILLS.flatMap((s) => s.parts), ...SPORT_STILLS.flatMap((s) => s.parts), ...LAND_STILLS.flatMap((s) => s.parts), ...WOOD_STILLS.flatMap((s) => s.parts).filter((p) => !p.y), ...[...HOUSES, ...CITY_HOUSES].map((h) => ({ name: `i_${h.id}`, x: 0, z: 0, rot: 0, size: 1 }))]) { const node = models.find((o) => o.userData.name === q.name || o.name === q.name); if (!node) throw new Error(q.name); const m = new THREE.Matrix4().makeRotationY(q.rot ?? 0).scale(new THREE.Vector3().setScalar(q.size ?? 1)).setPosition(q.x, 0, q.z); node.traverse((o) => { const g = (o as THREE.Mesh).geometry; if (!g) return; const from = g.getAttribute("position"), to = new Float32Array(from.count * 3), v = new THREE.Vector3(); for (let i = 0; i < from.count; i++) v.fromBufferAttribute(from, i).applyMatrix4(o.matrixWorld).applyMatrix4(m).toArray(to, i * 3); shapes.push({ p: new THREE.BufferAttribute(to, 3), ix: g.index! }); }); }
  for (const { p, ix } of shapes) {
    for (let t = 0; t < ix.count; t += 3) {
      a.fromBufferAttribute(p, ix.getX(t)); b.fromBufferAttribute(p, ix.getX(t + 1)); c.fromBufferAttribute(p, ix.getX(t + 2)); if (Math.max(a.y, b.y, c.y) < 0.55 || Math.min(a.y, b.y, c.y) > 1.35) continue;
      const k = Math.min(400, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / 0.12));
      for (let u = 0; u <= k; u++) for (let v = 0; v <= k - u; v++) { const s = u / k, w = v / k, q = 1 - s - w, y = a.y * q + b.y * s + c.y * w; if (y < 0.55 || y > 1.35) continue; const i = Math.floor((a.x * q + b.x * s + c.x * w) / C), j = Math.floor((a.z * q + b.z * s + c.z * w) / C), key = `${i},${j}`, e = all.get(key); if (e) e.top = Math.max(e.top, y); else all.set(key, { i, j, top: y }); }
    }
  }
  return all;
}
/** Those of them that nobody is kept away from. A body is 0.35 m thick: what sticks out less from a wall cannot be reached. */
function open(cells: Map<string, Cell>, walls: Box[]): Cell[] {
  const l = harbourLevel(0), near = (b: { x0: number; x1: number; z0: number; z1: number }, x: number, z: number, r: number) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r;
  const solid = walls.filter((w) => w.y0 < 1.3 && w.y1 > 0.5), ramps = l.ramps, decks = l.platforms.filter((q) => q.y > 0.3 && q.y < 1.6);
  return [...cells.values()].filter((e) => { const x = (e.i + 0.5) * C, z = (e.j + 0.5) * C; return Math.abs(x) < WORLD.x - 0.35 && z > WORLD.north + 0.35 && z < WORLD.south - 0.3 && !solid.some((w) => near(w, x, z, 0.26)) && !ramps.some((r) => near(r, x, z, 0.3)) && !decks.some((q) => near(q, x, z, 0.2)); });
}
/** Single cells are splinters; the rest is put together to as few boxes as possible. */
function boxes(list: Cell[]): [number, number, number, number, number][] {
  const m = new Map(list.map((e) => [`${e.i},${e.j}`, e])), out: [number, number, number, number, number][] = [], at = (i: number, j: number) => m.get(`${i},${j}`);
  for (const e of [...m.values()].sort((a, b) => a.j - b.j || a.i - b.i)) {
    if (!at(e.i, e.j)) continue; let w = 1, h = 1; while (at(e.i + w, e.j)) w++;
    for (; ; h++) { let full = true; for (let q = 0; q < w; q++) if (!at(e.i + q, e.j + h)) full = false; if (!full) break; }
    for (let q = 0; q < w; q++) for (let r = 0; r < h; r++) m.delete(`${e.i + q},${e.j + r}`);
    out.push([e.i, e.i + w, e.j, e.j + h, 1.4].map((v, k) => (k < 4 ? Math.round(v * C * 10) / 10 : v)) as [number, number, number, number, number]);
  }
  return out;
}
describe("Feste Stadt", async () => {
  const cells = await drawn();
  if (process.env.BAKE) it("schreibt die Liste neu", () => {
    const own = new Set(TOWN_SOLID.map((b) => b.join())), walls = harbourLevel(0).walls.filter((w) => !(own.has([w.x0, w.x1, w.z0, w.z1, w.y1].join()))), l = boxes(open(cells, walls));
    writeFileSync(new URL("../shared/solid-town.ts", import.meta.url), `// Written by tests/solid.test.ts (BAKE=1): everything drawn in the town that has no wall of its own. x0, x1, z0, z1, height.\nexport const TOWN_SOLID: readonly (readonly [number, number, number, number, number])[] = [\n${l.map((b) => `  [${b.join(", ")}],`).join("\n")}\n];\n`);
  }, 120_000);
  it("durch nichts Festes kann man hindurchgehen", () => {
    const rest = open(cells, harbourLevel(0).walls); expect(rest.slice(0, 20).map((e) => `${(e.i * C).toFixed(1)}/${(e.j * C).toFixed(1)}`)).toEqual([]);
  }, 120_000);
});
