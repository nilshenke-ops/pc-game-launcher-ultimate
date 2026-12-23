// Shrinks the finished models and pictures for the web: node pack.mjs <in> <out> [half]
// "half" writes pictures with half the edge length: the set for phones and tablets (public/nullpegel/s).
// needs: npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp (in any folder outside the repo)
// Positions stay floats on a 1/8192 m grid (no node transforms change, the game merges raw geometry), normals and UVs are quantized.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshoptCompression } from "@gltf-transform/extensions";
import { dedup, prune, quantize, reorder } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import { copyFileSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import sharp from "sharp";
const [src, dst, half] = process.argv.slice(2); mkdirSync(dst, { recursive: true });
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
const webp = async (b, quality) => {
  let im = sharp(b); if (half) { const { width } = await im.metadata(); if (width > 256) im = im.resize(width / 2); }
  const o = await im.webp({ quality, effort: 6, smartSubsample: true }).toBuffer(); return half || o.length < b.length * 0.93 ? o : b;
};
let a = 0, z = 0;
for (const f of readdirSync(src)) {
  const from = `${src}/${f}`, to = `${dst}/${f}`; if (!statSync(from).isFile()) continue;
  if (f.endsWith(".glb")) {
    const d = await io.read(from), r = d.getRoot();
    for (const m of r.listMeshes()) for (const p of m.listPrimitives()) { const at = p.getAttribute("POSITION"), v = at.getArray(); for (let i = 0; i < v.length; i++) v[i] = Math.round(v[i] * 8192) / 8192; at.setArray(v); }
    const normal = new Set(r.listMaterials().map((m) => m.getNormalTexture()));
    for (const t of r.listTextures()) t.setImage(new Uint8Array(await webp(Buffer.from(t.getImage()), normal.has(t) ? 74 : /arms/.test(f) ? 74 : 80)));
    await d.transform(dedup(), prune({ keepLeaves: true, keepAttributes: true }), reorder({ encoder: MeshoptEncoder, target: "size" }), quantize({ pattern: /^(NORMAL|TANGENT|TEXCOORD_0|WEIGHTS_0)$/, quantizeNormal: 10, quantizeTexcoord: 14 }));
    d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
    await io.write(to, d);
  } else if (f.endsWith(".webp") && (half || f !== "ivy.webp")) writeFileSync(to, await webp(readFileSync(from), f.endsWith("_n.webp") ? 72 : f === "sky.webp" ? 88 : 76));
  else copyFileSync(from, to);
  a += statSync(from).size; z += statSync(to).size; console.log(f, statSync(from).size >> 10, "->", statSync(to).size >> 10, "KB");
}
console.log((a / 1e6).toFixed(1), "->", (z / 1e6).toFixed(1), "MB");
