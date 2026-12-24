// Packs the finished models for the way over the line: absaufen-assets/models/*.glb → public/absaufen/models/*.bin.
// The files are gzip inside, because hosts do not compress .glb. Rooms that only appear in later sections become a file of their own,
// which the game fetches after the start (see client/engine/assets.ts).
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const from = new URL("./models/", import.meta.url), to = new URL("../public/absaufen/models/", import.meta.url);
/** Everything the lobby, the harbour, the first section and the captain's hall need. */
const START = /^(?!floor_)|^floor_(boiler_bar|dice_lounge|chest_cabin|palm_court|crab_dock|harbour|locker_room|captain_hall)$/;

/** The same GLB with only some of its models. */
function pick(glb, keep) {
  const n = glb.readUInt32LE(12), j = JSON.parse(glb.subarray(20, 20 + n).toString()), bin = glb.subarray(28 + n);
  const nodes = [], meshes = [], materials = [], accessors = [], views = [], chunks = []; let size = 0;
  const once = (list, seen, i, make) => { if (i === undefined) return undefined; if (!seen.has(i)) { const at = list.push(null) - 1; seen.set(i, at); list[at] = make(i); } return seen.get(i); };
  const N = new Map(), M = new Map(), T = new Map(), A = new Map(), V = new Map();
  const view = (i) => once(views, V, i, (k) => { const v = j.bufferViews[k], b = bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength), at = size, pad = (4 - (b.length % 4)) % 4; chunks.push(b, Buffer.alloc(pad)); size += b.length + pad; return { ...v, buffer: 0, byteOffset: at }; });
  const accessor = (i) => once(accessors, A, i, (k) => ({ ...j.accessors[k], bufferView: view(j.accessors[k].bufferView) }));
  const mesh = (i) => once(meshes, M, i, (k) => ({ ...j.meshes[k], primitives: j.meshes[k].primitives.map((p) => ({ ...p, attributes: Object.fromEntries(Object.entries(p.attributes).map(([a, x]) => [a, accessor(x)])), indices: accessor(p.indices), material: once(materials, T, p.material, (m) => j.materials[m]) })) }));
  const node = (i) => once(nodes, N, i, (k) => ({ ...j.nodes[k], mesh: mesh(j.nodes[k].mesh), children: j.nodes[k].children?.map(node) }));
  const roots = j.scenes[j.scene ?? 0].nodes.filter((i) => keep(j.nodes[i].name)).map(node);
  const text = Buffer.from(JSON.stringify({ ...j, scene: 0, scenes: [{ nodes: roots }], nodes, meshes, materials, accessors, bufferViews: views, buffers: [{ byteLength: size }] }));
  const json = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)]), head = Buffer.alloc(20), mid = Buffer.alloc(8);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + json.length + size, 8); head.writeUInt32LE(json.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  mid.writeUInt32LE(size, 0); mid.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([head, json, mid, ...chunks]);
}

for (const f of readdirSync(to)) if (f.endsWith(".bin")) rmSync(new URL(f, to));
const sizes = {}, put = (name, glb) => { const b = gzipSync(glb, { level: 9 }); sizes[name] = b.length; writeFileSync(new URL(name + ".bin", to), b); };
for (const f of readdirSync(from).sort()) {
  const glb = readFileSync(new URL(f, from)), name = f.replace(".glb", "");
  if (name === "rooms") { put("rooms", pick(glb, (n) => START.test(n))); put("rooms2", pick(glb, (n) => !START.test(n))); } else put(name, glb);
}
writeFileSync(new URL("../src/absaufen/client/engine/sizes.json", import.meta.url), JSON.stringify(sizes, null, 2) + "\n");
console.log(sizes, "together", Object.values(sizes).reduce((a, b) => a + b, 0));
