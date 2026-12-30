"""Mesh kit for HÖHENRAUSCH: numpy shapes, rock carving, ambient occlusion per vertex, export (models + collision).
Every model: metres, z up while building, origin = middle of the walkable top. Material name = texture|tint|metal|emissive."""
import bpy, numpy as np, json, os
from mathutils import Matrix
OUT = []; COL = {}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); OUT.clear()
class Rng(np.random.Generator):
    def __init__(s, seed): super().__init__(np.random.PCG64(seed))
_P = np.random.default_rng(3).permutation(4096)
def _h(i, j, k): return _P[(_P[(_P[i & 4095] + j) & 4095] + k) & 4095] / 4095.0
def vnoise(p):
    i = np.floor(p).astype(int); f = p - i; u = f * f * f * (f * (f * 6 - 15) + 10); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                r = r + _h(i[:, 0] + a, i[:, 1] + b, i[:, 2] + c) * (u[:, 0] if a else 1 - u[:, 0]) * (u[:, 1] if b else 1 - u[:, 1]) * (u[:, 2] if c else 1 - u[:, 2])
    return r * 2 - 1
def fbm(p, o=4, g=.5): return sum(vnoise(p * 2 ** k + 17.3 * k) * g ** k for k in range(o))
def ridge(p, o=4): return sum((1 - 2 * abs(vnoise(p * 2 ** k + 9.1 * k))) * .5 ** k for k in range(o))
# ---- raw shapes: (verts, faces)
def box(x, y, z, c=(0, 0, 0)):
    v = np.array([[a, b, d] for a in (-.5, .5) for b in (-.5, .5) for d in (-.5, .5)]) * [x, y, z] + c
    return v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
def lathe(prof, n=24, cap=True, ripple=None):
    v = []; f = []; m = len(prof)
    for i in range(n):
        a = 2 * np.pi * i / n; k = 1 + (ripple(a) if ripple else 0)
        for r, z in prof: v.append((np.cos(a) * r * k, np.sin(a) * r * k, z))
    for i in range(n):
        j = (i + 1) % n
        for q in range(m - 1): f.append((i * m + q, j * m + q, j * m + q + 1, i * m + q + 1))
    if cap:
        if prof[0][0] > 1e-4: f.append(tuple(i * m for i in range(n))[::-1])
        if prof[-1][0] > 1e-4: f.append(tuple(i * m + m - 1 for i in range(n)))
    return np.array(v, float), f
def tube(pts, r, n=10):
    pts = np.array(pts, float); r = np.broadcast_to(r, len(pts)); v = []; f = []; m = len(pts); up = np.array([0, 0, 1.]); u = None
    for i, p in enumerate(pts):
        t = pts[min(i + 1, m - 1)] - pts[max(i - 1, 0)]; t /= np.linalg.norm(t); s = np.cross(t, up if abs(t[2]) < .95 else [1, 0, 0]) if u is None else np.cross(t, u); s /= np.linalg.norm(s); u = np.cross(s, t)  # the frame is carried along: no twist in bends
        for k in range(n): a = 2 * np.pi * k / n; v.append(p + (s * np.cos(a) + u * np.sin(a)) * r[i])
    for i in range(m - 1):
        for k in range(n): f.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    f += [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]
    return np.array(v), f
def torus(R, r, n=40, m=14, sq=1): 
    v = []; f = []
    for i in range(n):
        for k in range(m): a, b = 2 * np.pi * i / n, 2 * np.pi * k / m; q = R + np.cos(b) * r; v.append((np.cos(a) * q, np.sin(a) * q, np.sin(b) * r * sq))
    for i in range(n):
        for k in range(m): f.append((i * m + k, ((i + 1) % n) * m + k, ((i + 1) % n) * m + (k + 1) % m, i * m + (k + 1) % m))
    return np.array(v), f
def mv(s, d=(0, 0, 0), rx=0, ry=0, rz=0, k=1):
    M = (Matrix.Rotation(rz, 3, 'Z') @ Matrix.Rotation(ry, 3, 'Y') @ Matrix.Rotation(rx, 3, 'X')); return np.asarray(s[0]) * k @ np.array(M).T + d, s[1]
# ---- blender objects
def obj(name, shape, mat, bevel=0, seg=2, smooth=True, sub=0):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, q)) for q in shape[0]], [], [tuple(int(x) for x in q) for q in shape[1]]); me.validate(); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    me.materials.append(bpy.data.materials.get(mat) or bpy.data.materials.new(mat))
    for t, kw in (("BEVEL", dict(width=bevel, segments=seg, limit_method="ANGLE", harden_normals=False)),) * (bevel > 0) + (("SUBSURF", dict(levels=sub)),) * (sub > 0):
        m = ob.modifiers.new(t, t)
        for k, x in kw.items(): setattr(m, k, x)
    apply(ob)
    if smooth: ob.data.shade_smooth()
    return ob
def apply(ob):
    if not ob.modifiers: return
    bpy.context.view_layer.update(); n = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); ob.modifiers.clear(); ob.data = n
def join(name, obs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    obs[0].name = name; return obs[0]
def outward(ob):
    import bmesh
    b = bmesh.new(); b.from_mesh(ob.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(ob.data); b.free()
def tris(ob): ob.data.calc_loop_triangles(); return len(ob.data.loop_triangles)
def decimate(ob, n):
    t = tris(ob)
    if t > n: m = ob.modifiers.new("d", "DECIMATE"); m.ratio = n / t; apply(ob)
    return ob
def co(ob): a = np.empty(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get("co", a); return a.reshape(-1, 3)
def setco(ob, a): ob.data.vertices.foreach_set("co", a.ravel()); ob.data.update()
def carve(name, size, seed, mat="BASE", cuts=16, rough=.12, top=.05, sub=5, n=2600, taper=0, flat=True, isle=False, tight=.72):
    """a boulder: ellipsoid cut by random planes, weathered with noise, with a walkable top"""
    r = Rng(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); ob = bpy.context.object; ob.data.materials.append(bpy.data.materials.get(mat) or bpy.data.materials.new(mat))
    p = co(ob); s = np.array(size) / 2; p = np.sign(p) * np.abs(p) ** (.62)  # boxier
    if isle:
        z = p[:, 2]; low = z < 0; k = np.where(low, (1 + z) ** .55 * .96 + .04, 1); p[:, 0] *= k; p[:, 1] *= k
    if taper: k = 1 + taper * (p[:, 2] - 1) * .5; p[:, 0] *= k; p[:, 1] *= k
    for _ in range(cuts):
        d = r.normal(size=3); d[2] = d[2] * .55 - (.15 if d[2] > 0 else 0); d /= np.linalg.norm(d); o = tight + r.random() * .4; q = p @ d; p -= np.outer(np.maximum(q - o, 0) * .92, d)
    q = p * s; L = float(min(size[0], size[1])); w = q / L * 2.1 + seed * 3.7
    dn = q / (np.linalg.norm(q, axis=1, keepdims=True) + 1e-6); amp = fbm(w, 5) * rough * L * .55 + ridge(w * 1.7 + 5, 4) * rough * L * .16
    st = np.sin((q[:, 2] + fbm(w * .5, 2) * .5 * L * .3) / L * 26) * .012 * L # layers of stone
    side = np.stack([dn[:, 0], dn[:, 1], dn[:, 2] * .35], 1); q = q + side * (amp + st)[:, None]
    if flat:
        t = s[2] * .8; e = np.hypot(q[:, 0] / s[0], q[:, 1] / s[1]); u = q[:, 2] > t - .35 * L * .2; lift = fbm(q * 1.3 + seed, 3) * top - np.clip(e - .62, 0, 1) ** 2 * .35 * min(L, 3)
        q[:, 2] = np.where(u, np.minimum(q[:, 2] * .04 + t * .96, t) + lift, q[:, 2]); q[:, 2] -= t
    setco(ob, q); ob.data.shade_smooth(); ob.name = name; return decimate(ob, n)
def ao(ob, dist=2.0, rays=40):
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    me = ob.data; me.calc_loop_triangles(); bv = BVHTree.FromObject(ob, bpy.context.evaluated_depsgraph_get()); r = Rng(1); D = r.normal(size=(rays, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True); D = [Vector(d) for d in D]
    nr = me.vertices; a = np.ones(len(nr))
    for i, v in enumerate(nr):
        n = v.normal; o = v.co + n * .02; h = 0; c = 0
        for d in D:
            k = d.dot(n); e = d if k > 0 else -d; k = abs(k); c += k; q = bv.ray_cast(o, e, dist)
            if q[0] is not None: h += k * (1 - q[3] / dist * .7)
        a[i] = 1 - h / c
    at = me.color_attributes.new("Color", "FLOAT_COLOR", "POINT"); at.data.foreach_set("color", np.repeat(np.clip(a, .08, 1)[:, None], 4, 1).ravel()); me.color_attributes.active_color = at; me.color_attributes.render_color_index = 0
def put(ob, col=160, colmesh=None, aod=2.0):
    """finish: collision net (own shape or the model itself, reduced), shading, list for export"""
    n = ob.name
    if col is not None:
        c = colmesh or ob.copy()
        if not colmesh: c.data = ob.data.copy(); bpy.context.collection.objects.link(c); decimate(c, col)
        c.data.calc_loop_triangles(); p = co(c); COL[n] = dict(v=[round(float(x), 3) for q in p for x in (q[0], q[2], -q[1])], i=[int(x) for t in c.data.loop_triangles for x in t.vertices]); bpy.data.objects.remove(c)
    ao(ob, aod, 40 if len(ob.data.vertices) < 6000 else 18); OUT.append(ob); return ob
def save(path):
    bpy.ops.object.select_all(action="DESELECT")
    for o in OUT: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, use_selection=True, export_format="GLB", export_yup=True, export_apply=False, export_texcoords=False, export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_animations=False, export_materials="EXPORT")
    j = path.replace(".glb", ".col.json"); json.dump(COL, open(j, "w"), separators=(",", ":")); print(os.path.basename(path), len(OUT), "models", sum(tris(o) for o in OUT), "tris")
