"""The Whispering Wood and the Gull Mountain behind the sports ground, and the things to find all over the map. Measures from wood.json."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "park.py")).read()
exec(_src.split("# ───────── big wheel")[0]); exec("def ribbon(" + _src.split("def ribbon(")[1].split("@prop")[0])
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "foliage.py")).read())
PAL.update({k: hex_rgb(v) for k, v in dict(oakb3="#5E3F2E", fir1="#1F4A37", fir2="#2F6B45", fir3="#5B9A56", lf1="#2C5A34", lf2="#4F8F3F", lf3="#9CCB5A", lg1="#1F5236", lg2="#3B7F45", lg3="#7DB857", la1="#8A3B22", la2="#D9762F", la3="#F7C24E", hg1="#1E4A2E", hg2="#387A3F", hg3="#77B554").items()})
J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "wood.json"))); W = J["WOOD"]
PAL.update({k: hex_rgb(v) for k, v in dict(moss="#4F7F45", moss2="#5F9150", moss3="#3F6B3C", hedge="#3D7A45", hedge2="#4B8C50", hedge3="#336B3D", way="#C9A775", edge="#8F7650", rock="#8D8A93", rock2="#A3A0A8", rock3="#77747F", rockw="#B7A995", snow="#F3F6FA", snow2="#DCE6F0", oakb="#7A5540", oakb2="#8E664B", oakl="#6FA24E", oakl2="#82B25A", oakl3="#5C8F47", gold="#E8A33A", autumn="#D98243", water="#4FA9B8", water2="#7CC6CF", cryst="#9BE7F2", cryst2="#C79BF0", ember="#FF8A3C", drag="#4FAE8C", drag2="#F2C879", drag3="#3B8C72", catt="#D98F4A", cattw="#F7E8D2", owl="#9A7250", owl2="#E9D3AE", cap="#E0503F", stem="#F6E7CF").items()})
R = random.Random
def w2(x, z, y=0): return Vector((x, -z, y))
def lump(c, r, col, seed=0, sub=2, flat_=0.25, sc=(1, 1, 1), mat="matte"): # a rock or a bush: a ball pushed in and out
    g = R(seed); o = ball(r, c, col, mat, scale=sc, sub=sub); me = o.data
    for v in me.vertices: n = v.co.normalized(); v.co *= 1 + (math.sin(n.x * 5.1 + seed) * math.cos(n.y * 4.3 + seed * 2) + math.sin(n.z * 6.2 + seed * 3)) * 0.5 * flat_ + g.uniform(-0.05, 0.05)
    return o
def shift(objs, x, y, turn=0, z=0, k=1):
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Scale(k, 4); objs = list(flat(objs)); bpy.context.view_layer.update()
    for o in objs: o.matrix_world = m @ o.matrix_world
    return objs
def up(o):
    if o.data.polygons and o.data.polygons[0].normal.z < 0: o.data.flip_normals()
    return o
def disc(x, z, r, c, h, n=32, e=(0.5, 1), wob=0, seed=1):
    g = R(seed); k = [1 + (math.sin(i * 1.7 + seed) + math.sin(i * 0.9)) * 0.5 * wob for i in range(n)]
    return up(raw([(x, -z, h)] + [(x + math.cos(TAU * i / n) * r * q * k[i], -z + math.sin(TAU * i / n) * r * q * k[i], h) for q in e for i in range(n)], [(0, i + 1, (i + 1) % n + 1) for i in range(n)] + [(a * n + i + 1, (a + 1) * n + i + 1, (a + 1) * n + (i + 1) % n + 1, a * n + (i + 1) % n + 1) for a in range(len(e) - 1) for i in range(n)], c))
def grass(x0, x1, z0, z1, step, tones, h=0.0, seed=3, mat="matte"):
    g = R(seed); nx, nz = round((x1 - x0) / step), round((z1 - z0) / step); o = raw([(x0 + (x1 - x0) * i / nx, -(z0 + (z1 - z0) * j / nz), h) for j in range(nz + 1) for i in range(nx + 1)], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)], tones[0], mat); up(o); col = o.data.color_attributes["Col"].data; t = [PAL[c] for c in tones]
    for f in o.data.polygons:
        c = g.choice(t)
        for li in f.loop_indices: col[li].color = (*c, 1)
    return o
def noise2(x, y, s=0):
    def h(i, j): q = math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return q - math.floor(q)
    i, j = math.floor(x), math.floor(y); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v
def meadow(x0, x1, z0, z1, step, tones, h=0.0, seed=3, hole=None, high=None):
    """Ground whose colours run into each other: two sizes of patches, mixed out of all tones."""
    nx, nz = max(1, round((x1 - x0) / step)), max(1, round((z1 - z0) / step)); T_ = [PAL[c] if isinstance(c, str) else c for c in tones]; pts = [(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz) for j in range(nz + 1) for i in range(nx + 1)]
    o = raw([(x, -z, h if high is None else high(x, z)) for x, z in pts], [f for j in range(nz) for i in range(nx) for a in [j * (nx + 1) + i] for f in [(a, a + 1, a + nx + 2, a + nx + 1)] if not (hole and hole(x0 + (x1 - x0) * (i + 0.5) / nx, z0 + (z1 - z0) * (j + 0.5) / nz))], tones[0], smooth_normals=False)
    if sum(p.normal.z for p in o.data.polygons) < 0: o.data.flip_normals()
    at = o.data.color_attributes["Col"].data
    for l in o.data.loops:
        v = o.data.vertices[l.vertex_index].co; n = max(0, min(0.999, (noise2(v.x / 11, v.y / 11, seed) * 0.6 + noise2(v.x / 3.7, v.y / 3.7, seed + 5) * 0.4 - 0.2) * 1.66)) * (len(T_) - 1); k = int(n); at[l.index].color = (*mixc(T_[k], T_[min(len(T_) - 1, k + 1)], n - k), 1)
    for p in o.data.polygons: p.use_smooth = high is not None
    return o
def tuft(x, z, seed, c="moss2", k=1): g = R(seed); return [raw([(x + a * 0.05 - 0.03, -z, 0.01), (x + a * 0.05 + 0.03, -z, 0.01), (x + a * 0.16 * k, -z + g.uniform(-0.1, 0.1), (0.2 + g.random() * 0.16) * k)], [(0, 1, 2), (2, 1, 0)], c, smooth_normals=False) for a in (-2, -1, 0, 1, 2)]
def fern(x, z, seed): g = R(seed); o = []; return [arc_leaf(x, z, TAU * i / 7 + g.random() * 0.5, 0.5 + g.random() * 0.25) for i in range(7)]
def arc_leaf(x, z, a, l, c="moss3"):
    p = [(0, 0.02, 0.05), (0.35 * l, 0.3 * l, 0.09), (0.75 * l, 0.36 * l, 0.07), (1.1 * l, 0.16 * l, 0.0)]; ca, sa = math.cos(a), math.sin(a); v = [q for d, h, w in p for q in ((x + ca * d - sa * w, -z + sa * d + ca * w, h), (x + ca * d + sa * w, -z + sa * d - ca * w, h))]
    return raw(v, [(0, 2, 3, 1), (2, 4, 5, 3), (4, 6, 7, 5), (1, 3, 2, 0), (3, 5, 4, 2), (5, 7, 6, 4)], c)
def toad(x, z, r, h, c="cap", seed=1): g = R(seed); return [lathe([(r * 0.34, 0), (r * 0.26, h * 0.45), (r * 0.3, h * 0.9)], (x, -z, 0), "stem", sides=10), lathe([(r * 0.28, 0), (r * 0.96, -0.03 * r), (r, 0.1 * r), (r * 0.82, 0.42 * r), (r * 0.45, 0.66 * r), (0, 0.74 * r)], (x, -z, h * 0.86), c, sides=16)] + [ball(r * (0.09 + 0.05 * g.random()), (x + math.cos(t) * r * q, -z + math.sin(t) * r * q, h * 0.86 + r * e), "w", sub=1, scale=(1, 1, 0.45)) for t, q, e in ((0.3, 0.62, 0.57), (1.7, 0.7, 0.5), (2.9, 0.58, 0.6), (4.2, 0.72, 0.48), (5.3, 0.6, 0.58), (0.9, 0.2, 0.73))]
def crown(c, r, cols, seed, n=6):
    g = R(seed); tones = ("la1", "la2", "la3") if cols[0] in ("gold", "autumn") else ("lg1", "lg2", "lg3") if cols[0] == "oakl3" else ("lf1", "lf2", "lf3")
    return foliage([(tuple(c), r)] + [((c[0] + math.cos(TAU * i / n) * r * 0.72, c[1] + math.sin(TAU * i / n) * r * 0.72, c[2] + g.uniform(-0.4, 0.3) * r), r * g.uniform(0.5, 0.66)) for i in range(n)], tones, 0.3 + r * 0.13, seed, 6.5)
def face2(x, y, z, r, s=0.05): return [ball(s, (x + k * r, y, z), "w", sub=2, scale=(1, 0.5, 1)) for k in (-1, 1)] + [ball(s * 0.5, (x + k * r, y - s * 0.42, z), "inky", sub=1, scale=(1, 0.5, 1)) for k in (-1, 1)]
def lantern(x, y, z): return [pipe([(x, y, z + 0.5), (x, y, z + 0.24)], 0.012, "inky", sides=4), lathe([(0.05, 0.24), (0.13, 0.17), (0.13, 0.14)], (x, y, z), "navy", sides=10), lathe([(0.08, -0.13), (0.11, 0), (0.09, 0.14)], (x, y, z), "glow", "glow", sides=10), cyl(0.11, 0.03, (x, y, z - 0.14), "navy", sides=10, bevel=0)]

# ───────── the wood ─────────
@prop
def w_ground():
    g = R(5); o = [meadow(-44, 44, -320, -221, 2.2, ("moss3", "moss", "moss2", "oakl"))]
    for i, l in enumerate(J["WOOD_WAYS"]):
        p = [(a, b) for a, b in l]; q = 2.6 if i == 0 else 2.0; o += [ribbon(p, q + 0.45, "edge", 0.012 + i * 0.001), ribbon(p, q, "way", 0.024 + i * 0.001)]
    s = W["stones"]; o += [disc(s["x"], s["z"], 6.3, "edge", 0.02), disc(s["x"], s["z"], 6.0, "way", 0.034), disc(W["fire"]["x"], W["fire"]["z"], 3.7, "way", 0.034, wob=0.1), disc(29, -277, 2.6, "way", 0.034, wob=0.1), disc(W["owl"]["x"], W["owl"]["z"], 1.5, "way", 0.03, wob=0.1)]
    def near(x, z): return any(math.hypot(a + (c - a) * t - x, b + (d - b) * t - z) < 1.7 for l in J["WOOD_WAYS"] for (a, b), (c, d) in zip(l, l[1:]) for t in [max(0, min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / max(0.01, (c - a) ** 2 + (d - b) ** 2)))]) or math.hypot(x - s["x"], z - s["z"]) < 6.3 or -37 < x < -17 and -260 < z < -240 or 24 < x < 34 and -293 < z < -278 or math.hypot(x - W["pond"]["x"], z - W["pond"]["z"]) < 6.6 or math.hypot(x - W["fire"]["x"], z - W["fire"]["z"]) < 3.8
    o.append(blades(2000, -42, 42, -319, -223, 7, near))
    for i in range(150):
        x, z = g.uniform(-41, 41), g.uniform(-318, -224); k = i % 5; o += tuft(x, z, i, ("moss2", "oakl", "moss3")[i % 3], 1.2) if k < 2 else fern(x, z, i) if k == 2 else [ball(0.05, (x + g.uniform(-0.3, 0.3), -z + g.uniform(-0.3, 0.3), 0.1 + g.random() * 0.1), ("w", "pink2", "lila", "sun")[i % 4], sub=1) for _ in range(5)] + tuft(x, z, i, "moss2") if k == 3 else [m for q in range(3) for m in (lathe([(0.03, 0), (0.026, 0.14 + 0.05 * q)], (x + q * 0.22, -z - (q % 2) * 0.2, 0), "stem", sides=6), lathe([(0.03, 0), (0.1 + 0.04 * q, 0), (0.07 + 0.03 * q, 0.06), (0, 0.08 + 0.02 * q)], (x + q * 0.22, -z - (q % 2) * 0.2, 0.13 + 0.05 * q), ("cap", "gold", "lila")[i % 3], sides=8))]
    return o
def oak(kind, far=False):
    tones = [("lf1", "lf2", "lf3"), ("lg1", "lg2", "lg3"), ("la1", "la2", "la3")][kind]; g = R(kind + 11)
    balls = [((0, 0, 4.25), 1.45)] + [((math.cos(TAU * i / 6 + kind) * 1.25, math.sin(TAU * i / 6 + kind) * 1.25, 3.95 + g.uniform(-0.35, 0.35)), g.uniform(0.82, 1.08)) for i in range(6)] + [((math.cos(i * 2.1 + kind) * 0.62, math.sin(i * 2.1 + kind) * 0.62, 5.25 + 0.2 * i), 0.95 - i * 0.08) for i in range(3)]
    tr = [(0, 0, -0.1), (0.06, 0, 1.0), (-0.07, 0.05, 2.1), (0.06, 0, 3.5)]
    if far: return [pipe(tr, 0.36, "oakb", sides=6, r2=0.2)] + foliage(balls[:1] + [(c, r * 1.05) for c, r in balls[1:7:2] + balls[7:8]], tones, 0.5, kind, far=True)
    o = barked(tr, 0.36, 0.2, seed=kind) + [pipe([(0, 0, 0.55), (math.cos(t) * 0.34, math.sin(t) * 0.34, 0.2), (math.cos(t) * 0.85, math.sin(t) * 0.85, -0.06)], 0.17, "oakb", sides=7, r2=0.05) for t in (0.3, 1.5, 2.9, 4.1, 5.3)]
    o += [pipe([(0, 0, z), (math.cos(t) * 0.6, math.sin(t) * 0.6, z + 0.6), (math.cos(t) * 1.25, math.sin(t) * 1.25, z + 1.45)], 0.14, "oakb", sides=7, r2=0.05) for t, z in ((0.8, 2.1), (2.8, 2.35), (4.9, 1.95))]
    o += foliage(balls, tones, 0.5, kind * 7 + 3, 6.2)
    return o + ([torus(0.2, 0.07, (0, -0.33, 1.5), "oakb2", seg=14, sides=6, rot=(P2, 0, 0)), cyl(0.16, 0.05, (0, -0.33, 1.5), "inky", sides=14, rot=(P2, 0, 0))] + face2(0, -0.37, 1.5, 0.07, 0.045) if kind == 1 else [lump((0.34, -0.1, 1.1), 0.14, "moss2", 3)] + [cyl(0.2 - 0.03 * k, 0.06, (-0.34, -0.14, 0.9 + k * 0.28), "gold", sides=12, bevel=0.02) for k in range(3)])
for _k in range(3): P[f"w_oak{_k}"] = lambda k=_k: oak(k); P[f"w_oak{_k}_f"] = lambda k=_k: oak(k, True)
def pines(far):
    o = []
    for i, (x, y, s) in enumerate(((-1.5, 0.15, 1.0), (0.1, -0.25, 1.4), (1.6, 0.25, 0.9))): o += shift(conifer(4.7, 1.3, i + 3, far=far), x, y, i, 0, s)
    return o
P["w_pines"] = lambda: pines(False); P["w_pines_f"] = lambda: pines(True)
@prop
def w_gate(): # two old trees that lean together over the way
    o = []
    for s in (-1, 1):
        o += [pipe([(s * 3.1, 0, -0.1), (s * 3.25, 0, 1.4), (s * 2.9, 0.1, 2.9), (s * 1.7, 0, 4.1), (s * 0.2, -0.05 * s, 4.6)], 0.5, "oakb", sides=10, r2=0.2)] + [pipe([(s * 3.1, 0, 0.5), (s * 3.1 + math.cos(t) * 0.6, math.sin(t) * 0.6, 0.14), (s * 3.1 + math.cos(t) * 1.05, math.sin(t) * 1.05, -0.05)], 0.2, "oakb2", sides=6, r2=0.06) for t in (0.4, 1.7, 3.0, 4.2, 5.4)]
        o += crown((s * 3.3, 0, 4.6), 1.0, ("oakl", "oakl2", "oakl3"), 4 + s, 5) + crown((s * 1.6, 0, 5.0), 0.8, ("oakl3", "oakl", "oakl2"), 8 + s, 4) + lantern(s * 1.35, -0.1, 3.35) + face2(s * 3.22, -0.47, 1.55, 0.13, 0.09) + [pipe([(s * 3.22 - 0.16, -0.5, 1.26), (s * 3.22, -0.53, 1.18), (s * 3.22 + 0.16, -0.5, 1.26)], 0.025, "inky", sides=5)]
    return o + [pipe([(x, -0.1, 4.45 - abs(x) * 0.2), (x + 0.05, -0.12, 3.9 - (k % 3) * 0.3)], 0.02, "moss2", sides=4) for k, x in enumerate((-0.9, -0.5, 0, 0.45, 0.95))] + [ball(0.07, (x + 0.05, -0.12, 3.86 - (k % 3) * 0.3), BULB[k % 4], "glow", sub=1) for k, x in enumerate((-0.9, -0.5, 0, 0.45, 0.95))]
@prop
def w_maze():
    o = []; g = R(9); h = J["HEDGES"]
    spots = []; blooms = (("w", "pink2"), ("coral2", "w"), ("sun", "lila"))
    for i, (a, b, c, d) in enumerate(h): # clipped box hedge: a dark heart, a thick coat of leaves, a wavy top, a few roses, stems at the foot
        lx, lz = b - a, d - c; al = lx >= lz; L = max(lx, lz); o.append(box((lx - 0.3, lz - 0.3, 1.98), ((a + b) / 2, -(c + d) / 2, 1.05), "hg1", bevel=0.05)); step = 0.27
        for s, (x0, z0, dx, dz, nx, nz, l) in enumerate(((a, c, 0, 1, -1, 0, lz), (b, c, 0, 1, 1, 0, lz), (a, c, 1, 0, 0, -1, lx), (a, d, 1, 0, 0, 1, lx))):
            n = max(1, round(l / step))
            for k in range(n):
                for q in range(7): u = (k + 0.5 * (q % 2) + g.uniform(0.1, 0.6)) / n * l; u = min(l, u); spots.append(((x0 + dx * u + nx * g.uniform(-0.17, -0.09), -(z0 + dz * u + nz * g.uniform(-0.17, -0.09)), 0.2 + q * 0.29 + g.uniform(-0.08, 0.08)), (nx, -nz, 0.25)))
            for k in range(round(l / 1.5)):
                u, y = g.random() * l, g.uniform(0.6, 1.95); px, pz = x0 + dx * u - nx * 0.01, z0 + dz * u - nz * 0.01; c2 = blooms[i % 3][k % 2]
                if (i + s + k) % 2 == 0: o += [ball(0.075, (px, -pz, y), c2, sub=1), ball(0.05, (px + nx * 0.05, -pz - nz * 0.05, y + 0.02), "sun" if c2 == "w" else "w", sub=1)]
        n = max(1, round(L / 0.3))
        for k in range(n):
            for q in (-0.3, 0, 0.3): u = (k + g.random()) / n; x, z = (a + lx * u, (c + d) / 2 + q * lz) if al else ((a + b) / 2 + q * lx, c + lz * u); spots.append(((x, -z, 2.06 + 0.07 * math.sin(u * L * 1.7 + i) - abs(q) * 0.2), (q * (0 if al else 2), -q * (2 if al else 0), 1)))
    coat = leafy(spots, ("hg1", "hg2", "hg3"), 0.33, 4, 0.1, 2.3, droop=0.1, lift=0.22)
    for v in coat.data.vertices: # no leaf reaches into the way further than a hand
        x, z = v.co.x, -v.co.y; a, b, c, d = min(h, key=lambda q: max(q[0] - x, x - q[1], 0) ** 2 + max(q[2] - z, z - q[3], 0) ** 2); v.co.x = max(a - 0.13, min(b + 0.13, x)); v.co.y = -max(c - 0.13, min(d + 0.13, z))
    o.append(coat)
    x, z = W["maze"]["x"], W["maze"]["z"]; o += [grass(x - 9.4, x + 9.4, z - 9.4, z + 9.4, 2.1, ("way", "rockw"), 0.03)]
    for s in (-1, 1): X = x + s * 1.5; Z = z + 9.9; o += [box((0.5, 0.5, 2.3), (X, -Z, 1.15), "rock2", bevel=0.06), box((0.66, 0.66, 0.16), (X, -Z, 2.36), "rock", bevel=0.05), ball(0.26, (X, -Z, 2.66), "sun", "brass")]
    return o
@prop
def w_chest(): return [box((0.9, 0.56, 0.36), (0, 0, 0.2), "plank2", bevel=0.03), cyl(0.28, 0.9, (0, 0, 0.38), "plank", sides=20, rot=(0, P2, 0), bevel=0.02)] + [torus(0.285, 0.03, (x, 0, 0.38), "sun", "brass", seg=20, sides=6, rot=(0, P2, 0)) for x in (-0.36, 0, 0.36)] + [box((0.07, 0.6, 0.38), (x, 0, 0.2), "sun", "brass", bevel=0.01) for x in (-0.36, 0.36)] + [box((0.16, 0.05, 0.2), (0, -0.3, 0.36), "sun", "brass", bevel=0.02), ball(0.025, (0, -0.33, 0.35), "inky", sub=1)]
@prop
def w_tree(): # the house in the big tree; origin = middle of the trunk
    D = J["DECK"]; y = D["y"]; r = 2.9; g = R(2); o = [pipe([(0, 0, -0.2), (0.05, 0, 2), (-0.05, 0.05, 4.5), (0.1, 0, 7.4)], 0.82, "oakb", sides=14, r2=0.55)] + [pipe([(0, 0, 0.9), (math.cos(t) * 1.0, math.sin(t) * 1.0, 0.25), (math.cos(t) * 1.7, math.sin(t) * 1.7, -0.08)], 0.32, "oakb2", sides=7, r2=0.1) for t in (0.5, 1.5, 2.7, 3.9, 5.6)]
    o += [box((0.34, 2 * r, 0.1), (-r + 0.18 + i * 0.363, 0, y - 0.05), ("plank", "plank2", "oakb2")[i % 3], bevel=0.015) for i in range(16)] + [box((2 * r, 0.16, 0.2), (0, s * 1.9, y - 0.2), "oakb", bevel=0.02) for s in (-1, 1)] + [pipe([(0, 0, 1.9), (sx * 1.3, sy * 1.3, 2.8), (sx * 2.4, sy * 2.4, y - 0.2)], 0.14, "oakb", sides=7) for sx in (-1, 1) for sy in (-1, 1)]
    def rail(a, b): n = max(1, round(math.dist(a, b) / 0.45)); return [pipe([(*a, y + 0.95), (*b, y + 0.95)], 0.05, "oakb2", sides=7), pipe([(*a, y + 0.5), (*b, y + 0.5)], 0.03, "oakb2", sides=6)] + [pipe([(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, y), (a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, y + (1.05 if k % 3 == 0 else 0.95))], 0.045 if k % 3 == 0 else 0.022, "oakb", sides=6) for k in range(n + 1)]
    o += rail((-r, r), (r, r)) + rail((r, -r), (r, r)) + rail((-r, -r), (-0.8, -r)) + rail((0.8, -r), (r, -r)) + rail((-r, 2.3), (-r, r)) + rail((-r, -r), (-r, 0.9))
    for i in range(20): t = (i + 0.5) / 20; o.append(box((1.6, 0.42, 0.09), (0, -r - 7.7 * t, y * (1 - t) - 0.05), ("plank", "plank2")[i % 2], bevel=0.015)) # stairs to the south
    for s in (-1, 1): o += [pipe([(s * 0.84, -r, y - 0.1), (s * 0.84, -r - 7.7, -0.1)], 0.08, "oakb", sides=7), pipe([(s * 0.84, -r, y + 0.95), (s * 0.84, -r - 7.7, 0.95)], 0.04, "oakb2", sides=7)] + [pipe([(s * 0.84, -r - 7.7 * k / 7, y * (1 - k / 7)), (s * 0.84, -r - 7.7 * k / 7, y * (1 - k / 7) + 0.95)], 0.035, "oakb", sides=6) for k in range(8)]
    n = 12; prof = [(-0.7, 0.34), (-0.62, 0.05), (-0.3, 0), (0.3, 0), (0.62, 0.05), (0.7, 0.34)] # the slide to the west
    pts = [(-r - 7.5 * i / n, y * (1 - i / n)) for i in range(n + 1)]; sl = raw([(px, 1.6 + a, pz + b + 0.02) for px, pz in pts for a, b in prof] + [(px, 1.6 + a * 1.07, pz + b - 0.06) for px, pz in pts for a, b in prof], [(i * 6 + j, i * 6 + j + 1, i * 6 + j + 7, i * 6 + j + 6) for i in range(n) for j in range(5)] + [((n + 1) * 6 + i * 6 + j + 6, (n + 1) * 6 + i * 6 + j + 7, (n + 1) * 6 + i * 6 + j + 1, (n + 1) * 6 + i * 6 + j) for i in range(n) for j in range(5)], "coral2", "gloss"); o += [sl] + [pipe([(px, 1.6 + s * 0.72, pz + 0.36) for px, pz in pts], 0.05, "sun", "brass", sides=7) for s in (-1, 1)]
    for px, pz in pts[2:-2:3]: o += [pipe([(px, 1.6 + s * 0.5, 0), (px, 1.6 + s * 0.3, pz - 0.05)], 0.06, "oakb", sides=6) for s in (-1, 1)]
    # the hut around the trunk, open to the south, with a crooked roof
    o += [box((0.1, 1.9, 1.9), (2.15, 1.6, y + 0.95), "teal", bevel=0.02), box((3.4, 0.1, 1.9), (0.5, 2.55, y + 0.95), "teal", bevel=0.02), cyl(0.36, 0.14, (2.16, 1.6, y + 1.1), "sun", "brass", sides=18, rot=(0, P2, 0)), cyl(0.3, 0.17, (2.16, 1.6, y + 1.1), "glow", "glow", sides=18, rot=(0, P2, 0)), box((0.18, 0.02, 0.6), (2.16, 1.6, y + 1.1), "sun", "brass", bevel=0)]
    for i in range(9): x = -1.5 + i * 0.5; o.append(raw([(x - 0.27, 2.95, y + 1.75), (x + 0.27, 2.95, y + 1.75), (x + 0.27, 1.3, y + 2.75 + (i % 2) * 0.05), (x - 0.27, 1.3, y + 2.75 + (i % 2) * 0.05), (x + 0.27, 0.3, y + 2.3), (x - 0.27, 0.3, y + 2.3)] + [(x - 0.27, 2.95, y + 1.68), (x + 0.27, 2.95, y + 1.68), (x + 0.27, 1.3, y + 2.66), (x - 0.27, 1.3, y + 2.66), (x + 0.27, 0.3, y + 2.22), (x - 0.27, 0.3, y + 2.22)], [(0, 1, 2, 3), (3, 2, 4, 5), (7, 6, 9, 8), (8, 9, 11, 10), (0, 6, 7, 1), (5, 4, 10, 11), (1, 7, 8, 2), (2, 8, 10, 4), (0, 3, 9, 6), (3, 5, 11, 9)], ("coral2", "cap")[i % 2]))
    o += crown((0, 0.3, 8.6), 2.5, ("oakl", "oakl2", "oakl3"), 21, 9) + crown((-2.2, -1.0, 7.4), 1.5, ("oakl3", "oakl", "oakl2"), 22, 6) + crown((2.4, -0.6, 7.7), 1.6, ("oakl2", "oakl", "oakl3"), 23, 6) + crown((0.2, 0.2, 10.4), 1.5, ("oakl2", "oakl", "oakl3"), 24, 6)
    o += [pipe([(math.cos(t) * 0.5, math.sin(t) * 0.5, 5.4), (math.cos(t) * 1.6, math.sin(t) * 1.6, 6.6), (math.cos(t) * 2.3, math.sin(t) * 2.3, 7.5)], 0.25, "oakb", sides=7, r2=0.1) for t in (3.5, 5.9, 1.6)] + lantern(-2.3, -2.3, y + 1.3) + lantern(2.3, -2.3, y + 1.3) + [pipe([(s * 2.3, -2.3, y), (s * 2.3, -2.3, y + 1.85)], 0.05, "oakb", sides=6) for s in (-1, 1)] + [pipe([(x, -2.9, y + 1.85 - 0.28 * (1 - (x / 2.3) ** 2)) for x in (-2.3, -1.5, -0.75, 0, 0.75, 1.5, 2.3)], 0.015, "inky", sides=4)] + [ball(0.06, (x, -2.9, y + 1.78 - 0.28 * (1 - (x / 2.3) ** 2)), BULB[k % 4], "glow", sub=1) for k, x in enumerate((-1.9, -1.2, -0.5, 0.2, 0.9, 1.6))]
    return o
@prop
def w_stone(): return [lump((0, 0, 0.9), 0.62, "rock", 4, 3, 0.1, (0.82, 0.6, 1.7)), lump((0.3, -0.25, 0.05), 0.3, "moss2", 5, 2, 0.2, (1, 1, 0.5)), lump((-0.3, 0.1, 1.72), 0.26, "moss", 7, 2, 0.2, (1.2, 1, 0.4))] + face2(0, -0.44, 1.25, 0.15, 0.1) + [cyl(0.1, 0.1, (0, -0.44, 0.9), "inky", sides=14, rot=(P2, 0, 0))]
@prop
def w_rune(): return [torus(0.26, 0.03, (0, 0, 0), "w", "glow", seg=24, sides=6, rot=(P2, 0, 0)), pipe([(0, 0, 0.18), (0, 0, -0.18)], 0.025, "w", "glow", sides=5), pipe([(-0.13, 0, 0.08), (0, 0, -0.04), (0.13, 0, 0.08)], 0.025, "w", "glow", sides=5), ball(0.035, (0, 0, 0.26), "w", "glow", sub=1)]
@prop
def w_pillar(): return [lathe([(0.55, 0), (0.5, 0.14), (0.36, 0.2)], color="rock3", sides=8), lump((0, 0, 1.0), 0.42, "rock", 12, 3, 0.08, (0.82, 0.7, 2.1)), lump((0.18, -0.16, 0.24), 0.24, "moss2", 5, 2, 0.2, (1.2, 1, 0.5)), lump((0, 0.05, 1.9), 0.2, "moss", 8, 2, 0.2, (1.4, 1.2, 0.4))]
@prop
def w_altar(): return [lathe([(0.95, 0), (0.9, 0.16), (0.62, 0.22), (0.5, 0.6), (0.62, 0.8), (0.7, 0.92), (0.58, 0.96), (0, 0.9)], color="rock2", sides=12), lump((0.6, -0.5, 0.1), 0.26, "moss2", 3, 2, 0.2, (1.2, 1, 0.5))] + [pipe([(math.cos(t) * 0.2, math.sin(t) * 0.2, 0.95), (math.cos(t) * 0.46, math.sin(t) * 0.46, 0.965)], 0.025, "sun", "brass", sides=5) for t in (TAU * i / 5 + P2 for i in range(5))]
@prop
def w_pond():
    p = W["pond"]; r = p["r"]; g = R(4); o = [disc(0, 0, r + 0.5, "way", 0.036, 40, wob=0.05), disc(0, 0, r, "water", 0.05, 40, (0.35, 0.7, 1), wob=0.05), disc(0.3, 0.3, r * 0.6, "water2", 0.056, 30, wob=0.08)]
    for i in range(30):
        t = TAU * i / 30
        if abs(math.sin(t)) > 0.95: continue
        o.append(lump((math.cos(t) * (r + 0.15), math.sin(t) * (r + 0.15), 0.05), g.uniform(0.22, 0.42), ("rock", "rock2", "rock3")[i % 3], i, 1, 0.2, (1, 1, 0.7)))
    for x, y in ((-3.2, 1.5), (-2.6, -2.4), (3.4, -1.4), (2.6, 2.6), (-3.9, -0.5)): o += [cyl(0.42, 0.02, (x, y, 0.075), "oakl", sides=18, bevel=0), raw([(x, y, 0.088), (x + 0.42, y + 0.1, 0.088), (x + 0.42, y - 0.1, 0.088)], [(0, 2, 1)], "water")] + [ball(0.1, (x + math.cos(t) * 0.09, y + math.sin(t) * 0.09, 0.14), ("pink2", "w")[int(x) % 2], sub=1, scale=(0.6, 0.6, 1.1)) for t in (0, 1.25, 2.5, 3.8, 5.0)]
    for i in range(26): t = g.uniform(0.35, 2.8) * (1 if i % 2 else -1); q = r + g.uniform(-0.5, 0.1); x, y = math.cos(t) * q * (1 if i % 3 else -1), math.sin(t) * q; o += [pipe([(x, y, 0), (x + 0.05, y, 0.8 + g.random() * 0.5)], 0.02, "oakl3", sides=4)] + ([pipe([(x + 0.05, y, 0.9 + g.random() * 0.3), (x + 0.06, y, 1.25)], 0.05, "plank2", sides=6)] if i % 2 else []) if abs(x) > 1.4 else []
    L = r + 0.5; o += [box((2.0, 0.3, 0.07), (0, -L + 0.17 + i * 0.34, 0.3 + 0.0), ("plank", "plank2")[i % 2], bevel=0.02) for i in range(int(2 * L / 0.34))] + [pipe([(s * 1.0, y, 0), (s * 1.0, y, 1.05)], 0.06, "oakb", sides=7) for s in (-1, 1) for y in (-L + 0.1, -2, 2, L - 0.1)] + [pipe([(s * 1.0, -L + 0.1 + (2 * L - 0.2) * k / 12, 1.0 + 0.0 - 0.16 * math.sin(math.pi * ((k % 4) / 4))) for k in range(13)], 0.035, "sun", sides=6) for s in (-1, 1)]
    return o
@prop
def w_duck(): return [ball(0.2, (0, 0, 0.1), "w", sub=3, scale=(0.85, 1.25, 0.75)), pipe([(0, 0.2, 0.12), (0, 0.32, 0.24)], 0.08, "w", sides=8, r2=0.02), ball(0.125, (0, -0.2, 0.32), "oakl3", sub=3), torus(0.085, 0.02, (0, -0.16, 0.21), "w", seg=16, sides=5), ball(0.06, (0, -0.34, 0.3), "sun", sub=2, scale=(1, 1.3, 0.45))] + [ball(0.1, (s * 0.15, 0.03, 0.14), "rockw", sub=2, scale=(0.4, 1.3, 0.7)) for s in (-1, 1)] + [ball(0.02, (s * 0.07, -0.29, 0.37), "inky", sub=1) for s in (-1, 1)]
@prop
def w_fire():
    o = [lump((math.cos(t) * 0.75, math.sin(t) * 0.75, 0.1), 0.2, ("rock", "rock2", "rock3")[i % 3], i, 1, 0.2, (1, 1, 0.8)) for i, t in enumerate(TAU * k / 11 for k in range(11))] + [pipe([(math.cos(t) * 0.55, math.sin(t) * 0.55, 0.08), (-math.cos(t) * 0.06, -math.sin(t) * 0.06, 0.5)], 0.08, "oakb", sides=8) for t in (0.2, 1.5, 2.8, 4.0, 5.2)]
    for t in (0.6, 2.2, 3.9, 5.4): x, y = math.cos(t) * 2.5, math.sin(t) * 2.5; o += shift([cyl(0.26, 1.7, (0, 0, 0.3), "oakb", sides=14, rot=(0, P2, 0), bevel=0.02)] + [cyl(0.21, 0.02, (s * 0.86, 0, 0.3), "oakb2", sides=14, rot=(0, P2, 0), bevel=0) for s in (-1, 1)] + [box((1.5, 0.3, 0.03), (0, 0, 0.56), "plank", bevel=0.01)], x, y, t + P2)
    return o
@prop
def w_flame(): return [lathe([(0.0, 0), (0.26, 0.14), (0.24, 0.4), (0.1, 0.8), (0.0, 1.1)], color="ember", mat="glow", sides=9), lathe([(0.0, 0.02), (0.17, 0.12), (0.14, 0.34), (0.0, 0.72)], (0.03, -0.1, 0), "sun", "glow", sides=9)]
@prop
def w_shroom(): return toad(0, 0, 1.0, 0.66, "cap", 3) + toad(0.95, 0.5, 0.26, 0.3, "gold", 4) + toad(-0.8, 0.75, 0.2, 0.24, "cap", 5) + face2(0, -0.32, 0.4, 0.11, 0.07)
@prop
def w_cave(): # the rock with the hollow inside; origin = middle of the hollow
    C = J["CAVE"]; X, Z = W["cave"]["x"], W["cave"]["z"]; g = R(8); o = []; hx, hz = 4, 6
    def rocks(ax, ay, bx, by, n, r, z0, out): return [lump((ax + (bx - ax) * (k + 0.5) / n + g.uniform(-0.2, 0.2), ay + (by - ay) * (k + 0.5) / n + g.uniform(-0.2, 0.2), z0 + g.uniform(-0.2, 0.3)), r * g.uniform(0.9, 1.15), ("rock", "rock2", "rock3")[k % 3], k + out, 2, 0.16) for k in range(n)]
    for h, r in ((0.5, 1.35), (1.9, 1.3), (3.2, 1.35)): o += rocks(-hx - 1.1, -hz - 0.3, -hx - 1.1, hz + 1, 8, r, h, 10) + rocks(hx + 1.1, -hz - 0.3, hx + 1.1, hz + 1, 8, r, h, 30) + rocks(-hx - 0.4, hz + 1.1, hx + 0.4, hz + 1.1, 5, r, h, 50) + rocks(-hx - 0.3, -hz - 0.9, -1.9, -hz - 0.9, 2, r * 0.8, h, 70) + rocks(1.9, -hz - 0.9, hx + 0.3, -hz - 0.9, 2, r * 0.8, h, 80)
    for i in range(5):
        for j in range(8): d = math.hypot((i - 2) / 2.4, (j - 3.5) / 4); o.append(lump(((i - 2) * 2.1, -hz + 0.1 + j * 1.75, 4.3 + 1.6 * (1 - d)), 1.55, ("rock", "moss", "rock2", "moss2", "rock3")[(i * 3 + j) % 5], i * 9 + j, 2, 0.16, (1, 1, 0.75)))
    inner = raw([(sx * hx, sy, z) for sx in (-1, 1) for sy in (-hz, hz) for z in (0, 3.7)], [(0, 1, 3, 2), (6, 7, 5, 4), (2, 3, 7, 6), (1, 5, 7, 3)], "rock3"); o.append(inner) # seen from inside
    o += [up(raw([(-hx, -hz - 1, 0.03), (hx, -hz - 1, 0.03), (hx, hz, 0.03), (-hx, hz, 0.03)], [(0, 1, 2, 3)], "rockw")), box((3.2, 0.7, 0.9), (0, -hz - 0.6, 3.5), "rock2", bevel=0.12)] + [lump((s * 1.55, -hz - 0.75, 1.5), 0.55, "rock2", 90 + s, 2, 0.1, (0.8, 1, 2.7)) for s in (-1, 1)]
    for i in range(16):
        t = TAU * i / 16; x, y = math.cos(t) * (hx - 0.35), math.sin(t) * (hz - 0.35)
        if y < -hz + 1.5 and abs(x) < 2: continue
        for q in range(3): a = g.uniform(-0.3, 0.3); L = g.uniform(0.4, 1.1); o.append(cyl(0.11, L, (x + q * 0.2 - 0.2, y + a * 0.5, L * 0.42), ("cryst", "cryst2")[(i + q) % 2], "glow", sides=6, r2=0.02, rot=(a, a * 0.8, 0), bevel=0))
    for i in range(18): x, y = g.uniform(-hx + 0.5, hx - 0.5), g.uniform(-hz + 0.5, hz - 0.5); L = g.uniform(0.3, 0.9); o.append(cyl(0.02, L, (x, y, 3.72 - L / 2), "rock", sides=6, r2=0.13, bevel=0))
    o += [cyl(0.05, 0.015, (1.4 + math.cos(k) * g.uniform(0, 1.3), 3.0 + math.sin(k) * g.uniform(0, 1.1), 0.05 + (k % 4) * 0.02), "sun", "brass", sides=10, rot=(g.uniform(-0.4, 0.4), 0, 0), bevel=0) for k in range(60)]
    return o
@prop
def w_door(): return [box((2.5, 0.42, 3.0), (0, 0, 1.5), "rock3", bevel=0.1), torus(0.72, 0.05, (0, -0.22, 1.7), "sun", "brass", seg=30, sides=7, rot=(P2, 0, 0))] + [cyl(0.2, 0.05, (math.cos(t) * 0.42, -0.22, 1.7 + math.sin(t) * 0.42), "inky", sides=14, rot=(P2, 0, 0)) for t in (P2, P2 + TAU / 3, P2 + 2 * TAU / 3)] + [lump((s * 0.95, -0.2, 0.15), 0.3, "moss2", 5 + s, 2, 0.2, (1, 0.6, 0.7)) for s in (-1, 1)]
@prop
def w_dragon(): # rolled up asleep, its head lies in front
    o = [ball(0.95, (0, 0, 0.72), "drag", sub=3, scale=(1.35, 1, 0.8)), ball(0.8, (0, -0.32, 0.55), "drag2", sub=3, scale=(1.2, 0.85, 0.65))] + [pipe([(1.0, 0.3, 0.6), (1.7, 0.1, 0.35), (1.8, -0.8, 0.22), (1.0, -1.35, 0.16), (0.1, -1.35, 0.12)], 0.42, "drag", sides=12, r2=0.06), raw([(0.1, -1.35, 0.05), (-0.25, -1.1, 0.12), (-0.35, -1.45, 0.12), (-0.2, -1.65, 0.12)], [(0, 1, 2), (0, 2, 3), (2, 1, 0), (3, 2, 0)], "coral2")]
    for k in range(9): t = k / 8; x = -0.85 + t * 1.9; o.append(cyl(0.15 * (1 - abs(t - 0.4)), 0.34, (x, 0.12, 1.38 - (t - 0.42) ** 2 * 1.9), "coral2", sides=4, r2=0.01, bevel=0))
    for s in (-1, 1): o += [pipe([(s * 0.5, 0.45, 1.1), (s * 1.25, 0.9, 1.5), (s * 1.9, 0.75, 1.0)], 0.07, "drag3", sides=7, r2=0.03), raw([(s * 0.5, 0.45, 1.1), (s * 1.25, 0.9, 1.5), (s * 1.9, 0.75, 1.0), (s * 1.45, 0.45, 0.72), (s * 0.85, 0.35, 0.8)], [(0, 1, 2, 3, 4), (4, 3, 2, 1, 0)], "coral2")]
    o += [ball(0.3, (x, y, 0.2), "drag", sub=2, scale=(1, 1.3, 0.7)) for x, y in ((-0.9, -0.75), (0.55, -0.85))] + [ball(0.07, (x + k * 0.14, y - 0.36, 0.13), "w", sub=1) for x, y in ((-0.9, -0.75), (0.55, -0.85)) for k in (-1, 0, 1)]
    return o
@prop
def w_dragonhead(): # origin = its neck
    o = [ball(0.42, (0, -0.35, 0.12), "drag", sub=3, scale=(1.05, 1.05, 0.9)), ball(0.34, (0, -0.78, 0.02), "drag", sub=3, scale=(1, 1, 0.72)), ball(0.3, (0, -0.8, -0.08), "drag2", sub=2, scale=(1, 1, 0.6))] + [torus(0.05, 0.02, (s * 0.13, -1.09, 0.1), "drag3", seg=10, sides=5, rot=(P2, 0, 0)) for s in (-1, 1)] + [pipe([(s * 0.3, -0.64, 0.28), (s * 0.21, -0.72, 0.22), (s * 0.12, -0.69, 0.3)], 0.022, "inky", sides=5) for s in (-1, 1)]
    return o + [cyl(0.09, 0.42, (s * 0.25, -0.12, 0.58), "drag2", sides=8, r2=0.01, rot=(-0.5, s * 0.25, 0), bevel=0) for s in (-1, 1)] + [ball(0.12, (s * 0.44, -0.2, 0.26), "coral2", sub=2, scale=(1.3, 0.4, 0.9), rot=(0, 0, s * 0.4)) for s in (-1, 1)] + [pipe([(-0.24, -1.02, -0.04), (0, -1.12, -0.07), (0.24, -1.02, -0.04)], 0.014, "inky", sides=4)]

# ───────── things to find everywhere ─────────
@prop
def w_star(): n = 5; pts = [(math.sin(TAU * i / 10) * (0.24 if i % 2 == 0 else 0.115), math.cos(TAU * i / 10) * (0.24 if i % 2 == 0 else 0.115)) for i in range(10)]; return [raw([(0, -0.085, 0), (0, 0.085, 0)] + [(x, 0, z) for x, z in pts], [(0, 2 + (i + 1) % 10, 2 + i) for i in range(10)] + [(1, 2 + i, 2 + (i + 1) % 10) for i in range(10)], "sun", "glow", smooth_normals=False)] + face2(0, -0.075, 0.03, 0.055, 0.032)
@prop
def w_mound(): return [lump((0, 0, 0), 0.5, "oakb", 3, 2, 0.15, (1, 1, 0.42)), lump((0.2, -0.15, 0.1), 0.2, "oakb2", 5, 1, 0.2, (1, 1, 0.7))] + [pipe([(-0.17, -0.32, 0.25), (0.17, -0.02, 0.28)], 0.035, "cap", sides=5), pipe([(0.17, -0.32, 0.25), (-0.17, -0.02, 0.28)], 0.035, "cap", sides=5)]
@prop
def w_cat(): # sits and looks to -y
    o = [ball(0.2, (0, 0.05, 0.2), "catt", sub=3, scale=(0.9, 1, 1.1)), ball(0.13, (0, -0.09, 0.2), "cattw", sub=2, scale=(0.8, 0.6, 1.1)), ball(0.155, (0, -0.07, 0.5), "catt", sub=3, scale=(1.08, 0.95, 0.92)), ball(0.07, (0, -0.2, 0.46), "cattw", sub=2, scale=(1.15, 0.7, 0.8)), ball(0.02, (0, -0.255, 0.48), "pink2", sub=1)] + [cyl(0.055, 0.12, (s * 0.09, -0.06, 0.65), "catt", sides=5, r2=0.005, rot=(0, s * 0.22, 0), bevel=0) for s in (-1, 1)]
    o += [pipe([(s * 0.07, -0.13, 0.25), (s * 0.075, -0.17, 0.04)], 0.045, "cattw", sides=7) for s in (-1, 1)] + [ball(0.034, (s * 0.062, -0.205, 0.53), "oakl", sub=2, scale=(1, 0.5, 1.1)) for s in (-1, 1)] + [ball(0.015, (s * 0.062, -0.224, 0.53), "inky", sub=1, scale=(0.6, 0.5, 1.5)) for s in (-1, 1)] + [torus(0.1, 0.014, (0, -0.06, 0.38), "coral2", seg=18, sides=5), ball(0.026, (0, -0.165, 0.365), "sun", "brass", sub=1)]
    return o + [pipe([(s * 0.1, -0.2, 0.46 + k * 0.02), (s * 0.22, -0.2, 0.46 + k * 0.045)], 0.004, "w", sides=3) for s in (-1, 1) for k in (-1, 0, 1)] + [torus(0.15, 0.02, (0, 0.05, 0.22 + k * 0.1), "autumn", seg=16, sides=4, arc=2.2, rot=(0, 0, 0.5)) for k in range(2)]
@prop
def w_cattail(): return [pipe([(0, 0, 0), (0.06, 0.16, 0.02), (0.1, 0.26, 0.14), (0.08, 0.28, 0.32), (0.14, 0.26, 0.42)], 0.04, "catt", sides=8, r2=0.03), ball(0.035, (0.14, 0.26, 0.43), "cattw", sub=1)]
@prop
def w_owl(): # on a stump
    o = [pipe([(0, 0, -0.05), (0.02, 0, 0.5), (0, 0, 1.05)], 0.36, "oakb", sides=12, r2=0.3), cyl(0.3, 0.03, (0, 0, 1.06), "oakb2", sides=14, bevel=0)] + [pipe([(0, 0, 0.25), (math.cos(t) * 0.55, math.sin(t) * 0.55, 0)], 0.12, "oakb2", sides=6, r2=0.04) for t in (0.6, 2.4, 4.4)]
    o += [ball(0.26, (0, 0, 1.36), "owl", sub=3, scale=(1, 0.9, 1.25)), ball(0.19, (0, -0.12, 1.28), "owl2", sub=2, scale=(0.95, 0.7, 1.2))] + [ball(0.13, (s * 0.1, -0.2, 1.52), "owl2", sub=2, scale=(1, 0.4, 1)) for s in (-1, 1)] + [ball(0.08, (s * 0.1, -0.24, 1.52), "sun", sub=2, scale=(1, 0.4, 1)) for s in (-1, 1)] + [ball(0.045, (s * 0.1, -0.268, 1.52), "inky", sub=1, scale=(1, 0.5, 1)) for s in (-1, 1)]
    return o + [cyl(0.04, 0.1, (0, -0.27, 1.45), "gold", sides=6, r2=0.005, rot=(2.0, 0, 0), bevel=0)] + [cyl(0.05, 0.16, (s * 0.15, -0.05, 1.72), "owl", sides=5, r2=0.005, rot=(0, s * 0.4, 0), bevel=0) for s in (-1, 1)] + [ball(0.16, (s * 0.24, 0.02, 1.33), "oakb", sub=2, scale=(0.35, 0.9, 1.5)) for s in (-1, 1)] + [pipe([(s * 0.08 + k * 0.03, -0.12, 1.06), (s * 0.08 + k * 0.04, -0.2, 1.08)], 0.014, "gold", sides=4) for s in (-1, 1) for k in (-1, 0, 1)]
@prop
def w_scope(): return [lathe([(0.3, 0), (0.28, 0.08), (0.09, 0.16), (0.06, 1.05), (0.1, 1.1)], color="navy", sides=16), torus(0.1, 0.02, (0, 0, 0.7), "sun", "brass", seg=16, sides=6)] + [pipe([(-0.14, 0, 1.3), (-0.14, 0, 1.12), (0.14, 0, 1.12), (0.14, 0, 1.3)], 0.025, "sun", "brass", sides=6), cyl(0.1, 0.5, (0, -0.06, 1.32), "coral2", sides=18, rot=(P2 - 0.08, 0, 0), bevel=0.01), cyl(0.13, 0.12, (0, -0.34, 1.34), "sun", "brass", sides=18, rot=(P2 - 0.08, 0, 0), bevel=0.01), cyl(0.06, 0.16, (0, 0.24, 1.29), "navy", sides=14, rot=(P2 - 0.08, 0, 0), bevel=0.01), cyl(0.105, 0.01, (0, -0.405, 1.345), "cryst", "glow", sides=18, rot=(P2 - 0.08, 0, 0), bevel=0)]
@prop
def w_key(): return [box((0.86, 2.1, 0.08), (0, 0, 0.04), "w", "gloss", bevel=0.03)]
@prop
def w_pianoframe(): # around eight keys, the board at the back
    L = 8 * 0.9 + 0.3; return [box((L, 0.16, 0.06), (0, s * 1.16, 0.03), "navy", bevel=0.02) for s in (-1, 1)] + [box((0.16, 2.48, 0.06), (s * (L / 2), 0, 0.03), "navy", bevel=0.02) for s in (-1, 1)] + [pipe([(s * 1.5, 1.35, 0), (s * 1.5, 1.35, 1.2)], 0.05, "navy", sides=8) for s in (-1, 1)] + [box((3.5, 0.08, 0.9), (0, 1.35, 1.5), "plank2", bevel=0.04), box((3.3, 0.04, 0.72), (0, 1.3, 1.5), "w", bevel=0.01)] + [box((3.0, 0.01, 0.014), (0, 1.275, 1.28 + k * 0.1), "inky", bevel=0) for k in range(5)] + [q for k in range(8) for q in (ball(0.055, (-1.25 + k * 0.36, 1.27, 1.28 + k * 0.05), ("coral2", "sun", "teal", "lila")[k % 4], sub=2, scale=(1.2, 0.4, 0.9)), pipe([(-1.2 + k * 0.36, 1.265, 1.28 + k * 0.05), (-1.2 + k * 0.36, 1.265, 1.56 + k * 0.05)], 0.01, "inky", sides=4))]
@prop
def w_balloon(): # a hot-air balloon on its station, origin = middle of the floor
    o = [cyl(1.5, 0.12, (0, 0, 0.06), "plank2", sides=28, bevel=0.03), cyl(1.3, 0.14, (0, 0, 0.07), "plank", sides=28, bevel=0.03)]; n = 12; prof = [(0.34, 3.0), (0.95, 3.7), (1.55, 4.7), (1.75, 5.6), (1.5, 6.6), (0.9, 7.3), (0.0, 7.6)]; cols = ("coral2", "w", "teal", "w")
    for i in range(n):
        a, b = TAU * i / n, TAU * (i + 1) / n; v = []
        for r, z in prof:
            for t, k in ((a, 1), ((a + b) / 2, 1.05), (b, 1)): v.append((math.cos(t) * r * k, math.sin(t) * r * k, z))
        o.append(raw(v, [(j * 3 + k, j * 3 + k + 1, j * 3 + k + 4, j * 3 + k + 3) for j in range(len(prof) - 1) for k in (0, 1)], cols[i % 4]))
    o += [torus(0.36, 0.05, (0, 0, 3.0), "sun", "brass", seg=24, sides=7), torus(1.76, 0.03, (0, 0, 5.5), "sun", "brass", seg=40, sides=5), ball(0.1, (0, 0, 7.66), "sun", "brass")] + [pipe([(math.cos(t) * 0.5, math.sin(t) * 0.5, 1.25), (math.cos(t) * 0.34, math.sin(t) * 0.34, 3.0)], 0.014, "inky", sides=4) for t in (0.78, 2.36, 3.93, 5.5)]
    o += [lathe([(0.5, 0), (0.56, 0.1), (0.58, 0.85), (0.62, 0.9), (0.55, 0.92), (0.5, 0.85), (0.46, 0.12), (0, 0.1)], (0, 0, 0.14), "gold", sides=20)] + [torus(0.57 + k * 0.006, 0.02, (0, 0, 0.3 + k * 0.17), "plank2", seg=24, sides=4) for k in range(4)] + [cyl(0.08, 0.22, (0, 0, 2.5), "navy", sides=10), lathe([(0, 0), (0.07, 0.07), (0.04, 0.22), (0, 0.34)], (0, 0, 2.62), "ember", "glow", sides=8)] + [ball(0.1, (math.cos(t) * 0.62, math.sin(t) * 0.62, 0.7), "coral2", sub=2, scale=(1, 1, 1.3)) for t in (0, 1.57, 3.14, 4.71)]
    return o + [pipe([(1.25, -0.6, 0), (1.25, -0.6, 1.7)], 0.04, "navy", sides=7), cyl(0.3, 0.05, (1.25, -0.6, 1.85), "sun", "brass", sides=22, rot=(P2, 0, 0)), cyl(0.26, 0.07, (1.25, -0.6, 1.85), "navy", sides=22, rot=(P2, 0, 0)), ball(0.13, (1.25, -0.645, 1.89), "coral2", sub=2, scale=(1, 0.2, 1.15)), box((0.07, 0.02, 0.05), (1.25, -0.645, 1.7), "gold", bevel=0)]

# ───────── the mountain ─────────
def alps(i, a, b, c, d, y): # what grows and lies on the steps of the mountain
    g = R(i + 60); o = []; up_ = J["TERRACES"][i + 1] if i < 4 else None; cl = J["CLIMBS"]; L = J["LANDINGS"][i]; H = J["MOUNT"]["hut"]; spots = []
    def free(x, z, r):
        if x < a + r or x > b - r or z < c + r or z > d - r * 0.8: return False
        if up_ and up_[0] - r < x < up_[1] + r and up_[2] - r < z < up_[3] + 3.2 + r: return False
        if i < 4 and cl[i + 1]["x0"] - 3 - r < x < cl[i + 1]["x1"] + 3 + r and z > up_[3] - r and z < up_[3] + 5.2 + r: return False
        return not (L["x0"] - 2 - r < x < L["x1"] + 2 + r and z > d - 5 - r) and not (i == 1 and H["x"] - 5 < x < H["x"] + 5 and H["z"] - 5 < z < H["z"] + 7)
    for k in range((230, 150, 90, 40, 16)[i]):
        x, z = g.uniform(a, b), g.uniform(c, d); q = k % 8
        if not free(x, z, 0.5): continue
        t = [(0, 0, 0)]
        if i >= 3: m = [lump((x, -z, y), g.uniform(0.2, 0.55), ("snow", "snow2", "rock2")[q % 3], k, 2, 0.15, (1.5, 1.2, 0.35))]
        elif q < 3: m = shift(tuft(0, 0, k, ("oakl", "moss2", "oakl3")[q], 1.5), x, -z, 0, y)
        elif q < 6: # edelweiss, gentian, alpine roses in small groups
            m = [n for f in range(5) for px, py in [(x + g.uniform(-0.45, 0.45), -z + g.uniform(-0.45, 0.45))] for n in (pipe([(px, py, y), (px, py, y + 0.2)], 0.012, "oakl3", sides=3), ball(0.065, (px, py, y + 0.22), ("w", "blue", "pink2")[q - 3], sub=1, scale=(1, 1, 0.55)))]
        elif q == 6: m = foliage([((x, -z, y + 0.22), g.uniform(0.34, 0.55))], ("lg1", "lg2", "lg3"), 0.24, k, 8)
        else: m = [lump((x, -z, y + 0.1), g.uniform(0.25, 0.5), ("rock", "rock2", "rock3")[k % 3], k, 2, 0.2, (1.2, 1, 0.75)), lump((x + 0.1, -z, y + 0.33), 0.22, "moss2" if i < 2 else "snow", k, 1, 0.15, (1.3, 1.2, 0.4))]
        o += m
    return o
@prop
def m_mount():
    o = []; T = J["TERRACES"]; g = R(3); tops = [("moss", "moss2", "moss"), ("moss2", "oakl3", "moss"), ("moss3", "rockw", "rock2", "snow2"), ("snow", "snow2", "snow"), ("snow", "snow", "snow2")]
    o.append(meadow(-44, 44, -396, -319.5, 3, ("moss3", "moss", "moss2"), 0.006, 8))
    for i, (a, b, c, d, y) in enumerate(T):
        lo = T[i - 1][4] if i else 0; h = y - lo; o.append(meadow(a, b, c, d, 1.5, tops[i], y, i + 20)); o += alps(i, a, b, c, d, y); cols = ("rock", "rock2", "rock3") if i < 3 else ("rock", "rock2", "snow2")
        for (x0, z0, x1, z1, nx, nz) in ((a, d, b, d, 0, 1), (a, c, a, d, -1, 0), (b, c, b, d, 1, 0)): # faceted cliffs in front and at the sides
            L = math.hypot(x1 - x0, z1 - z0); n = max(2, round(L / 1.7)); m = 3; v = []
            for j in range(m + 1):
                for k in range(n + 1): q = g.uniform(-0.1, 0.55) if 0 < j < m and 0 < k < n else 0; f = (1 - j / m) * 0.12; jx = g.uniform(-0.55, 0.55) if 0 < j < m and 0 < k < n else 0; v.append((x0 + (x1 - x0) * k / n + (jx if nz else 0) - nx * (q * 0.9) + nx * f, -(z0 + (z1 - z0) * k / n) + (0 if nz else jx) + nz * (q * 0.9) - nz * f, lo + h * j / m + (g.uniform(-0.25, 0.25) if 0 < j < m else 0)))
            wall = raw(v, [t for j in range(m) for k in range(n) for p in [(j * (n + 1) + k, j * (n + 1) + k + 1, (j + 1) * (n + 1) + k + 1, (j + 1) * (n + 1) + k)] for t in ([(p[0], p[1], p[2]), (p[0], p[2], p[3])] if (j + k) % 2 else [(p[0], p[1], p[3]), (p[1], p[2], p[3])])], cols[0], smooth_normals=False); want = Vector((nx, -nz, 0))
            if sum(p.normal.dot(want) for p in wall.data.polygons) < 0: wall.data.flip_normals()
            col = wall.data.color_attributes["Col"].data
            for p in wall.data.polygons:
                c3 = PAL[g.choice(cols)]
                for li in p.loop_indices: col[li].color = (*c3, 1)
            o.append(wall)
            if i == 0 or nz: # buttresses: great rocks that stand in front of the cliff, overgrown at the foot and at the edge
                nb = round(L / (6.5 if i == 0 else 7.5)); cb = J["CLIMBS"][i]
                for k in range(nb):
                    u = (k + g.uniform(0.25, 0.75)) / nb; px, pz = x0 + (x1 - x0) * u, z0 + (z1 - z0) * u; rr = g.uniform(1.7, 2.7) * (1 if i == 0 else 0.62)
                    if nz and cb["x0"] - 5 < px < cb["x1"] + 5: continue
                    o += [lump((px - nx * rr * 0.1, -pz + nz * rr * 0.1, lo + h * 0.34), rr, cols[k % 3], k * 5 + i, 3, 0.2, (1, 1, h / rr * 0.62)), lump((px + 1.3 * (1 if nz else 0), -pz + 1.2 * (0 if nz else 1), lo + 0.4), rr * 0.62, cols[(k + 1) % 3], k + 9, 2, 0.22, (1, 1, 1.1))]
                    o += foliage([((px + (1.4 if nz else nx * (-rr * 0.9)), -pz - (rr * 0.9 if nz else 1.0), lo + 0.35), 0.62), ((px + (0.7 if nz else nx * (-rr * 1.0)), -pz - (rr * 1.0 if nz else 0.2), lo + 0.25), 0.45)], ("lg1", "lg2", "lg3"), 0.3, k + i * 7, 7) if i < 3 else []
                    if i < 3: o.append(leafy([((px + g.uniform(-2.2, 2.2) * (1 if nz else 0) + nx * 0.25, -pz - nz * 0.25 + g.uniform(-2.2, 2.2) * (0 if nz else 1), y + 0.1 - q * 0.16), (nx, -nz, 0.4)) for q in range(9) for _ in range(5)], ("lg1", "lg2", "lg3"), 0.32, k, y - 1.6, y + 0.4, droop=0.7))
            climb = J["CLIMBS"][i]; r2 = round(L / 2.6)
            for k in range(r2): # boulders that grow out of the cliff
                u = (k + g.uniform(0.2, 0.8)) / r2; px, pz, ph = x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, lo + h * g.uniform(0.15, 0.8); rr = g.uniform(0.7, 1.35)
                if nz and climb["x0"] - 3.2 < px < climb["x1"] + 3.2: continue
                o.append(lump((px - nx * rr * 0.45, -pz + nz * rr * 0.45, ph), rr, cols[k % 3], k * 3 + i, 2, 0.22, (1.1, 1.1, 0.95)))
            for k in range(n): o.append(lump((x0 + (x1 - x0) * (k + 0.5) / n - nx * 0.15, -(z0 + (z1 - z0) * (k + 0.5) / n) + nz * 0.15, y - 0.12), 0.34, ("moss2", "moss", "rock2", "snow", "snow")[i], k + i, 1, 0.2, (1.5 if nz else 0.8, 0.8 if nz else 1.5, 0.42))) if g.random() < 0.8 else None
    for c, l in zip(J["CLIMBS"], J["LANDINGS"]): # the paths up, cut out of the rock
        n = 16; x0, x1, z0, z1 = c["x0"], c["x1"], -c["z0"], -c["z1"]; f = lambda x: c["y0"] + (c["y1"] - c["y0"]) * (x - x0) / (x1 - x0); lo = min(c["y0"], c["y1"])
        for k in range(n):
            xa, xb = x0 + (x1 - x0) * k / n, x0 + (x1 - x0) * (k + 1) / n; o.append(up(raw([(xa, z1, f(xa) + 0.01), (xb, z1, f(xb) + 0.01), (xb, z0, f(xb) + 0.01), (xa, z0, f(xa) + 0.01)], [(0, 1, 2, 3)], ("way", "rockw")[k % 2]))); w = raw([(xa, z1, lo - 0.1), (xb, z1, lo - 0.1), (xb, z1, f(xb)), (xa, z1, f(xa))], [(0, 1, 2, 3)], ("rock", "rock2", "rock3")[k % 3], smooth_normals=False); w.data.polygons[0].normal.y > 0 and w.data.flip_normals(); o.append(w)
            if k % 2 == 0: o += [pipe([(xa + 0.2, z1 + 0.14, f(xa) - 0.1), (xa + 0.2, z1 + 0.14, f(xa) + 0.95)], 0.05, "oakb", sides=6)]
        o += [pipe([(x0 + 0.2, z1 + 0.14, f(x0) + 0.85), (x1, z1 + 0.14, f(x1) + 0.85)], 0.025, "gold", sides=5)]; lx0, lx1, ly0, ly1, y = l["x0"], l["x1"], -l["z1"], -l["z0"], l["y"]; o += [box((lx1 - lx0, ly1 - ly0, y - lo), ((lx0 + lx1) / 2, (ly0 + ly1) / 2, (y + lo) / 2 - 0.004), "rock2", bevel=0.05), up(raw([(lx0, ly0, y + 0.01), (lx1, ly0, y + 0.01), (lx1, ly1, y + 0.01), (lx0, ly1, y + 0.01)], [(0, 1, 2, 3)], "way"))]
    for k in range(26): # boulders at the foot
        x = -35 + k * 2.8 + g.uniform(-0.6, 0.6)
        if 5 < x < 28: continue
        o.append(lump((x, 319.6 - g.uniform(0, 0.5), 0.2), g.uniform(0.5, 1.0), ("rock", "rock2", "rock3")[k % 3], k, 2, 0.18, (1, 0.7, 0.8)))
    fx, fz = J["MOUNT"]["falls"]["x"], J["MOUNT"]["falls"]["z"]; X, Y = fx, -fz # the waterfall from the second step into a basin on the first
    o += [raw([(X - 1.1 + a * 0.55, Y - 0.12 - 0.5 * math.sin(t * P2) * (1 if t else 1), 8.55 - 4.5 * t) for t in (0, 0.1, 0.35, 0.7, 1) for a in range(5)], [(j * 5 + k, j * 5 + k + 1, j * 5 + k + 6, j * 5 + k + 5) for j in range(4) for k in range(4)], "water2", "gloss")] + [up(o[-1])] if False else []
    vs = [(X - 1.1 + a * 0.55, Y - 0.1 - 0.55 * min(1, t * 2), 8.56 - 4.5 * t) for t in (0, 0.1, 0.35, 0.7, 1) for a in range(5)]; fall = raw(vs, [(j * 5 + k, j * 5 + k + 1, j * 5 + k + 6, j * 5 + k + 5) for j in range(4) for k in range(4)] + [(j * 5 + k + 5, j * 5 + k + 6, j * 5 + k + 1, j * 5 + k) for j in range(4) for k in range(4)], "water2", "gloss"); col = fall.data.color_attributes["Col"].data
    for p in fall.data.polygons:
        c3 = PAL[("water2", "snow", "water")[p.index % 3]]
        for li in p.loop_indices: col[li].color = (*c3, 1)
    o += [fall, up(raw([(X - 0.9, Y, 8.53), (X + 0.9, Y, 8.53), (X + 0.5, Y + 7, 8.53), (X - 0.5, Y + 7, 8.53)], [(0, 1, 2, 3)], "water")), disc(X, -(Y - 2.4), 2.2, "water", 4.03, 26, wob=0.08), disc(X, -(Y - 1.7), 1.1, "snow", 4.045, 20, wob=0.2)] + [lump((X + math.cos(t) * 2.35, Y - 2.4 + math.sin(t) * 2.35, 4.08), 0.34, ("rock", "rock2")[i % 2], i, 1, 0.2, (1, 1, 0.75)) for i, t in enumerate(TAU * k / 15 for k in range(15))]
    px, pz = 0, J["MOUNT"]["peak"]["z"]; o += [lathe([(1.3, 0), (1.2, 0.22), (0.9, 0.28)], (px, -pz, 22), "rock2", sides=10), pipe([(px, -pz, 22.2), (px, -pz, 26.4)], 0.07, "w", sides=8), ball(0.14, (px, -pz, 26.5), "sun", "brass")] + [lump((x, y, 22.1), r, "snow", k, 2, 0.15, (1, 1, 0.6)) for k, (x, y, r) in enumerate(((-5, 384, 1.3), (5.2, 384.5, 1.5), (-5.6, 378, 0.8), (5.7, 376, 0.9), (0, 385, 1.0)))]
    return o
@prop
def m_ridge(): # the high peaks behind, nobody gets there
    o = []; g = R(12)
    for k, (x, z, r, h) in enumerate(((-58, 440, 46, 50), (-16, 452, 50, 74), (34, 446, 44, 58), (74, 436, 38, 40), (-92, 430, 36, 34), (8, 424, 22, 34), (-34, 424, 20, 30), (48, 424, 20, 29))):
        n = 11; rings = [(1.0, 0), (0.8, 0.16), (0.58, 0.38), (0.36, 0.62), (0.17, 0.83)]; v = [(x, z, h)] + [(x + math.cos(TAU * i / n) * r * q * g.uniform(0.84, 1.16), z + math.sin(TAU * i / n) * r * q * g.uniform(0.84, 1.16) * 0.7, h * t * (g.uniform(0.9, 1.1) if t else 1) - 1) for q, t in rings for i in range(n)]
        f = [t for a in range(len(rings) - 1) for i in range(n) for p in [(1 + a * n + i, 1 + a * n + (i + 1) % n, 1 + (a + 1) * n + (i + 1) % n, 1 + (a + 1) * n + i)] for t in ((p[0], p[1], p[2]), (p[0], p[2], p[3]))] + [(1 + 4 * n + i, 1 + 4 * n + (i + 1) % n, 0) for i in range(n)]
        m = raw(v, f, "rock", smooth_normals=False); col = m.data.color_attributes["Col"].data
        for p in m.data.polygons:
            hh = p.center.z / h; c3 = PAL[g.choice(("snow", "snow2")) if hh > 0.6 or (hh > 0.45 and p.index % 3 == 0) else g.choice(("moss3", "moss", "rock3")) if hh < 0.16 else g.choice(("rock", "rock2", "rock3"))]
            for li in p.loop_indices: col[li].color = (*c3, 1)
        o.append(m)
    return o
@prop
def m_land(): # the country on both sides, seen from the mountain and from the air: hills, woods, and the sea where the town is
    o = []; g = R(21); f = lambda x, z: max(0, (abs(x) - 46) / 30) * (4.5 + 4 * math.sin(z * 0.045 + x * 0.03) + 3 * math.sin(z * 0.11 + 1.3) * math.cos(x * 0.07)) * min(1, max(0, (-92 - z) / 40)) - 0.15
    for s in (-1, 1):
        nx, nz = 9, 30; X = [44.4 + (i / nx) ** 1.3 * 130 for i in range(nx + 1)]; Z = [-440 + 345 * j / nz for j in range(nz + 1)]; v = [(s * x, -z, f(x, z)) for z in Z for x in X]; w = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]; m = raw(v, [t for p in w for t in ((p[0], p[1], p[2]), (p[0], p[2], p[3]))], "moss", smooth_normals=False); up(m); col = m.data.color_attributes["Col"].data
        if sum(p.normal.z for p in m.data.polygons) < 0: m.data.flip_normals()
        for p in m.data.polygons:
            h = p.center.z; c3 = PAL["way" if p.center.y < 104 else g.choice(("moss", "moss2", "moss3", "oakl3")) if h < 9 else g.choice(("rock", "moss3"))]
            for li in p.loop_indices: col[li].color = (*c3, 1)
        o.append(m)
        for k in range(330):
            x, z = 48 + g.random() ** 1.4 * 108, g.uniform(-425, -112); y = f(x, z); q = g.uniform(1.6, 3.0); c = ("moss3", "oakl3", "moss", "autumn")[k % 4 if k % 9 == 0 else k % 3]; a = g.random(); o.append(raw([(s * x, -z, y + q * 2.3)] + [(s * x + math.cos(a + TAU * i / 5) * q * 0.75, -z + math.sin(a + TAU * i / 5) * q * 0.75, y + 0.1) for i in range(5)], [(0, i + 1, (i + 1) % 5 + 1) for i in range(5)], c, smooth_normals=False))
        o.append(up(raw([(s * 44.6, 96, -0.3), (s * 300, 96, -0.3), (s * 300, -140, -0.3), (s * 44.6, -140, -0.3)], [(0, 1, 2, 3)], "water")))
    for q in o:
        if len(q.data.polygons) == 5 and q.data.polygons[0].normal.z < 0: q.data.flip_normals()
    return o
@prop
def m_flag(): return [raw([(0.0 + 0.3 * i, math.sin(i * 1.2) * 0.1, z + 0.03 * i) for i in range(6) for z in (0, 0.95)], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(5)] + [(i * 2 + 1, i * 2 + 3, i * 2 + 2, i * 2) for i in range(5)], "coral2"), ball(0.16, (0.75, -0.06, 0.55), "w", sub=2, scale=(1.4, 0.2, 0.5))]
@prop
def m_hut(): # open to the south; the floor is at the origin
    o = [box((6, 4.9, 0.06), (0, 0.1, 0.0), "plank2", bevel=0.01)] + [cyl(0.16, 6.3, (0, 2.45, 0.16 + k * 0.31), ("oakb", "oakb2")[k % 2], sides=10, rot=(0, P2, 0), bevel=0.01) for k in range(9)] + [cyl(0.16, 5.1, (s * 2.85, 0.1, 0.16 + k * 0.31), ("oakb2", "oakb")[k % 2], sides=10, rot=(P2, 0, 0), bevel=0.01) for s in (-1, 1) for k in range(9)] + [cyl(0.16, 2.1, (s * 1.95, -2.25, 0.16 + k * 0.31), ("oakb", "oakb2")[k % 2], sides=10, rot=(0, P2, 0), bevel=0.01) for s in (-1, 1) for k in range(9)]
    for s in (-1, 1):
        for i in range(10): y0, y1 = -2.9 + i * 0.6, -2.9 + (i + 1) * 0.6; o.append(raw([(0, y0, 4.5), (0, y1, 4.5), (s * 3.6, y1, 2.55), (s * 3.6, y0, 2.55), (0, y0, 4.38), (0, y1, 4.38), (s * 3.6, y1, 2.42), (s * 3.6, y0, 2.42)], [(0, 1, 2, 3), (7, 6, 5, 4), (3, 2, 6, 7), (0, 3, 7, 4), (1, 5, 6, 2)], ("cap", "coral2")[i % 2])); 
        o += [lump((s * 1.6, -2 + i * 1.3, 3.75), 0.75, "snow", i, 2, 0.15, (1.3, 1.1, 0.3)) for i in range(4)]
    for y in (-2.25, 2.45): o.append(raw([(-3, y, 2.9), (3, y, 2.9), (0, y, 4.42)], [(0, 1, 2), (2, 1, 0)], "oakb2"))
    o += [cyl(0.34, 0.1, (0, -2.3, 3.5), "sun", "brass", sides=20, rot=(P2, 0, 0)), cyl(0.28, 0.13, (0, -2.3, 3.5), "glow", "glow", sides=20, rot=(P2, 0, 0)), box((0.8, 0.8, 4.9), (1.9, 2.5, 2.45), "rock", bevel=0.05), box((1.5, 0.7, 1.3), (1.0, 2.0, 0.65), "rock2", bevel=0.05), box((0.8, 0.1, 0.75), (1.0, 1.64, 0.5), "inky", bevel=0.02), lathe([(0, 0), (0.2, 0.1), (0.15, 0.3), (0, 0.6)], (1.0, 1.58, 0.2), "ember", "glow", sides=8), box((1.7, 0.5, 0.1), (1.0, 1.85, 1.36), "plank2", bevel=0.02)] + [cyl(0.07, 0.2, (0.5 + k * 0.4, 1.8, 1.5), ("sun", "teal", "coral2")[k], sides=12, bevel=0.01) for k in range(3)]
    return o + [box((1.5, 0.7, 0.08), (-1.4, 0.8, 0.75), "plank", bevel=0.02)] + [box((0.08, 0.6, 0.72), (-1.4 + s * 0.6, 0.8, 0.37), "plank2", bevel=0.01) for s in (-1, 1)] + [lathe([(0.03, 0), (0.1, 0.03), (0.12, 0.14), (0.1, 0.14), (0, 0.05)], (-1.7 + k * 0.5, 0.75, 0.79), ("w", "coral2")[k % 2], sides=12) for k in range(2)] + lantern(0, 0.3, 2.6) + [box((1.6, 1.9, 0.05), (-0.2, -0.9, 0.05), "coral2", bevel=0.01), box((1.3, 1.6, 0.06), (-0.2, -0.9, 0.05), "sun", bevel=0.01)]
@prop
def m_fir(): return conifer(5.2, 1.5, 5, snow=True)
P["m_fir_f"] = lambda: conifer(5.2, 1.5, 5, snow=True, far=True)
@prop
def m_snowman(): return [lump((0, 0, 0.42), 0.5, "snow", 1, 3, 0.03), lump((0, 0, 1.05), 0.36, "snow", 2, 3, 0.03), lump((0, 0, 1.52), 0.26, "snow", 3, 3, 0.03)] + face2(0, -0.25, 1.58, 0.09, 0.045) + [cyl(0.045, 0.3, (0, -0.38, 1.5), "autumn", sides=8, r2=0.005, rot=(P2, 0, 0), bevel=0), torus(0.25, 0.06, (0, 0, 1.3), "teal", seg=20, sides=7), box((0.13, 0.05, 0.4), (0.14, -0.3, 1.1), "teal", bevel=0.02), cyl(0.3, 0.04, (0, 0, 1.75), "inky", sides=18), cyl(0.19, 0.3, (0, 0, 1.9), "inky", sides=18, bevel=0.01), torus(0.195, 0.025, (0, 0, 1.8), "coral2", seg=18, sides=5)] + [ball(0.035, (0, -0.37, 0.95 + k * 0.14), "inky", sub=1) for k in range(3)] + [pipe([(s * 0.3, 0, 1.1), (s * 0.7, -0.05, 1.35), (s * 0.85, -0.05, 1.55)], 0.025, "oakb", sides=5) for s in (-1, 1)]
@prop
def m_goat():
    o = [ball(0.34, (0, 0, 0.72), "w", sub=3, scale=(0.8, 1.3, 0.85)), ball(0.19, (0, -0.52, 1.08), "w", sub=3, scale=(0.85, 1.1, 1)), ball(0.11, (0, -0.72, 1.0), "stem", sub=2), pipe([(0, -0.32, 0.85), (0, -0.48, 1.05)], 0.15, "w", sides=9), cyl(0.05, 0.2, (0, -0.7, 0.84), "rockw", sides=6, r2=0.01, rot=(math.pi, 0, 0), bevel=0)] + [pipe([(sx * 0.16, sy * 0.28, 0.6), (sx * 0.17, sy * 0.3, 0.04)], 0.055, "w", sides=7) for sx in (-1, 1) for sy in (-1, 1)] + [cyl(0.06, 0.08, (sx * 0.17, sy * 0.3, 0.04), "inky", sides=8, bevel=0.01) for sx in (-1, 1) for sy in (-1, 1)]
    return o + [pipe([(s * 0.07, -0.47, 1.24), (s * 0.12, -0.36, 1.42), (s * 0.18, -0.18, 1.42)], 0.035, "rockw", sides=7, r2=0.01) for s in (-1, 1)] + [ball(0.08, (s * 0.2, -0.47, 1.1), "stem", sub=1, scale=(1.4, 0.5, 0.6)) for s in (-1, 1)] + face2(0, -0.68, 1.12, 0.08, 0.035) + [pipe([(0, 0.42, 0.82), (0, 0.52, 0.95)], 0.05, "w", sides=6, r2=0.02), torus(0.15, 0.022, (0, -0.4, 0.95), "coral2", seg=16, sides=5, rot=(0.8, 0, 0)), ball(0.05, (0, -0.52, 0.82), "sun", "brass", sub=1)]
@prop
def m_glider(): # colourful wing over somebody's head; origin = the hands
    n = 10; o = []
    for i in range(n):
        a, b = -2.1 + 4.2 * i / n, -2.1 + 4.2 * (i + 1) / n; h = lambda x: 1.9 - 0.2 * x * x * 0.55; o.append(raw([(a, -0.55, h(a)), (b, -0.55, h(b)), (b, -0.2, h(b) + 0.14), (a, -0.2, h(a) + 0.14), (b, 0.65, h(b) - 0.05), (a, 0.65, h(a) - 0.05)], [(0, 1, 2, 3), (3, 2, 4, 5), (3, 2, 1, 0), (5, 4, 2, 3)], ("coral2", "w", "teal", "sun")[i % 4]))
    return o + [pipe([(s * x, y, 1.9 - 0.11 * x * x), (s * 0.28, -0.1, 0.0)], 0.008, "inky", sides=3) for s in (-1, 1) for x in (0.5, 1.2, 1.9) for y in (-0.4, 0.5)] + [pipe([(-0.34, -0.1, 0), (0.34, -0.1, 0)], 0.025, "navy", sides=7)]

BIG[0] = 34
only = os.environ.get("ONLY_MODEL")
for name, fn in P.items():
    if only and name not in only.split(","): continue
    join(name, fn())
print("WOOD COUNT", len(P))
if only:
    for ob in list(bpy.context.scene.collection.objects): shade(ob)
    preview("park.png", preview_dir())
else: done("wood", {"*": 26000, "w_ground": 70000, "w_maze": 90000, "m_mount": 120000, "m_land": 20000})
