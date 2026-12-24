"""Surfaces, sky and props from Poly Haven files (CC0, see fetch.py), shrunk for the browser.
usage: python3 world.py <cache dir> <out dir> [tex|sky|props …]"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb import Glb, weld
C, OUT = sys.argv[1], sys.argv[2]; what = sys.argv[3:]; os.makedirs(OUT, exist_ok=True)
f32 = lambda im: np.asarray(im).astype(np.float32) / 255
u8 = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype("u1"))
def srcimg(n, k): p = f"{C}/tex/{n}_{k}"; return Image.open(p + (".jpg" if os.path.exists(p + ".jpg") else ".png"))

def surface(name, src, size=1024, gain=(1, 1, 1), sat=1., flat=0., q=80, ns=1.0):
    """<name>_c colour, <name>_n: R,G normal, B roughness. flat = share of the large blotches removed so tiling is not obvious"""
    c = f32(srcimg(src, "c").convert("RGB").resize((size, size), 3)); ao = f32(srcimg(src, "o").convert("RGB").resize((size, size), 3))
    if flat: b = np.pad(c, ((size // 2,) * 2, (size // 2,) * 2, (0, 0)), "wrap"); b = np.stack([f32(u8(b[..., i]).filter(ImageFilter.GaussianBlur(size / 9))) for i in range(3)], -1)[size // 2:-size // 2, size // 2:-size // 2]; c = c / np.maximum(b, .02) ** flat * c.mean((0, 1)) ** flat
    l = (c @ [.3, .59, .11])[..., None]; c = (l + (c - l) * sat) * gain * (.55 + .45 * ao[..., :1]); n = f32(srcimg(src, "n").convert("RGB").resize((size, size), 3))
    u8(c).save(f"{OUT}/{name}_c.webp", quality=q, method=6); nn = np.stack([.5 + (n[..., 0] - .5) * ns, .5 + (n[..., 1] - .5) * ns, ao[..., 1]], -1); u8(nn).save(f"{OUT}/{name}_n.webp", quality=q + 2, method=6)
    print(name, [os.path.getsize(f"{OUT}/{name}_{k}.webp") // 1024 for k in "cn"], "mean", np.round(c.mean((0, 1)), 2), flush=True)
if not what or "tex" in what:
    surface("plaster", "rough_plaster_broken", gain=(1.46, 1.58, 1.8), sat=.5, flat=.55)
    surface("plaster2", "plaster_stone_wall_01", gain=(1.32, 1.42, 1.6), sat=.8, flat=.3)
    surface("stone", "sandstone_blocks_05", gain=(1.04, 1, .92), flat=.3); surface("rubble", "old_stone_wall", gain=(1.45, 1.36, 1.2), flat=.3)
    surface("ashlar", "sandstone_blocks_08", 1024, gain=(1.05, 1.02, .95)); surface("cobble", "cobblestone_floor_08", gain=(.98, .89, .76), sat=.75, flat=.3)
    surface("gravel", "gravel_ground_01", gain=(1.2, 1.09, .92), sat=.85, flat=.5); surface("oldroad", "cobblestone_large_01", gain=(1.12, 1.02, .88), sat=.75, flat=.3)
    surface("roof", "clay_roof_tiles_02", gain=(.92, 1.1, 1.35), sat=.62); surface("planks", "weathered_planks", gain=(1.75, 1.55, 1.3)); surface("beams", "medieval_wood", 512, gain=(1.15, 1.0, .82))
    surface("cloth", "hessian_230", 512, gain=(1.25, 1.25, 1.3), sat=.4); surface("metal", "green_metal_rust", 1024, gain=(1.1, 1.1, 1.1), sat=.8)
if not what or "north" in what: # the lock village: brick, thatch, clinker, grass
    surface("brick", "medieval_red_brick", gain=(1.12, 1.1, 1.08), sat=.95, flat=.45); surface("brick2", "red_brick_03", gain=(1.15, 1.15, 1.15), sat=.85, flat=.3)
    surface("thatch", "thatch_roof_angled", gain=(1.9, 1.7, 1.42), flat=.4); surface("concrete", "concrete_wall_007", gain=(1.15, 1.15, 1.18), sat=.7, flat=.5)
    surface("klinker", "floor_klinkers_01", gain=(1., .98, 1.), sat=.62, flat=.45); surface("grass", "leafy_grass", gain=(.95, 1.12, .85), flat=.5)
if not what or "coast" in what: surface("sand", "coast_sand_01", gain=(1.5, 1.42, 1.3), sat=.8, flat=.75) # the dune island
if not what or "sky" in what:
    import cv2 # OpenCV reads .hdr
    for n, src in (("sky", "kloofendal_48d_partly_cloudy_puresky"), ("dusk", "kloppenheim_06_puresky")):
        h = cv2.imread(f"{C}/hdr/{src}.hdr", cv2.IMREAD_UNCHANGED)[..., ::-1].astype(np.float32); H, W = h.shape[:2]; L = h.sum(-1); y, x = np.unravel_index(np.argmax(cv2.GaussianBlur(L, (0, 0), 6)), L.shape)
        top = h[: int(H * .54)]; k = .5 / np.median(top.sum(-1) / 3); print(n, "sun u", x / W, "elevation", 90 - y / H * 180, "median", 1 / k)
        s = cv2.resize(top, (4096, int(4096 / W * top.shape[0])), interpolation=cv2.INTER_AREA) * k * .8
        if n == "dusk": l = s.mean(-1, keepdims=True); s = (1 - np.exp(-.72 * (l + (s - l) * 1.25))) * [1.12, .95, .80] # soft shoulder around the low sun, warmer
        s = np.clip(s, 0, 1) ** (1 / 2.2); u8(s).save(f"{OUT}/{n}.webp", quality=82, method=6); print(os.path.getsize(f"{OUT}/{n}.webp") // 1024, "KB", s.shape)
        e = cv2.resize(h, (256, 128), interpolation=cv2.INTER_AREA) * k; e[int(128 * .52):] = [.42, .34, .25]; m = e.max(-1, keepdims=True); e *= np.minimum(1, 6 / np.maximum(m, 1e-4)) # the sun itself is a light in the game
        cv2.imwrite(f"{OUT}/{n}_env.hdr", e[..., ::-1])
G = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)
def prop(name, src, pick, tris, size, scale=1., rot=0., alpha=None, fit=None, base=True):
    """pick(object name) keeps an object; tris = total budget; fit = (x,y,z) size in metres (game axes)"""
    import bpy, bmesh
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f"{C}/mod/{src}/{src}.gltf"); g = Glb(); by = {}
    obs = [o for o in bpy.data.objects if o.type == "MESH" and pick(o.name[len(src):])]; tot = 0
    for o in obs: # the import splits vertices at every seam; join them or the reduction tears the surface
        b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); b.to_mesh(o.data); b.free()
    for o in obs: o.data.calc_loop_triangles(); tot += len(o.data.loop_triangles)
    for o in obs:
        if tris < tot: m = o.modifiers.new("d", "DECIMATE"); m.ratio = max(tris / tot, .01); m.use_collapse_triangulate = True
        me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); M = np.array(o.matrix_world); nl, nt = len(me.loops), len(me.loop_triangles)
        co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", co); lv = np.empty(nl, int); me.loops.foreach_get("vertex_index", lv); lt = np.empty(nt * 3, int); me.loop_triangles.foreach_get("loops", lt); n = np.empty(nl * 3); me.corner_normals.foreach_get("vector", n); uv = np.empty(nl * 2); me.uv_layers[0].data.foreach_get("uv", uv); mi = np.empty(nt, int); me.loop_triangles.foreach_get("material_index", mi)
        P = (co.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]) @ G.T; N = n.reshape(-1, 3) @ np.linalg.inv(M[:3, :3]) @ G.T; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
        for k, mt in enumerate(o.data.materials):
            t = lt.reshape(-1, 3)[mi == k].ravel()
            if len(t): by.setdefault(mt.name, []).append((P[lv[t]], N[t], uv.reshape(-1, 2)[t] * [1, -1] + [0, 1]))
    A = np.concatenate([p[0] for l in by.values() for p in l]); a = np.radians(rot); R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); A = A @ R.T; lo, hi = A.min(0), A.max(0); c = (lo + hi) / 2; c[1] = lo[1] if base else c[1]; s = np.array(fit) / (hi - lo) if fit else np.ones(3) * scale
    pr = []; n3 = 0
    for mt, l in by.items():
        P, N, U = (np.concatenate([p[i] for p in l]) for i in range(3)); P = (P @ R.T - c) * s; N = N @ R.T / s; N /= np.linalg.norm(N, axis=1, keepdims=True); P, N, U, I = weld(P, N, U); n3 += len(I); d = f"{C}/mod/{src}/textures"; key = mt.replace(src, ""); F = sorted(os.listdir(d))
        def im(k, sz, mode="RGB"):
            c_ = [f for f in F if k in f and (key == "" or key in f)] or [f for f in F if k in f]; best = min(c_, key=len) if c_ else None
            return None if not best else Image.open(f"{d}/{best}").convert(mode).resize((sz, sz), 3)
        dc = im("diff", size); al = im("_alpha", size, "L") if alpha else None
        if al is not None: dc = dc.convert("RGBA"); dc.putalpha(al)
        orm = im("arm", size // 2); ro = im("rough", size // 2, "L")
        if orm is None and ro is not None: me_ = im("metal", size // 2, "L"); orm = Image.merge("RGB", [Image.new("L", ro.size, 255), ro, me_ or Image.new("L", ro.size, 0)])
        pr.append(g.prim(P, N, U, I, g.mat(mt, dc, im("nor", size), orm, metal=1., alpha=.45 if al is not None else None, double=al is not None)))
    g.node(name, None, mesh=g.mesh(pr)); g.save(f"{OUT}/{name}.glb"); print(name, os.path.getsize(f"{OUT}/{name}.glb") // 1024, "KB", n3, "tris", np.round((hi - lo) * s, 2), list(by), flush=True)
if not what or "props" in what:
    every = lambda n: True
    prop("cask", "wine_barrel_01", every, 2600, 1024, fit=(.96, 1.1, .96)); prop("drum", "Barrel_01", every, 1100, 512, fit=(.72, 1.1, .72)); prop("chest", "wooden_crate_01", every, 1500, 512); prop("mil", "old_military_crate", lambda n: n.endswith("_a") and "cloth" not in n, 1500, 512)
    prop("gate", "large_castle_door", every, 3200, 1024); prop("lantern", "street_lamp_02", lambda n: "glass" not in n, 3200, 512, base=False); prop("pot", "planter_pot_clay", every, 420, 256, scale=1.5); prop("bucket", "wooden_bucket_01", every, 700, 256);
    prop("ship", "dutch_ship_medium", every, 30000, 1024)
if not what or "ivy" in what:
    import bpy
    from PIL import ImageDraw
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f"{C}/mod/shrub_01/shrub_01.gltf"); me = next(o for o in bpy.data.objects if o.type == "MESH").data; me.calc_loop_triangles()
    uv = np.empty(len(me.loops) * 2); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); lt = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get("loops", lt); T = np.unique(np.round(uv[lt.reshape(-1, 3)].reshape(-1, 6) * 2048), axis=0)
    m = Image.new("L", (2048, 2048)); d = ImageDraw.Draw(m)
    for t in T: d.polygon([(t[0], 2048 - t[1]), (t[2], 2048 - t[3]), (t[4], 2048 - t[5])], fill=255)
    a = Image.open(f"{C}/mod/shrub_01/textures/shrub_01_diff_2k.jpg").convert("RGB"); a.putalpha(m); LV = [a.crop([int(v * 2048 / 610) for v in b]) for b in ((268, 8, 420, 230), (118, 250, 290, 480), (435, 235, 568, 440), (450, 75, 540, 215), (180, 140, 225, 215))]
    r = np.random.default_rng(5); im = Image.new("RGBA", (512, 512))
    for i in range(95):
        l = LV[r.integers(5)]; w = int(r.uniform(62, 104)); l = l.resize((w, w * l.height // l.width), 3); br = r.uniform(.55, 1.05); q = np.asarray(l).astype(np.float32); q[..., :3] *= np.array([.8, .92, .7]) * br * (.55 + .5 * i / 95); l = Image.fromarray(np.clip(q, 0, 255).astype("u1")).rotate(180 + r.normal(0, 38), 3, True)
        an, ra = r.uniform(0, 6.28), 185 * r.random() ** .6; im.alpha_composite(l, (int(np.clip(256 + np.cos(an) * ra - l.width / 2, 0, 511 - l.width)), int(np.clip(256 + np.sin(an) * ra - l.height / 2, 0, 511 - l.height))))
    q = np.asarray(im).astype(np.float32); s_ = q[..., 3:] / 255; rgb = q[..., :3] * s_ + np.array([38, 58, 22]) * (1 - s_); Image.fromarray(np.concatenate([rgb, q[..., 3:]], -1).astype("u1")).save(f"{OUT}/ivy.webp", quality=84, method=6); print("ivy", os.path.getsize(f"{OUT}/ivy.webp") // 1024)
