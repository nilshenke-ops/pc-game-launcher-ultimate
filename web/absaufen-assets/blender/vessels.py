"""Everything that floats around the harbour: the rowing boat with its motor, the casino steamer and the flying fish.
Hulls are lofted from cross sections. Blender axes: the boat points to -Y (three.js +Z), the steamer to +X."""
import math
from common import *

P2 = math.pi / 2
def lerp(a, b, t): return a + (b - a) * t
def curve(pts, x):
    """Smooth line through (x, y) points."""
    if x <= pts[0][0]: return pts[0][1]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x <= x1:
            t = (x - x0) / (x1 - x0); return lerp(y0, y1, t * t * (3 - 2 * t) if len(pts) > 2 else t)
    return pts[-1][1]
def sheet(rows, color, mat="matte", flip=False):
    """A skin over rows of points; every row has the same number of points."""
    bm = bmesh.new(); v = [[bm.verts.new(p) for p in r] for r in rows]
    for a, b in zip(v, v[1:]):
        for i in range(len(a) - 1):
            q = (a[i], a[i + 1], b[i + 1], b[i])
            try: bm.faces.new(tuple(reversed(q)) if flip else q)
            except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    return mesh_obj("sheet", bm, color, mat)
def rail(points, w, h, color, mat="matte"):
    """A bar with a square section along the points."""
    rows = []
    for i, p in enumerate(points):
        a, b = Vector(points[max(0, i - 1)]), Vector(points[min(len(points) - 1, i + 1)]); d = (b - a); s = Vector((-d.y, d.x, 0)).normalized() * (w / 2); p = Vector(p)
        rows.append([p - s, p + s, p + s + Vector((0, 0, h)), p - s + Vector((0, 0, h)), p - s])
    return sheet(rows, color, mat, flip=True)

# ───────── the boat: 6.4 m long, the floor you walk on is 2.4 × 4.6 m at 0.05 ─────────
BEAM = [(-3.95, 0.03), (-3.4, 0.62), (-2.6, 1.18), (-1.2, 1.46), (0.6, 1.5), (2.45, 1.26)]
TOP = [(-3.95, 1.2), (-2.8, 0.92), (-1.0, 0.72), (1.0, 0.68), (2.45, 0.78)]
KEEL = [(-3.95, 0.35), (-3.3, -0.25), (-2.2, -0.5), (0.5, -0.55), (2.45, -0.42)]
def hull_at(y, k, inset=0.0):
    """Point on the outside: k = 0 at the keel, 1 at the edge."""
    b, t, z = curve(BEAM, y), curve(TOP, y), curve(KEEL, y); a = k * P2
    return max(0.0, b * math.sin(a) ** 0.62 - inset), lerp(z, t, (1 - math.cos(a)) ** 0.82) + inset * (1 - k) * 0.8
def boat():
    o = []; ys = [-3.95 + 6.4 * (i / 18) for i in range(19)]
    paint = ("cream", "cream", "coral", "coral", "coral", "cream")
    for s in (1, -1):
        for j, c in enumerate(paint):  # planks lap over each other
            k0, k1 = j / 6, (j + 1) / 6; rows = []
            for y in ys:
                (x0, z0), (x1, z1) = hull_at(y, k0), hull_at(y, k1); lap = 0.035 * min(1, x1 * 3)
                rows.append([(s * (x0 + lap), y, z0), (s * x1, y, z1), (s * max(0, x1 - 0.03), y, z1)] if j else [(0, y, z0), (s * x1, y, z1), (s * max(0, x1 - 0.03), y, z1)])
            o.append(sheet(rows, c, flip=s > 0))
        o.append(sheet([[(s * hull_at(y, k, 0.07)[0], y, hull_at(y, k, 0.07)[1]) for k in (0.3, 0.5, 0.7, 0.85, 1)] for y in ys[1:]], "wood3", flip=s < 0))
        edge = [(s * max(0.02, curve(BEAM, y) - 0.02), y, curve(TOP, y) - 0.02) for y in ys]
        o += [rail(edge, 0.17, 0.09, "wood"), rail([(x + s * 0.09, y, z - 0.09) for x, y, z in edge], 0.05, 0.06, "rope")]
        for y in (-2.5, -1.7, -0.9, -0.1, 0.7, 1.5, 2.2): # ribs
            o.append(rail([(s * hull_at(y, k, 0.1)[0], y + 0.001 * i, hull_at(y, k, 0.1)[1]) for i, k in enumerate((0.45, 0.6, 0.75, 0.9, 0.99))], 0.07, 0.05, "wood2"))
        for y in (-1.3, 0.75): # life rings on the outside, white and coral
            x, z = curve(BEAM, y) + 0.1, 0.32
            for i in range(8): o.append(ring(s * x, y, z, i))
        o += tube([(s * 1.2, -1.9, 0.5), (s * 1.24, 1.9, 0.5)], 0.03, "wood3", sides=6) + [box((0.05, 0.62, 0.17), (s * 1.24, 1.75, 0.5), "coral", bevel=0.02)] # oars
    # floor boards
    for i in range(7):
        x = -0.9 + i * 0.3; y0 = -2.72 if abs(x) < 0.4 else -2.3 if abs(x) < 0.8 else -1.7; y1 = 2.38 if abs(x) < 0.8 else 1.9; o.append(box((0.28, y1 - y0, 0.06), (x, (y1 + y0) / 2, 0.02), ("wood3", "sand", "wood3", "rope")[i % 4], bevel=0.012))
    o += [sheet([[(-w, -2.74 if k else -2.77, z), (w, -2.74 if k else -2.77, z)] for w, z in ((0.5, -0.12), (0.84, 0.15), (0.98, 0.5), (1.02, 0.84))], "wood", flip=k) for k in (True, False)]
    o += [sheet([[(-w, y, -0.03), (w, y, -0.03)] for y, w in ((-2.74, 0.6), (-1.7, 0.98), (0, 1.12), (1.9, 1.02), (2.4, 0.95))], "wood2", flip=k) for k in (True, False)]
    # transom with a low step, back bench, thwarts
    o += [box((2.44, 0.1, 0.95), (0, 2.42, 0.02), "coral", bevel=0.03), box((2.5, 0.18, 0.09), (0, 2.42, 0.5), "wood", bevel=0.03)]
    o += [box((2.75, 0.34, 0.07), (0, y, 0.42), "wood", bevel=0.025) for y in (1.45, 0.15, -1.15)] + [box((0.09, 0.26, 0.36), (x, y, 0.22), "wood2", bevel=0.02) for y in (1.45, 0.15, -1.15) for x in (-0.55, 0.55)]
    # small deck at the bow with rope, post and lantern
    deck = [(-3.72, 0.16), (-3.4, 0.5), (-3.0, 0.85), (-2.72, 1.02)]
    o += [sheet([[(-w, y, curve(TOP, y) - 0.06), (w, y, curve(TOP, y) - 0.06)] for y, w in deck], "wood3", flip=False), rail([(-1.02, -2.72, 0.76), (1.02, -2.72, 0.76)], 0.08, 0.1, "wood")]
    o += [torus(0.2 - i * 0.02, 0.045, (0.35, -3.02, 0.98 + i * 0.07), "rope", seg=16, sides=6) for i in range(3)]
    o += tube([(0, -3.35, 0.95), (0, -3.4, 1.9), (0, -3.62, 2.12), (0, -3.85, 2.05)], 0.035, "brass", "brass") + [cyl(0.02, 0.12, (0, -3.85, 1.98), "brass", "brass", sides=6), ball(0.13, (0, -3.85, 1.8), "glow", "glow"), lathe([(0.17, 0), (0.05, 0.12)], (0, -3.85, 1.9), "brass", "brass", sides=10), torus(0.13, 0.02, (0, -3.85, 1.8), "brass", "brass", seg=14, sides=5), cyl(0.1, 0.05, (0, -3.85, 1.66), "brass", "brass", sides=10)]
    # outboard motor beside the step
    m = 0.82; o += [box((0.3, 0.16, 0.42), (m, 2.48, 0.5), "steel", bevel=0.04), lathe([(0.17, 0), (0.25, 0.08), (0.26, 0.34), (0.2, 0.48), (0.05, 0.54)], (m, 2.66, 0.62), "cream", sides=14), torus(0.262, 0.028, (m, 2.66, 0.8), "coral", seg=18, sides=6), cyl(0.07, 1.25, (m, 2.6, 0.02), "steel", sides=10), box((0.06, 0.4, 0.12), (m, 2.64, -0.56), "steel", bevel=0.03)]
    return o + tube([(m, 2.6, 0.95), (m - 0.05, 1.95, 1.0)], 0.028, "ink") + [cyl(0.045, 0.24, (m - 0.06, 1.88, 1.0), "coral", sides=10, rot=(P2, 0, 0))]
def ring(x, y, z, i):
    bm = bmesh.new(); R0, r, rows = 0.24, 0.07, []
    for a in (math.pi / 4 * i, math.pi / 4 * (i + 0.5), math.pi / 4 * (i + 1)):
        rows.append([bm.verts.new((x + r * math.sin(b), y + (R0 + r * math.cos(b)) * math.cos(a), z + (R0 + r * math.cos(b)) * math.sin(a))) for b in (math.pi / 4 * j for j in range(8))])
    for a, b in zip(rows, rows[1:]):
        for j in range(8): bm.faces.new((a[j], a[(j + 1) % 8], b[(j + 1) % 8], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj("ring", bm, "white" if i % 2 else "coral")

# ───────── the casino steamer, 50 m, water at 0 ─────────
SB = [(-25, 0.5), (-23.5, 2.3), (-19, 3.7), (-8, 4.1), (8, 4.1), (16, 3.3), (22, 1.5), (25, 0.04)]
ST = [(-25, 6.0), (-16, 4.8), (0, 4.4), (14, 5.0), (25, 7.4)]
def side(x, z):
    """Half width of the hull at height z; the bow leans forward, the stern hangs over."""
    t = curve(ST, x); u = max(0, min(1, (z + 1.6) / (t + 1.6))); w = curve(SB, x - (1 - u) * (-3.4 if x > 0 else 0) * (max(0, abs(x) - 9) / 16))
    return w * (0.86 + 0.14 * u)
def oval(L, W, h, x, z, color, mat="matte", n=8):
    """A house with round ends."""
    bm = bmesh.new(); r = W / 2; pts = [(x + L / 2 - r + r * math.cos(a), r * math.sin(a)) for a in (-P2 + math.pi * i / n for i in range(n + 1))] + [(x - L / 2 + r - r * math.cos(a), -r * math.sin(a)) for a in (-P2 + math.pi * i / n for i in range(n + 1))]
    lo, hi = [bm.verts.new((px, py, z)) for px, py in pts], [bm.verts.new((px, py, z + h)) for px, py in pts]; m = len(pts)
    for i in range(m): bm.faces.new((lo[i], lo[(i + 1) % m], hi[(i + 1) % m], hi[i]))
    bm.faces.new(hi); bm.faces.new(list(reversed(lo)))
    return mesh_obj("oval", bm, color, mat)
def fence(L, W, x, z, step=1.5):
    """Railing on the side that faces the harbour, and around the ends."""
    r = W / 2; line = [(x - L / 2 + 0.2, 0, z)] + [(x - L / 2 + r - r * math.cos(a), r * math.sin(a), z) for a in (0.5, 1.0)] + [(x - L / 2 + r + (L - W) * i / 2, r, z) for i in range(3)] + [(x + L / 2 - r + r * math.cos(a), r * math.sin(a), z) for a in (1.0, 0.5)] + [(x + L / 2 - 0.2, 0, z)]
    o = [rail([(a, b, c + h) for a, b, c in line], 0.07, 0.07, c2) for h, c2 in ((0.85, "wood"), (0.45, "white"))]
    return o + [box((0.06, 0.06, 0.85), (x - L / 2 + r + (L - W) * i / max(1, round((L - W) / step)), r, z + 0.42), "white", bevel=0) for i in range(max(1, round((L - W) / step)) + 1)]
def steamer():
    navy = hex_rgb("#1B4B5C"); o = []; xs = [-25 + 50 * i / 40 for i in range(41)]
    lean = lambda x, z: x + max(0, x - 12) / 13 * (z - 5) * 0.28 + min(0, x + 14) / 11 * (z - 5) * 0.12
    def band(z0, z1, c, mat="matte", out=0.0, top=False):
        for s in (1, -1):
            rows = []
            for x in xs:
                t = curve(ST, x); a, b = (z0, z1) if not top else (t + z0, t + z1); a, b = min(a, t), (b if top else min(b, t)); zz = [lerp(a, b, i / 3) for i in range(4)]
                rows.append([(lean(x, z), s * (side(x, z) + out), z) for z in zz])
            o.append(sheet(rows, c, mat, flip=s > 0))
    band(-1.6, 0.35, "coral"); band(0.35, 0.62, "cream", out=0.03); band(0.62, 9, navy); band(-0.55, -0.35, "brass", "brass", 0.05, True); band(-0.02, 0.5, "white", out=0.02, top=True)
    o.append(sheet([[(lean(x, curve(ST, x)), -side(x, 9), curve(ST, x) - 0.02), (lean(x, curve(ST, x)), side(x, 9), curve(ST, x) - 0.02)] for x in xs], "wood3", flip=True))
    for k in (True, False): o.append(sheet([[(lean(-25, z), -side(-25, z) - 0.02, z), (lean(-25, z), side(-25, z) + 0.02, z)] for z in (-1.6, 0.6, 3, 6.5)], navy, flip=k))
    # portholes on the harbour side (+Y)
    for z, step, r in ((1.65, 1.55, 0.22), (3.05, 1.55, 0.26)):
        x = -19.5
        while x < 18.5:
            if not (-3.4 < x < 0.4 and z < 2.5):
                y = side(x, z); yaw = math.atan2(side(x + 0.4, z) - side(x - 0.4, z), 0.8)
                o += [cyl(r + 0.1, 0.1, (lean(x, z), y + 0.01, z), "brass", "brass", sides=12, rot=(P2, 0, yaw), bevel=0), cyl(r, 0.14, (lean(x, z), y + 0.03, z), "glow", "glow", sides=12, rot=(P2, 0, yaw), bevel=0)]
            x += step
    # houses
    for L, W, h, x, z, n in ((33, 7.0, 2.3, -1.5, 4.5, 24), (25, 6.0, 2.1, -2.0, 7.0, 18), (15, 5.0, 1.9, -0.5, 9.3, 10)):
        o += [oval(L, W, h, x, z, "white"), oval(L + 0.9, W + 0.9, 0.16, x, z + h, "wood3"), oval(L + 1.0, W + 1.0, 0.1, x, z + h - 0.09, "coral")] + fence(L + 0.7, W + 0.7, x, z + h + 0.16)
        for i in range(n):
            wx = x + (i - (n - 1) / 2) * (L - W) / (n - 1); arch = z < 5
            o += [box((0.78, 0.08, 1.35 if arch else 1.0), (wx, W / 2 + 0.01, z + 1.12), "brass", "brass", bevel=0), box((0.6, 0.12, 1.15 if arch else 0.8), (wx, W / 2 + 0.03, z + 1.12), "glow", "glow", bevel=0)]
    # bridge with wings
    o += [box((2.8, 7.6, 0.18), (8.2, 0, 9.3), "wood3", bevel=0.04), oval(3.6, 4.4, 1.7, 8.0, 9.35, "white"), oval(4.2, 5.0, 0.16, 8.0, 11.05, "coral")] + [box((0.5, 0.1, 0.75), (7.0 + i * 0.62, 2.2, 10.35), "glow", "glow", bevel=0) for i in range(3)] + [box((0.1, 0.5, 0.75), (9.72, -0.9 + i * 0.6, 10.35), "glow", "glow", bevel=0) for i in range(4)]
    # three leaning funnels
    for x in (-8.2, -3.0, 2.2):
        tilt = (0, -0.13, 0); at = lambda k: (x - math.sin(0.13) * k, 0, 9.2 + math.cos(0.13) * k)
        o += [lathe([(1.18, 0), (1.12, 0.5), (1.05, 4.0)], at(0), "coral", sides=20, rot=tilt), lathe([(1.09, 0), (1.09, 0.8)], at(2.5), "cream", sides=20, rot=tilt), lathe([(1.12, 0), (1.12, 0.9), (0.8, 0.92), (0.8, 0.5)], at(3.9), "ink", sides=20, rot=tilt), torus(1.12, 0.07, at(3.9), "brass", "brass", seg=20, sides=6, rot=tilt)]
    # the casino wheel in lights, between bridge and funnels
    wx, wz = 5.2, 13.6
    o += tube([(wx - 1.3, 1.0, 11.1), (wx, 1.0, wz), (wx + 1.3, 1.0, 11.1)], 0.1, "brass", "brass")
    bm = [bmesh.new() for _ in range(2)]
    for i in range(16):
        a, b = i * math.pi / 8, (i + 1) * math.pi / 8; q = bm[i % 2]; q.faces.new([q.verts.new(p) for p in ((wx, 1.32, wz), (wx + 1.95 * math.cos(b), 1.32, wz + 1.95 * math.sin(b)), (wx + 1.95 * math.cos(a), 1.32, wz + 1.95 * math.sin(a)))])
    for q, c in zip(bm, ("coral", "ink")):
        bmesh.ops.recalc_face_normals(q, faces=q.faces)
        for f in q.faces:
            if f.normal.y < 0: f.normal_flip()
        o.append(mesh_obj("wedge", q, c))
    o += [cyl(2.12, 0.3, (wx, 1.14, wz), "gold", "brass", sides=32, rot=(P2, 0, 0), bevel=0.05), cyl(0.7, 0.2, (wx, 1.36, wz), "gold", "brass", sides=20, rot=(P2, 0, 0)), ball(0.3, (wx, 1.5, wz), "glow", "glow")] + [ball(0.13, (wx + 2.12 * math.cos(a), 1.34, wz + 2.12 * math.sin(a)), "glow", "glow", sub=1) for a in (i * math.pi / 10 for i in range(20))]
    # lifeboats
    for i in range(5):
        x = -11 + i * 3.6
        o += [ball(1, (x, 3.75, 8.0), "cream", sub=2, scale=(1.35, 0.5, 0.42)), ball(1, (x, 3.75, 8.16), "coral", sub=2, scale=(1.3, 0.46, 0.3))] + [t for sx in (-0.95, 0.95) for t in tube([(x + sx, 3.1, 7.3), (x + sx, 3.15, 8.9), (x + sx, 3.75, 9.1)], 0.05, "brass", "brass", sides=5)]
    # masts and strings of lights
    tops = [(-21.5, 13.0), (14.5, 15.5)]; ends = [(-24.6, 6.6)] + tops + [(25.6, 8.4)]
    for x, t in tops: o += [cyl(0.13, t - 5, (x, 0, (t + 5) / 2), "wood", sides=8, r2=0.07, bevel=0), box((0.1, 2.6, 0.1), (x, 0, t - 1.6), "wood", bevel=0)]
    for (x0, z0), (x1, z1) in zip(ends, ends[1:]):
        n = max(8, int(abs(x1 - x0) / 1.05)); drop = 1.6 if n > 20 else 0.8
        lift = 2.7 if n > 20 else 0
        pts = [(lerp(x0, x1, i / n), 0.2, lerp(z0, z1, i / n) - drop * math.sin(math.pi * i / n) + lift * math.sin(math.pi * i / n)) for i in range(n + 1)]
        o += [cyl(0.025, (Vector(b) - Vector(a)).length, (Vector(a) + Vector(b)) / 2, "ink", sides=3, bevel=0, rot=(0, math.atan2(b[0] - a[0], b[2] - a[2]), 0)) for a, b in zip(pts, pts[1:])] + [ball(0.13, (x, y, z - 0.12), ("glow", "coral", "glow", "gold")[i % 4], "glow", sub=1) for i, (x, y, z) in enumerate(pts)]
    # open door at the water with awning and landing stage: this is where the boat is heading
    d = -1.5; y = side(d, 1.5)
    o += [box((3.0, 0.3, 2.6), (d, y - 0.02, 1.65), "brass", "brass", bevel=0.05), box((2.5, 0.34, 2.2), (d, y + 0.01, 1.6), "glow", "glow", bevel=0.02), box((4.4, 2.0, 0.22), (d, y + 1.0, 0.36), "wood3", bevel=0.05), box((4.5, 0.12, 0.3), (d, y + 2.0, 0.34), "coral", bevel=0.04)]
    o += [box((0.62, 1.5, 0.08), (d - 1.55 + i * 0.62, y + 0.72, 3.05), "cream" if i % 2 else "coral", bevel=0, rot=(-0.38, 0, 0)) for i in range(6)] + [cyl(0.05, 1.0, (d + sx * 2.05, y + 1.85, 0.95), "brass", "brass", sides=8) for sx in (1, -1)] + [ball(0.15, (d + sx * 2.05, y + 1.85, 1.55), "glow", "glow") for sx in (1, -1)]
    anchor = 18.6; o += [box((0.14, 0.12, 1.2), (anchor + 0.2, side(anchor, 4) + 0.08, 4.0), "brass", "brass", bevel=0.03), box((0.8, 0.12, 0.16), (anchor + 0.2, side(anchor, 4) + 0.08, 3.5), "brass", "brass", bevel=0.03, rot=(0, 0, -0.35))]
    return o

def flying_fish():  # half a metre, swims to -Y
    o = [ball(1, (0, 0, 0), hex_rgb("#5FB9C4"), sub=3, scale=(0.09, 0.27, 0.1)), ball(1, (0, -0.02, -0.03), "white", sub=2, scale=(0.08, 0.24, 0.085))]
    for s in (1, -1):
        o += [ball(0.03, (s * 0.07, -0.18, 0.03), "white", sub=2), ball(0.016, (s * 0.092, -0.195, 0.034), "ink", sub=1)]
        o += [sheet([[(s * 0.07, -0.1 + 0.02 * i, 0.03 + (0.012 if k == (s < 0) else 0)), (s * (0.38 - 0.07 * i), 0.02 + 0.085 * i, 0.12 - 0.012 * i + (0.012 if k == (s < 0) else 0))] for i in range(4)], "coral", flip=k) for k in (True, False)]
    tail = [(0, 0.24, 0.0), (0, 0.44, 0.15), (0, 0.36, 0.01), (0, 0.46, -0.17)]
    for k in (True, False):
        bm = bmesh.new(); v = [bm.verts.new((0.008 if k else -0.008, *p[1:])) for p in tail]
        for q in ((0, 1, 2), (0, 2, 3)): bm.faces.new([v[i] for i in (q if k else reversed(q))])
        o.append(mesh_obj("tail", bm, "coral"))
    return o + [sheet([[(0.008 if k else -0.008, a, b) for a, b in r] for r in (((-0.02, 0.09), (0.02, 0.19)), ((0.12, 0.08), (0.16, 0.12)))], "coral", flip=k) for k in (True, False)]
