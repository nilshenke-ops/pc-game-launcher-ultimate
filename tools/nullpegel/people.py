"""Characters and first-person arms from the Microsoft Rocketbox avatars (MIT licence), re-dressed for the two sides.
usage: python3 people.py <rocketbox>/Assets/Avatars <out dir>
Bone chain of the game: hips › torso › head, armR0 › armR1 › handR …; "no rotation" means: standing, arms straight down."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb import Glb, weld
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
G = np.array([[-1, 0, 0], [0, 0, 1], [0, 1, 0]], float) # Blender (z up, faces -y) → game (y up, faces -z)
P02, M03, A05, A20 = "Professions/Police_Male_02", "Professions/Military_Male_03", "Adults/Male_Adult_05", "Adults/Male_Adult_20"
F02, M07, P04, W01, A04, A18 = "Professions/Military_Female_02", "Professions/Fire_Male_07", "Professions/Police_Male_04", "Professions/Wood_Male_01", "Adults/Male_Adult_04", "Adults/Male_Adult_18"

def load(a, _c={}):
    if a in _c: return _c[a]
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f"{SRC}/{a}/Export/{a.split('/')[1]}.fbx")
    ob = next(o for o in bpy.data.objects if o.type == "MESH"); arm = next(o for o in bpy.data.objects if o.type == "ARMATURE"); me = ob.data; me.calc_loop_triangles()
    W = np.array(ob.matrix_world); n = len(me.vertices); co = np.empty(n * 3); me.vertices.foreach_get("co", co); co = (co.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3]) @ G.T
    nl = len(me.loops); cn = np.empty(nl * 3); me.corner_normals.foreach_get("vector", cn); R = W[:3, :3] / np.linalg.norm(W[:3, 0]); cn = cn.reshape(-1, 3) @ R.T @ G.T
    uv = np.empty(nl * 2); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2) * [1, -1] + [0, 1]
    nt = len(me.loop_triangles); lt = np.empty(nt * 3, int); me.loop_triangles.foreach_get("loops", lt); lv = np.empty(nl, int); me.loops.foreach_get("vertex_index", lv); mi = np.empty(nt, int); me.loop_triangles.foreach_get("material_index", mi)
    names = [g.name.replace("Bip01 ", "") for g in ob.vertex_groups]; wt = np.zeros((n, len(names)))
    for v in me.vertices:
        for g in v.groups: wt[v.index, g.group] = g.weight
    wt /= wt.sum(1, keepdims=True); A = np.array(arm.matrix_world); B = {b.name.replace("Bip01 ", ""): (np.array(b.head_local) @ A[:3, :3].T + A[:3, 3]) @ G.T for b in arm.data.bones}
    if a in (F02, M07, P04, W01, A04, A18): k = 1.587 / B["Head"][1]; co = co * k; B = {n: v * k for n, v in B.items()} # everybody has the same eye height, as the hit zones have
    _c[a] = dict(co=co, cn=cn, uv=uv, tri=lt.reshape(-1, 3), lv=lv, mi=mi, mats=[m.name.split("_", 1)[1] for m in me.materials], names=names, wt=wt, B=B, dir=f"{SRC}/{a}/Textures"); return _c[a]

def nrm(v): return v / np.linalg.norm(v)
def frame(back, up): z = nrm(back); x = nrm(np.cross(up, z)); return np.stack([x, np.cross(z, x), z], 1) # columns = local axes; -z is forward
def minrot(a, b): a, b = nrm(a), nrm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def axrot(k, d): k = nrm(k); K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); r = np.radians(d); return np.eye(3) + np.sin(r) * K + (1 - np.cos(r)) * K @ K
def mat4(R, t): M = np.eye(4); M[:3, :3] = R; M[:3, 3] = t; return M

def hand_frame(B, s):
    """fingers point to -z, thumb side is up (+y)"""
    return frame(-(B[f"{s} Finger2"] - B[f"{s} Hand"]), B[f"{s} Finger1"] - B[f"{s} Finger4"])
# curl of the finger joints in degrees: thumb, index … little finger
GRIP = {"R": [(12, 18, 22), (22, 42, 30), (62, 78, 45), (66, 80, 45), (68, 82, 48)], "L": [(6, 8, 10), (30, 40, 26), (33, 44, 28), (36, 46, 30), (40, 48, 30)]}
def curl(d, co, cn_v, side, deg):
    """bend the fingers (forward kinematics on the original bones)"""
    B, F = d["B"], hand_frame(d["B"], side); co = co.copy(); X = np.zeros_like(co); Nn = np.zeros_like(cn_v); used = np.zeros(len(co)); sg = 1 if side == "R" else -1
    for f in range(5):
        M = np.eye(4); ax = F[:, 1] * sg if f else nrm(F[:, 1] * .35 - F[:, 2] * .9) * -sg
        for k in range(3):
            n = f"{side} Finger{f}" + ("" if k == 0 else str(k)); p = B[n]; R = axrot(ax, deg[f][k]); M = M @ mat4(np.eye(3), p) @ mat4(R, [0, 0, 0]) @ mat4(np.eye(3), -p)
            if n in d["names"]: w = d["wt"][:, d["names"].index(n)]; X += w[:, None] * (co @ M[:3, :3].T + M[:3, 3]); Nn += w[:, None] * (cn_v @ M[:3, :3].T); used += w
    return X + (1 - used)[:, None] * co, Nn + (1 - used)[:, None] * cn_v

JN = ["hips", "torso", "head", "armL0", "armL1", "handL", "armR0", "armR1", "hand", "legL0", "legL1", "footL", "legR0", "legR1", "footR"]
def weights(d):
    w = np.zeros((len(d["co"]), len(JN))); J = JN.index
    for i, n in enumerate(d["names"]):
        c = d["wt"][:, i]; s = n[0]
        if n == "Pelvis": w[:, J("hips")] += c
        elif n == "Spine": w[:, J("hips")] += c * .5; w[:, J("torso")] += c * .5
        elif n.startswith("Spine"): w[:, J("torso")] += c
        elif n == "Neck": w[:, J("torso")] += c * .5; w[:, J("head")] += c * .5
        elif "Clavicle" in n: w[:, J("torso")] += c * .85; w[:, J(f"arm{s}0")] += c * .15
        elif "UpperArm" in n: w[:, J(f"arm{s}0")] += c
        elif "Forearm" in n: w[:, J(f"arm{s}1")] += c
        elif "Hand" in n or "Finger" in n: w[:, J("hand" if s == "R" else "handL")] += c
        elif "Thigh" in n: w[:, J(f"leg{s}0")] += c
        elif "Calf" in n: w[:, J(f"leg{s}1")] += c
        elif "Foot" in n or "Toe" in n: w[:, J(f"foot{s}")] += c
        else: w[:, J("head")] += c
    return w
def rig(B):
    """joint positions (bind), parents and bind rotations"""
    H = B["Pelvis"]; T = B["Spine"]; p = {"hips": (None, H, np.eye(3)), "torso": ("hips", T, np.eye(3)), "head": ("torso", B["Neck"] * .4 + B["Head"] * .6, np.eye(3))}
    for s in "LR":
        a, b, c = B[f"{s} UpperArm"], B[f"{s} Forearm"], B[f"{s} Hand"]; p[f"arm{s}0"] = ("torso", a, minrot(np.array([0, -1., 0]), b - a)); p[f"arm{s}1"] = (f"arm{s}0", b, minrot(np.array([0, -1., 0]), c - b)); p["hand" if s == "R" else "handL"] = (f"arm{s}1", c, hand_frame(B, s))
        a, b, c = B[f"{s} Thigh"], B[f"{s} Calf"], B[f"{s} Foot"]; p[f"leg{s}0"] = ("hips", a, minrot(np.array([0, -1., 0]), b - a)); p[f"leg{s}1"] = (f"leg{s}0", b, minrot(np.array([0, -1., 0]), c - b)); p[f"foot{s}"] = (f"leg{s}1", c, np.eye(3))
    return p

# ---------- clothes ----------
def tex(d, name, kind, size): f = next(x for x in sorted(os.listdir(d["dir"])) if f"_{name}_{kind}" in x); return Image.open(f"{d['dir']}/{f}").convert("RGB"), size
def arr(im): return np.asarray(im).astype(np.float32) / 255
def skin(a): r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = ((r > g * 1.22) & (r > b * 1.35) & (r > .3) & (r - b > .13)).astype(np.float32); return np.asarray(Image.fromarray((m * 255).astype("u1")).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2)), np.float32) / 255
def dye(a, dark, light, lo=0., hi=1., keep=None, amt=1.):
    """re-colour cloth by brightness, keeps weave, folds and skin"""
    l = np.clip((a @ [.3, .59, .11] - lo) / (hi - lo), 0, 1)[..., None]; c = np.array(dark) / 255 * (1 - l) + np.array(light) / 255 * l; k = np.zeros(l.shape) if keep is None else keep[..., None]; return a * k + (a * (1 - amt) + c * amt) * (1 - k)
def stamp(a, box, dx, dy):
    """cover a label with cloth from next to it (soft edge)"""
    x0, y0, x1, y1 = box; m = np.zeros(a.shape[:2], np.float32); m[y0 + 8:y1 - 8, x0 + 8:x1 - 8] = 1; m = np.asarray(Image.fromarray((m * 255).astype("u1")).filter(ImageFilter.GaussianBlur(6)), np.float32)[..., None] / 255; return a * (1 - m) + np.roll(a, (-dy, -dx), (0, 1)) * m
def cloth_swat(a):
    for b in ((880, 525, 1165, 645), (800, 862, 995, 975)):
        x0, y0, x1, y1 = b; r = a[y0:y1, x0:x1]; r[:] = np.array([.115, .118, .12]) + (np.random.default_rng(1).random(r.shape[:2])[..., None] - .5) * .02
    return a
def body_d0(a): a = cloth_swat(a.copy()); k = skin(a); return dye(a, (16, 26, 31), (92, 122, 130), .03, .42, k)
def body_d1(a):
    a = a.copy(); a = stamp(a, (290, 990, 460, 1235), 175, -60); a = stamp(a, (1590, 1010, 1780, 1240), -190, -40); k = skin(a); return dye(a, (22, 38, 44), (142, 166, 168), .12, .86, k)
def gear_d(a): return dye(a, (18, 28, 32), (134, 156, 158), .06, .86)
def helm_d1(a): return dye(stamp(a, (1240, 1120, 1390, 1235), -220, -30), (20, 34, 40), (134, 158, 162), .08, .86)
def head_d0(a): return dye(a, (14, 20, 24), (84, 104, 112), .03, .42, skin(a))
def body_b0(a): # sand vest → rust red canvas, green sleeves → faded ochre-grey
    k = skin(a); hsvg = (a[..., 1] > a[..., 0] * 1.02).astype(np.float32); hsvg = np.asarray(Image.fromarray((hsvg * 255).astype("u1")).filter(ImageFilter.GaussianBlur(3)), np.float32) / 255; tan = ((a[..., 0] > .52) & (a[..., 0] > a[..., 2] * 1.25)).astype(np.float32); tan = np.asarray(Image.fromarray((tan * 255).astype("u1")).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(4)), np.float32) / 255; tan[1650:] = 0; k[:1650] = 0
    v = dye(a, (40, 19, 14), (150, 82, 62), .1, .92); g = dye(a, (30, 27, 22), (160, 146, 120), .02, .42); c = a * (1 - tan[..., None]) + v * tan[..., None]; c = c * (1 - hsvg[..., None]) + g * hsvg[..., None]; return a * k[..., None] + c * (1 - k[..., None])
def body_b1(a):
    k = skin(a); k[:, 640:1400] = 0; h = np.zeros(a.shape[:2], np.float32); h[:, 660:1390] = 1; h[850:1450, :660] = 1; h[850:1450, 1390:] = 1; h[1440:, :] = 0; h[1440:, 560:1480] = 1; h *= ((a[..., 0] > a[..., 2] * 1.12)); h = np.asarray(Image.fromarray((h * 255).astype("u1")).filter(ImageFilter.GaussianBlur(3)), np.float32)[..., None] / 255; v = dye(a, (34, 15, 11), (138, 72, 54), .05, .36); return a * k[..., None] + (a * (1 - h) + v * h) * (1 - k[..., None])
def gear_b(a): return dye(a, (24, 20, 14), (150, 128, 92), .06, .86)
def head_b0(a): return dye(a, (24, 15, 12), (112, 76, 60), .03, .42, skin(a))
def body_arm_b(a): a = stamp(stamp(a.copy(), (290, 990, 460, 1235), 175, -60), (1590, 1010, 1780, 1240), -190, -40); k = skin(a); return dye(a, (38, 20, 13), (176, 120, 84), .12, .86, k)
def soft(m, r=3): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype("u1")).filter(ImageFilter.GaussianBlur(r)), np.float32)[..., None] / 255
def box(a, *bs): m = np.zeros(a.shape[:2], np.float32); [m.__setitem__((slice(y0, y1), slice(x0, x1)), 1) for x0, y0, x1, y1 in bs]; return m
def body_d2(a): a = stamp(stamp(a.copy(), (270, 1050, 460, 1320), 180, -40), (1600, 1050, 1830, 1320), -190, -40); k = skin(a); return dye(a, (22, 38, 44), (142, 166, 168), .12, .86, k)
def helm_d2(a): return dye(a, (20, 34, 40), (134, 158, 162), .05, .9)
def body_d3(a): a = stamp(stamp(a.copy(), (230, 1040, 440, 1340), 180, 200), (1640, 1040, 1830, 1340), -200, 200); y = soft((a[..., 0] > a[..., 2] * 1.7) & (a[..., 0] > .45)); c = dye(a, (12, 34, 42), (168, 190, 190), .03, .85); return c * (1 - y) + dye(a, (60, 46, 14), (206, 170, 74), .1, .8) * y
def helm_d3(a): return dye(a, (12, 34, 42), (112, 168, 176), .05, .75)
def body_d4(a): a = stamp(stamp(a.copy(), (690, 1090, 960, 1240), 0, 230), (1080, 1050, 1290, 1240), 0, 230); a = stamp(stamp(a, (250, 880, 370, 1000), 0, 110), (1610, 880, 1760, 1000), 0, 110); k = skin(a); return dye(a, (16, 32, 38), (112, 150, 158), .02, .3, k)
def head_d4(a): m = soft(box(a, (1130, 1290, 2048, 2048)) * (a[..., 0] > a[..., 1] * 1.6)); return a * (1 - m) + dye(a, (14, 40, 48), (120, 178, 186), .02, .5) * m
def body_b2(a): k = skin(a); k[:1650] = 0; j = soft(box(a, (0, 0, 625, 905), (1430, 0, 2048, 905))); return dye(a, (52, 22, 15), (186, 100, 72), .12, .92, k) * (1 - j) + dye(a, (26, 23, 20), (122, 104, 82), .05, .75) * j
def head_b2(a): m = soft(box(a, (0, 0, 690, 440), (1310, 0, 2048, 440), (400, 1450, 2048, 2048)) * (a.sum(-1) > .5)); return a * (1 - m) + dye(a, (46, 18, 12), (170, 78, 54), .1, .85) * m
def body_b3(a): k = skin(a); k[:1660] = 0; j = soft(box(a, (0, 70, 590, 890), (1460, 70, 2048, 890))); return dye(a, (44, 24, 14), (182, 122, 78), .1, .72, k) * (1 - j) + dye(a, (22, 18, 16), (112, 84, 66), .02, .4) * j
def body_b4(a): k = skin(a); k[:1660] = 0; c = soft(a[..., 2] > a[..., 0] * 1.4); j = soft(box(a, (0, 0, 590, 885), (1460, 0, 2048, 885))); v = dye(a, (52, 18, 12), (176, 74, 48), .03, .42, k) * (1 - j) + dye(a, (26, 20, 17), (116, 92, 74), .03, .55) * j; return v * (1 - c) + dye(a, (70, 56, 38), (206, 180, 134), .1, .6) * c
def same(a): return a

def part(d, m, sel=None):
    """triangles of one material as corner arrays"""
    t = d["tri"][d["mi"] == d["mats"].index(m)]
    if sel is not None: t = t[sel(d["co"][d["lv"][t]].mean(1))]
    return t
def material(g, d, name, fn, cs, ns, rough, alpha=None, metal=0.):
    c, _ = tex(d, name, "color", 0); a = np.clip(fn(arr(c)), 0, 1)
    n, _ = tex(d, name, "normal", 0); r = cs * c.height // c.width if c.width != c.height else cs
    N = arr(n); sp = np.asarray(tex(d, name, "specular", 0)[0].convert("L").resize((cs // 2, r // 2)), np.float32) / 255
    orm = np.stack([np.ones_like(sp), np.clip(rough - sp * .55, .25, 1), np.full_like(sp, metal)], -1)
    return g.mat(name, Image.fromarray((a * 255).astype("u1")).resize((cs, r), 3), Image.fromarray((N * 255).astype("u1")).resize((ns, ns * r // cs), 3), Image.fromarray((orm * 255).astype("u1")))

def person(fn, base, parts, band=None):
    b = load(base); B = b["B"]; g = Glb(); R = rig(B); ids = {}
    for n in JN: par, pos, _ = R[n]; loc = pos - (R[par][1] if par else 0); loc = np.array([0, -np.linalg.norm(loc), 0]) if n[:-1] in ("foot",) or n in ("armL1", "armR1", "legL1", "legR1", "hand", "handL") else loc; ids[n] = g.node(n, ids[par] if par else None, translation=[float(x) for x in loc])
    ibm = np.stack([np.linalg.inv(mat4(R[n][2], R[n][1])) for n in JN]); sk = g.skin([ids[n] for n in JN], ibm); pr = []
    for src, name, dye_, cs, ns, rough, sel, off in parts:
        d = load(src); co = d["co"]; cv = np.zeros_like(co); np.add.at(cv, d["lv"], d["cn"]); cv /= np.linalg.norm(cv, axis=1, keepdims=True) + 1e-9
        X, Nv = curl(d, co, cv, "R", GRIP["R"]); X, Nv = curl(d, X, Nv, "L", GRIP["L"]); moved = np.linalg.norm(X - co, axis=1) > 1e-5
        w = weights(d); t = part(d, name, sel).ravel(); v = d["lv"][t]; P = X[v] + off; N = np.where(moved[v][:, None], Nv[v], d["cn"][t]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
        P, N, U, W, I = weld(P, N, d["uv"][t], w[v]); o = np.argsort(-W, 1)[:, :4]; q = np.take_along_axis(W, o, 1); q = (q / q.sum(1, keepdims=True) * 255).round(); q[:, 0] += 255 - q.sum(1)
        pr.append(g.prim(P, N, U, I, material(g, d, name, dye_, cs, ns, rough), o, q))
        if band and name == "head": # cloth headband with a knot, cut from the head surface
            na, ys = 56, np.linspace(band[0], band[1], 5); c0 = P[(P[:, 1] > band[0]) & (P[:, 1] < band[1])]; mx, mz = 0., (c0[:, 2].min() + c0[:, 2].max()) / 2; an = np.arctan2(P[:, 0] - mx, P[:, 2] - mz); rr = np.hypot(P[:, 0] - mx, P[:, 2] - mz); rad = np.zeros((5, na))
            for j, y in enumerate(ys):
                for i in range(na): q_ = np.abs((an - i / na * 2 * np.pi + np.pi) % (2 * np.pi) - np.pi) < .16; q_ &= np.abs(P[:, 1] - y) < .014; rad[j, i] = rr[q_].max() if q_.any() else np.nan
            rad = np.where(np.isnan(rad), np.nanmedian(rad), rad); rad = (np.roll(rad, 1, 1) + 2 * rad + np.roll(rad, -1, 1)) / 4 + np.array([.001, .004, .0045, .004, .001])[:, None]
            th = np.arange(na + 1) / na * 2 * np.pi; rad = np.concatenate([rad, rad[:, :1]], 1); V = np.stack([mx + np.sin(th) * rad, np.repeat(ys[:, None], na + 1, 1) + .006 * np.sin(th) * 0 - .008 * np.cos(th) * -1, mz + np.cos(th) * rad], -1).reshape(-1, 3); Vn = np.stack([np.sin(th) * np.ones((5, 1)), np.array([-.7, -.2, 0, .2, .7])[:, None] * np.ones(na + 1), np.cos(th) * np.ones((5, 1))], -1).reshape(-1, 3); Vn /= np.linalg.norm(Vn, axis=1, keepdims=True)
            u = np.stack([np.tile(th, 5) * 1.6, np.repeat(np.arange(5) / 4, na + 1) * .6], 1); q0 = (np.arange(4)[:, None] * (na + 1) + np.arange(na)).ravel(); F_ = np.concatenate([np.stack([q0, q0 + 1, q0 + na + 1], 1), np.stack([q0 + 1, q0 + na + 2, q0 + na + 1], 1)]); m = g.mat("band", factor=(.21, .045, .03, 1), rough=.95, double=True); jo = np.zeros((len(V), 4)); jo[:, 0] = JN.index("head"); we = np.zeros((len(V), 4)); we[:, 0] = 255; pr.append(g.prim(V, Vn, u, F_, m, jo, we))
    g.node("body", None, mesh=g.mesh(pr), skin=sk); g.save(f"{OUT}/{fn}.glb"); print(fn, os.path.getsize(f"{OUT}/{fn}.glb") // 1024, "KB", sum(g.j["accessors"][p["indices"]]["count"] for p in pr) // 3, "tris", flush=True)

def arms(fn, src, dye_):
    """first-person arms: forearm + hand around a grip. Origin = middle of the closed hand, -z forward."""
    d = load(src); B = d["B"]; co = d["co"]; cv = np.zeros_like(co); np.add.at(cv, d["lv"], d["cn"]); cv /= np.linalg.norm(cv, axis=1, keepdims=True); g = Glb(); m = material(g, d, "body", dye_, 2048, 1024, .92)
    for s in "RL":
        X, Nv = curl(d, co, cv, s, GRIP[s]); F = hand_frame(B, s); H = B[f"{s} Hand"]; w = weights(d); hw = w[:, JN.index("hand" if s == "R" else "handL")]; aw = w[:, JN.index(f"arm{s}1")]; uw = w[:, JN.index(f"arm{s}0")]
        sg = 1 if s == "R" else -1; Lh = (X - H) @ F; Nh = Nv @ F                              # hand frame
        E = nrm(H - B[f"{s} Forearm"]); up = F[:, 1] - E * (F[:, 1] @ E); A = frame(-E, up); La = (X - H) @ A; Na = Nv @ A # forearm frame (points forward too)
        T = axrot([1, 0, 0], 24 if s == "R" else 14) @ axrot([0, 1, 0], sg * (14 if s == "R" else 20)); La = La @ T.T; Na = Na @ T.T
        f = (hw / np.maximum(hw + aw + uw, 1e-6))[:, None]; f = f * f * (3 - 2 * f); X = Lh * f + La * (1 - f); N = Nh * f + Na * (1 - f); X -= np.array([-sg * .034, -.004, -.082])
        t = part(d, "body"); v = d["lv"][t]; t = t[((hw + aw + uw)[v] > .6).all(1) & (X[v][:, :, 2] < .62).all(1)].ravel(); v = d["lv"][t]; Nn = N[v] / np.linalg.norm(N[v], axis=1, keepdims=True)
        P, N2, U, I = weld(X[v], Nn, d["uv"][t]); g.node("right" if s == "R" else "left", None, mesh=g.mesh([g.prim(P, N2, U, I, m)]))
    g.save(f"{OUT}/{fn}.glb"); print(fn, os.path.getsize(f"{OUT}/{fn}.glb") // 1024, "KB", flush=True)

O = np.zeros(3); no_radio = lambda c: c[:, 0] > -9
person("d0", P02, [(P02, "body", body_d0, 1024, 1024, .95, None, O), (P02, "head", head_d0, 512, 512, .95, None, O), (P02, "helmet", body_d0, 512, 512, .7, None, O), (P02, "equipment", gear_d, 512, 512, .85, None, O)])
person("d1", M03, [(M03, "body", body_d1, 1024, 1024, .98, None, O), (M03, "head", same, 512, 512, .75, None, O), (M03, "helmet", helm_d1, 512, 512, .95, None, O), (M03, "equipment", gear_d, 512, 512, .95, None, O)])
person("b0", A05, [(A05, "body", body_b0, 1024, 1024, .98, None, O), (P02, "head", head_b0, 512, 512, .95, None, O), (M03, "equipment", gear_b, 512, 512, .95, None, np.array([0, 0, -.012]))])
person("b1", A20, [(A20, "body", body_b1, 1024, 1024, .98, None, O), (A20, "head", same, 512, 512, .75, None, O), (M03, "equipment", gear_b, 512, 512, .95, None, np.array([0, 0, -.004]))], band=(1.712, 1.748))
person("d2", F02, [(F02, "body", body_d2, 1024, 1024, .98, None, O), (F02, "head", same, 512, 512, .75, None, O), (F02, "helmet", helm_d2, 512, 512, .95, None, O), (F02, "equipment", gear_d, 512, 512, .95, None, O)])
person("d3", M07, [(M07, "body", body_d3, 1024, 1024, .9, None, O), (M07, "head", same, 512, 512, .75, None, O), (M07, "helmet", helm_d3, 512, 512, .6, None, O), (M07, "mask", same, 512, 512, .5, None, O)])
person("d4", P04, [(P04, "body", body_d4, 1024, 1024, .95, None, O), (P04, "head", head_d4, 512, 512, .8, None, O), (M03, "equipment", gear_d, 512, 512, .95, None, O)])
person("b2", W01, [(W01, "body", body_b2, 1024, 1024, .98, None, O), (W01, "head", head_b2, 512, 512, .8, None, O), (M03, "equipment", gear_b, 512, 512, .95, None, np.array([0, 0, -.008]))])
person("b3", A18, [(A18, "body", body_b3, 1024, 1024, .98, None, O), (A18, "head", same, 512, 512, .8, None, O), (M03, "equipment", gear_b, 512, 512, .95, None, np.array([0, 0, -.01]))])
person("b4", A04, [(A04, "body", body_b4, 1024, 1024, .95, None, O), (A04, "head", same, 512, 512, .8, None, O), (M03, "equipment", gear_b, 512, 512, .95, None, np.array([0, 0, -.008]))])
arms("arms_d", M03, body_d1); arms("arms_b", M03, body_arm_b)
