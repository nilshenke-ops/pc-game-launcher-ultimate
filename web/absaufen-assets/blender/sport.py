"""The sports ground behind the ride park: courts, halls and everything one plays with. Measures from sport.json
(node absaufen-assets/park-data.mjs), so that lines, nets and lanes stand where the server lets the balls fly."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "park.py")).read()
exec(_src.split("# ───────── big wheel")[0]); exec("def ribbon(" + _src.split("def ribbon(")[1].split("@prop")[0])
J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sport.json"))); C, G = J["COURTS"], J["GROUND"]
PAL.update({k: hex_rgb(v) for k, v in dict(clay="#C9694A", clay2="#B85C40", grassc="#5A9A58", sandc="#EBD3A0", sand2="#DFC48C", hard="#3D6FB5", hard2="#325D9A", edge="#B98F66", way="#D8B58A", lane="#E3B878", lane2="#D9A964", teal2="#0F7F74", ice="#CFE8F5", orange="#F2803A", neon="#FFE08A").items()})
def flatp(x0, x1, y0, y1, z, c, n=1, m=1, mat="matte"): # a plate in the local frame, in tiles because the light sits in the corners
    o = raw([(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / m, z) for j in range(m + 1) for i in range(n + 1)], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)], c, mat)
    if o.data.polygons[0].normal.z < 0: o.data.flip_normals()
    return o
def line(x0, y0, x1, y1, t=0.07, z=0.034, c="w"): return flatp(min(x0, x1) - t / 2, max(x0, x1) + t / 2, min(y0, y1) - t / 2, max(y0, y1) + t / 2, z, c, max(1, round(abs(x1 - x0) / 2)), max(1, round(abs(y1 - y0) / 2)))
def netting(x0, x1, z0, z1, y=0.0, gap=0.16, r=0.006, c="w"):
    n, m = max(1, round((x1 - x0) / gap)), max(1, round((z1 - z0) / gap)); return [pipe([(x0 + (x1 - x0) * i / n, y, z0), (x0 + (x1 - x0) * i / n, y, z1)], r, c, sides=3) for i in range(n + 1)] + [pipe([(x0, y, z0 + (z1 - z0) * j / m), (x1, y, z0 + (z1 - z0) * j / m)], r, c, sides=3) for j in range(m + 1)]
def fence(x0, y0, x1, y1, h=2.6, c="teal"): # open wire with posts
    a, b = Vector((x0, y0, 0)), Vector((x1, y1, 0)); d = b - a; n = max(1, round(d.length / 2.2)); U = Vector((0, 0, 1)); o = [pipe([a + U * h, b + U * h], 0.035, c, sides=6), pipe([a + U * 0.12, b + U * 0.12], 0.025, c, sides=5)] + [q for i in range(n + 1) for q in (cyl(0.05, h, a + d * i / n + U * h / 2, c, sides=8, bevel=0), ball(0.075, a + d * i / n + U * h, "sun", "brass", sub=1))]
    k = max(1, round(d.length / 0.42)); return o + [pipe([a + d * i / k + U * 0.12, a + d * min(k, i + 3) / k + U * h], 0.007, "steelb", sides=3) for i in range(k - 2)] + [pipe([a + d * min(k, i + 3) / k + U * 0.12, a + d * i / k + U * h], 0.007, "steelb", sides=3) for i in range(k - 2)]
def lamp(x, y, h=4.6, c="navy", look=1): # floodlight
    return [pipe([(x, y, 0), (x, y, h)], 0.08, c, sides=8, r2=0.055), lathe([(0.2, 0), (0.17, 0.14), (0.09, 0.22)], (x, y, 0), "stone", sides=12), box((0.9, 0.16, 0.34), (x, y + look * 0.08, h + 0.12), c, bevel=0.05)] + [cyl(0.13, 0.06, (x + s * 0.24, y + look * 0.18, h + 0.12), "glow", "glow", sides=14, rot=(P2, 0, 0)) for s in (-1, 1)]
def bench2(x, y, turn=0, c="coral2"): o = [box((1.7, 0.4, 0.07), (0, 0, 0.45), c, bevel=0.03), box((1.7, 0.06, 0.34), (0, 0.22, 0.76), c, bevel=0.025)] + [pipe([(s * 0.65, 0.2, 0.92), (s * 0.65, 0.17, 0.42), (s * 0.65, 0.2, 0), ], 0.03, "navy", sides=6) for s in (-1, 1)] + [pipe([(s * 0.65, -0.16, 0.42), (s * 0.65, -0.18, 0)], 0.03, "navy", sides=6) for s in (-1, 1)]; return shift(o, x, y, turn)
def shift(objs, x, y, turn=0, z=0):
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(turn, 4, "Z"); objs = list(flat(objs)); bpy.context.view_layer.update()
    for o in objs: o.matrix_world = m @ o.matrix_world
    return objs
def stands(wide, rows=3, c="teal", c2="sun"): # seats for people who watch, they look along -y
    o = []; n = round(wide / 0.62)
    for r in range(rows):
        o += [box((wide, 0.75, 0.36), (0, r * 0.75, 0.18 + r * 0.36), "plank2" if r % 2 else "plank", bevel=0.03)] + [box((0.5, 0.42, 0.07), (-wide / 2 + (i + 0.5) * wide / n, r * 0.75 - 0.05, 0.42 + r * 0.36), c if (i + r) % 2 else c2, bevel=0.03) for i in range(n)] + [box((0.5, 0.06, 0.3), (-wide / 2 + (i + 0.5) * wide / n, r * 0.75 + 0.17, 0.6 + r * 0.36), c if (i + r) % 2 else c2, bevel=0.025) for i in range(n)]
    return o
def sign(kind): # what is played here, on a round enamel plate
    o = [cyl(0.46, 0.06, (0, 0, 0), "sun", "brass", sides=30, rot=(P2, 0, 0)), cyl(0.41, 0.08, (0, 0, 0), "navy", sides=30, rot=(P2, 0, 0))]; y = -0.06
    if kind in ("tennis", "pingpong"): o += [cyl(0.15 if kind == "tennis" else 0.17, 0.03, (-0.04, y, 0.08), "coral2", sides=24, rot=(P2, 0, 0)), box((0.05, 0.03, 0.26), (0.1, y, -0.13), "plank", bevel=0.01, rot=(0, -0.7, 0)), ball(0.055, (0.22, y, 0.16), "neon" if kind == "tennis" else "w", sub=2)] + ([cyl(0.12, 0.035, (-0.04, y, 0.08), "w", sides=24, rot=(P2, 0, 0))] if kind == "tennis" else [])
    elif kind == "volley": o += [ball(0.22, (0, y, 0), "w", scale=(1, 0.25, 1), sub=3), torus(0.2, 0.014, (0.08, y - 0.03, 0.02), "blue", seg=20, sides=4, rot=(P2, 0, 0), arc=2.2), torus(0.2, 0.014, (-0.1, y - 0.03, -0.04), "coral2", seg=20, sides=4, rot=(P2, 0, 0), arc=2.2)]
    elif kind == "basket": o += [ball(0.22, (0, y, 0), "orange", scale=(1, 0.25, 1), sub=3), pipe([(-0.21, y - 0.05, 0), (0.21, y - 0.05, 0)], 0.012, "inky", sides=4), pipe([(0, y - 0.05, -0.21), (0, y - 0.05, 0.21)], 0.012, "inky", sides=4)] + [torus(0.17, 0.011, (s * 0.24, y - 0.045, 0), "inky", seg=18, sides=4, rot=(P2, 0, 0)) for s in ()]
    elif kind == "hoops": o += [ball(0.13, (0.02, y, 0.14), "orange", scale=(1, 0.3, 1), sub=3), torus(0.17, 0.02, (0, y, -0.06), "coral2", seg=22, sides=6)] + [pipe([(math.cos(t) * 0.17, y - 0.01, -0.06), (math.cos(t) * 0.1, y - 0.01, -0.28)], 0.008, "w", sides=3) for t in (0, 0.9, 1.57, 2.24, 3.14)] + [pipe([(-0.13 + k * 0.04, y - 0.01, -0.13 - k * 0.07), (0.13 - k * 0.04, y - 0.01, -0.13 - k * 0.07)], 0.008, "w", sides=3) for k in range(3)]
    elif kind == "bowling": o += [ball(0.14, (-0.12, y, -0.1), "lila", scale=(1, 0.3, 1), sub=3)] + [ball(0.018, (-0.12 + dx, y - 0.045, -0.06 + dz), "inky", sub=1) for dx, dz in ((0, 0.03), (0.04, 0), (-0.04, 0))] + [lathe([(0.05, 0), (0.085, 0.12), (0.04, 0.26), (0.055, 0.34), (0.0, 0.39)], (0.13, y, -0.22), "w", sides=14), torus(0.043, 0.012, (0.13, y, 0.03), "red", seg=14, sides=4)]
    elif kind == "archery": o += [cyl(r, 0.03 + i * 0.006, (0, y, 0), c, sides=26, rot=(P2, 0, 0)) for i, (r, c) in enumerate(((0.3, "w"), (0.23, "blue"), (0.16, "red"), (0.08, "neon")))]
    else: o += [cyl(0.075, 0.17, (x, y, z), c, sides=14, bevel=0.008) for x, z, c in ((-0.09, -0.14, "coral2"), (0.09, -0.14, "teal"), (0, 0.05, "sun"))]
    return o

@prop
def s_ground():
    r = random.Random(4); o = []; tones = [hex_rgb(c) for c in ("#4E8B4F", "#549355", "#48834B", "#5A9A58")]; X, Z = 40, 32; vs = [(-44 + i * 2.2, 152 + j * 2.2, 0.0) for j in range(Z + 1) for i in range(X + 1)]
    lawn = raw(vs, [(j * (X + 1) + i, j * (X + 1) + i + 1, (j + 1) * (X + 1) + i + 1, (j + 1) * (X + 1) + i) for j in range(Z) for i in range(X)], "leaf"); col = lawn.data.color_attributes["Col"].data
    if lawn.data.polygons[0].normal.z < 0: lawn.data.flip_normals()
    for f in lawn.data.polygons:
        c = r.choice(tones)
        for li in f.loop_indices: col[li].color = (*c, 1)
    o.append(lawn)
    ways = [([(11.8, -151), (11.8, -164)], 4.4), ([(-38, -164), (38, -164)], 5.0), ([(-18.7, -164), (-18.7, -193.6)], 2.6), ([(15.4, -164), (15.4, -193.6)], 2.6), ([(-38, -193.8), (38, -193.8)], 4.6)]
    for pts, q in ways: o += [ribbon(pts, q + 0.5, "edge", 0.012), ribbon(pts, q, "way", 0.022)]
    for x, z, q in ((11.8, -164, 4.4), (-18.7, -164, 2.6), (-18.7, -193.8, 2.8), (15.4, -193.8, 2.8)):
        for k, c, h in ((0.25, "edge", 0.016), (0, "way", 0.028)): o.append(raw([(x, -z, h)] + [(x + math.cos(TAU * i / 32) * (q + k) * e, -z + math.sin(TAU * i / 32) * (q + k) * e, h) for e in (0.5, 1) for i in range(32)], [(0, i + 1, (i + 1) % 32 + 1) for i in range(32)] + [(i + 1, i + 33, (i + 1) % 32 + 33, (i + 1) % 32 + 1) for i in range(32)], c)); f = o[-1]; f.data.polygons[0].normal.z < 0 and f.data.flip_normals()
    # flower beds between the courts
    for x, z, a, b in ((-15.6, -160.4, 5, 0.9), (27, -160.2, 10, 0.9), (-34, -160.2, 6, 0.9), (-10, -191, 5, 0.6)):
        o += [box((a, b, 0.16), (x, -z, 0.08), "stone2", bevel=0.05), box((a - 0.2, b - 0.2, 0.1), (x, -z, 0.14), "#5E3822" if False else "bark2", bevel=0.02)] + [ball(0.17, (x - a / 2 + 0.3 + i * (a - 0.6) / max(1, round(a / 0.32) - 1), -z + (0.12 if i % 2 else -0.12), 0.26), ("leaf", "leaf2", "leaf3")[i % 3], sub=2, scale=(1, 1, 0.8)) for i in range(round(a / 0.32))] + [ball(0.055, (x - a / 2 + 0.3 + i * (a - 0.6) / max(1, round(a / 0.2) - 1), -z + r.uniform(-0.2, 0.2), 0.42), ("w", "coral2", "sun", "pink2", "lila")[i % 5], sub=1) for i in range(round(a / 0.2))]
    return o
@prop
def s_gate(): # two giant pins with a banner; its middle is the origin
    o = []
    for s in (-1, 1): x = s * 3.6; o += [lathe([(0.75, 0), (0.7, 0.3), (0.52, 0.42)], (x, 0, 0), "stone", sides=16), lathe([(0.34, 0), (0.5, 0.5), (0.56, 1.3), (0.44, 2.2), (0.25, 3.0), (0.23, 3.3), (0.32, 3.8), (0.34, 4.1), (0.22, 4.5), (0.0, 4.65)], (x, 0, 0.4), "w", sides=22), torus(0.27, 0.05, (x, 0, 3.32), "coral2", seg=22, sides=8), torus(0.25, 0.05, (x, 0, 3.52), "coral2", seg=22, sides=8)] + face(x, -0.3, 4.4, 0.24, (0, -1), 0.55)
    n = 14
    for i in range(n): a, b = -3.3 + 6.6 * i / n, -3.3 + 6.6 * (i + 1) / n; f = lambda x: 4.75 - 0.35 * (1 - (x / 3.3) ** 2); o.append(raw([(a, y, f(a)) for y in (-0.05, 0.05)] + [(b, y, f(b)) for y in (-0.05, 0.05)] + [(a, y, f(a) - 0.95) for y in (-0.05, 0.05)] + [(b, y, f(b) - 0.95) for y in (-0.05, 0.05)], [(0, 2, 6, 4), (1, 3, 7, 5), (0, 1, 3, 2), (4, 5, 7, 6), (0, 1, 5, 4), (2, 3, 7, 6)], "teal" if i % 2 else "sun")); o.append(ball(0.07, ((a + b) / 2, -0.12, f((a + b) / 2) - 1.02), BULB[i % 4], "glow", sub=1))
    return o
for _k in C: # the board where one joins, looks to -y
    P[f"s_board_{_k}"] = (lambda k=_k: [cyl(0.34, 0.1, (0, 0, 0.05), "stone", sides=18), pipe([(0, 0, 0), (0, 0, 1.5)], 0.06, "teal", sides=10), box((1.0, 0.09, 0.66), (0, -0.02, 1.34), "plank2", bevel=0.03), box((0.88, 0.03, 0.54), (0, -0.075, 1.34), "w", bevel=0.01)] + [box((0.5 - (i % 2) * 0.12, 0.012, 0.035), (0.06, -0.095, 1.5 - i * 0.11), "navy", bevel=0) for i in range(4)] + [ball(0.03, (-0.3, -0.1, 1.5 - i * 0.11), ("coral2", "teal", "sun", "lila")[i], sub=1) for i in range(4)] + shift(sign(k), 0, 0, 0, 2.16))

# ───────── tennis ───────── origin = middle of the court, players at ±y
@prop
def s_tennis():
    r = J["RALLY"]["tennis"]; h, b = 4.1, 8.5; o = [flatp(-6, 6, -11, 11, 0.02, "clay2", 6, 11), flatp(-h, h, -b, b, 0.028, "clay", 4, 9)]
    o += [line(s * h, -b, s * h, b) for s in (-1, 1)] + [line(s * (h - 0.8), -b, s * (h - 0.8), b) for s in (-1, 1)] + [line(-h, s * b, h, s * b, 0.1) for s in (-1, 1)] + [line(-h + 0.8, s * 4.4, h - 0.8, s * 4.4) for s in (-1, 1)] + [line(0, -4.4, 0, 4.4), line(0, -b, 0, -b + 0.3), line(0, b - 0.3, 0, b)]
    o += netting(-h - 0.3, h + 0.3, 0.06, 0.86, 0, 0.17) + [box((h * 2 + 0.6, 0.05, 0.08), (0, 0, 0.9), "w", bevel=0.015), box((0.07, 0.04, 0.86), (0, 0, 0.45), "w", bevel=0)] + [pipe([(s * (h + 0.35), 0, 0), (s * (h + 0.35), 0, 1.0)], 0.055, "navy", sides=10) for s in (-1, 1)] + [ball(0.08, (s * (h + 0.35), 0, 1.04), "sun", "brass") for s in (-1, 1)]
    o += fence(-6, 11, 6, 11, 1.1) + fence(-6, -11, -1.6, -11, 1.1) + fence(1.6, -11, 6, -11, 1.1) + fence(-6, -11, -6, -5) + fence(-6, 5, -6, 11) + fence(6, -11, 6, -5) + fence(6, 5, 6, 11)
    o += [pipe([(5.3 + a * 0.32, b_ * 0.32, 0), (5.3 + a * 0.2, b_ * 0.2, 1.5)], 0.035, "plank", sides=6) for a in (-1, 1) for b_ in (-1, 1)] + [box((0.55, 0.5, 0.07), (5.3, 0, 1.5), "plank2", bevel=0.02), box((0.06, 0.5, 0.5), (5.56, 0, 1.78), "plank2", bevel=0.02), box((0.9, 0.7, 0.05), (5.3, 0, 2.5), "coral2", bevel=0.02)] + [pipe([(5.05, 0.31 * s, 0.4 * k), (5.55, 0.31 * s, 0.4 * k)], 0.02, "plank", sides=5) for s in (-1, 1) for k in (1, 2, 3)] + [pipe([(5.56, s * 0.2, 1.6), (5.4, s * 0.2, 2.48)], 0.018, "sun", "brass", sides=5) for s in (-1, 1)]
    return o + bench2(-5.4, -2.2, P2) + bench2(-5.4, 2.2, P2, "teal") + [q for x in (-6.2, 6.2) for y in (-6.6, 6.6) for q in shift(lamp(0, 0, 4.8), x, y, P2 if x > 0 else -P2)]
@prop
def s_volley():
    r = J["RALLY"]["volley"]; h, b = 3.9, 6.4; g = random.Random(6); n, m = 14, 20; vs = [(-6 + 12 * i / n, -10 + 20 * j / m, 0.03 + (0.0 if abs(-6 + 12 * i / n) < 4.4 and abs(-10 + 20 * j / m) < 7 else g.uniform(0, 0.05))) for j in range(m + 1) for i in range(n + 1)]
    sand = raw(vs, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)], "sandc"); sand.data.polygons[0].normal.z < 0 and sand.data.flip_normals(); o = [sand]
    o += [box((12.3, 0.24, 0.2), (0, s * 10, 0.08), "plank", bevel=0.05) for s in (-1, 1)] + [box((0.24, 20.2, 0.2), (s * 6.05, 0, 0.08), "plank", bevel=0.05) for s in (-1, 1)] + [line(s * h, -b, s * h, b, 0.09, 0.05, "blue") for s in (-1, 1)] + [line(-h, s * b, h, s * b, 0.09, 0.05, "blue") for s in (-1, 1)]
    o += netting(-h - 0.4, h + 0.4, 1.45, 2.2, 0, 0.2) + [box((h * 2 + 0.8, 0.04, 0.09), (0, 0, z), c, bevel=0.01) for z, c in ((2.24, "sun"), (1.42, "sun"))] + [pipe([(s * (h + 0.5), 0, 0), (s * (h + 0.5), 0, 2.45)], 0.075, "coral2", sides=10) for s in (-1, 1)] + [torus(0.08, 0.03, (s * (h + 0.5), 0, 0.5 + k * 0.5), "w", seg=14, sides=6) for s in (-1, 1) for k in range(4)] + [ball(0.11, (s * (h + 0.5), 0, 2.5), "sun", "brass") for s in (-1, 1)]
    for x, y, c in ((5.1, 7.6, "coral2"), (-5.1, -7.8, "teal")): # parasols and towels
        o += [pipe([(x, y, 0), (x, y, 2.3)], 0.035, "w", sides=7)] + shift(canopy(1.2, 1.2, 2.1, 0.45, [c, "w"], n=12, drop=0.12, e=2), x, y) + [box((0.7, 1.5, 0.03), (x - 0.9 * (1 if x > 0 else -1), y, 0.06), "pink2" if x > 0 else "sun", bevel=0.01)]
    return o + shift(stands(6.2, 2, "blue", "coral2"), 0, 8.4) if False else o
@prop
def s_pingpong(): # an open pavilion with the table in the middle
    h, b = 1.02, 1.85; o = [flatp(-4.6, 4.6, -5.4, 5.4, 0.02, "teal2", 5, 6), flatp(-4.3, 4.3, -5.1, 5.1, 0.03, "teal", 5, 6)]
    o += [box((h * 2, b * 2, 0.06), (0, 0, 0.77), "hard", bevel=0.015)] + [line(s * (h - 0.02), -b, s * (h - 0.02), b, 0.035, 0.804) for s in (-1, 1)] + [line(-h, s * (b - 0.02), h, s * (b - 0.02), 0.035, 0.804) for s in (-1, 1)] + [line(0, -b, 0, b, 0.02, 0.804)] + netting(-h - 0.1, h + 0.1, 0.81, 0.95, 0, 0.05, 0.004) + [box((h * 2 + 0.2, 0.02, 0.025), (0, 0, 0.96), "w", bevel=0)] + [box((0.03, 0.04, 0.2), (s * (h + 0.1), 0, 0.88), "navy", bevel=0) for s in (-1, 1)]
    o += [pipe([(sx * 0.7, sy * 1.3, 0.75), (sx * 0.85, sy * 1.4, 0.03)], 0.04, "steelb", "brass", sides=8) for sx in (-1, 1) for sy in (-1, 1)] + [pipe([(-0.75, sy * 1.35, 0.35), (0.75, sy * 1.35, 0.35)], 0.025, "steelb", "brass", sides=6) for sy in (-1, 1)]
    for sx in (-1, 1):
        for sy in (-1, 0, 1): o += [lathe([(0.2, 0), (0.16, 0.2), (0.1, 0.3), (0.085, 3.1), (0.15, 3.25)], (sx * 4.2, sy * 4.9, 0.02), "coral2", sides=14), torus(0.115, 0.025, (sx * 4.2, sy * 4.9, 1.1), "sun", "brass", seg=16, sides=6)]
    n = 12
    for i in range(n): # a wide tent roof in strips
        for s in (-1, 1): y0, y1 = -5.6 + 11.2 * i / n, -5.6 + 11.2 * (i + 1) / n; c = "w" if (i + (s > 0)) % 2 else "coral2"; prof = [(s * 0.02, 4.6), (s * 2.4, 3.95), (s * 4.75, 3.3), (s * 4.8, 3.02)]; o.append(raw([(x, y, z) for x, z in prof for y in (y0, y1)] + [(x, y, z - 0.05) for x, z in prof for y in (y0, y1)], [(j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2) for j in range(3)] + [(8 + j * 2, 9 + j * 2, 11 + j * 2, 10 + j * 2) for j in range(3)] + [(0, 2, 10, 8), (2, 4, 12, 10), (4, 6, 14, 12), (1, 3, 11, 9), (3, 5, 13, 11), (5, 7, 15, 13), (6, 7, 15, 14)], c)); o.append(ball(0.06, (s * 4.8, (y0 + y1) / 2, 2.98), BULB[i % 4], "glow", sub=1))
    o += [pipe([(0, -5.6, 4.62), (0, 5.6, 4.62)], 0.06, "sun", "brass", sides=8)] + [q for y in (-1.6, 1.6) for q in (pipe([(0, y, 4.5), (0, y, 3.1)], 0.012, "inky", sides=4), lathe([(0.34, 0), (0.12, 0.2), (0.05, 0.26)], (0, y, 2.9), "sun", "brass", sides=18), ball(0.12, (0, y, 2.92), "glow", "glow", sub=2))]
    return o + bench2(-3.7, 0, P2, "sun") + [box((0.5, 0.4, 0.7), (3.6, 3.9, 0.36), "plank2", bevel=0.03)] + [ball(0.05, (3.45 + 0.1 * (i % 4), 3.8 + 0.1 * (i // 4), 0.75), "w" if i % 3 else "orange", sub=2) for i in range(12)]
def hoop_end(): # hoop, board, post and the paint in front of it; the hoop hangs over the origin, one plays from -y
    H = J["BASKET"]["hoop"]; f = lambda R, a0, a1, n, z=0.04: [raw([(math.sin(a) * q, -math.cos(a) * q, z) for a in (a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n) for q in (R - 0.04, R + 0.04)], [(0, 1, 3, 2)], "w") for i in range(n)]; arcs = f(6.25, -1.36, 1.36, 34)
    for q in arcs:
        if q.data.polygons[0].normal.z < 0: q.data.flip_normals()
    o = arcs + [flatp(-1.5, 1.5, -4.4, 1.1, 0.034, "coral2", 2, 3)] + [line(s * 1.5, -4.4, s * 1.5, 1.1) for s in (-1, 1)] + [line(-1.5, -4.4, 1.5, -4.4), line(-6.6, 1.1, 6.6, 1.1)]
    o += [lathe([(0.42, 0), (0.38, 0.25), (0.17, 0.36)], (0, 1.75, 0), "stone", sides=16), pipe([(0, 1.75, 0), (0, 1.75, 2.5), (0, 1.35, 3.25), (0, 0.55, 3.35)], 0.11, "navy", sides=10), cyl(0.2, 1.5, (0, 1.75, 1.15), "sun", sides=14, bevel=0.03)] + [box((1.75, 0.07, 1.12), (0, 0.46, H + 0.5), "w", bevel=0.03), box((1.82, 0.05, 0.07), (0, 0.45, H + 1.05), "coral2", bevel=0.01), box((1.82, 0.05, 0.07), (0, 0.45, H - 0.05), "coral2", bevel=0.01)] + [box((0.07, 0.05, 1.15), (s * 0.88, 0.45, H + 0.5), "coral2", bevel=0.01) for s in (-1, 1)] + [box((a, 0.02, b), (x, 0.415, z), "coral2", bevel=0) for a, b, x, z in ((0.6, 0.04, 0, H + 0.62), (0.6, 0.04, 0, H + 0.2), (0.04, 0.46, -0.28, H + 0.41), (0.04, 0.46, 0.28, H + 0.41))]
    return o + [torus(0.27, 0.022, (0, 0, H), "orange", seg=28, sides=7), box((0.16, 0.2, 0.05), (0, 0.34, H), "orange", bevel=0.01)] + [pipe([(math.cos(TAU * i / 12) * 0.265, math.sin(TAU * i / 12) * 0.265, H), (math.cos(TAU * (i + d) / 12) * 0.2, math.sin(TAU * (i + d) / 12) * 0.2, H - 0.2), (math.cos(TAU * (i + d * 2) / 12) * 0.16, math.sin(TAU * (i + d * 2) / 12) * 0.16, H - 0.4)], 0.008, "w", sides=3) for i in range(12) for d in (-1, 1)]
@prop
def s_basket(): # the whole court; one hoop over the origin, the other one 17.6 m towards -y
    L = 17.6; o = [flatp(-7, 7, -L - 2.4, 2.4, 0.02, "hard2", 7, 11), flatp(-6.6, 6.6, -L - 2, 2, 0.028, "hard", 7, 11)] + hoop_end() + shift(hoop_end(), 0, -L, math.pi) + [line(s * 6.6, -L - 1.1, s * 6.6, 1.1) for s in (-1, 1)] + [line(-6.6, -L / 2, 6.6, -L / 2)]
    o += [cyl(1.3, 0.006, (0, -L / 2, 0.032), "sun", sides=32, bevel=0), torus(1.3, 0.035, (0, -L / 2, 0.034), "w", seg=36, sides=4)] + shift([pipe([(-0.85, 0, 0), (0.85, 0, 0)], 0.022, "inky", sides=4), pipe([(0, -0.85, 0), (0, 0.85, 0)], 0.022, "inky", sides=4), torus(0.85, 0.022, (0, 0, 0), "inky", seg=30, sides=4)], 0, -L / 2, 0, 0.034)
    o += fence(-7, 2.5, 7, 2.5, 3.0, "coral2") + fence(-7, -L - 2.5, 7, -L - 2.5, 1.1, "coral2") + [q for s in (-1, 1) for a, b in ((2.5, -3.3), (-L + 3.3, -L - 2.5)) for q in fence(s * 7, a, s * 7, b, 1.1, "coral2")]
    return o + [q for x, y, t in ((-6.9, 2.0, 0), (6.9, 2.0, 0), (-6.9, -L - 2.0, math.pi), (6.9, -L - 2.0, math.pi)) for q in shift(lamp(0, 0, 4.8, "navy", -1), x, y, t)]
@prop
def s_racks(): # only there while somebody throws for points: the five places and their balls
    o = []
    for p in J["spots"]: o += [cyl(0.5, 0.012, (p["x"], -p["z"], 0.036), "sun", sides=26, bevel=0), cyl(0.4, 0.014, (p["x"], -p["z"], 0.038), "w", sides=26, bevel=0)]
    for p in J["spots"]: a = math.atan2(p["x"], p["z"]); x, y = p["x"] * 1.0 + math.cos(a) * 0.95, -p["z"] + math.sin(a) * 0.95; o += shift([box((0.34, 1.0, 0.05), (0, 0, 0.62), "steelb", "brass", bevel=0.015)] + [pipe([(sx * 0.13, sy * 0.42, 0.62), (sx * 0.15, sy * 0.45, 0)], 0.02, "navy", sides=6) for sx in (-1, 1) for sy in (-1, 1)] + [ball(0.13, (0, (k - 1) * 0.3, 0.77), "sun" if k == 2 else "orange", sub=3) for k in range(3)], x, y, -a)
    return o

# ───────── bowling hall ───────── origin = middle of the foul line, the lanes run along +y
@prop
def s_bowling():
    L = J["LANE"]; lane, long, half = C["bowling"]["lane"], L["long"], L["half"]; W = lane * 2 + 1.3; Y0, Y1 = -4.6, long + 2.9; o = [flatp(-W, W, Y0, 0, 0.03, "plank", 8, 4)] # approach
    o += [flatp(-W, W, Y0 + 0.0, Y0 + 0.5, 0.036, "sun", 8, 1)] + [flatp(-W, W, 0, Y1, 0.02, "navy", 8, 12)]
    for i in range(4):
        x = (i - 1.5) * lane; n = 7
        for k in range(n): o.append(flatp(x - half + 2 * half * k / n, x - half + 2 * half * (k + 1) / n, 0, long + 1.5, 0.05, "lane" if k % 2 else "lane2", 1, 10))
        o += [flatp(x - half, x + half, -0.05, 0.05, 0.056, "red")] + [raw([(x + dx, y + 0.0, 0.056), (x + dx - 0.045, y - 0.2, 0.056), (x + dx + 0.045, y - 0.2, 0.056)], [(0, 2, 1)] if False else [(0, 1, 2)], "red") for dx, y in ((0, 3.6), (-0.2, 3.35), (0.2, 3.35), (-0.4, 3.1), (0.4, 3.1))]
        for q in o[-5:]: q.data.polygons[0].normal.z < 0 and q.data.flip_normals()
        for s in (-1, 1): # gutters
            gx = x + s * (half + 0.13); o.append(raw([(gx + a, y, z) for y in (0, long * 0.33, long * 0.66, long + 1.5) for a, z in ((-0.13, 0.05), (-0.09, 0.03), (0, 0.024), (0.09, 0.03), (0.13, 0.05))], [(j * 5 + k, j * 5 + k + 1, j * 5 + k + 6, j * 5 + k + 5) for j in range(3) for k in range(4)], "inky")); o[-1].data.polygons[0].normal.z < 0 and o[-1].data.flip_normals()
        o += [box((half * 2 + 0.5, 0.12, 1.2), (x, long + 0.95 + 1.35, 0.6), "inky", bevel=0), box((lane - 0.1, 0.2, 0.95), (x, long - 0.55, 1.75), ("coral2", "teal", "sun", "lila")[i], bevel=0.05), box((lane - 0.3, 0.04, 0.72), (x, long - 0.67, 1.75), "navy", bevel=0.02)] + [lathe([(0.055 * 1.6, 0), (0.12, 0.16), (0.055, 0.36), (0.075, 0.46), (0.0, 0.54)], (x + dx, long - 0.7, 1.48), "w", sides=12) for dx in (-0.45, 0, 0.45)] + [torus(0.06, 0.016, (x + dx, long - 0.7, 1.83), "red", seg=12, sides=5) for dx in (-0.45, 0, 0.45)]
        if i < 3: o += [box((0.5, long + 1.6, 0.12), (x + lane / 2, long / 2 + 0.75, 0.08), "teal2", bevel=0.03), box((0.09, long + 1.2, 0.02), (x + lane / 2, long / 2 + 0.6, 0.15), "neon", "glow", bevel=0)]
    for x in (-lane, lane): # the ball return
        o += [box((0.72, 1.5, 0.4), (x, -1.35, 0.24), "plank2", bevel=0.08), box((0.5, 1.25, 0.06), (x, -1.35, 0.46), "inky", bevel=0.02), lathe([(0.3, 0), (0.28, 0.5), (0.2, 0.62)], (x, -0.62, 0.04), "coral2", sides=18)] + [ball(0.13, (x + (0.12 if k % 2 else -0.12), -1.85 + k * 0.27, 0.58), ("coral2", "teal", "sun", "lila", "blue")[k], sub=3) for k in range(4)]
    # walls, open in front, a barrel roof on ribs
    top = 3.6; o += [box((0.25, Y1 - 0.4, top), (s * W, (Y1 + 0.4) / 2, top / 2), "coral2", bevel=0.02) for s in (-1, 1)] + [box((W * 2 + 0.25, 0.25, top), (0, Y1, top / 2), "navy", bevel=0.02)] + [box((0.05, Y1 - 0.6, 0.9), (s * (W - 0.15), (Y1 + 0.4) / 2, 0.5), "plank2", bevel=0.01) for s in (-1, 1)] + [box((0.04, 1.2, 1.2), (s * (W - 0.15), 2.2 + k * 3.4, 2.1), ("sun", "teal", "pink2")[k], bevel=0.02) for s in (-1, 1) for k in range(3)] + [ball(0.34, (s * (W - 0.2), 2.2 + k * 3.4, 2.1), "w", scale=(0.2, 1, 1), sub=3) for s in (-1, 1) for k in range(3)]
    n, k = 14, 8; pr = lambda u: (-W - 0.4 + (2 * W + 0.8) * u, top + math.sin(u * math.pi) * 1.5); ys = [Y0 - 0.5 + (Y1 + 0.9 - Y0) * j / k for j in range(k + 1)]
    for i in range(n):
        (xa, za), (xb, zb) = pr(i / n), pr((i + 1) / n); c = "w" if i % 2 else "teal"; o.append(raw([(x, y, z + d) for d in (0, 0.07) for y in ys for x, z in ((xa, za), (xb, zb))], [q for j in range(k) for q in ((j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2), (2 * (k + 1) + j * 2, 2 * (k + 1) + j * 2 + 1, 2 * (k + 1) + j * 2 + 3, 2 * (k + 1) + j * 2 + 2))] + [(0, 1, 2 * (k + 1) + 1, 2 * (k + 1)), (2 * k, 2 * k + 1, 4 * k + 3, 4 * k + 2)], c)); o.append(ball(0.075, ((xa + xb) / 2, Y0 - 0.55, (za + zb) / 2), BULB[i % 4], "glow", sub=1))
    for x in (-W + 0.1, W - 0.1): o += [lathe([(0.3, 0), (0.24, 0.25), (0.15, 0.4), (0.13, top - 0.2), (0.24, top)], (x, Y0 - 0.2, 0), "sun", sides=16)]
    o += [pipe([(pr(i / 16)[0], y, pr(i / 16)[1] - 0.06) for i in range(17)], 0.07, "plank2", sides=6) for y in (Y0 - 0.2, 0, 4.5, 9)] + [q for x in (-lane, lane) for y in (1.5, 6) for q in (pipe([(x, y, 4.9), (x, y, 3.5)], 0.012, "inky", sides=4), lathe([(0.36, 0), (0.14, 0.2), (0.05, 0.28)], (x, y, 3.24), "sun", "brass", sides=18), ball(0.14, (x, y, 3.26), "glow", "glow", sub=2))]
    # a pin and a ball as big as people on the ridge
    return o + [lathe([(0.3, 0), (0.44, 0.5), (0.4, 0.95), (0.2, 1.5), (0.19, 1.65), (0.26, 1.95), (0.18, 2.25), (0.0, 2.35)], (0.45, Y0 + 0.1, 5.1), "w", sides=20), torus(0.21, 0.04, (0.45, Y0 + 0.1, 6.68), "red", seg=20, sides=7), torus(0.2, 0.04, (0.45, Y0 + 0.1, 6.84), "red", seg=20, sides=7), ball(0.62, (-0.55, Y0 + 0.1, 5.62), "lila", sub=3)] + [ball(0.08, (-0.55 + dx, Y0 - 0.46 + dy, 5.85 + dz), "inky", sub=2) for dx, dy, dz in ((0, 0.02, 0.1), (0.17, 0.04, -0.03), (-0.17, 0.04, -0.03))] + bench2(-W + 0.75, -3.0, -P2, "teal") + bench2(W - 0.75, -3.0, P2, "sun")

# ───────── archery ───────── origin = middle of the line, targets along +y
@prop
def s_archery():
    A = J["ARCHERY"]; ln = C["archery"]["lane"]; o = [flatp(-6.6, 6.6, -2.4, 0.4, 0.04, "plank", 8, 2), box((13.2, 0.1, 0.1), (0, 0.42, 0.05), "w", bevel=0.02)]
    for i in range(4): x = (i - 1.5) * ln; o += [flatp(x - 1.1, x + 1.1, 0.5, 21.2, 0.012, "leaf3" if i % 2 else "grassc", 2, 12)] + [line(x - 0.7, f + 0.0, x + 0.7, f, 0.06, 0.02) for f in A["far"]] + [box((0.05, 1.0, 0.06), (x + 0.62, -0.75, 0.95), "plank2", bevel=0.01)] + [pipe([(x + 0.62, y, 0), (x + 0.62, y, 0.95)], 0.025, "plank2", sides=6) for y in (-1.2, -0.3)]
    for s in (-1, 1):
        for y in (-2.2, 0.2): o.append(lathe([(0.15, 0), (0.12, 0.2), (0.09, 0.3), (0.08, 2.9)], (s * 6.4, y, 0), "plank2", sides=12))
    n = 16
    for i in range(n): a, b = -6.9 + 13.8 * i / n, -6.9 + 13.8 * (i + 1) / n; pr = [(-2.8, 2.72), (-1.1, 3.35), (0.7, 2.85)]; o += [raw([(x, y, z) for y, z in pr for x in (a, b)] + [(x, y, z - 0.05) for y, z in pr for x in (a, b)], [(0, 1, 3, 2), (2, 3, 5, 4), (6, 7, 9, 8), (8, 9, 11, 10), (0, 1, 7, 6), (4, 5, 11, 10), (0, 2, 8, 6), (2, 4, 10, 8), (1, 3, 9, 7), (3, 5, 11, 9)], "leaf2" if i % 2 else "w"), ball(0.06, ((a + b) / 2, -2.82, 2.66), BULB[i % 4], "glow", sub=1)]
    # straw bales behind the targets, a little wall of earth, flags for the wind
    r = random.Random(2)
    for i in range(12): o += [cyl(0.55, 0.95, (-6 + i * 1.1, 20.9, 0.55), "sandc", sides=16, rot=(0, P2, 0), bevel=0.05), torus(0.4, 0.03, (-6.5 + i * 1.1 + 0.02, 20.9, 0.55), "sand2", seg=16, sides=4, rot=(0, P2, 0))]
    for i in range(11): o += [cyl(0.55, 0.95, (-5.45 + i * 1.1, 21.0, 1.5), "sandc", sides=16, rot=(0, P2, 0), bevel=0.05)]
    return o + [q for s in (-1, 1) for q in fence(s * 6.7, 0.6, s * 6.7, 20.5, 1.0, "plank2")]
@prop
def s_target(): # stands on the origin and looks to -y; the middle is 1.35 m high
    R, H = J["ARCHERY"]["radius"], J["ARCHERY"]["height"]; o = [cyl(R + 0.09, 0.16, (0, 0.09, H), "sandc", sides=36, rot=(P2, 0, 0), bevel=0.03)]
    for i, c in enumerate(("w", "w", "inky", "inky", "blue", "blue", "red", "red", "neon", "neon")): o.append(cyl(R * (10 - i) / 10, 0.012 + i * 0.0016, (0, 0.004, H), c, sides=36, rot=(P2, 0, 0), bevel=0)); o.append(torus(R * (10 - i) / 10, 0.0035, (0, -0.004 - i * 0.0008, H), "navy" if c in ("w", "neon") else "w", seg=36, sides=3, rot=(P2, 0, 0)))
    return o + [pipe([(s * 0.25, 0.14, H + 0.5), (s * 0.62, 0.1, 0)], 0.04, "plank2", sides=7) for s in (-1, 1)] + [pipe([(0, 0.18, H + 0.6), (0, 0.9, 0)], 0.04, "plank2", sides=7), pipe([(-0.5, 0.12, 0.55), (0.5, 0.12, 0.55)], 0.03, "plank2", sides=6)]
@prop
def s_windsock(): return [pipe([(0, 0, 0), (0, 0, 2.6)], 0.035, "w", sides=7), ball(0.06, (0, 0, 2.64), "sun", "brass")]
@prop
def s_flag(): # hangs at the origin along +x, turned and swung by the wind
    return [raw([(0, y, 0) for y in (-0.012, 0.012)] + [(0, y, 0.42) for y in (-0.012, 0.012)] + [(0.85, y, 0.21) for y in (-0.012, 0.012)], [(0, 2, 4), (1, 5, 3), (0, 4, 5, 1), (2, 3, 5, 4), (0, 1, 3, 2)], "coral2")]
# ───────── throwing at cans ───────── origin = middle of the line, the shelf 5 m away
@prop
def s_cans():
    K = J["CANS"]; ln = C["cans"]["lane"]; W = ln * 2 + 0.3; far, sh = K["far"], K["shelf"]; o = [flatp(-W, W, -1.2, far + 1.6, 0.03, "plank", 8, 4), box((W * 2, 0.4, 0.09), (0, 0.55, 0.98), "plank", bevel=0.03), box((W * 2 - 0.1, 0.3, 0.92), (0, 0.56, 0.46), "teal", bevel=0.02)] + [box((0.5, 0.03, 0.6), (-W + 0.5 + i * (W * 2 - 1) / 15, 0.395, 0.5), "w" if i % 2 else "coral2", bevel=0.01) for i in range(16)]
    # a bright back wall behind the cans: cream boards, a dark rail right behind the shelf so that every tin stands out, bulbs above
    o += [box((W * 2 / 26 - 0.012, 0.12, 2.7), (-W + (k + 0.5) * W * 2 / 26, far + 1.4, 1.35), "w" if k % 2 else "cream", bevel=0.01) for k in range(26)] + [box((W * 2, 0.1, 0.14), (0, far + 1.32, z), "teal", bevel=0.02) for z in (0.12, 2.32)] + [ball(0.055, (-W + 0.3 + k * (W * 2 - 0.6) / 23, far + 1.2, 2.32), "glow", "glow", sub=2) for k in range(24)]
    for i in range(4):
        x = (i - 1.5) * ln; o += [box((2.7, 0.5, 0.1), (x, far, sh - 0.05), "plank2", bevel=0.02), box((2.6, 0.42, sh - 0.12), (x, far, (sh - 0.12) / 2), ("coral2", "sun", "teal", "lila")[i], bevel=0.02)]
        o += [q for k in range(4) for q in shift(plush(("coral2", "teal", "sun", "pink2", "lila", "leaf3")[(i + k * 2) % 6]), x - 1.2 + k * 0.8, far + 1.0, 0, 2.55)] if False else []
        o += [box((0.5, 0.26, 0.12), (x + 0.75, 0.55, 1.07), "plank2", bevel=0.02)] + [ball(0.1, (x + 0.6 + k * 0.15, 0.55, 1.2), ("w", "coral2", "sun")[k], sub=2) for k in range(3)]
        if i < 3: o += [box((0.12, far + 0.9, 1.6), (x + ln / 2, far / 2 + 0.95, 1.3), "w", bevel=0.02), box((0.14, far + 0.9, 0.08), (x + ln / 2, far / 2 + 0.95, 2.14), "sun", "brass", bevel=0.02)]
    o += [box((0.14, far + 2.0, 2.7), (s * W, far / 2 + 0.5, 1.35), "cream", bevel=0.02) for s in (-1, 1)] + [box((0.17, far + 2.0, 0.1), (s * W, far / 2 + 0.5, 2.5), "coral2", bevel=0.02) for s in (-1, 1)] + [lathe([(0.16, 0), (0.12, 0.2), (0.09, 0.3), (0.085, 3.0)], (s * W, -1.1, 0), "sun", sides=14) for s in (-1, 1)]
    n = 22
    for i in range(n): a, b = -W - 0.3 + (2 * W + 0.6) * i / n, -W - 0.3 + (2 * W + 0.6) * (i + 1) / n; pr = [(-1.5, 2.72), (-1.45, 3.0), (1.6, 3.9), (far + 1.6, 2.85)]; o += [raw([(x, y, z) for y, z in pr for x in (a, b)] + [(x, y, z - 0.05) for y, z in pr for x in (a, b)], [(j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2) for j in range(3)] + [(8 + j * 2, 9 + j * 2, 11 + j * 2, 10 + j * 2) for j in range(3)] + [(0, 1, 9, 8), (6, 7, 15, 14)] + [(j * 2, j * 2 + 2, j * 2 + 10, j * 2 + 8) for j in range(3)] + [(j * 2 + 1, j * 2 + 3, j * 2 + 11, j * 2 + 9) for j in range(3)], "w" if i % 2 else "coral2"), ball(0.065, ((a + b) / 2, -1.52, 2.66), BULB[i % 4], "glow", sub=1)]
    return o
def shade2(c, f): c = PAL[c]; return tuple(x * f for x in c)
def plush(c): return [ball(0.16, (0, 0, 0.16), c, sub=2)]
@prop
def s_stands(): return stands(9, 3)
PAL.update({c: hex_rgb(c) for c in ("#E9A57E", "#C98A62", "#8A5A3C", "#F4C9A0")})
def fan(x, y, z, c, hat, skin, k): # sits with the hands on the knees and looks along -y
    o = [lathe([(0.15, 0), (0.19, 0.1), (0.17, 0.3), (0.1, 0.42)], (x, y, z), c, sides=12), ball(0.15, (x, y - 0.02, z + 0.56), skin, sub=2), ball(0.022, (x, y - 0.17, z + 0.55), skin, sub=1)] + [ball(0.02, (x + s * 0.055, y - 0.155, z + 0.6), "inky", sub=1) for s in (-1, 1)]
    o += [pipe([(x + s * 0.085, y - 0.02, z + 0.07), (x + s * 0.1, y - 0.3, z + 0.08), (x + s * 0.1, y - 0.33, z - 0.28)], 0.062, "navy" if k % 2 else "plank2", sides=7) for s in (-1, 1)] + [pipe([(x + s * 0.16, y, z + 0.34), (x + s * 0.22, y - 0.12, z + 0.2), (x + s * 0.13, y - 0.26, z + 0.17)], 0.045, c, sides=7) for s in (-1, 1)] + [ball(0.05, (x + s * 0.13, y - 0.27, z + 0.17), skin, sub=1) for s in (-1, 1)]
    if hat == 0: o += [ball(0.155, (x, y + 0.0, z + 0.62), ("coral2", "sun", "teal")[k % 3], scale=(1, 1, 0.75), sub=2), cyl(0.1, 0.015, (x, y - 0.14, z + 0.63), ("coral2", "sun", "teal")[k % 3], sides=12, bevel=0)]
    elif hat == 1: o += [cyl(0.24, 0.015, (x, y, z + 0.65), "cork", sides=18, bevel=0), cyl(0.13, 0.1, (x, y, z + 0.7), "cork", sides=14), torus(0.132, 0.014, (x, y, z + 0.67), "coral2", seg=14, sides=4)]
    else: o += [ball(0.16, (x, y + 0.03, z + 0.6), ("plank2", "inky", "sun")[k % 3], scale=(1, 1, 0.95), sub=2)]
    return o
def fans(seed):
    g = random.Random(seed); o = []; n = 15; wide = 9
    for r in range(3):
        for i in range(n):
            if (i + r * 2 + seed) % 2 or g.random() < 0.38: continue
            o += fan(-wide / 2 + (i + 0.5) * wide / n, r * 0.75 - 0.03, 0.455 + r * 0.36, g.choice(("coral2", "teal", "sun", "lila", "blue", "pink2", "w")), g.randrange(3), g.choice(("#E9A57E", "#C98A62", "#8A5A3C", "#F4C9A0")), i + r)
    return o
@prop
def s_fans0(): return fans(0)
@prop
def s_fans1(): return fans(1)
@prop
def s_podium(): # a cup as high as a person between the courts
    o = [lathe([(1.5, 0), (1.45, 0.25), (1.2, 0.3), (1.2, 0.55), (0.9, 0.6), (0.85, 0.95)], color="stone2", sides=26), lathe([(0.45, 0), (0.42, 0.12), (0.12, 0.3), (0.1, 0.7), (0.2, 0.85), (0.55, 1.1), (0.7, 1.6), (0.74, 2.1), (0.66, 2.1), (0.6, 1.6), (0.0, 1.2)], (0, 0, 0.95), "sun", "brass", sides=28)]
    return o + [torus(0.34, 0.055, (s * 0.82, 0, 2.6), "sun", "brass", seg=22, sides=8, rot=(P2, 0, 0)) for s in (-1, 1)] + [torus(0.75, 0.04, (0, 0, 3.04), "sun", "brass", seg=30, sides=6), raw([(math.sin(TAU * i / 10) * (0.2 if i % 2 == 0 else 0.09), -0.7, 2.5 + math.cos(TAU * i / 10) * (0.2 if i % 2 == 0 else 0.09)) for i in range(10)] + [(math.sin(TAU * i / 10) * (0.2 if i % 2 == 0 else 0.09), -0.6, 2.5 + math.cos(TAU * i / 10) * (0.2 if i % 2 == 0 else 0.09)) for i in range(10)], [tuple(range(10)), tuple(range(10, 20))] + [(i, (i + 1) % 10, (i + 1) % 10 + 10, i + 10) for i in range(10)], "w")]

# ───────── what one plays with ───────── rackets: grip at the origin, head upwards
@prop
def s_racket(): return [pipe([(0, 0, -0.09), (0, 0, 0.12)], 0.019, "inky", sides=8), pipe([(0, 0, 0.12), (-0.05, 0, 0.26), (-0.075, 0, 0.32)], 0.01, "coral2", sides=6), pipe([(0, 0, 0.12), (0.05, 0, 0.26), (0.075, 0, 0.32)], 0.01, "coral2", sides=6), pipe([(math.cos(a) * 0.125, 0, 0.46 + math.sin(a) * 0.165) for a in (TAU * i / 26 for i in range(26))], 0.012, "coral2", sides=6, closed=True)] + [pipe([(x, 0, 0.46 - math.sqrt(1 - (x / 0.125) ** 2) * 0.16), (x, 0, 0.46 + math.sqrt(1 - (x / 0.125) ** 2) * 0.16)], 0.0025, "w", sides=3) for x in (-0.09, -0.06, -0.03, 0, 0.03, 0.06, 0.09)] + [pipe([(-math.sqrt(1 - (z / 0.165) ** 2) * 0.12, 0, 0.46 + z), (math.sqrt(1 - (z / 0.165) ** 2) * 0.12, 0, 0.46 + z)], 0.0025, "w", sides=3) for z in (-0.12, -0.08, -0.04, 0, 0.04, 0.08, 0.12)]
@prop
def s_bat(): return [box((0.03, 0.026, 0.13), (0, 0, -0.01), "plank", bevel=0.008), cyl(0.09, 0.016, (0, 0, 0.14), "plank", sides=26, rot=(P2, 0, 0), bevel=0.003), cyl(0.088, 0.007, (0, -0.011, 0.142), "red", sides=26, rot=(P2, 0, 0), bevel=0), cyl(0.088, 0.007, (0, 0.011, 0.142), "inky", sides=26, rot=(P2, 0, 0), bevel=0)]
def seam(r, c, t): return [pipe([(math.cos(a) * r * math.sqrt(1 - (0.55 * math.sin(2 * a)) ** 2), math.sin(a) * r * math.sqrt(1 - (0.55 * math.sin(2 * a)) ** 2), r * 0.55 * math.sin(2 * a)) for a in (TAU * i / 32 for i in range(32))], t, c, sides=4, closed=True)]
@prop
def s_ball_tennis(): return [ball(0.075, (0, 0, 0), "neon", sub=3)] + seam(0.075, "w", 0.005)
@prop
def s_ball_pingpong(): return [ball(0.038, (0, 0, 0), "w", sub=3)]
@prop
def s_ball_volley(): return [ball(0.16, (0, 0, 0), "w", sub=3)] + [torus(0.16 * math.cos(b), 0.006, (0, 0, 0.16 * math.sin(b)), c, seg=26, sides=4) for b, c in ((-0.5, "blue"), (0, "sun"), (0.5, "blue"))] + [torus(0.161, 0.006, (0, 0, 0), "coral2", seg=26, sides=4, rot=(P2, 0, a)) for a in (0.4, 1.97)]
def bball(c): return [ball(0.14, (0, 0, 0), c, sub=3), torus(0.14, 0.004, (0, 0, 0), "inky", seg=28, sides=4), torus(0.14, 0.004, (0, 0, 0), "inky", seg=28, sides=4, rot=(P2, 0, 0))] + seam(0.14, "inky", 0.004)
@prop
def s_ball_basket(): return bball("orange")
@prop
def s_ball_gold(): return bball("sun")
@prop
def s_ball_bowling(): return [ball(0.12, (0, 0, 0), "lila", sub=3)] + [ball(0.018, (dx, dy, 0.112), "inky", sub=1) for dx, dy in ((0, 0.03), (0.028, -0.015), (-0.028, -0.015))]
@prop
def s_ball_cans(): return [ball(0.1, (0, 0, 0), "coral2", sub=3)] + seam(0.1, "w", 0.007)
@prop
def s_pin(): return [lathe([(0.028, 0), (0.046, 0.07), (0.061, 0.13), (0.05, 0.2), (0.026, 0.275), (0.025, 0.3), (0.034, 0.345), (0.027, 0.385), (0.0, 0.4)], color="w", sides=16), torus(0.028, 0.006, (0, 0, 0.268), "red", seg=16, sides=5), torus(0.027, 0.006, (0, 0, 0.292), "red", seg=16, sides=5)]
@prop
def s_bow(): return [pipe([(0, 0.1, -0.62), (0, -0.02, -0.5), (0, -0.09, -0.25), (0, -0.07, 0), (0, -0.09, 0.25), (0, -0.02, 0.5), (0, 0.1, 0.62)], 0.018, "plank2", sides=8), pipe([(0, -0.07, -0.09), (0, -0.07, 0.09)], 0.028, "seat", sides=10), ball(0.02, (0, 0.1, 0.62), "sun", "brass", sub=1), ball(0.02, (0, 0.1, -0.62), "sun", "brass", sub=1)]
@prop
def s_arrow(): # flies along -y, its tip is the origin
    return [pipe([(0, 0.03, 0), (0, 0.72, 0)], 0.008, "plank", sides=6), lathe([(0.0, 0), (0.014, 0.035), (0.009, 0.06)], (0, -0.01, 0), "steelb", "brass", sides=8, rot=(-P2, 0, 0))] + [raw([(0, 0.58, 0), (math.cos(a) * 0.045, 0.64, math.sin(a) * 0.045), (math.cos(a) * 0.045, 0.72, math.sin(a) * 0.045), (0, 0.7, 0)], [(0, 1, 2, 3)], "coral2" if k else "w", smooth_normals=False) for k, a in enumerate((P2, P2 + TAU / 3, P2 + 2 * TAU / 3))] + [raw([(0, 0.58, 0), (math.cos(a) * 0.045, 0.64, math.sin(a) * 0.045), (math.cos(a) * 0.045, 0.72, math.sin(a) * 0.045), (0, 0.7, 0)], [(3, 2, 1, 0)], "coral2" if k else "w", smooth_normals=False) for k, a in enumerate((P2, P2 + TAU / 3, P2 + 2 * TAU / 3))]
for _i, (_c, _d) in enumerate((("coral2", "w"), ("teal", "sun"), ("sun", "coral2"))): P[f"s_can{_i}"] = (lambda c=_c, d=_d: [cyl(0.128, 0.292, (0, 0, 0.147), c, sides=20, bevel=0.01), cyl(0.13, 0.11, (0, 0, 0.15), d, sides=20, bevel=0), cyl(0.118, 0.004, (0, 0, 0.294), "steelb", "brass", sides=20, bevel=0), torus(0.122, 0.007, (0, 0, 0.29), "steelb", "brass", seg=20, sides=5), torus(0.122, 0.007, (0, 0, 0.007), "steelb", "brass", seg=20, sides=5)])

only = os.environ.get("ONLY_MODEL")
for name, fn in P.items():
    if only and name not in only.split(","): continue
    join(name, fn())
print("SPORT COUNT", len(P))
if only:
    for ob in list(bpy.context.scene.collection.objects): shade(ob)
    preview("park.png", preview_dir())
else: done("sport", {"*": 26000, "s_ground": 30000})
