// Renders the pictures for the buy menu, kill feed and inventory from the finished models.
// node icons.mjs <address of the running dev server> <web/public/nullpegel/icons>   (needs playwright and sharp)
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url), { chromium } = require("playwright"), sharp = (await import(process.env.SHARP ?? "sharp")).default;
const [url, out] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage(); p.on("pageerror", (e) => console.log(e.message)); await p.goto(`${url}/icon-512.png`);
const pics = await p.evaluate(async () => {
  const at = (f) => import(/* @vite-ignore */ `/src/games/nullpegel/${f}.ts`), A = await at("client/assets"), M = await at("client/models"), D = await at("sim/data");
  const T = await import("/node_modules/.vite/deps/three.js"), R = await import("/node_modules/.vite/deps/three_examples_jsm_environments_RoomEnvironment__js.js");
  await A.loadAssets(() => undefined); for (const n of A.LATER) while (!A.weaponReady(n)) await new Promise((r) => setTimeout(r, 50));
  const W = 768, H = 288, res = {}, r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.5; r.setClearColor(0, 0);
  const sc = new T.Scene(), pm = new T.PMREMGenerator(r); sc.environment = pm.fromScene(new R.RoomEnvironment(), 0.04).texture; const l = new T.DirectionalLight(0xfff2e0, 5); l.position.set(-4, 3, 1); sc.add(l);
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20), v = new T.Vector3();
  for (const id of [...Object.keys(D.WEAPONS), ...Object.keys(D.GRENADES)]) {
    const m = id in D.WEAPONS ? M.weaponModel(id) : M.nadeModel(id); sc.add(m); if (id === "zwilling") m.rotation.y = -0.42; // both pistols are to be seen
    m.updateMatrixWorld(true); const b3 = new T.Box3().setFromObject(m), c = b3.getCenter(new T.Vector3()); cam.position.set(c.x - 5, c.y + 0.5, c.z); cam.lookAt(c); cam.updateMatrixWorld();
    let hx = 0, hy = 0; m.traverse((o) => { if (!o.isMesh) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse); hx = Math.max(hx, Math.abs(v.x)); hy = Math.max(hy, Math.abs(v.y)); } });
    const hh = Math.max(hy, hx * H / W) * 1.05, hw = hh * W / H; cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix(); r.render(sc, cam); res[id] = r.domElement.toDataURL("image/png"); sc.remove(m);
  }
  return res;
});
for (const [id, d] of Object.entries(pics)) writeFileSync(`${out}/${id}.webp`, await sharp(Buffer.from(d.split(",")[1], "base64")).resize(384).webp({ quality: 84, alphaQuality: 90 }).toBuffer());
console.log(Object.keys(pics).length, "pictures"); await b.close();
