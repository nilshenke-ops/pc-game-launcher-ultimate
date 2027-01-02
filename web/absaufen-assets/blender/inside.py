"""The rooms of all the shops and houses: papered walls, panelling, stucco, parquet and carpets for everybody, and the whole
furniture of the four houses on the square. Measures come from houses.json (node absaufen-assets/park-data.mjs)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "park.py")).read().split("# ───────── big wheel")[0])
H = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "houses.json"))); T = 0.3
ALL = {h["id"]: h for h in H["old"] + H["town"]}; R = random.Random(21)
def shade_of(c, f): c = col(c); return tuple(min(1, x * f) for x in c)
def col(c): return PAL[c] if c in PAL else hex_rgb(c) if isinstance(c, str) else c
def wall(h, side):
    """Frame of a wall: x along it, -y out into the room, z up; and its length."""
    x0, x1, z0, z1 = h["x0"] + T, h["x1"] - T, h["z0"] + T, h["z1"] - T; mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
    at, turn, l = {"back": ((mx, -z0), 0, x1 - x0), "left": ((x0, -mz), P2, z1 - z0), "right": ((x1, -mz), -P2, z1 - z0), "front": ((mx, -z1), math.pi, x1 - x0)}[side]
    return Matrix.Translation((*at, 0)) @ Matrix.Rotation(turn, 4, "Z"), l
def hang(m, objs):
    objs = list(flat(objs)); bpy.context.view_layer.update()
    for o in objs: o.matrix_world = m @ o.matrix_world
    return objs
def quad(u0, u1, z0, z1, out, color, mat="matte"): o = raw([(u0, -out, z0), (u1, -out, z0), (u1, -out, z1), (u0, -out, z1)], [(0, 1, 2, 3)], col(color), mat, smooth_normals=False); return o
# id: paper, second paper, panelling, ceiling, carpet, its border, motif
STYLE = dict(
    office=("#4F6B5A", "#48634F", "#5A3522", "#E9DCC0", "#7E2F3E", "#D9A441", "leaf"), shop=("#DCE7DF", "#CBDDD6", "#2C6E73", "#F2E8D2", "#2E6F8F", "#F2E8D2", "wave"), wardrobe=("#F6E6D3", "#F0D6C4", "#7B3F52", "#FBF3E2", "#A8384E", "#F1C155", "rose"), press=("#C9BBA6", "#BFAF98", "#3B4A5C", "#E4D8C4", "#4A5F78", "#D9A441", "gear"),
    bakery=("#F7E8CB", "#F1DDB6", "#A8683C", "#FFF6E4", "#C9804A", "#F7E8CB", "leaf"), florist=("#E6F0DC", "#D8E8CC", "#4F7F56", "#F8FBEF", "#6FA067", "#F7D6E0", "rose"), ice=("#FBE4EC", "#F6D3E0", "#5FA9A6", "#FFF8FB", "#8FD0CB", "#FFFFFF", "dot"), grill=("#DDEAF0", "#CCDFE9", "#2F5F7F", "#F5F9FB", "#2F6F8F", "#F2D24B", "wave"),
    post=("#F4E2B8", "#ECD49C", "#39506E", "#FBF4E0", "#39506E", "#D9A441", "dot"), tailor=("#EADFF2", "#DDCCEA", "#5B3E78", "#FAF6FD", "#6B4287", "#F1C155", "rose"), hotel=("#F1DCC9", "#E8CBB2", "#6A2A33", "#FBF1E4", "#A82F3E", "#F1C155", "leaf"), noodles=("#F6DDC4", "#EFCBA6", "#7F2631", "#FBEFE0", "#B23A48", "#F1C155", "wave"),
    duel=("#F2D3C4", "#EABFAC", "#5A2430", "#F8E9DC", "#8E2F35", "#F1C155", "dot"), bets=("#DDF0EA", "#C8E5DC", "#2C6E73", "#F6FBF6", "#2F7F79", "#FFD0D8", "wave"),
    home=("#DCEBE4", "#CBE0D6", "#8A5A36", "#F8F5E8", "#D97A5A", "#F6E7C8", "dot"), gym=("#E1E6EF", "#D0D8E6", "#4A5C86", "#F5F7FB", "#F59E3A", "#FFFFFF", "dot"), music=("#EBD9E8", "#DEC4DA", "#6A3560", "#FAF2F8", "#7B3F6B", "#F1C155", "wave"), toys=("#FFF0C4", "#FFE4A0", "#C9483A", "#FFFBEA", "#3D6FB5", "#FFD36B", "dot"),
    workshop=("#E2DBD0", "#D3CABB", "#4F6B7A", "#F3EEE4", "#7C6A5A", "#D9A441", "gear"), cinema=("#3E4F7E", "#364570", "#8E2F35", "#2C365A", "#A82F3E", "#F1C155", "dot"), candy=("#FFE3EC", "#FFD0DF", "#8C5BB5", "#FFF7FA", "#E79BB4", "#FFFFFF", "dot"), books=("#5E4636", "#553F30", "#3A2A1E", "#D8C4A0", "#2F5A5E", "#D9A441", "leaf"))
def motif(kind, u, z, c):
    if kind == "dot": return [raw([(u + math.cos(TAU * i / 8) * 0.045, -0.026, z + math.sin(TAU * i / 8) * 0.045) for i in range(8)], [tuple(range(8))], c, smooth_normals=False)]
    if kind == "wave": return [raw([(u - 0.1, -0.026, z), (u - 0.05, -0.026, z + 0.035), (u, -0.026, z), (u + 0.05, -0.026, z + 0.035), (u + 0.1, -0.026, z), (u + 0.05, -0.026, z + 0.012), (u, -0.026, z - 0.022), (u - 0.05, -0.026, z + 0.012)], [(0, 7, 1), (7, 6, 2, 1), (6, 5, 3, 2), (5, 4, 3)], c, smooth_normals=False)]
    if kind == "gear": return [raw([(u + math.cos(TAU * i / 16) * (0.06 if i % 4 < 2 else 0.045), -0.026, z + math.sin(TAU * i / 16) * (0.06 if i % 4 < 2 else 0.045)) for i in range(16)], [tuple(range(16))], c, smooth_normals=False)]
    if kind == "leaf": return [raw([(u, -0.026, z - 0.09), (u + s * 0.05, -0.026, z - 0.01), (u + s * 0.02, -0.026, z + 0.08), (u, -0.026, z + 0.02)], [(0, 1, 2, 3)], c, smooth_normals=False) for s in (-1, 1)]
    return [raw([(u, -0.026, z)] + [(u + math.cos(TAU * i / 10) * (0.065 if i % 2 else 0.035), -0.026, z + math.sin(TAU * i / 10) * (0.065 if i % 2 else 0.035)) for i in range(10)], [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], c, smooth_normals=False)]
def shell(h):
    paper, paper2, panel, ceil, rug, rim, mot = STYLE[h["id"]]; P1, P3 = hex_rgb(paper), hex_rgb(paper2); D1, D2, TR = shade_of(panel, 0.82), shade_of(panel, 1.12), shade_of(panel, 1.0); top = h["h"] - 0.21; o = []; dado = 1.02
    mark = tuple(a * 0.72 + b * 0.28 for a, b in zip(P3, hex_rgb(rim)))
    for side in ("back", "left", "right", "front"):
        m, l = wall(h, side); q = []; L = l / 2; gaps = [(-L, L)]
        if side == "front": a = h["door"] / 2 + 0.02; gaps = [(-L, -a), (a, L)] if L - a > 0.15 else []
        for u0, u1 in gaps:
            w_ = u1 - u0; n = max(1, round(w_ / 0.46)); s = w_ / n; win = side == "front" and w_ > 1.0
            for i in range(n):
                a, b = u0 + i * s, u0 + (i + 1) * s
                for z0, z1 in ((dado, (dado + top) / 2), ((dado + top) / 2, top)): q.append(quad(a, b, z0, z1, 0.02, P1 if i % 2 else P3))
                if not win: q += [x for k in range(3) for x in motif(mot, (a + b) / 2, 1.38 + k * 0.52 + (0.26 if i % 2 else 0), mark) if 1.38 + k * 0.52 + (0.26 if i % 2 else 0) < top - 0.22]
            n = max(1, round(w_ / 0.72)); s = w_ / n
            q.append(quad(u0, u1, 0.04, dado, 0.02, D1))
            for i in range(n): c = u0 + (i + 0.5) * s; q += [box((s - 0.13, 0.03, 0.62), (c, -0.032, 0.56), D2, bevel=0.012), box((s - 0.3, 0.022, 0.44), (c, -0.052, 0.56), TR, bevel=0.01)]
            m_ = (u0 + u1) / 2; q += [box((w_, 0.07, 0.17), (m_, -0.045, 0.125), TR, bevel=0.02), box((w_, 0.09, 0.06), (m_, -0.05, dado), "sun", "brass", bevel=0.02) if h["id"] in ("hotel", "cinema", "office", "wardrobe") else box((w_, 0.09, 0.06), (m_, -0.05, dado), D2, bevel=0.02), box((w_, 0.06, 0.1), (m_, -0.04, top - 0.05), hex_rgb(ceil), bevel=0.02), box((w_, 0.12, 0.06), (m_, -0.06, top - 0.02), hex_rgb(ceil), bevel=0.02)]
            if win: # the window from inside: evening light, curtains, a sill with a plant
                c, ww = m_, min(1.1, w_ - 0.4); q += [box((ww + 0.16, 0.05, 1.26), (c, -0.04, 1.78), "w", bevel=0.015), box((ww, 0.06, 1.1), (c, -0.045, 1.78), "glow", "glow", bevel=0)] + [box((0.05, 0.08, 1.1), (c, -0.05, 1.78), "w", bevel=0), box((ww, 0.08, 0.05), (c, -0.05, 1.9), "w", bevel=0), box((ww + 0.3, 0.2, 0.06), (c, -0.1, 1.14), "w", bevel=0.02), pipe([(c - ww / 2 - 0.2, -0.14, 2.5), (c + ww / 2 + 0.2, -0.14, 2.5)], 0.022, "sun", "brass", sides=7)]
                for g in (-1, 1): q.append(drape(c + g * (ww / 2 + 0.02), 0.34, 1.0, 2.48, hex_rgb(rug), -0.14, g))
        if side == "front" and gaps: a = h["door"] / 2; q += [box((0.12, 0.1, 2.5), (g * (a + 0.05), -0.05, 1.27), "w", bevel=0.02) for g in (-1, 1)]
        o += hang(m, q)
    x0, x1, z0, z1 = h["x0"] + T, h["x1"] - T, h["z0"] + T, h["z1"] - T; X, Z = x1 - x0, z1 - z0; mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
    n, k = max(2, round(X / 1.4)), max(2, round(Z / 1.4)); a, b = X / n, Z / k # coffered ceiling
    o.append(raw([(x0 + i * a, -(z0 + j * b), top) for j in range(k + 1) for i in range(n + 1)], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k) for i in range(n)], hex_rgb(ceil), smooth_normals=False)); f = o[-1].data
    if f.polygons[0].normal.z > 0: f.flip_normals()
    o += [box((0.13, Z, 0.09), (x0 + i * a, -mz, top - 0.045), TR if h["id"] in ("office", "books", "press", "workshop") else shade_of(ceil, 0.9), bevel=0.02) for i in range(1, n)] + [box((X, 0.1, 0.07), (mx, -(z0 + j * b), top - 0.035), TR if h["id"] in ("office", "books", "press", "workshop") else shade_of(ceil, 0.9), bevel=0.018) for j in range(1, k)]
    # parquet, laid in offset rows
    w0 = ("#B07A4A", "#A36E41", "#BA8655", "#98643A"); rows = round(Z / 0.21); d = Z / rows; vs, fs, cs = [], [], []
    for j in range(rows):
        x = x0 - (j * 0.37) % 1.1
        while x < x1:
            a0, a1 = max(x0, x) + 0.004, min(x1, x + 1.1) - 0.004; x += 1.1
            if a1 - a0 < 0.03: continue
            i = len(vs); vs += [(a0, -(z0 + j * d + 0.004), 0.052), (a1, -(z0 + j * d + 0.004), 0.052), (a1, -(z0 + (j + 1) * d - 0.004), 0.052), (a0, -(z0 + (j + 1) * d - 0.004), 0.052)]; fs.append((i + 3, i + 2, i + 1, i)); cs.append(hex_rgb(R.choice(w0)))
    fl = raw(vs, fs, "plank", smooth_normals=False); c = fl.data.color_attributes["Col"].data
    for p in fl.data.polygons:
        for li in p.loop_indices: c[li].color = (*cs[p.index], 1)
    o += [fl, raw([(x0, -z0, 0.05), (x1, -z0, 0.05), (x1, -z1, 0.05), (x0, -z1, 0.05)], [(3, 2, 1, 0)], "#6A4326" if False else hex_rgb("#6A4326"), smooth_normals=False)]
    if h["id"] not in ("hotel", "cinema", "home", "gym", "duel"): # carpet with a border and fringes, in front of the counter
        cw, cd, cx, cz = min(X - 2.2, 3.4), min(Z - 2.8, 1.9), mx, z1 - 0.5 - min(Z - 2.8, 1.9) / 2
        for g, c, t in ((0, hex_rgb(rim), 0.058), (0.1, hex_rgb(rug), 0.062), (0.26, hex_rgb(rim), 0.064), (0.3, shade_of(rug, 0.86), 0.066)): o.append(raw([(cx - cw / 2 + g, -(cz + cd / 2 - g), t), (cx + cw / 2 - g, -(cz + cd / 2 - g), t), (cx + cw / 2 - g, -(cz - cd / 2 + g), t), (cx - cw / 2 + g, -(cz - cd / 2 + g), t)], [(0, 1, 2, 3)], c, smooth_normals=False))
        o += [raw([(cx + dx - 0.16, -cz, 0.068), (cx + dx, -cz - 0.2, 0.068), (cx + dx + 0.16, -cz, 0.068), (cx + dx, -cz + 0.2, 0.068)], [(0, 1, 2, 3)], hex_rgb(rim), smooth_normals=False) for dx in (-cw * 0.27, 0, cw * 0.27)]
    for side in ("left", "right"): # lamps on the walls
        m, l = wall(h, side); o += hang(m, [q for u in (-l / 2 + 0.5,) for q in (cyl(0.07, 0.03, (u, -0.05, 2.0), "sun", "brass", sides=14, rot=(P2, 0, 0)), pipe([(u, -0.05, 2.0), (u, -0.17, 1.96), (u, -0.2, 2.06)], 0.015, "sun", "brass", sides=6), lathe([(0.05, 0), (0.1, 0.09), (0.085, 0.17)], (u, -0.2, 2.06), "glow", "glow", sides=12))])
    return o
def drape(u, wide, z0, z1, c, y=-0.1, gather=0, n=10):
    """A curtain in folds; gather = the side it is tied to."""
    vs, fs = [], []; Zs = (z1, z1 - 0.12, (z0 + z1) / 2, z0 + (z1 - z0) * 0.3, z0)
    for j, z in enumerate(Zs):
        k = (1, 1, 0.86, 0.5 if gather else 0.95, 0.72 if gather else 1.0)[j]
        for i in range(n + 1): t = i / n - 0.5; vs.append((u + (t * k + gather * (1 - k) * 0.5) * wide, y - 0.035 * math.sin(i * math.pi) - (0.03 if i % 2 else -0.01), z))
    for j in range(len(Zs) - 1):
        for i in range(n): a = j * (n + 1) + i; fs.append((a, a + n + 1, a + n + 2, a + 1))
    o = raw(vs, fs, c, smooth_normals=False); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.012); bm.to_mesh(o.data); bm.free()
    for d in o.data.color_attributes["Col"].data: d.color = (*c, 1)
    return o

# ───────── furniture ───────── (on a wall: x along it, -y into the room)
def shelf(u, wide, levels, depth=0.34, z0=0.0, top=2.5, c="plank2", c2="plank"):
    """A bookcase with turned feet, a cornice and boards at the given heights."""
    y = -depth / 2 - 0.05; o = [box((wide, 0.03, top - z0), (u, -0.045, (top + z0) / 2), shade_of(c, 0.75), bevel=0), box((wide + 0.12, depth + 0.08, 0.09), (u, y, top), c, bevel=0.03), box((wide + 0.06, depth + 0.03, 0.05), (u, y, top - 0.07), "sun", "brass", bevel=0.015)] + [box((0.06, depth, top - z0), (u + s * (wide / 2 - 0.03), y, (top + z0) / 2), c, bevel=0.015) for s in (-1, 1)]
    return o + [box((wide - 0.08, depth, 0.045), (u, y, z), c2, bevel=0.012) for z in levels] + ([box((wide + 0.04, depth + 0.04, 0.12), (u, y, 0.06), c, bevel=0.02)] if z0 == 0 else [])
def hat(kind, c, c2, s=1.0):
    """Stands on the origin."""
    o = []
    if kind == "top": o = [lathe([(0.2, 0), (0.205, 0.015), (0.12, 0.02), (0.115, 0.24), (0.13, 0.27), (0.0, 0.275)], color=c, sides=20), torus(0.121, 0.022, (0, 0, 0.05), c2, seg=20, sides=6)]
    elif kind == "bowler": o = [lathe([(0.18, 0.02), (0.185, 0.03), (0.12, 0.02), (0.12, 0.09), (0.095, 0.15), (0.0, 0.175)], color=c, sides=20), torus(0.122, 0.016, (0, 0, 0.045), c2, seg=20, sides=6)]
    elif kind == "straw": o = [lathe([(0.23, 0), (0.235, 0.015), (0.12, 0.02), (0.115, 0.11), (0.0, 0.115)], color=c, sides=22), cyl(0.122, 0.045, (0, 0, 0.045), c2, sides=22, bevel=0)]
    elif kind == "captain": o = [cyl(0.125, 0.07, (0, 0, 0.045), c2, sides=20, bevel=0.01), lathe([(0.125, 0), (0.175, 0.05), (0.16, 0.09), (0.0, 0.1)], (0, 0, 0.075), c, sides=20), ball(0.1, (0, -0.1, 0.02), "inky", scale=(1.1, 0.8, 0.18)), ball(0.028, (0, -0.128, 0.06), "sun", "brass", scale=(1, 0.5, 1)), torus(0.127, 0.008, (0, 0, 0.03), "sun", "brass", seg=20, sides=5)]
    elif kind == "beret": o = [ball(0.17, (0.02, 0, 0.06), c, sub=3, scale=(1, 1, 0.42)), cyl(0.11, 0.035, (0, 0, 0.018), c2, sides=18, bevel=0.005), pipe([(0.02, 0, 0.12), (0.03, 0, 0.16)], 0.01, c, sides=5)]
    elif kind == "beanie": o = [ball(0.13, (0, 0, 0.07), c, sub=3, scale=(1, 1, 1.05)), torus(0.125, 0.032, (0, 0, 0.03), c2, seg=20, sides=7), ball(0.05, (0, 0, 0.22), c2, sub=2)]
    elif kind == "wizard": o = [lathe([(0.21, 0), (0.215, 0.012), (0.12, 0.02), (0.07, 0.18), (0.02, 0.33), (0.0, 0.35)], color=c, sides=20), torus(0.118, 0.016, (0, 0, 0.035), c2, seg=20, sides=6)] + [ball(0.018, (math.sin(a) * r, math.cos(a) * r, z), "sun", "glow", sub=1) for a, r, z in ((0.4, 0.09, 0.12), (2.2, 0.075, 0.18), (3.3, 0.1, 0.1), (4.4, 0.055, 0.23))]
    elif kind == "souwester": o = [lathe([(0.2, 0.0), (0.21, 0.01), (0.125, 0.05), (0.115, 0.12), (0.06, 0.17), (0.0, 0.18)], color=c, sides=20), torus(0.126, 0.01, (0, 0, 0.05), c2, seg=20, sides=5)]
    for x in o: x.scale = [v * s for v in x.scale]; x.location = [v * s for v in x.location]
    return o
def put(objs, p, turn=0): return hang(Matrix.Translation(p) @ Matrix.Rotation(turn, 4, "Z"), objs)
def garment(c, c2, kind=0):
    """A coat, shirt or dress on its hanger; the hook is at the origin, it hangs down; seen from the side of the rail (thin along x)."""
    long = (0.62, 0.74, 0.92)[kind]; prof = [(0.2, -0.1), (0.19, -0.2), (0.155, -0.36), (0.17 + 0.05 * kind, -long)]; vs = []
    for d, z in prof: vs += [(-0.045, -d, z), (0.045, -d, z), (0.045, d, z), (-0.045, d, z)]
    o = [raw(vs, [(i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k) for i in range(3) for k in range(4)] + [(0, 1, 2, 3), (12, 13, 14, 15)], c), pipe([(0, 0, -0.06), (0, 0.02, 0.0), (0, 0, 0.03), (0, -0.025, 0.01)], 0.007, "steelb", "brass", sides=5), pipe([(0, -0.19, -0.11), (0, 0, -0.05), (0, 0.19, -0.11)], 0.012, "plank", sides=5)]
    o += [pipe([(0, s * 0.18, -0.13), (0, s * 0.255, -0.32), (0, s * 0.25, -0.52)], 0.05, c, sides=7, r2=0.042) for s in (-1, 1)] + [torus(0.05, 0.011, (0, s * 0.25, -0.52), c2, seg=10, sides=5) for s in (-1, 1)]
    return o + [box((0.096, 0.41 + 0.1 * kind, 0.03), (0, 0, -long + 0.03), c2, bevel=0)] + [ball(0.014, (0.05, -0.02, -0.2 - i * 0.11), "sun", "brass", sub=1) for i in range(4)]
def figure(c, c2, hatk, hc, hc2):
    """A tailor's dummy in full dress."""
    o = [lathe([(0.24, 0), (0.22, 0.04), (0.05, 0.08), (0.035, 0.75)], color="plank2", sides=16)] + [lathe([(0.17, 0.66), (0.2, 0.7), (0.17, 0.95), (0.21, 1.15), (0.23, 1.32), (0.17, 1.44), (0.06, 1.5), (0.055, 1.58)], color=c, sides=20)]
    o += [ball(0.115, (0, 0, 1.68), "w", sub=3, scale=(0.92, 1, 1.12)), raw([(-0.05, -0.175, 0.98), (0.05, -0.175, 0.98), (0.085, -0.2, 1.38), (-0.085, -0.2, 1.38)], [(0, 1, 2, 3)], "w"), ball(0.035, (0, -0.215, 1.36), c2, sub=2), pipe([(0, -0.205, 1.33), (0.015, -0.225, 1.2), (0, -0.2, 1.06)], 0.022, c2, sides=6, r2=0.03)]
    for s in (-1, 1): o += [pipe([(s * 0.2, 0, 1.36), (s * 0.29, -0.02, 1.14), (s * 0.24, -0.12, 0.95)], 0.062, c, sides=8, r2=0.05), torus(0.05, 0.014, (s * 0.24, -0.12, 0.95), c2, seg=10, sides=5), ball(0.045, (s * 0.235, -0.14, 0.9), "w", sub=2), raw([(s * 0.05, -0.2, 1.38), (s * 0.15, -0.19, 1.36), (s * 0.1, -0.215, 1.15), (s * 0.03, -0.2, 1.05)], [(0, 1, 2, 3)], shade_of(c, 1.3))]
    return o + [ball(0.013, (0.0, -0.21, 1.0 + i * 0.09), "sun", "brass", sub=1) for i in range(3)] + put(hat(hatk, hc, hc2, 1.05), (0, 0, 1.75))
def boots(c): return [q for s in (-0.06, 0.06) for q in (pipe([(s, 0.02, 0.05), (s, 0.03, 0.24)], 0.042, c, sides=8), ball(0.05, (s, -0.03, 0.045), c, scale=(0.9, 1.7, 0.8), sub=2), box((0.09, 0.19, 0.02), (s, -0.01, 0.01), "inky", bevel=0.005))]
def bottle(c, s=1.0): return [lathe([(0.055 * s, 0), (0.06 * s, 0.01), (0.06 * s, 0.13 * s), (0.02 * s, 0.19 * s), (0.02 * s, 0.25 * s), (0.0, 0.25 * s)], color=c, sides=12), cyl(0.022 * s, 0.03 * s, (0, 0, 0.26 * s), "cork", sides=8, bevel=0)]
def barrel(r=0.27, h_=0.7, c="plank"): return [lathe([(r * 0.84, 0), (r, h_ * 0.5), (r * 0.84, h_), (r * 0.76, h_), (r * 0.76, h_ - 0.03), (0, h_ - 0.03)], color=c, sides=16)] + [torus(r * k, 0.018, (0, 0, h_ * z), "inky", seg=18, sides=5) for k, z in ((0.9, 0.15), (0.9, 0.85), (0.985, 0.38), (0.985, 0.62))]
def crate(s=0.5): return [box((s, s, s * 0.9), (0, 0, s * 0.45), "plank", bevel=0.02)] + [box((s + 0.02, s + 0.02, s * 0.12), (0, 0, z * s * 0.9), "plank2", bevel=0.01) for z in (0.08, 0.92)] + [box((0.05, s + 0.015, s * 0.9), (k * s * 0.44, 0, s * 0.45), "plank2", bevel=0.01) for k in (-1, 1)]
def lantern(c="sun"): return [cyl(0.075, 0.03, (0, 0, 0.015), c, "brass", sides=12, bevel=0.005), cyl(0.05, 0.15, (0, 0, 0.1), "glow", "glow", sides=10, bevel=0), lathe([(0.085, 0), (0.05, 0.05), (0.015, 0.08)], (0, 0, 0.18), c, "brass", sides=12), torus(0.045, 0.008, (0, 0, 0.3), c, "brass", seg=12, sides=5, rot=(P2, 0, 0))] + [pipe([(math.cos(a) * 0.065, math.sin(a) * 0.065, 0.02), (math.cos(a) * 0.065, math.sin(a) * 0.065, 0.18)], 0.007, c, "brass", sides=4) for a in (0.8, 2.4, 3.9, 5.5)]
def coil(c="rope"): return [torus(0.15 - i * 0.004, 0.032, (0, 0, 0.03 + i * 0.055), c, seg=20, sides=7) for i in range(4)] + [pipe([(0.15, 0, 0.2), (0.22, -0.06, 0.12), (0.26, -0.1, 0.03)], 0.028, c, sides=6)]
def cog(r, c="sun", n=12, t=0.07):
    vs = [(math.cos(TAU * (i + d) / (n * 4)) * r * k, y, math.sin(TAU * (i + d) / (n * 4)) * r * k) for y in (-t, 0) for i, k, d in ((i, 1.12 if i % 4 in (0, 1) else 0.94, 0.2 if i % 4 == 0 else -0.2 if i % 4 == 1 else 0) for i in range(n * 4))]; m = n * 4
    return [raw(vs, [tuple(range(m)), tuple(range(m, 2 * m))] + [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)], col(c), "brass"), torus(r * 0.6, r * 0.07, (0, -t, 0), "plank2", seg=24, sides=6, rot=(P2, 0, 0)), cyl(r * 0.2, t * 2.2, (0, -t * 0.6, 0), "inky", sides=14, rot=(P2, 0, 0))]
def frame(wide, high, canvas): return [box((wide, 0.05, high), (0, -0.05, 0), "sun", "brass", bevel=0.025), box((wide - 0.12, 0.03, high - 0.12), (0, -0.07, 0), canvas, bevel=0)]
def eel(s=1.0): # Muräne, painted
    return [pipe([(0.02 * s, -0.09, -0.34 * s), (-0.03 * s, -0.1, -0.12 * s), (0.02 * s, -0.11, 0.06 * s)], 0.075 * s, "leaf2", sides=10), ball(0.12 * s, (0.05 * s, -0.12, 0.14 * s), "leaf2", scale=(1.25, 0.5, 0.95), sub=3), ball(0.17 * s, (0, -0.1, -0.24 * s), "w", scale=(1.35, 0.35, 0.5), sub=2), ball(0.05 * s, (0.17 * s, -0.13, 0.1 * s), "coral2", scale=(1, 0.4, 0.35), sub=2)] + [q for e in (0.0, 0.11) for q in (ball(0.035 * s, (e * s, -0.17, 0.19 * s), "w", scale=(1, 0.5, 1), sub=2), ball(0.016 * s, (e * s + 0.006, -0.187, 0.19 * s), "inky", sub=1), torus(0.045 * s, 0.006, (e * s, -0.185, 0.19 * s), "sun", "brass", seg=14, sides=4, rot=(P2, 0, 0)))]
def book(u, z, h_, t, c, lean=0.0): return box((t, 0.2, h_), (u, -0.17, z + h_ / 2), c, bevel=0.008, rot=(0, lean, 0))
BC = ("#8E2F35", "#2F5A5E", "#C9983C", "#3D5F95", "#6B4A3A", "#6A4A8A", "#E9DCC0", "#3F6B52")
def books(u0, u1, z, r):
    o, u = [], u0
    while u < u1 - 0.06:
        t = r.uniform(0.045, 0.085); g = r.random()
        if g < 0.1: u += 0.12; continue
        o.append(book(u + t / 2, z, r.uniform(0.24, 0.36), t, hex_rgb(r.choice(BC)), 0.12 if g > 0.93 else 0)); u += t + 0.006
    return o

def f_wardrobe(h):
    o = []; m, l = wall(h, "left"); L = l / 2; q = [] # the long rail with coats, boots below
    q += [pipe([(-L + 0.75, -0.3, 1.72), (L - 0.6, -0.3, 1.72)], 0.025, "sun", "brass", sides=8)] + [pipe([(u, -0.04, 1.86), (u, -0.3, 1.8), (u, -0.3, 1.72)], 0.02, "sun", "brass", sides=6) for u in (-L + 0.85, 0.1, L - 0.7)]
    cs = (("#C9483A", "w"), ("#2F5A8A", "sun"), ("#E8B23C", "coral2"), ("#2F7A6B", "w"), ("#7B3F6B", "sun"), ("#F0E2C8", "#B23A48"), ("#3A3F5C", "sun"), ("#D97A9A", "w"), ("#5C8A4A", "sun"), ("#A8562F", "w"), ("#4FA3B5", "w"), ("#8C2F42", "sun"))
    for i in range(13): c, c2 = cs[i % 12]; q += put(garment(hex_rgb(c), col(c2), (0, 1, 2, 1)[i % 4]), (-L + 1.0 + i * (l - 2.0) / 12, -0.3, 1.69))
    q += [box((l - 1.3, 0.34, 0.08), (0.05, -0.23, 0.3), "plank", bevel=0.02)] + [x for i in range(7) for x in put(boots(hex_rgb(("#5A3522", "#8E2F35", "#17303C", "#E8B23C", "#2F6E73", "#8A5A36", "#6A4A8A")[i])), (-L + 1.0 + i * (l - 2.1) / 6, -0.24, 0.34))]; o += hang(m, q)
    m, l = wall(h, "right"); L = l / 2; q = shelf(0.35, l - 1.5, (0.62, 1.12, 1.56, 2.0), 0.36, top=2.44, c="#6A3548" if False else "seat", c2="plank") # the wall of hats
    ks = ("top", "straw", "beret", "captain", "wizard", "bowler", "souwester", "beanie"); pal = (("inky", "teal"), ("#E8C98A", "coral2"), ("#B23A48", "inky"), ("w", "navy"), ("lila", "sun"), ("#6B4A3A", "sun"), ("sun", "inky"), ("teal", "w"), ("#8E2F35", "sun"), ("#E8C98A", "teal"), ("navy", "sun"), ("coral2", "w"))
    n = 5; k = 0
    for z in (0.65, 1.15, 1.59, 2.03):
        for i in range(n): c, c2 = pal[(k * 5 + i) % 12]; q += put([cyl(0.05, 0.05, (0, 0, 0.025), "plank2", sides=10, bevel=0)] + put(hat(ks[(k * 3 + i) % 8], col(c), col(c2), 0.92), (0, 0, 0.05)), (0.35 - (l - 1.5) / 2 + 0.3 + i * (l - 2.1) / (n - 1), -0.24, z)); 
        k += 1
    q += [box(((l - 1.7) / 3 - 0.05, 0.05, 0.4), (0.35 + (i - 1) * (l - 1.7) / 3, -0.41, 0.36), "plank", bevel=0.02) for i in range(3)] + [ball(0.03, (0.35 + (i - 1) * (l - 1.7) / 3, -0.45, 0.36), "sun", "brass", sub=2) for i in range(3)]; o += hang(m, q)
    t = H["touch"][2]; o += put([lathe([(0.24, 0), (0.22, 0.04), (0.05, 0.09), (0.035, 1.5), (0.06, 1.56), (0.0, 1.62)], color="plank2", sides=16)] + [q for i in range(5) for q in [pipe([(0, 0, 1.2 + (i % 2) * 0.25), (math.sin(TAU * i / 5) * 0.2, math.cos(TAU * i / 5) * 0.2, 1.24 + (i % 2) * 0.25), (math.sin(TAU * i / 5) * 0.25, math.cos(TAU * i / 5) * 0.25, 1.32 + (i % 2) * 0.25)], 0.017, "sun", "brass", sides=6)] + put(hat(ks[i + 1], col(pal[i + 4][0]), col(pal[i + 4][1]), 0.85), (math.sin(TAU * i / 5) * 0.25, math.cos(TAU * i / 5) * 0.25, 1.3 + (i % 2) * 0.25))], w(t["x"], 0.05, t["z"]))
    x0, x1, z0, z1 = h["x0"] + T, h["x1"] - T, h["z0"] + T, h["z1"] - T
    o += put(figure(hex_rgb("#27497A"), "coral2", "captain", col("w"), col("navy")), w(x0 + 0.62, 0.06, z1 - 0.55), 0.5) + put(figure(hex_rgb("#8E2F45"), "sun", "top", col("inky"), col("sun")), w(6.35, 0.06, z0 + 0.42), 0.0)
    return o
def f_shop(h):
    o = []; r = random.Random(3); m, l = wall(h, "left"); L = l / 2; q = shelf(0.3, 2.5, (0.55, 1.05, 1.55, 2.05), 0.36, top=2.46, c="#2C6E73" if False else "teal", c2="plank")
    for j, z in enumerate((0.575, 1.075, 1.575, 2.075)):
        for i in range(6):
            p = (0.3 - 1.02 + i * 0.41, -0.24, z); k = (i + j * 2) % 6; q += put([bottle(hex_rgb(("#2F7A6B", "#B23A48", "#3D6FB5")[i % 3]), 1.1), lantern(), coil()[:3] if k == 2 else [], [ball(0.13, (0, 0, 0.13), "coral2"), torus(0.13, 0.02, (0, 0, 0.13), "w", seg=18, sides=5)], [cyl(0.1, 0.17, (0, 0, 0.085), ("sun", "blue", "coral2")[j % 3], sides=16, bevel=0.01), cyl(0.102, 0.07, (0, 0, 0.09), "w", sides=16, bevel=0)], [lathe([(0.02, 0), (0.12, 0.05), (0.15, 0.13), (0.1, 0.16)], color="pink2", sides=14)]][k], p) if k != 2 else put(coil()[:3], p)
    q += put(barrel(), (L - 0.4, -0.38, 0.05)) + put(coil(), (L - 0.4, -0.38, 0.73)); o += hang(m, q)
    m, l = wall(h, "right"); L = l / 2; q = [] # net with floats, oars, a lifebelt, crates
    for i in range(12): q += [pipe([(-0.95 + i * 0.17, -0.07, 1.15), (-0.95 + i * 0.17 + 0.5 * (1 if i < 9 else 0.2), -0.09, 2.45)], 0.008, "rope", sides=4), pipe([(-0.95 + i * 0.17, -0.09, 2.45), (-0.95 + i * 0.17 + 0.5 * (1 if i < 9 else 0.2), -0.07, 1.15)], 0.008, "rope", sides=4)]
    q += [ball(0.075, (-0.95 + i * 0.36, -0.12, 1.16 - 0.05 * math.sin(i * 0.5 * math.pi)), ("coral2", "sun", "teal")[i % 3], sub=2) for i in range(7)] + [pipe([(-1.05, -0.1, 2.46), (1.35, -0.1, 2.46)], 0.03, "plank2", sides=7), torus(0.27, 0.07, (0.15, -0.16, 1.85), "coral2", seg=28, sides=8, rot=(P2, 0, 0))] + [box((0.13, 0.17, 0.17), (0.15 + math.cos(a) * 0.27, -0.16, 1.85 + math.sin(a) * 0.27), "w", bevel=0.03, rot=(0, -a, 0)) for a in (0.78, 2.35, 3.93, 5.5)]
    for s in (-1, 1): q += put([pipe([(0, 0, 0), (0, 0, 1.7)], 0.025, "plank", sides=7), ball(0.1, (0, 0, 1.95), "coral2", scale=(1, 0.22, 2.4), sub=2)], (-L + 0.35 + s * 0.09, -0.1, 0.1))
    q += put(crate(0.52), (L - 0.42, -0.36, 0.05)) + put(crate(0.4), (L - 0.44, -0.34, 0.53), 0.3) + put(barrel(0.24, 0.6), (L - 1.05, -0.34, 0.05)) + put(crate(0.46), (-L + 1.0, -0.33, 0.05), -0.15); o += hang(m, q)
    x0, x1, z0, z1 = h["x0"] + T, h["x1"] - T, h["z0"] + T, h["z1"] - T; top = h["h"] - 0.2
    for i, x in enumerate((-7.6, -5.0, -1.9, 0.9)): o += put(lantern(), w(x, top - 0.78, z1 - 1.0)) + [pipe([w(x, top, z1 - 1.0), w(x, top - 0.46, z1 - 1.0)], 0.007, "inky", sides=4)]
    fy = top - 0.62; o += [ball(0.3, w(-3.4, fy, z1 - 1.6), "teal", scale=(2.0, 0.55, 0.75)), ball(0.25, w(-3.35, fy - 0.07, z1 - 1.6), "w", scale=(1.9, 0.56, 0.65)), raw([w(-2.86, fy, z1 - 1.6), w(-2.5, fy + 0.22, z1 - 1.58), w(-2.6, fy, z1 - 1.6), w(-2.5, fy - 0.22, z1 - 1.62)], [(0, 1, 2), (0, 2, 3)], "sun"), pipe([w(-3.7, fy + 0.18, z1 - 1.6), w(-3.7, top, z1 - 1.6)], 0.006, "inky", sides=4), pipe([w(-3.1, fy + 0.18, z1 - 1.6), w(-3.1, top, z1 - 1.6)], 0.006, "inky", sides=4)] + [ball(0.045, w(-3.85, fy + 0.06, z1 - 1.6 + s * 0.13), "w", sub=2) for s in (-1, 1)] + [ball(0.022, w(-3.88, fy + 0.06, z1 - 1.6 + s * 0.165), "inky", sub=1) for s in (-1, 1)]
    return o + table(1)
def f_office(h):
    r = random.Random(8); o = []; lv = (0.42, 0.92, 1.42, 1.92)
    for side in ("left", "right"):
        m, l = wall(h, side); q = shelf(0, 2.7, lv, 0.34, top=2.4, c="plank2", c2="plank")
        for z in lv: q += books(-1.28, 1.28, z + 0.024, r)
        o += hang(m, q)
    m, l = wall(h, "back"); L = l / 2; q = put(frame(1.1, 1.35, hex_rgb("#4A2245")) + eel(1.35), (-L + 1.05, 0, 1.98)) + put(frame(0.62, 0.78, hex_rgb("#6E2F3A")) + eel(0.75), (-L + 2.2, 0, 2.2)) + put(frame(0.62, 0.78, hex_rgb("#2C4A5E")) + eel(0.75), (L - 1.8, 0, 2.2))
    q += put([box((0.56, 0.36, 0.3), (0, -0.23, 0.15), "plank2", bevel=0.03), box((0.42, 0.26, 1.2), (0, -0.2, 0.9), "plank", bevel=0.03), box((0.26, 0.02, 0.8), (0, -0.335, 0.86), "inky", bevel=0), box((0.56, 0.36, 0.56), (0, -0.23, 1.74), "plank2", bevel=0.03), cyl(0.2, 0.03, (0, -0.42, 1.74), "w", sides=26, rot=(P2, 0, 0)), torus(0.2, 0.02, (0, -0.43, 1.74), "sun", "brass", seg=26, sides=6, rot=(P2, 0, 0)), box((0.02, 0.01, 0.13), (0, -0.445, 1.79), "inky", bevel=0), box((0.09, 0.01, 0.02), (0.04, -0.445, 1.74), "inky", bevel=0), pipe([(0, -0.35, 1.25), (0.02, -0.35, 0.72)], 0.01, "sun", "brass", sides=5), cyl(0.08, 0.02, (0.02, -0.355, 0.66), "sun", "brass", sides=18, rot=(P2, 0, 0)), lathe([(0.3, 0), (0.18, 0.12), (0.05, 0.2), (0.0, 0.3)], (0, -0.23, 2.02), "plank2", sides=4, rot=(0, 0, math.pi / 4))], (L - 0.75, 0, 0.05)); o += hang(m, q)
    x0, x1, z0, z1 = h["x0"] + T, h["x1"] - T, h["z0"] + T, h["z1"] - T # the safe and a stack of bills in the front corners
    o += put([box((0.74, 0.62, 0.86), (0, 0, 0.49), "navy", bevel=0.05), box((0.6, 0.04, 0.7), (0, -0.32, 0.49), shade_of("navy", 1.35), bevel=0.02), torus(0.1, 0.018, (0.06, -0.36, 0.52), "sun", "brass", seg=18, sides=6, rot=(P2, 0, 0)), cyl(0.05, 0.05, (0.06, -0.36, 0.52), "sun", "brass", sides=14, rot=(P2, 0, 0))] + [pipe([(0.06, -0.36, 0.52), (0.06 + math.cos(a) * 0.1, -0.36, 0.52 + math.sin(a) * 0.1)], 0.01, "sun", "brass", sides=5) for a in (0.5, 2.6, 4.7)] + [ball(0.035, (x, -0.33, z), "sun", "brass", sub=1) for x in (-0.24, 0.24) for z in (0.22, 0.76)] + [box((0.32, 0.24, 0.025), (0.02 * (i % 3), 0.02 * (i % 2), 0.935 + i * 0.026), ("w", "cork", "red")[i % 3], bevel=0, rot=(0, 0, i * 0.4)) for i in range(7)], w(x0 + 0.5, 0.05, z1 - 0.45), 0.35)
    return o + table(0)
def f_press(h):
    o = []; m, l = wall(h, "left"); L = l / 2; q = put(cog(0.52, "sun", 14), (-L + 0.95, -0.05, 1.95)) + put(cog(0.3, "steelb", 10), (-L + 1.77, -0.06, 1.55)) + put(cog(0.36, "rust", 11), (0.75, -0.05, 2.12)) + put(cog(0.22, "sun", 9), (1.32, -0.06, 1.72))
    for z, c in ((0.42, "rust"), (0.64, "steelb")): q += [pipe([(-L + 0.1, -0.16, z), (L - 0.35, -0.16, z), (L - 0.22, -0.16, z + 0.12), (L - 0.22, -0.16, 2.7)] if z > 0.5 else [(-L + 0.1, -0.16, z), (L - 0.1, -0.16, z)], 0.06, c, "brass", sides=10)] + [torus(0.066, 0.02, (u, -0.16, z), "inky", seg=14, sides=6, rot=(0, P2, 0)) for u in (-L + 0.6, 0.0, 1.2)]
    for i, u in enumerate((-0.35, 0.2)): q += [cyl(0.15, 0.07, (u, -0.1, 1.25), "sun", "brass", sides=22, rot=(P2, 0, 0)), cyl(0.125, 0.08, (u, -0.1, 1.25), "w", sides=22, rot=(P2, 0, 0)), pipe([(u, -0.15, 1.25), (u + 0.06 - i * 0.12, -0.15, 1.33)], 0.008, "red", sides=4), pipe([(u, -0.1, 1.1), (u, -0.16, 0.66)], 0.022, "rust", "brass", sides=6)]
    o += hang(m, q); m, l = wall(h, "right"); L = l / 2; q = shelf(0, 3.3, (0.5, 1.05, 1.6, 2.1), 0.38, top=2.5, c="navy", c2="plank")
    teapot = lambda c: [ball(0.13, (0, 0, 0.12), c, scale=(1, 1, 0.85)), pipe([(0.1, 0, 0.11), (0.19, 0, 0.16), (0.22, 0, 0.22)], 0.026, c, sides=7, r2=0.016), torus(0.065, 0.014, (-0.14, 0, 0.13), c, seg=14, sides=5, rot=(P2, 0, 0)), ball(0.025, (0, 0, 0.25), "sun", "brass", sub=1)]
    vase = lambda c: [lathe([(0.05, 0), (0.12, 0.09), (0.12, 0.17), (0.04, 0.26), (0.065, 0.32)], color=c, sides=16), torus(0.11, 0.01, (0, 0, 0.13), "sun", "brass", seg=16, sides=4)]
    horn = [lathe([(0.02, 0), (0.025, 0.2), (0.05, 0.28), (0.13, 0.36), (0.12, 0.36)], (0, 0, 0.13), "sun", "brass", sides=16, rot=(0, 1.35, 0)), torus(0.07, 0.013, (-0.02, 0, 0.09), "sun", "brass", seg=16, sides=5, rot=(P2, 0, 0))]
    case = lambda c: [box((0.44, 0.2, 0.3), (0, 0, 0.15), c, bevel=0.035), box((0.46, 0.205, 0.03), (0, 0, 0.2), "sun", "brass", bevel=0.005), torus(0.05, 0.013, (0, 0, 0.31), "inky", seg=14, sides=5, rot=(P2, 0, 0))]
    clock = [cyl(0.14, 0.09, (0, 0, 0.17), "coral2", sides=22, rot=(P2, 0, 0)), cyl(0.115, 0.1, (0, 0, 0.17), "w", sides=22, rot=(P2, 0, 0)), ball(0.05, (-0.08, 0, 0.32), "sun", "brass", sub=2), ball(0.05, (0.08, 0, 0.32), "sun", "brass", sub=2), box((0.01, 0.01, 0.08), (0, -0.056, 0.2), "inky", bevel=0), box((0.06, 0.01, 0.01), (0.03, -0.056, 0.17), "inky", bevel=0)]
    globe = [ball(0.14, (0, 0, 0.2), "blue", sub=3), torus(0.16, 0.01, (0, 0, 0.2), "sun", "brass", seg=20, sides=5, rot=(P2, 0.4, 0)), lathe([(0.09, 0), (0.02, 0.04), (0.02, 0.07)], color="sun", mat="brass", sides=12)] + [ball(0.05, p, "leaf", scale=(1, 1, 0.8), sub=1) for p in ((0.05, -0.11, 0.24), (-0.07, -0.1, 0.17), (0.02, -0.12, 0.12))]
    dup = lambda f: f() if callable(f) else [x.copy() for x in f]
    goods = [lambda: teapot("coral2"), lambda: vase("blue"), horn, lambda: case("seat"), clock, globe, lambda: vase("teal"), lambda: case("leaf2"), lambda: teapot("teal"), lantern, lambda: vase("coral2"), lambda: case("plank2")]; used = set(); k = 0
    for z in (0.525, 1.075, 1.625, 2.125):
        for i in range(6):
            g = goods[(k * 5 + i) % 12]; key = (k * 5 + i) % 12; k_ = -1.35 + i * 0.54
            if not callable(g):
                if key in used: g = lambda: bottle("leaf2", 1.2)
                else: used.add(key)
            q += put(g() if callable(g) else g, (k_, -0.25, z)) + [box((0.09, 0.006, 0.06), (k_, -0.45, z - 0.03), "w", bevel=0)]
        k += 1
    o += hang(m, q); t = H["touch"][3]; return o + put([lathe([(0.14, 0), (0.1, 0.05), (0.06, 0.1), (0.06, 1.2)], color="rust", mat="brass", sides=14), torus(0.07, 0.022, (0, 0, 0.45), "inky", seg=14, sides=6), torus(0.07, 0.022, (0, 0, 0.9), "inky", seg=14, sides=6)], w(t["x"], 0.05, t["z"] - 0.1))
def table(i): t = H["touch"][i]; return put([lathe([(0.22, 0), (0.2, 0.04), (0.05, 0.1), (0.04, 0.5), (0.05, 0.8), (0.26, 0.86), (0.31, 0.87), (0.31, 0.9), (0.0, 0.9)], color="plank2", sides=22), torus(0.305, 0.014, (0, 0, 0.885), "sun", "brass", seg=26, sides=6)], w(t["x"], 0.05, t["z"]))
FURNISH = dict(office=f_office, shop=f_shop, wardrobe=f_wardrobe, press=f_press)
only = os.environ.get("ONLY_MODEL")
# ───────── the hotel: three rooms for two, each with a colour of its own ─────────
def hotel(h):
    o = []; top = h["h"] - 0.21; cols = (("#D6E4E0", "#C6D9D4", "#2E6E6A", "teal"), ("#F3DDC8", "#EBCFB4", "#8A3A3F", "coral2"), ("#DDD7EA", "#CFC7E0", "#54407A", "lila")); wood = "#8A5232"; wood2 = "#A8683C"; dark = "#6A2A33"; PAL.update({c: hex_rgb(c) for c in (wood, wood2, dark)})
    def b(x0, x1, z0, z1, y0, y1, c, bevel=0.01, mat="matte"): return box((x1 - x0, z1 - z0, y1 - y0), ((x0 + x1) / 2, -(z0 + z1) / 2, (y0 + y1) / 2), col(c), mat, bevel=bevel)
    for i, r in enumerate(H["rooms"]):
        x0, x1, z0, z1, d, k = r["x0"], r["x1"], r["z0"], r["z1"], r["door"], r["half"]; pa, pb, pan, acc = cols[i]; xl, xr = x0 + 0.06, x1 - (0.06 if i < 2 else 0.0)
        # walls: the side wall, the front with its door, papered inside in the colour of the room, panelled outside like the hall
        sides = [(x0 - 0.06, x0 + 0.06, z0, z1)]
        for a, c, e, f in sides: o += [b(a, c, e, f, 0.05, top, "#F1DCC9" if i == 0 else cols[i - 1][0], 0)]
        for a, c in ((x0 - 0.06, d - k), (d + k, x1)): o += [b(a, c, z1 - 0.12, z1, 0.05, top, "#F1DCC9", 0), b(a, c, z1 - 0.01, z1 + 0.03, 0.05, 1.0, dark, 0), b(a, c, z1 - 0.01, z1 + 0.05, 1.0, 1.06, "sun", 0.01, "brass"), b(a, c, z1, z1 + 0.05, 0.05, 0.22, dark, 0.01)] + [b(a + 0.1 + q * (c - a - 0.1) / 2, a + 0.1 + (q + 1) * (c - a - 0.1) / 2 - 0.1, z1 + 0.02, z1 + 0.05, 0.32, 0.9, "#7D3540", 0.01) for q in range(2)]
        o += [b(d - k, d + k, z1 - 0.12, z1, 2.2, top, "#F1DCC9", 0)]
        # paper in stripes inside, a rail and a skirting
        n = 12
        for q in range(n): a, c = xl + (xr - xl) * q / n, xl + (xr - xl) * (q + 1) / n; o.append(b(a, c, z0 + 0.02, z0 + 0.05, 0.05, top, (pa, pb)[q % 2], 0))
        n = 13
        for q in range(n):
            a, c = z0 + (z1 - 0.12 - z0) * q / n, z0 + (z1 - 0.12 - z0) * (q + 1) / n
            for X, s in ((xl, 1), (xr, -1)): o.append(b(min(X, X + s * 0.02), max(X, X + s * 0.02), a, c, 0.05, top, (pa, pb)[q % 2], 0))
        for a, c in ((xl, d - k), (d + k, xr)): o.append(b(a, c, z1 - 0.15, z1 - 0.12, 0.05, top, pa, 0))
        for X, s in ((xl, 1), (xr, -1)): o += [b(min(X, X + s * 0.05), max(X, X + s * 0.05), z0, z1 - 0.12, 0.05, 0.2, pan, 0.01), b(min(X, X + s * 0.04), max(X, X + s * 0.04), z0, z1 - 0.12, 0.92, 0.98, pan, 0.01)]
        o += [b(xl, xr, z0, z0 + 0.08, 0.05, 0.2, pan, 0.01), b(xl, xr, z0, z0 + 0.1, top - 0.12, top, "#FBF1E4", 0.02)]
        # the door: frame, leaf folded back flat to the wall, number, a little lamp above
        o += [b(d + s * (k + 0.04) - 0.06, d + s * (k + 0.04) + 0.06, z1 - 0.17, z1 + 0.06, 0.05, 2.28, wood, 0.015) for s in (-1, 1)] + [b(d - k - 0.1, d + k + 0.1, z1 - 0.17, z1 + 0.06, 2.18, 2.3, wood, 0.015)]
        leaf = [box((1.16, 0.06, 2.1), (0.58, 0, 1.1), col(wood2), bevel=0.015)] + [box((0.42, 0.075, 0.8), (0.31 + q * 0.54, 0, 0.62 + w_ * 0.96), col(wood), bevel=0.02) for q in (0, 1) for w_ in (0, 1)] + [ball(0.045, (1.06, s * 0.06, 1.05), "sun", "brass", sub=2) for s in (-1, 1)]
        o += hang(Matrix.Translation((d + k - 0.02, -(z1 - 0.16), 0)) @ Matrix.Rotation(0.07, 4, "Z"), leaf)
        o += [b(d - 0.24, d + 0.24, z1 + 0.05, z1 + 0.08, 2.38, 2.62, "navy", 0.02)]; x = d - 0.13
        for ch in str(r["n"]): # the number in strokes
            on = {"1": "bc", "0": "abcdef", "2": "abged", "3": "abgcd"}[ch]; seg = {"a": (0, 0.07, 0.07, 0.018), "b": (0.035, 0.035, 0.018, 0.07), "c": (0.035, -0.035, 0.018, 0.07), "d": (0, -0.07, 0.07, 0.018), "e": (-0.035, -0.035, 0.018, 0.07), "f": (-0.035, 0.035, 0.018, 0.07), "g": (0, 0, 0.07, 0.018)}
            o += [box((seg[q][2], 0.02, seg[q][3]), (x + seg[q][0], -(z1 + 0.09), 2.5 + seg[q][1]), "sun", "brass", bevel=0) for q in on]; x += 0.13
        for s in (-1, 1): X = d + s * (k + 0.55); o += [cyl(0.06, 0.03, (X, -(z1 + 0.05), 1.75), "sun", "brass", sides=14, rot=(P2, 0, 0)), lathe([(0.05, 0), (0.1, 0.09), (0.08, 0.17)], (X, -(z1 + 0.14), 1.76), "glow", "glow", sides=12)]
        # a window between the beds, with curtains; below it a chest with a lamp
        o += [b(d - 0.52, d + 0.52, z0 + 0.05, z0 + 0.1, 1.15, 2.45, "w", 0.015), b(d - 0.45, d + 0.45, z0 + 0.06, z0 + 0.115, 1.22, 2.38, "glow", 0, "glow"), b(d - 0.025, d + 0.025, z0 + 0.06, z0 + 0.13, 1.2, 2.4, "w", 0), b(d - 0.45, d + 0.45, z0 + 0.06, z0 + 0.13, 1.85, 1.9, "w", 0), b(d - 0.6, d + 0.6, z0 + 0.05, z0 + 0.2, 1.08, 1.15, "w", 0.015), pipe([(d - 0.8, -(z0 + 0.17), 2.56), (d + 0.8, -(z0 + 0.17), 2.56)], 0.022, "sun", "brass", sides=8)]
        for s in (-1, 1): o += hang(Matrix.Translation((d, -(z0 + 0.05), 0)), [drape(s * 0.58, 0.36, 0.95, 2.54, col(acc), -0.12, s)])
        o += [b(d - 0.48, d + 0.48, z0 + 0.1, z0 + 0.52, 0.12, 0.62, wood2, 0.03), b(d - 0.52, d + 0.52, z0 + 0.08, z0 + 0.55, 0.62, 0.67, wood, 0.015)] + [b(d - 0.44 + q * 0.46, d - 0.02 + q * 0.46, z0 + 0.52, z0 + 0.54, 0.18 + w_ * 0.22, 0.37 + w_ * 0.22, wood, 0.01) for q in (0, 1) for w_ in (0, 1)] + [ball(0.022, (d - 0.23 + q * 0.46, -(z0 + 0.555), 0.28 + w_ * 0.22), "sun", "brass", sub=1) for q in (0, 1) for w_ in (0, 1)]
        for s in (-1, 1): X = d + s * 0.3; o += [lathe([(0.09, 0), (0.07, 0.03), (0.025, 0.08), (0.025, 0.2)], (X, -(z0 + 0.3), 0.67), "sun", "brass", sides=14), lathe([(0.14, 0), (0.09, 0.17)], (X, -(z0 + 0.3), 0.85), "glow", "glow", sides=16)]
        o += [cyl(0.05, 0.1, (d, -(z0 + 0.3), 0.72), "w", sides=12), b(d - 0.09, d + 0.05, z0 + 0.38, z0 + 0.48, 0.67, 0.7, acc, 0.005)]
        for s in (-1, 1): # behind every bed a padded headboard and a picture
            X = d + s * 1.16; o += [b(X - 0.62, X + 0.62, z0 + 0.05, z0 + 0.13, 0.3, 1.16, pan, 0.03)] + [b(X - 0.56 + q * 0.38, X - 0.2 + q * 0.38, z0 + 0.12, z0 + 0.17, 0.62, 1.1, acc, 0.035) for q in range(3)]
            o += [b(X - 0.36, X + 0.36, z0 + 0.05, z0 + 0.09, 1.5, 2.04, "sun", 0.015, "brass"), b(X - 0.31, X + 0.31, z0 + 0.085, z0 + 0.1, 1.55, 1.99, "#BFE0E6", 0), b(X - 0.31, X + 0.31, z0 + 0.095, z0 + 0.105, 1.55, 1.7, "#2E7F95", 0)] + [raw([(X - 0.13, -(z0 + 0.11), 1.7), (X + 0.13, -(z0 + 0.11), 1.7), (X + 0.02, -(z0 + 0.11), 1.94)], [(0, 1, 2)], ("coral2", "w", "sun")[(i + (s > 0)) % 3], smooth_normals=False), b(X - 0.17, X + 0.17, z0 + 0.1, z0 + 0.115, 1.66, 1.71, wood, 0)]
        # wardrobe on the left of the door, a desk with mirror and stool on the right
        a = xl + 0.06; o += [b(a, a + 1.04, z1 - 0.66, z1 - 0.16, 0.1, 2.1, wood2, 0.03), b(a - 0.03, a + 1.07, z1 - 0.69, z1 - 0.15, 2.1, 2.18, wood, 0.02), b(a + 0.02, a + 1.02, z1 - 0.64, z1 - 0.18, 0.05, 0.12, wood, 0)] + [b(a + 0.05 + q * 0.48, a + 0.51 + q * 0.48, z1 - 0.68, z1 - 0.65, 0.2, 2.0, wood, 0.015) for q in (0, 1)] + [ball(0.025, (a + 0.47 + q * 0.1, -(z1 - 0.7), 1.1), "sun", "brass", sub=1) for q in (0, 1)]
        e = xr - 0.05; dk = [b(e - 0.32, e, z1 - 1.06, z1 - 0.18, 0.7, 0.75, wood, 0.015)] + [pipe([(e - 0.27 + q * 0.22, -(z1 - 1.0 + w_ * 0.76), 0.05), (e - 0.27 + q * 0.22, -(z1 - 1.0 + w_ * 0.76), 0.7)], 0.025, wood2, sides=7) for q in (0, 1) for w_ in (0, 1)]
        dk += [b(e - 0.02, e + 0.03, z1 - 0.92, z1 - 0.32, 0.95, 1.75, "sun", 0.02, "brass"), b(e - 0.035, e + 0.0, z1 - 0.88, z1 - 0.36, 1.0, 1.7, "#CFE6EE", 0), cyl(0.05, 0.12, (e - 0.2, -(z1 - 0.95), 0.81), "w", sides=12)] + [ball(0.045, (e - 0.2 + q * 0.05, -(z1 - 0.95) + 0.03 * (q % 2), 0.93), ("coral2", "sun", "pink2")[q + 1], sub=1) for q in (-1, 0, 1)]
        for ob in dk: ob.location.y += 0.2 # room for the open door behind the desk
        o += dk
        # a rug between the beds and a lamp with a shade
        for g, c, t in ((0, "#F3E3C4", 0.058), (0.08, acc, 0.062), (0.2, "#F3E3C4", 0.065), (0.24, acc, 0.068)): o.append(quad_floor(d - 0.55 + g, d + 0.55 - g, z0 + 0.85 + g, z0 + 2.9 - g, t, c))
        o += [pipe([(d, -(z0 + 2.3), top), (d, -(z0 + 2.3), top - 0.3)], 0.015, "sun", "brass", sides=6), lathe([(0.28, 0), (0.2, 0.2), (0.05, 0.24)], (d, -(z0 + 2.3), top - 0.5), acc, sides=18), ball(0.09, (d, -(z0 + 2.3), top - 0.46), "glow", "glow", sub=2)]
    return o
def home(h): # the living room of the crew: sofa, table, kitchen corner, treasures on the shelf
    PAL.update({c: hex_rgb(c) for c in ("#256A64", "#27497A", "#2A1A1C", "#2E7F78", "#3A968D", "#55606B", "#5E3822", "#6E3A30", "#6EA497", "#77747F", "#7FB5A8", "#8A5232", "#8E8494", "#964637", "#A4513F", "#A8683C", "#B25E49", "#BA6A52", "#BFE0E6", "#C2504A", "#E9DCC0", "#F3E3C4", "#FF8A3A", "#FF9F4A", "#FFD36B")})
    x0, x1, z0, z1 = h["x0"] + 0.15, h["x1"] - 0.15, h["z0"] + 0.15, h["z1"] - 0.15; wood = "#8A5232"; wood2 = "#A8683C"; dark = "#5E3822"; g = random.Random(8); o = []
    def b(a, c, e, f_, y0, y1, c_, bevel=0.02, mat="matte"): return box((c - a, f_ - e, y1 - y0), ((a + c) / 2, -(e + f_) / 2, (y0 + y1) / 2), col(c_), mat, bevel=bevel)
    # sofa under the picture, cushions, a blanket
    sz0, sz1 = z1 - 2.25, z1 - 0.35; o += [b(x0 + 0.05, x0 + 0.95, sz0, sz1, 0.1, 0.36, "#2E7F78", 0.05), b(x0 + 0.02, x0 + 0.3, sz0, sz1, 0.3, 0.95, "#2E7F78", 0.08)] + [b(x0 + 0.05, x0 + 0.98, a, a + 0.24, 0.1, 0.62, "#256A64", 0.08) for a in (sz0 - 0.12, sz1 - 0.12)]
    o += [b(x0 + 0.28, x0 + 0.94, sz0 + 0.14 + q * 0.82, sz0 + 0.94 + q * 0.82, 0.34, 0.5, "#3A968D", 0.06) for q in (0, 1)] + [box((0.16, 0.42, 0.4), (x0 + 0.42, -(sz0 + 0.38 + q * 1.1), 0.7), c, bevel=0.07, rot=(0, -0.35, 0.1 * q)) for q, c in ((0, "sun"), (1, "coral2"))] + [b(x0 + 0.04, x0 + 0.99, sz0 + 0.8, sz0 + 1.12, 0.51, 0.525, "w", 0.01), b(x0 + 0.985, x0 + 1.0, sz0 + 0.8, sz0 + 1.12, 0.2, 0.52, "w", 0.005)]
    # rug, low table with cards, chips and cups
    rx, rz = x0 + 1.75, (sz0 + sz1) / 2
    for s, c, t in ((1.15, "#C2504A", 0.058), (1.05, "#F3E3C4", 0.062), (0.95, "#27497A", 0.066), (0.5, "#F3E3C4", 0.07), (0.42, "#C2504A", 0.074)): q = raw([(rx, -rz, t)] + [(rx + math.cos(TAU * i / 32) * s * 1.0, -rz + math.sin(TAU * i / 32) * s, t) for i in range(32)], [(0, i + 1, (i + 1) % 32 + 1) for i in range(32)], col(c), smooth_normals=False); q.data.polygons[0].normal.z < 0 and q.data.flip_normals(); o.append(q)
    o += [cyl(0.5, 0.05, (rx, -rz, 0.43), wood2, sides=28, bevel=0.015), torus(0.5, 0.022, (rx, -rz, 0.43), "sun", "brass", seg=28, sides=6)] + [pipe([(rx + math.cos(a) * 0.3, -rz + math.sin(a) * 0.3, 0.42), (rx + math.cos(a) * 0.4, -rz + math.sin(a) * 0.4, 0.05)], 0.028, dark, sides=7) for a in (0.7, 2.27, 3.84, 5.41)]
    o += [box((0.09, 0.13, 0.006), (rx - 0.1 + k * 0.05, -rz - 0.2 + 0.02 * (k % 2), 0.46 + k * 0.002), "w", bevel=0, rot=(0, 0, -0.5 + k * 0.25)) for k in range(5)] + [cyl(0.035, 0.014, (rx + 0.2 + (k // 5) * 0.08, -rz + 0.12, 0.463 + (k % 5) * 0.015), ("coral2", "teal", "sun")[k // 5], sides=12, bevel=0) for k in range(13)] + [lathe([(0.03, 0), (0.04, 0.02), (0.045, 0.1), (0.038, 0.1), (0.034, 0.02)], (rx + x, -rz + y, 0.455), c, sides=12) for x, y, c in ((-0.28, 0.14, "coral2"), (0.02, 0.32, "blue"))]
    # a lamp beside the sofa
    lx, lz = x0 + 0.35, sz0 - 0.45; o += [cyl(0.17, 0.03, (lx, -lz, 0.06), "sun", "brass", sides=18), pipe([(lx, -lz, 0.06), (lx, -lz, 1.55)], 0.018, "sun", "brass", sides=7), lathe([(0.25, 0), (0.14, 0.28)], (lx, -lz, 1.48), "glow", "glow", sides=20), ball(0.02, (lx, -lz, 1.8), "sun", "brass", sub=1)]
    # kitchen corner in the front on the right: cupboards, sink, stove with a pot, boards with plates
    kx0, kx1 = h["x0"] + (h["x1"] - h["x0"]) / 2 + h["door"] / 2 + 0.25, x1 - 0.06; n = max(2, round((kx1 - kx0) / 0.55)); wd = (kx1 - kx0) / n
    o += [b(kx0, kx1, z1 - 0.62, z1 - 0.06, 0.05, 0.86, "#E9DCC0", 0.02), b(kx0 - 0.04, kx1, z1 - 0.68, z1 - 0.04, 0.86, 0.92, wood2, 0.015), b(kx0, kx1, z1 - 0.58, z1 - 0.1, 0.04, 0.1, dark, 0)] + [b(kx0 + k * wd + 0.03, kx0 + (k + 1) * wd - 0.03, z1 - 0.645, z1 - 0.62, 0.16, 0.8, ("#7FB5A8", "#6EA497")[k % 2], 0.02) for k in range(n)] + [ball(0.022, (kx0 + (k + 0.85) * wd, -(z1 - 0.66), 0.6), "sun", "brass", sub=1) for k in range(n)]
    sx = kx0 + 0.45; px = kx1 - 0.42; o += [b(sx - 0.24, sx + 0.24, z1 - 0.56, z1 - 0.2, 0.915, 0.925, "steelb", 0.01, "brass"), b(sx - 0.2, sx + 0.2, z1 - 0.52, z1 - 0.24, 0.922, 0.928, "#55606B", 0), pipe([(sx, -(z1 - 0.15), 0.92), (sx, -(z1 - 0.15), 1.2), (sx, -(z1 - 0.3), 1.24), (sx, -(z1 - 0.34), 1.14)], 0.018, "sun", "brass", sides=7)]
    o += [b(px - 0.28, px + 0.28, z1 - 0.6, z1 - 0.12, 0.92, 0.935, "inky", 0.01)] + [torus(0.085, 0.012, (px + s * 0.13, -(z1 - 0.36), 0.94), "#77747F", seg=16, sides=4) for s in (-1, 1)] + [lathe([(0.0, 0), (0.1, 0.005), (0.115, 0.03), (0.115, 0.16), (0.12, 0.165), (0.1, 0.165), (0.1, 0.03)], (px - 0.13, -(z1 - 0.36), 0.95), "coral2", sides=18), cyl(0.11, 0.012, (px - 0.13, -(z1 - 0.36), 1.115), "coral2", sides=18), ball(0.022, (px - 0.13, -(z1 - 0.36), 1.14), "w", sub=1)]
    # a chest of treasures at the foot of the sofa side wall: cup, ship in a bottle, shells, a photo of the crew
    tx0 = x0 + 0.02; tz = z0 + 2.6; o += [b(tx0, tx0 + 0.42, tz - 0.55, tz + 0.35, 0.06, 0.78, wood, 0.03), b(tx0 - 0.0, tx0 + 0.46, tz - 0.6, tz + 0.4, 0.78, 0.83, wood2, 0.015)] + [b(tx0 + 0.42, tx0 + 0.44, tz - 0.5 + q * 0.44, tz - 0.1 + q * 0.44, 0.14 + r_ * 0.21, 0.32 + r_ * 0.21, wood2, 0.012) for q in (0, 1) for r_ in range(3)] + [ball(0.018, (tx0 + 0.455, -(tz - 0.3 + q * 0.44), 0.23 + r_ * 0.21), "sun", "brass", sub=1) for q in (0, 1) for r_ in range(3)]
    o += [lathe([(0.09, 0), (0.08, 0.03), (0.02, 0.06), (0.02, 0.12), (0.07, 0.17), (0.1, 0.3), (0.09, 0.3), (0.05, 0.18)], (tx0 + 0.22, -(tz - 0.36), 0.83), "sun", "brass", sides=18)] + [torus(0.05, 0.01, (tx0 + 0.22, -(tz - 0.36) + s * 0.11, 1.07), "sun", "brass", seg=12, sides=5, rot=(0, P2, 0)) for s in (-1, 1)]
    o += [lathe([(0.0, 0), (0.08, 0.02), (0.085, 0.18), (0.035, 0.25), (0.035, 0.33)], (tx0 + 0.22, -(tz + 0.0), 0.92), "#BFE0E6", sides=14)] + [ball(0.045, (tx0 + 0.2, -(tz + 0.22), 0.865), "pink2", scale=(1, 1.2, 0.7)), ball(0.035, (tx0 + 0.3, -(tz + 0.28), 0.86), "w", scale=(1, 1.2, 0.7))]
    # a fireplace of brick with logs, flames and candles on the mantel
    fz = (z0 + z1) / 2 + 0.1; X = x1 - 0.02
    for r_ in range(8):
        for c_ in range(6):
            a = fz - 0.87 + c_ * 0.29 + (0.145 if r_ % 2 else 0); e_ = min(a + 0.28, fz + 0.87)
            if a > fz + 0.75 or (r_ < 5 and a + 0.28 > fz - 0.5 and a < fz + 0.5 and not (a < fz - 0.5 or e_ > fz + 0.5)): continue
            if r_ < 5 and a < fz + 0.5 and e_ > fz - 0.5: a, e_ = (a, fz - 0.5) if a < fz - 0.5 else (fz + 0.5, e_)
            if e_ - a > 0.04: o.append(b(X - 0.55, X, a + 0.006, e_ - 0.006, 0.06 + r_ * 0.15, 0.06 + r_ * 0.15 + 0.14, ("#A4513F", "#B25E49", "#964637", "#BA6A52")[(r_ * 3 + c_ * 5) % 4], 0.012))
    o += [b(X - 0.5, X, fz - 0.87, fz - 0.49, 0.05, 1.24, "#6E3A30", 0), b(X - 0.5, X, fz + 0.49, fz + 0.87, 0.05, 1.24, "#6E3A30", 0), b(X - 0.5, X, fz - 0.87, fz + 0.87, 0.81, 1.24, "#6E3A30", 0), b(X - 0.06, X, fz - 0.5, fz + 0.5, 0.05, 0.82, "#2A1A1C", 0), b(X - 0.72, X, fz - 0.95, fz + 0.95, 1.26, 1.35, wood, 0.02), b(X - 0.85, X - 0.5, fz - 0.8, fz + 0.8, 0.04, 0.09, "#8E8494", 0.015), b(X - 0.3, X, fz - 0.5, fz + 0.5, 1.35, 2.9, "#B25E49", 0.03)]
    o += [pipe([(X - 0.25, -(fz + s), h_), (X - 0.25, -(fz + e_), h2)], 0.055, dark, sides=8) for s, h_, e_, h2 in ((-0.32, 0.12, 0.3, 0.13), (-0.28, 0.14, 0.2, 0.26), (0.3, 0.14, -0.12, 0.27))] + [lathe([(0.0, 0), (r0, 0.06), (r0 * 0.75, 0.16), (r0 * 0.3, h_ * 0.8), (0, h_)], (X - 0.24, -(fz + s), 0.16), c, "glow", sides=10) for s, r0, h_, c in ((-0.14, 0.1, 0.34, "#FF8A3A"), (0.02, 0.12, 0.46, "#FF9F4A"), (0.17, 0.09, 0.3, "#FF8A3A"), (0.03, 0.06, 0.28, "#FFD36B"))]
    o += [q for s in (-0.7, -0.52, 0.66) for q in (cyl(0.04, 0.16 + (s > 0) * 0.06, (X - 0.35, -(fz + s), 1.43 + (s > 0) * 0.03), "w", sides=12), ball(0.022, (X - 0.35, -(fz + s), 1.54 + (s > 0) * 0.06), "glow", "glow", sub=1))] + put(frame(0.62, 0.46, "#BFE0E6"), (X - 0.3, -fz, 1.85), -P2) + [ball(0.07, (X - 0.4, -(fz + k * 0.15 - 0.15), 1.82), c, scale=(0.3, 1, 1)) for k, c in enumerate(("coral2", "sun", "teal"))]
    return o
def quad_floor(x0, x1, z0, z1, y, c): q = raw([(x0, -z0, y), (x1, -z0, y), (x1, -z1, y), (x0, -z1, y)], [(0, 1, 2, 3)], col(c), smooth_normals=False); return q if q.data.polygons[0].normal.z > 0 else (q.data.flip_normals() or q)
def counter(h, c, c2, top="plank"):
    """The counter of a shop, 3 m wide: panels, a brass rail for the feet, a thick top."""
    x, z = h["cx"], h["z0"] + 2.0; o = [box((2.9, 0.5, 0.9), (x, -z, 0.5), c, bevel=0.03), box((3.08, 0.68, 0.08), (x, -z, 0.98), top, bevel=0.03), pipe([(x - 1.4, -z - 0.36, 0.2), (x + 1.4, -z - 0.36, 0.2)], 0.03, "sun", "brass", sides=8)]
    return o + [box((0.62, 0.04, 0.62), (x - 1.05 + i * 0.7, -z - 0.255, 0.55), c2, bevel=0.02) for i in range(4)] + [pipe([(x + g, -z - 0.25, 0.2), (x + g, -z - 0.36, 0.2)], 0.022, "sun", "brass", sides=6) for g in (-1.2, 0, 1.2)]
def picture(c, c2, wide=0.62, high=0.8): # a champion on a poster: round head, two claws up, a belt
    return [box((wide, 0.03, high), (0, -0.04, 0), "plank2", bevel=0.015), box((wide - 0.08, 0.02, high - 0.08), (0, -0.055, 0), "w", bevel=0), ball(0.13, (0, -0.08, -0.02), c, scale=(1.2, 0.3, 0.9), sub=2), box((0.3, 0.012, 0.05), (0, -0.1, -0.1), "sun", bevel=0), box((wide - 0.2, 0.01, 0.05), (0, -0.07, -0.27), c2, bevel=0), box((wide - 0.3, 0.01, 0.03), (0, -0.07, -0.33), "inky", bevel=0)] + [q for g in (-1, 1) for q in (pipe([(g * 0.12, -0.08, 0.0), (g * 0.2, -0.08, 0.1), (g * 0.16, -0.08, 0.2)], 0.028, c, sides=6), ball(0.05, (g * 0.16, -0.08, 0.24), c, scale=(1, 0.5, 1.2), sub=2), ball(0.028, (g * 0.05, -0.12, 0.07), "w", sub=1))]
def duel(h): # the parlour of the champions: a round mat with ropes around it, posters, a gong, cups behind the counter
    PAL.update({c: hex_rgb(c) for c in ("#7E2F3E", "#8E2F35", "#2F6F5E", "#F3E3C4", "#C9362B", "#2C6FB0", "#5A2430")}); top = h["h"] - 0.21; tx, tz = -18.9, -28.7; o = counter(h, "#5A2430", "#8E2F35")
    for r_, c, t in ((1.75, "#F1C155", 0.056), (1.66, "#8E2F35", 0.06), (1.2, "#F3E3C4", 0.064), (1.12, "#2C6FB0", 0.068)):
        q = raw([(tx, -tz, t)] + [(tx + math.cos(TAU * i / 40) * r_, -tz + math.sin(TAU * i / 40) * r_, t) for i in range(40)], [(0, i + 1, (i + 1) % 40 + 1) for i in range(40)], hex_rgb(c) if c[0] == "#" else c, smooth_normals=False); q.data.polygons[0].normal.z < 0 and q.data.flip_normals(); o.append(q)
    half = raw([(tx, -tz, 0.071)] + [(tx + math.cos(P2 + math.pi * i / 20) * 1.12, -tz + math.sin(P2 + math.pi * i / 20) * 1.12, 0.071) for i in range(21)], [(0, i + 1, i + 2) for i in range(20)], "#C9362B", smooth_normals=False); half.data.polygons[0].normal.z < 0 and half.data.flip_normals(); o.append(half)
    m, l = wall(h, "left"); L = l / 2; q = [pipe([(-L + 0.3, -0.12, z), (0, -0.16, z - 0.05), (L - 0.3, -0.12, z)], 0.035, c, sides=8) for z, c in ((1.16, "#C9362B"), (1.4, "w"), (1.64, "#2C6FB0"))] + [x for u in (-L + 0.3, L - 0.3) for x in (pipe([(u, -0.14, 0.05), (u, -0.14, 1.8)], 0.06, "plank2", sides=10), ball(0.085, (u, -0.14, 1.84), "sun", "brass", sub=2))]
    for i, (c, c2) in enumerate((("#C9362B", "teal"), ("#2C6FB0", "coral2"), ("leaf2", "lila"))): q += put(picture(c, c2), (-1.25 + i * 1.25, 0, 2.3))
    o += hang(m, q); m, l = wall(h, "back"); L = l / 2; q = put(shelf(0, 1.9, (0.55, 1.05, 1.55), 0.34, top=2.0, c="#5A2430", c2="plank"), (-2.6, 0, 0))
    for k, z in enumerate((0.575, 1.075, 1.575)):
        for i in range(4): s = 0.75 + 0.12 * ((i + k) % 3); q += put([lathe([(0.1, 0), (0.1, 0.04), (0.03, 0.07), (0.03, 0.13), (0.09, 0.19), (0.11, 0.32), (0.1, 0.32), (0.06, 0.2)], color=("sun", "steelb", "rust")[(i + k) % 3], mat="brass", sides=16)] + [torus(0.05, 0.012, (g * 0.12, 0, 0.25), ("sun", "steelb", "rust")[(i + k) % 3], "brass", seg=12, sides=5, rot=(P2, 0, 0)) for g in (-1, 1)], (-3.25 + i * 0.44, -0.22, z)) if s else []
    # the gong beside the counter
    o += hang(m, q) + put([pipe([(g * 0.42, 0, 0.0), (g * 0.42, 0, 1.55)], 0.045, "plank2", sides=8) for g in (-1, 1)] + [pipe([(-0.52, 0, 1.55), (0.52, 0, 1.55)], 0.05, "plank2", sides=8), cyl(0.33, 0.05, (0, 0, 1.0), "sun", "brass", sides=30, rot=(P2, 0, 0)), torus(0.33, 0.03, (0, 0, 1.0), "sun", "brass", seg=30, sides=7, rot=(P2, 0, 0)), ball(0.09, (0, -0.04, 1.0), "sun", "brass", scale=(1, 0.5, 1), sub=2)] + [pipe([(g * 0.2, 0, 1.27), (g * 0.24, 0, 1.53)], 0.01, "inky", sides=4) for g in (-1, 1)], w(-13.15 - 0.15, 0.05, -28.2), -P2)
    x = h["cx"]; z = h["z0"] + 2.0; o += put([cyl(0.13, 0.03, (0, 0, 0.015), "plank2", sides=18), ball(0.11, (0, 0, 0.03), "sun", "brass", scale=(1, 1, 0.8), sub=3), ball(0.022, (0, 0, 0.13), "steelb", "brass", sub=1)], w(x + 1.05, 1.02, z + 0.05)) + [q_ for i in range(3) for q_ in [lathe([(0.075, 0), (0.08, 0.17), (0.07, 0.17), (0.065, 0.02)], w(x - 1.1 + i * 0.22, 1.02, z + 0.05), ("coral2", "teal", "sun")[i], sides=14)]]
    for lx, c in ((tx - 0.75, "#C9362B"), (tx + 0.75, "#2C6FB0")): o += [pipe([w(lx, top, tz), w(lx, top - 0.42, tz)], 0.012, "inky", sides=5), lathe([(0.3, 0), (0.22, 0.15), (0.05, 0.2)], w(lx, top - 0.62, tz), c, sides=20), ball(0.1, w(lx, top - 0.58, tz), "glow", "glow", sub=2)]
    return o
def bets(h): # Perla's parlour: slates full of chalk, jars of pearls, a wheel of names, two stools
    PAL.update({c: hex_rgb(c) for c in ("#24404A", "#2C6E73", "#3E8F8A", "#F6F0FA", "#FF9EB0", "#FFD0D8", "#A9DDB3")}); o = counter(h, "#2C6E73", "#3E8F8A"); x = h["cx"]; z = h["z0"] + 2.0; r = random.Random(4); top = h["h"] - 0.21
    def slate(wide, high, rows):
        q = [box((wide, 0.05, high), (0, -0.045, 0), "plank2", bevel=0.02), box((wide - 0.12, 0.03, high - 0.12), (0, -0.065, 0), "#24404A", bevel=0)]
        for k in range(rows):
            y = high / 2 - 0.2 - k * (high - 0.3) / rows; a = r.uniform(0.3, 0.5) * wide; q += [ball(0.045, (-wide / 2 + 0.17, -0.09, y), ("coral2", "sun", "teal", "lila", "leaf3", "blue")[k % 6], sub=2), box((a, 0.01, 0.035), (-wide / 2 + 0.28 + a / 2, -0.085, y), "w", bevel=0)] + [ball(0.03, (wide / 2 - 0.15 - j * 0.085, -0.09, y), "#F6F0FA", "brass", sub=1) for j in range(1 + (k * 5) % 3)]
        return q
    m, l = wall(h, "left"); o += hang(m, put(slate(1.7, 1.35, 6), (-0.55, 0, 1.95)) + put(slate(1.0, 1.0, 4), (1.1, 0, 2.0)) + [pipe([(-1.9, -0.18, 0.05), (-1.9, -0.18, 1.0)], 0.035, "plank2", sides=8)])
    m, l = wall(h, "right"); q = shelf(0, 2.6, (0.5, 1.02, 1.54), 0.36, top=2.05, c="#2C6E73", c2="plank")
    jar = lambda n, c: [lathe([(0.1, 0), (0.13, 0.03), (0.13, 0.2), (0.09, 0.25), (0.09, 0.27), (0.0, 0.27)], color="glass", mat="glass", sides=16), cyl(0.1, 0.04, (0, 0, 0.285), c, sides=16)] + [ball(0.036, (math.cos(a) * d, math.sin(a) * d, 0.045 + 0.055 * (i // 6)), "#F6F0FA", "brass", sub=1) for i, (a, d) in enumerate((r.random() * TAU, r.uniform(0.02, 0.085)) for _ in range(n))]
    for k, hz in enumerate((0.525, 1.045, 1.565)):
        for i in range(5): q += put(jar(8 + (i * 3 + k) % 9, ("coral2", "teal", "sun", "lila", "blue")[(i + k) % 5]), (-0.98 + i * 0.49, -0.23, hz))
    o += hang(m, q); m, l = wall(h, "back"); wheel = [cyl(0.55, 0.05, (0, -0.06, 0), "plank2", sides=36, rot=(P2, 0, 0)), torus(0.55, 0.035, (0, -0.07, 0), "sun", "brass", seg=36, sides=7, rot=(P2, 0, 0))]
    for i in range(12):
        a0, a1 = TAU * i / 12, TAU * (i + 1) / 12; wheel.append(raw([(0, -0.092, 0), (math.cos(a0) * 0.52, -0.092, math.sin(a0) * 0.52), (math.cos(a1) * 0.52, -0.092, math.sin(a1) * 0.52)], [(0, 1, 2)], ("coral2", "w", "teal", "sun")[i % 4], smooth_normals=False))
        if wheel[-1].data.polygons[0].normal.y > 0: wheel[-1].data.flip_normals()
    o += hang(m, put(wheel + [ball(0.08, (0, -0.11, 0), "sun", "brass", sub=2)], (l / 2 - 1.0, 0, 1.95)))
    # on the counter: a till with a crank, a bowl of pearls, slips and a pencil
    o += put([box((0.5, 0.36, 0.3), (0, 0, 0.15), "#FF9EB0", bevel=0.05), box((0.44, 0.24, 0.16), (0, 0.05, 0.36), "#FFD0D8", bevel=0.04), pipe([(0.26, 0, 0.2), (0.34, 0, 0.2), (0.34, -0.1, 0.32)], 0.018, "sun", "brass", sides=7), ball(0.035, (0.34, -0.11, 0.34), "coral2", sub=2)] + [cyl(0.028, 0.03, (-0.15 + i * 0.1, -0.19, 0.2 - j * 0.09), ("w", "sun")[j], sides=10, rot=(P2, 0, 0)) for i in range(4) for j in range(2)], w(x - 0.95, 1.02, z))
    o += put([lathe([(0.08, 0), (0.1, 0.02), (0.2, 0.13), (0.19, 0.14), (0.08, 0.04)], color="sun", mat="brass", sides=22)] + [ball(0.042, (math.cos(i * 2.4) * 0.032 * math.sqrt(i) * 1.3, math.sin(i * 2.4) * 0.032 * math.sqrt(i) * 1.3, 0.13 - i * 0.002 + (0.04 if i < 4 else 0)), "#F6F0FA", "brass", sub=2) for i in range(14)], w(x + 0.95, 1.02, z)) + [box((0.16, 0.22, 0.005), w(x + 0.35 + i * 0.05, 1.025 + i * 0.004, z + 0.1), ("w", "#FFD0D8", "#A9DDB3")[i], bevel=0, rot=(0, 0, 0.2 - i * 0.25)) for i in range(3)]
    for s in (-1, 1): o += put([lathe([(0.2, 0), (0.17, 0.03), (0.035, 0.07), (0.035, 0.6), (0.19, 0.64), (0.2, 0.7), (0.0, 0.72)], color="coral2", sides=18), torus(0.16, 0.014, (0, 0, 0.26), "sun", "brass", seg=18, sides=5)], w(x + s * 2.35, 0.05, z + 2.9))
    return o + [pipe([w(x, top, z + 1.6), w(x, top - 0.35, z + 1.6)], 0.012, "sun", "brass", sides=5)] + put([ball(0.055, (math.sin(a) * 0.3, math.cos(a) * 0.3, 0.0), "glow", "glow", sub=2) for a in (TAU * i / 8 for i in range(8))] + [torus(0.3, 0.025, (0, 0, -0.05), "sun", "brass", seg=28, sides=6), ball(0.12, (0, 0, -0.08), "#F6F0FA", "brass", sub=3)], w(x, top - 0.42, z + 1.6))
FURNISH["duel"] = duel; FURNISH["bets"] = bets; FURNISH["hotel"] = hotel; FURNISH["home"] = home
for i, h in ALL.items():
    if only and i not in only.split(","): continue
    parts = shell(h) + (FURNISH[i](h) if i in FURNISH else []); used = set(id(p) for p in flat(parts))
    join(f"i_{i}", parts)
for ob in list(bpy.context.scene.collection.objects):
    if not ob.name.startswith("i_"): bpy.data.objects.remove(ob) # tried, not used
print("ROOM COUNT", len(ALL))
if only:
    d = preview_dir(); sc = bpy.context.scene; obs = [o for o in sc.collection.objects]
    for ob in obs: shade(ob, ground=False)
    sc.render.engine = "CYCLES"; sc.cycles.samples = 10; sc.cycles.use_denoising = False; sc.view_settings.view_transform = "Standard"; world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True; world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.35
    cam = bpy.data.cameras.new("c"); cam.angle = 1.5; co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co; sc.render.resolution_x, sc.render.resolution_y = 960, 540
    for ob in obs:
        h = ALL[ob.name[2:]]; x, z = (h["x0"] + h["x1"]) / 2, (h["z0"] + h["z1"]) / 2; l = bpy.data.lights.new("l", "POINT"); l.energy = 160; l.color = (1, 0.9, 0.75); l.shadow_soft_size = 0.5; lo = bpy.data.objects.new("l", l); lo.location = (x, -z, 2.5); sc.collection.objects.link(lo)
        for q in obs: q.hide_render = q != ob
        for k, (dx, look) in enumerate(((0, 0.0), (1.2, 0.9), (-1.2, -0.9))): co.location = (x + dx, -(h["z1"] - 0.7), 1.5); co.rotation_euler = (P2 - 0.05, 0, look); sc.render.filepath = os.path.join(d, f"{ob.name}{k}.png"); bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(lo)
else: done("inside", {"*": 36000}, {"ground": False})
