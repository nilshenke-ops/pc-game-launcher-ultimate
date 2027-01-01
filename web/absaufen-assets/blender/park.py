"""The fair, the park with the big rides, the cable car, the lighthouse and the gulls. Every ride stands exactly where the game
moves its passengers: the numbers come from park.json (node absaufen-assets/park-data.mjs). World x, y, z of the game = x, -z, y here."""
import json, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset()
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "park.json")))
PAL.update({k: hex_rgb(v) for k, v in dict(w="#FFF2DC", coral2="#FF6B57", teal="#18A999", sun="#FFC53A", blue="#3D6FB5", navy="#1F3F6B", pink2="#F4A0C0", lila="#8C5BB5", leaf="#4F9A55", leaf2="#3B7F4C",
    leaf3="#6DB45F", stone="#8E8494", stone2="#A79CAB", inky="#17303C", plank="#A8683C", plank2="#8A5232", bark="#7A4A2C", bark2="#5E3822", waterc="#4CB6D6", foam="#DFF6FA", red="#D9402F", steelb="#AAB4C0", seat="#7E2F3E", cork="#D9A877").items()})
BULB = ["glow", "coral2", "foam", "pink2"]
P2, TAU = math.pi / 2, math.pi * 2
P = {}
def prop(fn): P[fn.__name__] = fn; return fn
def w(x, y, z): return (x, -z, y)

# ───────── tools ─────────
_ball = ball
def ball(r, loc=(0, 0, 0), color="coral", mat="matte", sub=None, **k): return _ball(r, loc, color, mat, sub=sub or (3 if r >= 0.2 else 2), **k)
def raw(verts, faces, color, mat="matte", smooth_normals=True):
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in verts]
    for f in faces:
        try: bm.faces.new([vs[i] for i in f])
        except ValueError: pass
    if smooth_normals: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj("raw", bm, color, mat)
def pipe(pts, r, color="w", mat="matte", sides=6, closed=False, r2=None):
    """One smooth pipe through all points; r2 = thickness at the end."""
    pts = [Vector(p) for p in pts]; n = len(pts); rings = []; up = Vector((0, 0, 1))
    for i, p in enumerate(pts):
        a, b = (pts[i - 1], pts[(i + 1) % n]) if closed else (pts[max(0, i - 1)], pts[min(n - 1, i + 1)])
        d = (b - a).normalized(); s = d.cross(up)
        s = Vector((1, 0, 0)) if s.length < 1e-3 else s.normalized()
        if i and rings and s.dot(last) < 0: s = -s
        last = s; t = s.cross(d); q = r if r2 is None else r + (r2 - r) * i / (n - 1)
        rings.append([p + s * math.cos(TAU * k / sides) * q + t * math.sin(TAU * k / sides) * q for k in range(sides)])
    vs = [v for g in rings for v in g]; fs = []
    for i in range(n if closed else n - 1):
        for k in range(sides): a, b = i * sides, ((i + 1) % n) * sides; fs.append((a + k, a + (k + 1) % sides, b + (k + 1) % sides, b + k))
    if not closed: fs += [tuple(range(sides)), tuple(range((n - 1) * sides, n * sides))]
    return raw(vs, fs, color, mat)
def arc(cx, cz, r, a0, a1, n, y=0.0): return [(cx + math.cos(a0 + (a1 - a0) * i / n) * r, y, cz + math.sin(a0 + (a1 - a0) * i / n) * r) for i in range(n + 1)]
def beam(a, b, t, color, mat="matte", t2=None):
    a, b = Vector(a), Vector(b); d = b - a; o = box((t, t2 or t, d.length), (a + b) / 2, color, mat, bevel=min(t, t2 or t) * 0.16)
    o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized()); return o
def bulbs(a, b, gap=0.5, r=0.07):
    a, b = Vector(a), Vector(b); n = max(1, round((b - a).length / gap)); return [ball(r, a + (b - a) * i / n, BULB[i % 4], "glow", sub=1) for i in range(n + 1)]
def sup(a, hx, hy, e=5): c, s = math.cos(a), math.sin(a); r = (abs(c / hx) ** e + abs(s / hy) ** e) ** (-1 / e); return r * c, r * s
def tub(hx, hy, rim, color, inner="w", floor="plank", belly=0.26, n=32, t=0.05, e=5):
    """A rounded cabin: belly below, floor at 0, a wall whose height is rim(angle)."""
    A = [TAU * i / n for i in range(n)]; out, ins = [], []
    for k, z in ((0.5, -belly), (0.86, -belly * 0.72), (1.0, -0.04), (1.03, None)): out.append([(*[c * k for c in sup(a, hx, hy, e)], rim(a) if z is None else z) for a in A])
    for k, z in ((1.03 - t / hx, None), (1.0 - t / hx, 0.0)): ins.append([(*[c * k for c in sup(a, hx, hy, e)], rim(a) if z is None else z) for a in A])
    def skin(rings, c, cap=None):
        vs = [v for g in rings for v in g]; fs = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(rings) - 1) for k in range(n)]
        if cap is not None: fs.append(tuple(cap * n + k for k in range(n)))
        return raw(vs, fs, c)
    lip = [(*[c * (1.03 - t / hx / 2) for c in sup(a, hx, hy, e)], rim(a) + 0.01) for a in A]
    return [skin(out, color, 0), skin(ins, inner), raw([(*sup(a, hx, hy, e), 0.004) for a in A], [tuple(range(n))], floor), pipe(lip, 0.045, "sun", "brass", sides=6, closed=True)]
def canopy(hx, hy, z, rise, colors, n=16, drop=0.16, e=3):
    """A roof of coloured strips with a scalloped edge."""
    o = []
    for i in range(n):
        a0, a1 = TAU * i / n, TAU * (i + 1) / n; am = (a0 + a1) / 2; vs = []
        for k, h in ((0.0, 1.0), (0.35, 0.9), (0.72, 0.55), (1.0, 0.0)):
            for a in (a0, am, a1): x, y = sup(a, hx, hy, e); vs.append((x * k, y * k, z + rise * h))
        for a, q in ((a0, 0.35), (am, 1.0), (a1, 0.35)): x, y = sup(a, hx, hy, e); vs.append((x * 1.015, y * 1.015, z - drop * q))
        fs = [(r * 3 + c, r * 3 + c + 1, r * 3 + c + 4, r * 3 + c + 3) for r in range(4) for c in range(2)]
        top = raw(vs, fs, colors[i % len(colors)], smooth_normals=False); bm = bmesh.new(); bm.from_mesh(top.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.03); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(top.data); bm.free()
        for d in top.data.color_attributes["Col"].data: d.color = (*PAL[colors[i % len(colors)]], 1)
        o.append(top)
    return o + [ball(0.09, (0, 0, z + rise + 0.05), "sun", "brass")]
def bench(x, y, wide, deep, color="seat", back=1, h=0.36):
    """A padded seat; back = side of the rest along x."""
    return [box((deep, wide, 0.12), (x, y, h), color, bevel=0.05), box((0.1, wide, 0.46), (x + back * deep * 0.5, y, h + 0.26), color, bevel=0.045), box((deep * 0.8, wide * 0.9, h - 0.06), (x, y, (h - 0.06) / 2), "plank2", bevel=0.02)]
def lowered(objs, k, dx, dz):
    for ob in objs: ob.location = (ob.location[0] * k + dx, ob.location[1] * k, ob.location[2] * k + dz); ob.scale = tuple(q * k for q in ob.scale)
    return objs
def face(x, y, z, s, look=(0, -1), gap=0.55):
    """Two big friendly eyes."""
    d = Vector((look[0], look[1], 0)).normalized(); q = Vector((-d.y, d.x, 0)); o = []
    for k in (-1, 1): c = Vector((x, y, z)) + q * k * gap * s; o += [ball(0.4 * s, c, "w", sub=2), ball(0.2 * s, c + d * 0.27 * s, "inky", sub=2), ball(0.07 * s, c + d * 0.42 * s + Vector((0, 0, 0.1 * s)), "w", sub=1)]
    return o

# ───────── big wheel ─────────
WH = D["WHEEL"]; HUB = WH["y"] + 1.95
@prop
def p_wheel_stand():
    o = [box((9.4, 4.6, 0.16), (0, 0, 0.02), "stone", bevel=0.06), cyl(0.34, 3.7, (0, 0, HUB), "sun", "brass", sides=22, rot=(P2, 0, 0))]
    for s in (-1, 1):
        y = s * 1.72
        for q in (-1, 1): o += [pipe([(q * 3.6, s * 1.5, 0), (q * 2.6, s * 1.58, 2.8), (q * 0.9, s * 1.68, 7.0), (0, y, HUB)], 0.24, "blue", sides=10, r2=0.17), box((0.9, 0.7, 0.34), (q * 3.6, s * 1.5, 0.17), "navy", bevel=0.08), torus(0.27, 0.05, (q * 3.38, s * 1.52, 0.62), "sun", "brass", seg=14, sides=6)]
        for q in (-1, 1): o += bulbs((q * 3.0, y + s * 0.17, 1.8), (q * 0.45, y + s * 0.22, 8.2), 0.62, 0.075)
        o += [pipe(arc(0, 2.0, 2.0, 0.25, math.pi - 0.25, 12, y - s * 0.12), 0.1, "w", sides=8), pipe([(-1.45, y, 5.0), (1.45, y, 5.0)], 0.1, "w", sides=8)]
        o += [cyl(0.95, 0.1, (0, y + s * 0.12, HUB), "w", sides=28, rot=(P2, 0, 0)), cyl(0.78, 0.12, (0, y + s * 0.14, HUB), "coral2", sides=28, rot=(P2, 0, 0)), cyl(0.3, 0.2, (0, y + s * 0.16, HUB), "sun", "brass", sides=20, rot=(P2, 0, 0))] + [box((0.15, 0.06, 0.4), (math.sin(a) * 0.52, y + s * 0.21, HUB + math.cos(a) * 0.52), "sun", "brass", bevel=0.02, rot=(0, a, 0)) for a in (i * TAU / 8 for i in range(8))]
    return o
@prop
def p_wheel_rim():
    r, n, o = WH["r"], WH["cabins"], []
    for s in (-1, 1):
        y = s * 1.12
        o += [torus(r, 0.13, (0, y, 0), "w", seg=56, sides=8, rot=(P2, 0, 0)), torus(r * 0.6, 0.09, (0, y, 0), "coral2", seg=40, sides=6, rot=(P2, 0, 0)), torus(0.8, 0.13, (0, y, 0), "sun", "brass", seg=20, sides=6, rot=(P2, 0, 0))]
        for i in range(n * 2):
            a = TAU * i / (n * 2); d = (math.sin(a), math.cos(a)); o.append(pipe([(d[0] * 0.7, y, d[1] * 0.7), (d[0] * r, y, d[1] * r)], 0.095 if i % 2 == 0 else 0.055, "blue" if i % 2 == 0 else "w", sides=6))
            b = TAU * (i + 1) / (n * 2); o.append(pipe([(d[0] * r * 0.6, y, d[1] * r * 0.6), (math.sin((a + b) / 2) * r, y, math.cos((a + b) / 2) * r), (math.sin(b) * r * 0.6, y, math.cos(b) * r * 0.6)], 0.045, "teal", sides=5))
        for i in range(48): a = TAU * i / 48; o.append(ball(0.09, (math.sin(a) * r, y + s * 0.15, math.cos(a) * r), BULB[i % 4], "glow", sub=1))
        for i in range(8): a = TAU * (i + 0.5) / 8; o.append(ball(0.11, (math.sin(a) * 2.6, y + s * 0.02, math.cos(a) * 2.6), BULB[i % 4], "glow", sub=1))
    for i in range(n): a = TAU * i / n; o += [cyl(0.075, 2.5, (math.sin(a) * r, 0, math.cos(a) * r), "sun", "brass", sides=10, rot=(P2, 0, 0))]
    return o
def cabin(c, c2):
    hx, hy = WH["hx"], WH["hz"]; o = tub(hx, hy, lambda a: 0.2 + 0.52 * min(1, abs(math.cos(a)) * 1.35) ** 3, c, "w", "plank", belly=0.34)
    o += [torus(0.42, 0.045, (0, 0, -0.27), c2, seg=20, sides=6), ball(0.1, (0, 0, -0.38), "sun", "brass")]
    for s in (-1, 1):
        o += bench(s * 0.66, 0, 1.1, 0.34, back=s, h=0.3)
        for q in (-1, 1): o.append(pipe([(s * 0.9, q * 0.6, 0.55), (s * 0.94, q * 0.62, 1.1), (s * 0.62, q * 0.44, 1.74)], 0.03, "sun", "brass", sides=7))
        o.append(cyl(0.15, 0.04, (s * (hx + 0.03), 0, 0.32), "w", sides=16, rot=(0, P2, 0))); o.append(cyl(0.09, 0.05, (s * (hx + 0.04), 0, 0.32), "sun", "brass", sides=12, rot=(0, P2, 0)))
    o += canopy(0.78, 0.62, 1.7, 0.2, [c, "w"], n=16, drop=0.05) + [ball(0.07, (0, 0, 1.74), "glow", "glow"), cyl(0.12, 0.3, (0, 0, 1.95), "navy", sides=12, rot=(P2, 0, 0))]
    return o
for n, (c, c2) in enumerate((("coral2", "teal"), ("teal", "coral2"), ("sun", "blue"), ("pink2", "lila"))): P[f"p_cabin{n}"] = (lambda c=c, c2=c2: cabin(c, c2))

# (the roof is small and high: from the bench one looks out under it)
# ───────── drop tower ─────────
TO = D["TOWER"]
PAL.update({k: hex_rgb(v) for k, v in dict(steeld="#3B4658", steelm="#5D6B80", grip="#2A303B", hazard="#F2B92E", padr="#C8352E").items()})
@prop
def p_tower_mast(): # a real drop tower: a lattice mast with rails, brakes, a deck to board from and a head with the winch
    H = TO["top"] + 4.4; g = 0.36; L = TO["low"]; o = [box((5.3, 5.3, L - 0.02), (0, 0, L / 2 - 0.01), "stone", bevel=0.05)] + [box((5.2, 0.5, 0.03), (0, -2.35 + i * 0.522, L - 0.012), ("stone2", "stone")[i % 2], bevel=0) for i in range(10)]
    for q in range(4): # yellow edge where the seats stand, and a riffled plate in front of them
        m = Matrix.Rotation(q * P2, 3, "Z"); put = lambda b, v: setattr(b, "location", m @ Vector(v)) or setattr(b, "rotation_euler", (0, 0, q * P2)) or b
        o += [put(box((3.0, 0.1, 0.02), (0, 0, 0), "hazard", bevel=0), (0, -1.72, L + 0.006))] + [put(box((0.14, 0.1, 0.022), (0, 0, 0), "grip", bevel=0), (-1.33 + k * 0.38, -1.72, L + 0.008)) for k in range(8)]
    o += [box((2.0, 0.34, 0.15), (0, -2.8, 0.07), "plank2", bevel=0.02), box((1.1, 1.1, 0.5), (0, 0, L + 0.2), "steeld", bevel=0.08)]
    for a in (-g, g):
        for b in (-g, g): o += [pipe([(a, b, 0.1), (a, b, H)], 0.085, "coral2", sides=10)] + bulbs((a * 1.3, b * 1.3, 2.6), (a * 1.3, b * 1.3, H - 0.5), 1.2, 0.055)
    n = round((H - 0.5) / 1.1)
    for i in range(n):
        z, d = 0.5 + i * (H - 0.5) / n, (H - 0.5) / n
        for r in range(4): q = Matrix.Rotation(r * P2, 3, "Z"); o += [pipe([q @ Vector((-g, -g, z)), q @ Vector((g, -g, z))], 0.045, "w", sides=6), pipe([q @ Vector(((-g, g)[i % 2], -g, z)), q @ Vector(((g, -g)[i % 2], -g, z + d))], 0.036, "w", sides=6)]
    for q in range(4): # guide rails, and the copper fins of the magnet brake on the lower third
        m = Matrix.Rotation(q * P2, 3, "Z"); o += [pipe([m @ Vector((0, -g - 0.1, 0.5)), m @ Vector((0, -g - 0.1, H - 0.6))], 0.05, "steelb", "brass", sides=8)]
        for k in range(16): b = box((0.05, 0.16, 0.34), (0, 0, 0), "cork", "brass", bevel=0); b.location = m @ Vector((0, -g - 0.2, 1.0 + k * 0.46)); b.rotation_euler = (0, 0, q * P2); o.append(b)
    o += [pipe([(0.12 * s, 0.05, 0.6), (0.12 * s, 0.05, H - 0.2)], 0.018, "grip", sides=4) for s in (-1, 1)] # the ropes
    o += [box((1.9, 1.9, 0.16), (0, 0, H - 0.35), "steeld", bevel=0.04), lathe([(0.9, 0), (1.5, 0.3), (1.5, 1.15), (0.9, 1.4)], (0, 0, H - 0.25), "navy", sides=24), torus(1.52, 0.06, (0, 0, H + 0.1), "sun", "brass", seg=32, sides=6), torus(1.52, 0.06, (0, 0, H + 0.86), "sun", "brass", seg=32, sides=6)]
    o += [ball(0.1, (math.sin(a) * 1.54, math.cos(a) * 1.54, H + 0.48), BULB[i % 4], "glow", sub=1) for i, a in ((i, TAU * i / 20) for i in range(20))]
    for s in (-1, 1): o += [cyl(0.52, 0.12, (s * 0.24, 0, H + 1.55), "steelb", "brass", sides=22, rot=(0, P2, 0)), cyl(0.1, 0.2, (s * 0.24, 0, H + 1.55), "grip", sides=12, rot=(0, P2, 0)), box((0.1, 0.3, 0.7), (s * 0.44, 0, H + 1.3), "coral2", bevel=0.03)]
    o += [pipe([(0, 0, H + 1.9), (0, 0, H + 3.3)], 0.06, "sun", "brass", sides=8), ball(0.17, (0, 0, H + 3.4), "coral2", "glow")]
    # the booth of the operator beside the way in
    o += [box((0.75, 0.55, 0.95), (1.95, -2.15, L + 0.47), "blue", bevel=0.05), box((0.85, 0.65, 0.06), (1.95, -2.15, L + 0.98), "w", bevel=0.02), cyl(0.07, 0.05, (1.8, -2.25, L + 1.03), "red", sides=14), cyl(0.07, 0.05, (2.05, -2.25, L + 1.03), "leaf3", sides=14)]
    return o
@prop
def p_tower_car(): # the car: a frame on rollers around the mast, on every side three seats that look outwards, legs free, a padded bar over the shoulders
    out, side, o = TO["out"], TO["side"], []; z0 = -0.3 + 0.3
    for q in range(4):
        m = Matrix.Rotation(q * P2, 4, "Z"); part = []
        part += [box((1.72, 0.12, 0.16), (0, -0.66, 0.34), "coral2", bevel=0.03), box((1.72, 0.12, 0.16), (0, -0.66, 1.78), "coral2", bevel=0.03), box((1.9, 0.08, 1.3), (0, -0.72, 1.06), "navy", bevel=0.03), box((1.94, 0.1, 0.1), (0, -0.74, 1.98), "sun", "brass", bevel=0.03)]
        part += [cyl(0.09, 0.07, (s * 0.1, -0.55, h), "grip", sides=14, rot=(0, P2, 0)) for s in (-1, 1) for h in (0.34, 1.78)] + [ball(0.055, (-0.8 + 0.4 * k, -0.8, 1.98), BULB[k % 4], "glow", sub=1) for k in range(5)]
        for k in (-1, 0, 1):
            x = k * side; y = -out + 0.06
            part += [box((0.5, 0.46, 0.1), (x, y + 0.02, 0.36), "grip", bevel=0.04), box((0.44, 0.42, 0.1), (x, y, 0.43), "padr", bevel=0.045), box((0.1, 0.44, 0.16), (x - 0.25, y, 0.46), "grip", bevel=0.045), box((0.1, 0.44, 0.16), (x + 0.25, y, 0.46), "grip", bevel=0.045)]
            part += [box((0.52, 0.1, 1.05), (x, y + 0.27, 0.93), "grip", bevel=0.045), box((0.42, 0.08, 0.84), (x, y + 0.21, 0.86), "padr", bevel=0.04), box((0.34, 0.12, 0.26), (x, y + 0.22, 1.42), "padr", bevel=0.05)] + [box((0.07, 0.24, 0.3), (x + s * 0.21, y + 0.17, 1.42), "grip", bevel=0.03) for s in (-1, 1)]
            # the bar, swung up over the head so that it does not hang in front of the eyes
            part += [pipe([(x + s * 0.17, y + 0.3, 1.56), (x + s * 0.18, y + 0.1, 1.8), (x + s * 0.17, y - 0.12, 1.86)], 0.045, "hazard", sides=9) for s in (-1, 1)] + [pipe([(x - 0.17, y - 0.12, 1.86), (x + 0.17, y - 0.12, 1.86)], 0.045, "hazard", sides=9)] + [pipe([(x + s * 0.18, y - 0.18, 0.5), (x + s * 0.18, y - 0.3, 0.62)], 0.03, "steelb", "brass", sides=7) for s in (-1, 1)] + [pipe([(x - 0.18, y - 0.3, 0.62), (x + 0.18, y - 0.3, 0.62)], 0.045, "hazard", sides=9)]
        bpy.context.view_layer.update()
        for b in flat(part): b.matrix_world = m @ b.matrix_world
        o += part
    for a in (-0.72, 0.72):
        for b in (-0.72, 0.72): o.append(pipe([(a, b, 0.26), (a, b, 2.02)], 0.07, "sun", "brass", sides=8))
    return o

# ───────── cable car ─────────
CA = D["CABLE"]; ROPE = 0.3 + CA["up"] + 2.75
@prop
def p_cable_line():
    x, z0, z1, side, o = CA["x"], CA["z0"], CA["z1"], CA["side"], []
    for z in (-6.6, -34):
        o += [pipe([w(x, 0, z), w(x, 6, z), w(x, ROPE + 0.2, z)], 0.3, "teal", sides=12, r2=0.17), lathe([(0.75, 0), (0.7, 0.18), (0.4, 0.4)], w(x, 0, z), "stone", sides=16)] + [torus(0.31 - i * 0.022, 0.06, w(x, 1.2 + i * 2.6, z), "w", seg=16, sides=6) for i in range(5)]
        o += [pipe([w(x - side - 0.3, ROPE + 0.12, z), w(x - side, ROPE + 0.3, z), w(x, ROPE + 0.42, z), w(x + side, ROPE + 0.3, z), w(x + side + 0.3, ROPE + 0.12, z)], 0.12, "teal", sides=8), ball(0.24, w(x, ROPE + 0.5, z), "sun", "brass")]
        for q in (-1, 1): o += [cyl(0.2, 0.1, w(x + q * side, ROPE + 0.02, z + k), "sun", "brass", sides=16, rot=(0, P2, 0)) for k in (-0.35, 0.35)] + [box((0.06, 0.9, 0.1), w(x + q * side, ROPE + 0.13, z), "navy", bevel=0.02)]
    for q in (-1, 1):
        def h(d): u = min(1, max(0, d / CA["climb"])); return 0.3 + CA["up"] * u * u * (3 - 2 * u) + 2.75
        pts = [w(x + q * side, h(d), z0 - d) for d in [i * 1.0 for i in range(-1, 15)]] + [w(x + q * side, h(d), z1 + d) for d in [14 - i for i in range(0, 16)]]; o.append(pipe(pts, 0.03, "inky", sides=5))
    for z, s in ((z0, 1), (z1, -1)): # stations: a shell roof over two big wheels
        b = z + s * 2.5; o += [box((6.4, 0.3, 0.3), w(x, 3.95, b), "navy", bevel=0.06), box((6.8, 5.0, 0.1), w(x, 0.03, z + s * 0.4), "stone", bevel=0.03)]
        for q in (-1, 1): o += [pipe([w(x + q * 3.05, 0, b), w(x + q * 3.05, 3.9, b)], 0.16, "teal", sides=10), lathe([(0.32, 0), (0.28, 0.2), (0.18, 0.3)], w(x + q * 3.05, 0, b), "sun", "brass", sides=14), torus(0.5, 0.09, w(x + q * side, 3.05, b - s * 0.4), "sun", "brass", seg=24, sides=8, rot=(P2, 0, 0)), cyl(0.12, 0.5, w(x + q * side, 3.05, b - s * 0.25), "navy", sides=12, rot=(P2, 0, 0)), pipe([w(x + q * side, 3.05, b - s * 0.1), w(x + q * side, 3.9, b)], 0.06, "navy", sides=6)] + [box((0.07, 0.05, 0.9), w(x + q * side, 3.05, b - s * 0.4), "sun", "brass", bevel=0.01, rot=(0, k * math.pi / 3, 0)) for k in range(3)]
        n = 12
        for i in range(n): # the roof: bent strips
            u0, u1 = -3.4 + 6.8 * i / n, -3.4 + 6.8 * (i + 1) / n; f = lambda u: 4.15 + 0.7 * math.cos(u / 3.4 * P2); vs = []
            for u in (u0, u1): vs += [w(x + u, f(u), b + s * 0.3), w(x + u, f(u) + 0.1, b + s * 0.3), w(x + u, f(u) - 0.15, b - s * 3.0), w(x + u, f(u) - 0.05, b - s * 3.0)]
            o.append(raw(vs, [(0, 2, 6, 4), (1, 3, 7, 5), (0, 1, 5, 4), (2, 3, 7, 6), (0, 1, 3, 2), (4, 5, 7, 6)], "w" if i % 2 else "teal"))
        o += [ball(0.075, w(x - 3.2 + i * 0.46, 4.02 + 0.7 * math.cos((-3.2 + i * 0.46) / 3.4 * P2), b - s * 3.02), BULB[i % 4], "glow", sub=1) for i in range(15)]
    return o
@prop
def p_cable_car():
    hx, hy = CA["hx"], CA["hz"]; o = tub(hx, hy, lambda a: 0.16 + 0.68 * min(1, abs(math.cos(a)) * 1.7) ** 4, "lila", "w", "plank", belly=0.36, n=36)
    for s in (-1, 1):
        o += bench(s * 0.8, 0, 1.9, 0.36, back=s, h=0.32) + [box((0.03, 1.7, 0.14), (s * (hx + 0.02), 0, 0.36), "sun", "brass", bevel=0.01)]
        for y in (-1.12, 0, 1.12): o.append(pipe([(s * 1.05, y, 0.8), (s * 1.09, y, 1.35), (s * 0.95, y * 0.94, 1.88)], 0.045, "w", sides=7))
        for q in (-1, 1): o.append(pipe([(s * 0.55, q * 1.42, 0.02), (s * 0.55, q * 1.42, 1.86)], 0.04, "w", sides=7))
        o += [pipe([(s * 1.0, -1.25, 1.86), (s * 1.0, 1.25, 1.86)], 0.05, "w", sides=6)]
    o += canopy(1.24, 1.6, 1.9, 0.32, ["lila", "w"], n=16, drop=0.12, e=4) + [ball(0.1, (0, 0, 1.95), "glow", "glow"), pipe([(0, 0, 2.2), (0, 0.0, 2.55), (0, 0, 2.75)], 0.06, "navy", sides=8), box((0.16, 0.7, 0.14), (0, 0, 2.75), "navy", bevel=0.04)] + [cyl(0.1, 0.12, (0, y, 2.82), "sun", "brass", sides=14, rot=(0, P2, 0)) for y in (-0.24, 0.24)]
    return o

# ───────── carousel ─────────
CR = D["CAROUSEL"]
@prop
def p_carousel():
    r = CR["r"]; o = [lathe([(r - 0.35, -0.3), (r, -0.24), (r, -0.02), (r - 0.08, 0.0)], color="coral2", sides=48), torus(r - 0.02, 0.05, (0, 0, -0.03), "sun", "brass", seg=48, sides=6)]
    for i in range(24): a, b = TAU * i / 24, TAU * (i + 1) / 24; o.append(raw([(math.sin(a) * 0.8, math.cos(a) * 0.8, 0.005), (math.sin(b) * 0.8, math.cos(b) * 0.8, 0.005), (math.sin(b) * (r - 0.1), math.cos(b) * (r - 0.1), 0.005), (math.sin(a) * (r - 0.1), math.cos(a) * (r - 0.1), 0.005)], [(0, 1, 2, 3)], "plank" if i % 2 else "cork"))
    o += [lathe([(1.0, 0), (0.95, 0.3), (0.72, 0.5), (0.72, 3.3), (1.0, 3.6), (1.1, 3.9)], color="w", sides=16)]
    for i in range(8):
        a = TAU * (i + 0.5) / 8; q = (math.sin(a), math.cos(a)); o += [box((0.46, 0.05, 1.7), (q[0] * 0.72, q[1] * 0.72, 1.9), "foam", "brass", bevel=0.02, rot=(0, 0, -a)), torus(0.2, 0.035, (q[0] * 0.76, q[1] * 0.76, 3.0), "sun", "brass", seg=14, sides=5, rot=(P2, 0, -a))]
    n = 24 # the roof: a tent of 24 strips, a front board with bulbs
    for i in range(n):
        a, b = TAU * i / n, TAU * (i + 1) / n; m = (a + b) / 2; c = "w" if i % 2 else "coral2"; R = r + 0.4
        pt = lambda t, k, z: (math.sin(t) * k, math.cos(t) * k, z)
        o.append(raw([pt(a, 0.3, 5.7), pt(b, 0.3, 5.7), pt(b, R * 0.55, 4.8), pt(a, R * 0.55, 4.8), pt(b, R, 4.25), pt(a, R, 4.25), pt(a, 0.3, 5.6), pt(b, 0.3, 5.6), pt(b, R, 4.12), pt(a, R, 4.12)], [(0, 1, 2, 3), (3, 2, 4, 5), (6, 7, 8, 9), (5, 4, 8, 9)], c))
        o.append(raw([pt(a, R, 4.3), pt(b, R, 4.3), pt(b, R, 3.85), pt(m, R + 0.01, 3.62), pt(a, R, 3.85), pt(a, R - 0.07, 4.3), pt(b, R - 0.07, 4.3), pt(b, R - 0.07, 3.85), pt(m, R - 0.06, 3.62), pt(a, R - 0.07, 3.85)], [(0, 1, 2, 3, 4), (5, 6, 7, 8, 9), (4, 3, 8, 9), (3, 2, 7, 8), (0, 1, 6, 5)], "blue" if i % 2 else "sun"))
        o.append(ball(0.075, pt(m, R + 0.05, 4.05), BULB[i % 4], "glow", sub=1))
    o += [torus(r + 0.42, 0.06, (0, 0, 4.3), "sun", "brass", seg=48, sides=6), lathe([(0.45, 0), (0.3, 0.2), (0.12, 0.6), (0.05, 1.0)], (0, 0, 5.65), "sun", "brass", sides=16), ball(0.17, (0, 0, 6.75), "coral2")]
    cs = ["coral2", "teal", "pink2", "sun", "lila", "blue", "leaf3", "coral2"]
    for i in range(8): # animals: seahorse, fat fish, turtle, whale
        a = TAU * i / 8; x, y, z = math.sin(a) * 3.3, -math.cos(a) * 3.3, 0.78 + (i % 2) * 0.2; c = cs[i]; parts = [cyl(0.035, 4.0, (0, 0, 2.05 - z), "sun", "brass", sides=8)]; k = i % 4
        # modelled looking along +x
        if k == 0: parts += [ball(0.3, (0, 0, 0), c, scale=(0.95, 0.8, 1.2)), pipe([(0.05, 0, 0.2), (0.2, 0, 0.5), (0.24, 0, 0.75)], 0.2, c, sides=10, r2=0.17), ball(0.22, (0.3, 0, 0.8), c, scale=(1.1, 0.85, 0.95)), pipe([(0.42, 0, 0.76), (0.72, 0, 0.7)], 0.08, c, sides=8), torus(0.08, 0.02, (0.73, 0, 0.7), "w", seg=10, sides=5, rot=(0, P2, 0)), pipe([(-0.05, 0, -0.25), (-0.05, 0, -0.5), (0.1, 0, -0.62), (0.24, 0, -0.52), (0.18, 0, -0.42)], 0.15, c, sides=8, r2=0.05)] + [ball(0.09, (0.08 - j * 0.09, 0, 0.92 - j * 0.24), "sun", scale=(0.8, 0.35, 1.3), sub=1) for j in range(4)] + face(0.36, 0, 0.88, 0.17, (1, 0), 0.75)
        elif k == 1: parts += [ball(0.42, (0, 0, 0), c, scale=(1.3, 0.85, 1.0)), ball(0.34, (0.12, 0, -0.12), "w", scale=(1.2, 0.86, 0.85)), raw([(-0.45, 0.05, 0), (-0.45, -0.05, 0), (-0.95, 0.04, 0.36), (-0.95, -0.04, 0.36), (-0.8, 0, 0), (-0.95, 0.04, -0.34), (-0.95, -0.04, -0.34)], [(0, 2, 3, 1), (0, 4, 2), (1, 3, 4), (0, 1, 6, 5), (0, 5, 4), (1, 4, 6), (2, 4, 3), (5, 6, 4)], "sun"), ball(0.2, (-0.05, 0, 0.42), "sun", scale=(1.3, 0.25, 0.9), sub=1), torus(0.09, 0.035, (0.52, 0, -0.06), "coral2", seg=12, sides=5, rot=(0, P2, 0))] + face(0.36, 0, 0.16, 0.24, (1, 0), 1.0)
        elif k == 2: parts += [ball(0.44, (0, 0, 0), c, scale=(1.1, 0.95, 0.72)), ball(0.4, (0, 0, -0.12), "cork", scale=(1.15, 1, 0.5)), ball(0.2, (0.6, 0, 0.16), "leaf3", scale=(1.1, 0.9, 1))] + [ball(0.2, (sx * 0.32, sy * 0.42, -0.2), "leaf3", scale=(0.7, 1.4, 0.3), rot=(0, 0, sx * sy * 0.5), sub=1) for sx in (-1, 1) for sy in (-1, 1)] + [ball(0.1, p, "sun", scale=(1, 1, 0.4), sub=1) for p in ((0, 0, 0.31), (0.24, 0.16, 0.24), (-0.24, 0.16, 0.24), (0.24, -0.16, 0.24), (-0.24, -0.16, 0.24))] + face(0.68, 0, 0.26, 0.14, (1, 0), 0.8)
        else: parts += [ball(0.44, (0.05, 0, 0), c, scale=(1.35, 0.9, 0.9)), ball(0.38, (0.14, 0, -0.12), "w", scale=(1.25, 0.9, 0.72)), pipe([(-0.4, 0, 0.02), (-0.75, 0, 0.16), (-0.88, 0, 0.42)], 0.2, c, sides=8, r2=0.07)] + [ball(0.17, (-0.92, sy * 0.17, 0.46), c, scale=(0.7, 1.3, 0.3), sub=1) for sy in (-1, 1)] + [pipe([(0.1, 0, 0.36), (0.1, 0, 0.55)], 0.03, "waterc", sides=6)] + face(0.46, 0, 0.1, 0.17, (1, 0), 1.7)
        parts += [box((0.46, 0.52, 0.09), (-0.02, 0, 0.3), "seat", bevel=0.04)]
        q = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, "Z"); bpy.context.view_layer.update()
        for ob in parts: ob.matrix_world = q @ ob.matrix_world
        o += parts
    return o

# ───────── tracks ─────────
def frames(key):
    """Place, direction, right hand, up, for every sample of a track, in Blender coordinates; the lean into the bend is in it."""
    out = []
    for x, y, z, dx, dy, dz, roll in D[key]:
        d = Vector(w(dx, dy, dz)); s = d.cross(Vector((0, 0, 1))).normalized(); u = s.cross(d).normalized(); out.append((Vector(w(x, y, z)), d, s * math.cos(roll) - u * math.sin(roll), u * math.cos(roll) + s * math.sin(roll)))
    return out
def strip(F, prof, color, mat="matte", closed=True):
    """A band along the track with the cross-section prof (across, up)."""
    n, m = len(F), len(prof); vs = [p + s * a + u * b for p, d, s, u in F for a, b in prof]; fs = []
    for i in range(n if closed else n - 1):
        for k in range(m): a, b = i * m, ((i + 1) % n) * m; fs.append((a + k, a + (k + 1) % m, b + (k + 1) % m, b + k))
    if not closed: fs += [tuple(range(m)), tuple(range((n - 1) * m, n * m))]
    return raw(vs, fs, color, mat)
def round_prof(cx, cy, r, n=6): return [(cx + math.cos(TAU * k / n) * r, cy + math.sin(TAU * k / n) * r) for k in range(n)]
def station(name, color, color2, long):
    """Floor, railing-free roof on posts. Its middle is the origin; people come from -y."""
    x0, x1, z0, z1, y = D["STATIONS"][name]; L, W, mx, mz = x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2; o = [box((L, W, y), w(mx, y / 2, mz), "plank", bevel=0.03)]
    o += [box((0.03, W - 0.1, 0.012), w(x0 + 0.5 + i * 0.6, y + 0.003, mz), "plank2", bevel=0) for i in range(int((L - 0.6) / 0.6) + 1)] + [box((L, 0.1, 0.06), w(mx, y, z1 - 0.05), "sun", bevel=0.02), box((L, 0.1, 0.05), w(mx, y + 0.012, z0 + 0.06), "red", bevel=0.01)]
    zz = (z0 - 0.9, z1 - 0.25); n = 3 if L > 10 else 2
    for i in range(n):
        x = x0 + 0.35 + (L - 0.7) * i / (n - 1)
        for z in (z1 - 0.3,): o += [pipe([w(x, 0, z), w(x, 3.0, z)], 0.11, color, sides=10), lathe([(0.24, 0), (0.2, 0.2), (0.12, 0.28)], w(x, y, z), "sun", "brass", sides=12), pipe([w(x, 2.6, z), w(x, 3.1, z - 1.2), w(x, 3.25, z0 - 1.6)], 0.09, color, sides=8)]
    k = round(L / 0.8)
    for i in range(k):
        a, b = x0 - 0.3 + (L + 0.6) * i / k, x0 - 0.3 + (L + 0.6) * (i + 1) / k; c = "w" if i % 2 else color2; pts = [(z1 + 0.5, 2.75), (z1 - 0.6, 3.2), (z1 - 2.0, 3.45), (z0 - 1.7, 3.5)]; vs = [w(x, h, z) for z, h in pts for x in (a, b)] + [w(x, h - 0.08, z) for z, h in pts for x in (a, b)]
        o.append(raw(vs, [(j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2) for j in range(3)] + [(8 + j * 2, 9 + j * 2, 11 + j * 2, 10 + j * 2) for j in range(3)] + [(0, 1, 9, 8), (6, 7, 15, 14)] + [(j * 2, j * 2 + 2, j * 2 + 10, j * 2 + 8) for j in range(3)] + [(j * 2 + 1, j * 2 + 3, j * 2 + 11, j * 2 + 9) for j in range(3)], c)); o.append(ball(0.07, w((a + b) / 2, 2.66, z1 + 0.5), BULB[i % 4], "glow", sub=1))
    return o
def signboard(x, z, h, wide, color):
    """The big board over the way in; the writing hangs there in the game."""
    return [pipe([w(x + s * wide / 2, 0, z), w(x + s * wide / 2, h, z)], 0.12, color, sides=10) for s in (-1, 1)] + [ball(0.2, w(x + s * wide / 2, h + 0.1, z), "sun", "brass") for s in (-1, 1)] + [pipe([w(x - wide / 2, h - 0.35, z), w(x, h + 0.5, z), w(x + wide / 2, h - 0.35, z)], 0.09, color, sides=8)]
@prop
def p_coaster_track():
    F = frames("coaster"); o = [strip(F, round_prof(s * 0.42, -0.17, 0.06, 6), "w") for s in (-1, 1)] + [strip(F, round_prof(0, -0.42, 0.13, 8), "coral2")]
    for i, (p, d, s, u) in enumerate(F):
        a, b, c = p + s * 0.42 - u * 0.19, p - s * 0.42 - u * 0.19, p - u * 0.42; o.append(raw([a + d * 0.045, b + d * 0.045, c + d * 0.045, a - d * 0.045, b - d * 0.045, c - d * 0.045], [(0, 1, 2), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], "coral2"))
        if i % 4 == 0 and p.z > 2.4: o.append(ball(0.075, c - u * 0.17, BULB[(i // 4) % 4], "glow", sub=1))
    for q in D["COASTER_POSTS"]: o += [pipe([w(q["x"], 0, q["z"]), w(q["x"], q["y"] - 0.45, q["z"])], 0.17, "w" , sides=8, r2=0.12), cyl(0.36, 0.2, w(q["x"], 0.1, q["z"]), "stone", sides=10, bevel=0.04), torus(0.17, 0.04, w(q["x"], min(1.6, q["y"] * 0.4), q["z"]), "coral2", seg=10, sides=5)]
    return o + station("coaster", "navy", "coral2", True) + signboard(-27.1, -96.6, 3.9, 4.4, "coral2")
def carbody(c, hx=None):
    hx = hx or D["COASTER"]["hx"]; o = tub(hx, 0.8, lambda a: 0.28 + 0.36 * (0.5 + 0.5 * math.cos(a)) + (0.28 if math.cos(a) < -0.55 else 0) , c, "w", "plank", belly=0.2, n=32)
    o += bench(-0.36, 0, 1.1, 0.4, back=-1, h=0.3) + [pipe([(0.2, -0.58, 0.55), (0.12, -0.35, 0.72), (0.12, 0.35, 0.72), (0.2, 0.58, 0.55)], 0.04, "sun", "brass", sides=7)]
    for sx in (-0.42, 0.42):
        for sy in (-0.42, 0.42): o += [cyl(0.12, 0.07, (sx, sy, -0.12), "inky", sides=14, rot=(P2, 0, 0)), cyl(0.05, 0.09, (sx, sy, -0.12), "sun", "brass", sides=10, rot=(P2, 0, 0))]
    return o
# the train looks along +x
def scales(c): return [ball(0.13, (x, 0, z), c, scale=(1.0, 0.3, 1.2), sub=1) for x, z in ((-0.74, 0.96),)] + [ball(0.11, (x, sy * 0.83, 0.3), c, scale=(1, 0.3, 1), sub=1) for x in (-0.34, 0, 0.34) for sy in (-1, 1)]
@prop
def p_coaster_head():
    o = carbody("teal") + scales("sun"); g = "teal"
    n = [pipe([(0.55, 0, 0.1), (0.95, 0, 0.3), (1.12, 0, 0.62)], 0.42, g, sides=12, r2=0.32), ball(0.44, (1.22, 0, 0.78), g, scale=(1.1, 0.95, 0.82)), ball(0.3, (1.62, 0, 0.68), g, scale=(1.15, 1.05, 0.72)), ball(0.3, (1.58, 0, 0.56), "w", scale=(1.1, 0.95, 0.5))]
    n += [ball(0.05, (1.9, sy * 0.13, 0.8), "inky", sub=1) for sy in (-1, 1)] + face(1.2, 0, 1.12, 0.42, (1, 0), 0.62) + [pipe([(0.98, sy * 0.24, 1.1), (0.78, sy * 0.36, 1.42), (0.6, sy * 0.34, 1.56)], 0.08, "sun", sides=7, r2=0.025) for sy in (-1, 1)]
    n += [ball(0.2, (0.98, sy * 0.46, 0.7), "coral2", scale=(0.4, 0.9, 1.2), rot=(0, 0, sy * 0.5), sub=1) for sy in (-1, 1)] + [raw([(1.72 + k * 0.09, sy * 0.22 - k * sy * 0.05, 0.56), (1.78 + k * 0.09, sy * 0.2 - k * sy * 0.05, 0.56), (1.75 + k * 0.09, sy * 0.21 - k * sy * 0.05, 0.44)], [(0, 1, 2)], "w") for sy in (-1, 1) for k in range(2)]
    return o + lowered(n, 0.8, 0.16, -0.3) # low enough to look over from the front seats
@prop
def p_coaster_mid(): return carbody("teal") + scales("sun") + [pipe([(0.7, 0, 0.0), (0.95, 0, 0.0)], 0.1, "navy", sides=8)]
@prop
def p_coaster_mid2(): return carbody("coral2") + scales("w") + [pipe([(0.7, 0, 0.0), (0.95, 0, 0.0)], 0.1, "navy", sides=8)]
@prop
def p_coaster_tail(): return carbody("teal") + scales("sun") + [pipe([(0.7, 0, 0.0), (0.95, 0, 0.0)], 0.1, "navy", sides=8), pipe([(-0.55, 0, 0.1), (-1.0, 0, 0.12), (-1.4, 0, 0.36), (-1.62, 0, 0.74)], 0.3, "teal", sides=10, r2=0.09), ball(0.24, (-1.68, 0.16, 0.86), "coral2", scale=(0.4, 1.1, 0.75), rot=(0.5, 0, 0), sub=1), ball(0.24, (-1.68, -0.16, 0.86), "coral2", scale=(0.4, 1.1, 0.75), rot=(-0.5, 0, 0), sub=1)]
@prop
def p_flume_track():
    F = [(p, d, Vector((s.x, s.y, 0)).normalized(), Vector((0, 0, 1))) for p, d, s, u in frames("flume")]
    o = [strip(F, [(-1.02, 0.12), (-1.02, -0.3), (1.02, -0.3), (1.02, 0.12), (0.88, 0.12), (0.88, -0.2), (-0.88, -0.2), (-0.88, 0.12)], "plank"), strip(F, [(-0.88, -0.1), (0.88, -0.1), (0.88, -0.12), (-0.88, -0.12)], "waterc", "glow")]
    o += [strip(F, round_prof(s * 0.95, 0.14, 0.07, 6), "bark") for s in (-1, 1)] + [strip(F, [(s * 0.62 - 0.05, -0.085), (s * 0.62 + 0.05, -0.085), (s * 0.62 + 0.05, -0.1), (s * 0.62 - 0.05, -0.1)], "foam") for s in (-1, 1)]
    for i, (p, d, s, u) in enumerate(F):
        if i % 2 == 0: o += [beam(p + s * q * 1.06 - u * 0.34, p + s * q * 1.06 + u * 0.16, 0.12, "plank2") for q in (-1, 1)]
    for q in D["FLUME_POSTS"]:
        h = q["y"] - 0.35; o += [pipe([w(q["x"], 0, q["z"]), w(q["x"], h, q["z"])], 0.2, "bark", sides=8), cyl(0.4, 0.2, w(q["x"], 0.1, q["z"]), "stone", sides=9, bevel=0.05)] + [pipe([w(q["x"], max(0.6, h - 1.2), q["z"]), w(q["x"] + a * 0.8, h, q["z"] + b * 0.8)], 0.08, "bark2", sides=6) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    o += [ball(0.34 + 0.12 * (i % 3), w(15.8 + (-1.5 if i % 2 else 1.5) + (i % 3 - 1) * 0.2, 0.12, -119 + i * 0.75), "foam", scale=(1, 1, 0.6), sub=1) for i in range(9)] # the splash at the foot of the drop
    return o + station("flume", "bark", "teal", False) + signboard(21.4, -99.6, 3.8, 4.0, "bark")
@prop
def p_log(): # a hollowed trunk; it looks along +x
    hx = D["FLUME"]["hx"]; n, o = 20, []; prof = lambda k, c: [(math.cos(a) * c, math.sin(a) * k) for a in (math.pi + 0.0 + math.pi * i / n for i in range(n + 1))]
    outer = [(-0.76, 0.42), (-0.8, 0.2), (-0.72, -0.05), (-0.45, -0.2), (0, -0.24), (0.45, -0.2), (0.72, -0.05), (0.8, 0.2), (0.76, 0.42)]; inner = [(0.64, 0.42), (0.62, 0.1), (0.5, 0.0), (-0.5, 0.0), (-0.62, 0.1), (-0.64, 0.42)]
    xs = [-1.25, -1.2, 1.2, 1.25]; vs = [(x, a * (0.94 if i in (0, 3) else 1), b) for i, x in enumerate(xs) for a, b in outer]; m = len(outer); o.append(raw(vs, [(i * m + k, i * m + k + 1, (i + 1) * m + k + 1, (i + 1) * m + k) for i in range(3) for k in range(m - 1)], "bark"))
    vs = [(x, a, b) for x in (-1.05, 1.05) for a, b in inner]; m2 = len(inner); o.append(raw(vs, [(k, k + 1, m2 + k + 1, m2 + k) for k in range(m2 - 1)], "cork"))
    for s in (-1, 1):
        o += [raw([(x, s * a, 0.42) for x, a in ((-1.25, 0.72), (1.25, 0.72), (1.05, 0.64), (-1.05, 0.64))], [(0, 1, 2, 3)], "bark2"), pipe([(-1.2, s * 0.7, 0.44), (1.2, s * 0.7, 0.44)], 0.07, "bark2", sides=6)]
        x = s * 1.16; o += [cyl(0.66, 0.2, (x, 0, 0.14), "bark", sides=20, rot=(0, P2, 0)), cyl(0.56, 0.22, (x, 0, 0.14), "cork", sides=20, rot=(0, P2, 0)), torus(0.36, 0.025, (x + s * 0.11, 0, 0.14), "bark", seg=18, sides=4, rot=(0, P2, 0)), torus(0.18, 0.025, (x + s * 0.11, 0, 0.14), "bark", seg=14, sides=4, rot=(0, P2, 0))]
    o += [box((2.1, 0.2, 0.07), (0, -0.4 + k * 0.2, 0.02), ("plank", "plank2", "cork")[k % 3], bevel=0.008) for k in range(5)] + [box((2.1, 0.06, 0.42), (0, sy * 0.6, 0.21), "plank", bevel=0.015) for sy in (-1, 1)] + [box((2.1, 0.03, 0.025), (0, sy * 0.56, q), "plank2", bevel=0) for sy in (-1, 1) for q in (0.14, 0.28)] # a dry floor to put the feet on
    for x in (-0.52, 0.34): # two benches for two, with cushions, a rest each and a bar to hold on to
        o += [box((0.4, 1.06, 0.1), (x, 0, 0.27), "plank2", bevel=0.03), box((0.34, 1.0, 0.22), (x, 0, 0.13), "bark2", bevel=0.02), box((0.09, 1.06, 0.5), (x - 0.22, 0, 0.5), "plank2", bevel=0.03)]
        for sy in (-0.25, 0.25): o += [box((0.36, 0.44, 0.08), (x + 0.01, sy, 0.35), "leaf", bevel=0.035), box((0.07, 0.44, 0.36), (x - 0.15, sy, 0.55), "leaf", bevel=0.03)]
        if x < 0: o.append(pipe([(x + 0.42, -0.52, 0.4), (x + 0.38, -0.46, 0.66), (x + 0.38, 0.46, 0.66), (x + 0.42, 0.52, 0.4)], 0.035, "sun", "brass", sides=7))
    # a beaver as figurehead, low at the bow: whoever sits in front looks over it
    o += lowered([ball(0.24, (1.28, 0, 0.86), "bark2", scale=(1, 1, 0.95)), ball(0.14, (1.48, 0, 0.8), "cork", scale=(0.9, 1.2, 0.8)), box((0.03, 0.12, 0.12), (1.59, 0, 0.69), "w", bevel=0.01), ball(0.05, (1.6, 0, 0.87), "inky", sub=1)] + face(1.38, 0, 1.0, 0.16, (1, 0), 0.75) + [ball(0.08, (1.16, sy * 0.17, 1.05), "bark2", sub=1) for sy in (-1, 1)], 0.8, 0.4, -0.3)
    return o + [pipe([(0.72, -0.5, 0.42), (0.72, -0.4, 0.66), (0.72, 0.4, 0.66), (0.72, 0.5, 0.42)], 0.045, "sun", "brass", sides=7)]

# ───────── swinging ship ─────────
SH = D["SHIP"]
@prop
def p_ship_stand():
    o = [box((14.6, 4.7, 0.1), (0, 0, 0.03), "stone", bevel=0.04), box((13.8, 2.9, 0.04), (0, 0, 0.09), "navy", bevel=0.0), cyl(0.24, 4.2, (0, 0, SH["y"]), "sun", "brass", sides=20, rot=(P2, 0, 0))]
    for s in (-1, 1):
        for q in (-1, 1): o += [pipe([(q * 4.2, s * 1.8, 0), (q * 2.0, s * 1.86, 4.1), (0, s * 1.9, SH["y"])], 0.26, "coral2", sides=10, r2=0.2), box((0.9, 0.6, 0.4), (q * 4.2, s * 1.8, 0.2), "navy", bevel=0.08)] + bulbs((q * 3.6, s * 2.1, 1.3), (q * 0.4, s * 2.14, 7.1), 0.62)
        o += [cyl(0.72, 0.12, (0, s * 2.02, SH["y"]), "w", sides=24, rot=(P2, 0, 0)), cyl(0.55, 0.16, (0, s * 2.05, SH["y"]), "blue", sides=24, rot=(P2, 0, 0)), ball(0.2, (0, s * 2.12, SH["y"]), "sun", "brass"), pipe([(-1.95, s * 1.87, 4.2), (1.95, s * 1.87, 4.2)], 0.12, "w", sides=8)]
    return o
@prop
def p_ship_boat(): # hangs from the origin; the way in is in front (-y), in the middle
    r, hy, o = SH["r"], SH["hz"], []; at = lambda a, k: (math.sin(a) * k, -math.cos(a) * k)
    A = [-0.62 + 1.24 * i / 24 for i in range(25)]; wide = lambda a: hy * (1.05 if abs(a) < 0.42 else 1.05 - ((abs(a) - 0.42) / 0.2) ** 1.6 * 0.92)
    rim = lambda a, s: r - (0.86 + max(0, abs(a) - 0.3) ** 1.4 * 3.2 if s > 0 or abs(a) > 0.27 else 0.12)
    for s in (-1, 1): # the planked sides in three bands
        for (k0, k1, c, bulge0, bulge1) in ((0.0, 0.34, "plank2", 0.72, 0.97), (0.34, 0.68, "coral2", 0.97, 1.03), (0.68, 1.0, "w", 1.03, 1.0)):
            vs = []; low = r + 0.42
            for a in A:
                t = rim(a, s); f = lambda k: low + (t - low) * k
                for k, b in ((k0, bulge0), (k1, bulge1)): x, z = at(a, f(k)); vs.append((x, s * wide(a) * b, z))
                for k, b in ((k0, bulge0), (k1, bulge1)): x, z = at(a, f(k)); vs.append((x, s * (wide(a) * b - 0.07), z))
            fs = []
            for i in range(len(A) - 1): p, q = i * 4, i * 4 + 4; fs += [(p, p + 1, q + 1, q), (p + 2, q + 2, q + 3, p + 3), (p + 1, p + 3, q + 3, q + 1), (p, q, q + 2, p + 2)]
            o.append(raw(vs, fs, c))
        seg = [[a for a in A]] if s > 0 else [[a for a in A if a < -0.26], [a for a in A if a > 0.26]]
        for g in seg: o.append(pipe([(at(a, rim(a, s))[0], s * wide(a), at(a, rim(a, s))[1] + 0.02) for a in g], 0.065, "sun", "brass", sides=6))
    vs = [];  # keel and deck
    for a in A: x, z = at(a, r + 0.42); vs += [(x, wide(a) * 0.72, z), (x, -wide(a) * 0.72, z)]
    o.append(raw(vs, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(len(A) - 1)], "bark2")); vs = []
    for i in range(len(A) - 1): # the deck: planks across, as solid as a floor has to be
        a, b = A[i] + 0.0012, A[i + 1] - 0.0012; c = []
        for k in (r + 0.01, r + 0.06):
            for q in (a, b): x, z = at(q, k); w_ = wide(q) * 0.97; c += [(x, w_, z), (x, -w_, z)]
        o.append(raw(c, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], "plank" if i % 2 else "plank2", smooth_normals=True))
    for n in range(SH["rows"]): # benches across; they look to the middle
        a = (n - 2) * SH["step"]; x, z = at(a, r); side = 1 if n < 2 else -1
        for b in bench(-0.34 * side, 0.12 if n in (1, 2, 3) else 0, 1.7, 0.34, "seat", -side, 0.32):
            bpy.context.view_layer.update(); b.matrix_world = Matrix.Translation((x, 0, z)) @ Matrix.Rotation(-a, 4, "Y") @ b.matrix_world; o.append(b)
    for s in (-1, 1): # arms up to the axle
        for q in (-1, 1): x, z = at(q * 0.34, rim(0.34, 1)); o.append(pipe([(x, s * hy * 1.05, z), (x * 0.5, s * 1.3, z * 0.5), (0, s * 1.35, -0.05)], 0.12, "sun", "brass", sides=8))
        o.append(cyl(0.36, 0.2, (0, s * 1.36, 0), "navy", sides=20, rot=(P2, 0, 0)))
    x, z = at(0.62, r - 1.0); o += [pipe([(x - 0.1, 0, z - 1.0), (x + 0.12, 0, z), (x + 0.5, 0, z + 0.7), (x + 0.72, 0, z + 1.2)], 0.17, "sun", "brass", sides=8, r2=0.11), ball(0.36, (x + 0.86, 0, z + 1.42), "teal", scale=(1.25, 0.95, 0.95)), ball(0.17, (x + 1.24, 0, z + 1.36), "coral2", scale=(1.2, 0.9, 0.8))] + face(x + 0.92, 0, z + 1.68, 0.3, (1, 0), 0.62)
    x, z = at(-0.62, r - 1.0); o += [pipe([(x + 0.1, 0, z - 1.0), (x - 0.15, 0, z), (x - 0.35, 0, z + 0.8), (x - 0.1, 0, z + 1.3), (x + 0.25, 0, z + 1.15), (x + 0.2, 0, z + 0.85)], 0.16, "sun", "brass", sides=8, r2=0.07)]
    return o

# ───────── kraken ─────────
KR = D["KRAKEN"]
@prop
def p_kraken_base():
    R = KR["r"] + 1.15; o = [lathe([(R, 0), (R, 0.06), (R - 0.12, 0.1)], color="lila", sides=40)] + [cyl(R - 0.9, 0.03, (0, 0, 0.1), "waterc", sides=40, bevel=0), torus(R - 0.45, 0.05, (0, 0, 0.12), "foam", seg=40, sides=5)]
    return o + [ball(0.1, (math.sin(a) * (R - 0.12), math.cos(a) * (R - 0.12), 0.12), BULB[i % 4], "glow", sub=1) for i, a in ((i, TAU * i / 28) for i in range(28))]
@prop
def p_kraken_head(): # it turns with the arms
    o = [lathe([(1.35, 0.1), (1.25, 0.5), (0.85, 0.9), (0.95, 1.35), (1.3, 1.7), (1.25, 2.0)], color="pink2", sides=24), ball(1.35, (0, 0, 3.15), "pink2", sub=3, scale=(1, 1, 1.12)), ball(1.0, (0, 0.55, 4.1), "pink2", sub=3, scale=(0.95, 0.95, 0.9))]
    o += face(0, -0.95, 3.1, 0.95, (0, -1), 0.52) + [pipe([(-0.4, -1.27, 2.45), (0, -1.37, 2.28), (0.4, -1.27, 2.45)], 0.06, "inky", sides=6)] + [ball(0.16, (sx * 0.86, -0.98, 2.62), "coral2", scale=(1, 0.5, 0.7), sub=1) for sx in (-1, 1)]
    o += [ball(0.13 + 0.05 * (i % 2), (math.sin(a) * 1.24, math.cos(a) * 1.24, 3.4 + 0.25 * (i % 3)), "lila", scale=(1, 1, 1), sub=1) for i, a in enumerate((0.5, 1.2, 1.9, -0.6, -1.3, -2.0))]
    # a captain's cap
    return o + [cyl(0.92, 0.34, (0, 0.6, 4.95), "navy", sides=24, r2=0.98, rot=(-0.22, 0, 0)), lathe([(0.96, 0), (1.18, 0.16), (1.05, 0.36), (0.0, 0.42)], (0, 0.64, 5.1), "w", sides=24, rot=(-0.22, 0, 0)), torus(0.95, 0.06, (0, 0.6, 4.98), "sun", "brass", seg=28, sides=6, rot=(-0.22, 0, 0)), ball(0.2, (0, -0.38, 5.12), "sun", "brass", scale=(1, 0.5, 1))]
@prop
def p_kraken_arm(): # from the hinge at the origin along +x; its end lies 4.45 m out, 1 m lower
    pts = [(0, 0, 0), (0.7, 0, 0.75), (1.6, 0, 1.3), (2.6, 0, 1.35), (3.5, 0, 0.75), (4.1, 0, -0.2), (4.45, 0, -1.0), (4.9, 0, -1.3)]; f = []
    for i in range(len(pts) - 1): f += [tuple(pts[i][k] + (pts[i + 1][k] - pts[i][k]) * j / 3 for k in range(3)) for j in range(3)]
    f.append(pts[-1]); f = [tuple(sum(f[max(0, min(len(f) - 1, i + j))][k] for j in (-1, 0, 1)) / 3 for k in range(3)) for i in range(len(f))]
    return [pipe(f, 0.36, "pink2", sides=10, r2=0.15)] + [ball(0.12 - i * 0.004, (f[i][0], 0, f[i][2] - (0.31 - i * 0.009)), "w", scale=(1, 1, 0.5), sub=1) for i in range(3, len(f) - 3)]
@prop
def p_kraken_cup():
    h = KR["hx"]; o = tub(h, h, lambda a: 0.56 + 0.14 * math.sin(a * 2 + 1), "blue", "w", "plank", belly=0.18, n=32, e=2.4) # it opens itself: a low door outwards
    return o + [box((0.95, 0.32, 0.12), (0, 0.4, 0.32), "seat", bevel=0.05), box((0.95, 0.1, 0.4), (0, 0.58, 0.56), "seat", bevel=0.045), cyl(0.06, 0.62, (0, -0.1, 0.31), "sun", "brass", sides=10), torus(0.24, 0.035, (0, -0.1, 0.64), "sun", "brass", seg=20, sides=6)] + [ball(0.08, (math.sin(a) * h * 1.02, math.cos(a) * h * 1.02, 0.28), "sun", "brass", sub=1) for a in (TAU * i / 8 for i in range(8))]

# ───────── what stands around ─────────
@prop
def p_fence():
    o = []
    for x0, z0, x1, z1 in D["FENCES"]:
        a, b = Vector(w(x0, 0, z0)), Vector(w(x1, 0, z1)); n = max(1, round((b - a).length / 1.25)); U = Vector((0, 0, 1))
        for h, r, c, m in ((1.02, 0.05, "sun", "brass"), (0.55, 0.03, "w", "matte"), (0.18, 0.03, "w", "matte")): o.append(pipe([a + U * h, b + U * h], r, c, m, sides=6))
        for i in range(n + 1): p = a + (b - a) * i / n; o += [cyl(0.055, 1.05, p + U * 0.52, "coral2", sides=8, bevel=0), ball(0.08, p + U * 1.09, "sun", "brass", sub=1)]
        k = round((b - a).length / 0.3)
        for i in range(k): p = a + (b - a) * (i + 0.5) / k; o.append(cyl(0.018, 0.84, p + U * 0.6, "w", sides=4, bevel=0))
    return o
def gate(half, top, c, c2):
    o = []
    for s in (-1, 1):
        o += [lathe([(0.75, 0), (0.7, 0.35), (0.5, 0.5)], (s * half, 0, 0), "stone", sides=12)] + [cyl(0.44 - i * 0.012, 0.72, (s * half, 0, 0.86 + i * 0.7), c if i % 2 else "w", sides=16, bevel=0.04) for i in range(6)] + [lathe([(0.52, 0), (0.62, 0.16), (0.45, 0.3)], (s * half, 0, 4.7), "sun", "brass", sides=16), lathe([(0.6, 0), (0.5, 0.3), (0.12, 1.1), (0.03, 1.5)], (s * half, 0, 5.0), c2, sides=12), ball(0.13, (s * half, 0, 6.55), "sun", "brass"), raw([(s * half, 0, 6.6), (s * half, 0, 7.15), (s * half + 0.75, 0.02, 6.88), (s * half, 0.03, 6.6), (s * half, 0.03, 7.15), (s * half + 0.75, 0.05, 6.88)], [(0, 1, 2), (3, 4, 5), (0, 2, 5, 3), (1, 2, 5, 4)], c), pipe([(s * half, 0.015, 6.5), (s * half, 0.015, 7.25)], 0.03, "w", sides=5)]
    n = 22; f = lambda t, k: (math.cos(t) * (half + k), math.sin(t) * (top - 5 + k) + 4.9)
    for i in range(n):
        a, b = math.pi * i / n, math.pi * (i + 1) / n; q = [f(a, -0.42), f(b, -0.42), f(b, 0.42), f(a, 0.42)]; o.append(raw([(x, y, z) for y in (-0.2, 0.2) for x, z in q], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c if i % 2 else "w"))
        x, z = f((a + b) / 2, 0); o += [ball(0.1, (x, y, z), BULB[i % 4], "glow", sub=1) for y in (-0.24, 0.24)]
    return o + [torus(0.62, 0.13, (0, 0, top + 0.5), "sun", "brass", seg=24, sides=8, rot=(P2, 0, 0))] + [box((0.1, 0.1, 1.5), (0, 0, top + 0.5), "w", bevel=0.03, rot=(0, i * math.pi / 4, 0)) for i in range(4)] + [ball(0.12, (math.sin(a) * 0.76, 0, top + 0.5 + math.cos(a) * 0.76), "coral2", sub=1) for a in (i * math.pi / 4 for i in range(8))]
@prop
def p_gate(): return gate(6.2, 7.4, "coral2", "blue")
@prop
def p_gate2(): return gate(D["PARK_GATE"]["half"], 7.0, "teal", "lila")
def booth(c, c2):
    """A round ticket house: curved boards, a counter in front (-y), somebody can stand behind it."""
    o = [cyl(1.15, 0.16, (0, 0, 0.08), "stone", sides=20), cyl(1.02, 0.04, (0, 0, 0.18), "plank", sides=20, bevel=0)]; n = 20
    for i in range(n):
        a0, a1 = TAU * i / n, TAU * (i + 1) / n; m = (a0 + a1) / 2; front = math.cos(m - math.pi) > 0.62
        pt = lambda a, r, z: (math.sin(a) * r, math.cos(a) * r, z); col = c if i % 2 else "w"
        for z0, z1 in (((0.16, 1.02), (2.12, 2.5)) if front else ((0.16, 2.5),)): o.append(raw([pt(a, r, z) for r in (1.02, 0.95) for z in (z0, z1) for a in (a0, a1)], [(0, 1, 3, 2), (4, 5, 7, 6), (2, 3, 7, 6), (0, 1, 5, 4), (0, 2, 6, 4), (1, 3, 7, 5)], col))
    o += [torus(1.03, 0.05, (0, 0, z), "sun", "brass", seg=28, sides=6) for z in (0.24, 2.46)] + [pipe([(math.sin(a) * 1.12, math.cos(a) * 1.12, 1.05) for a in (math.pi - 0.92 + 1.84 * i / 10 for i in range(11))], 0.09, "plank", sides=6)]
    for s in (-1, 1): o += [pipe([(s * 0.8, -0.63, 1.02), (s * 0.8, -0.63, 2.14)], 0.055, "sun", "brass", sides=8), cyl(0.27, 0.06, (s * 1.0, 0.1, 1.5), "sun", "brass", sides=20, rot=(0, P2, 0)), cyl(0.2, 0.08, (s * 1.0, 0.1, 1.5), "glow", "glow", sides=18, rot=(0, P2, 0))]
    o += canopy(1.42, 1.42, 2.5, 0.85, [c2, "w"], n=20, drop=0.24, e=2) + [ball(0.065, (math.sin(a) * 1.36, math.cos(a) * 1.36, 2.4), BULB[i % 4], "glow", sub=1) for i, a in ((i, TAU * (i + 0.5) / 20) for i in range(20))]
    return o + [lathe([(0.12, 0), (0.1, 0.05), (0.0, 0.1)], (0.42, -0.98, 1.13), "sun", "brass", sides=14), cyl(0.09, 0.09, (-0.42, -0.98, 1.18), "coral2", sides=14, bevel=0.01), cyl(0.035, 0.1, (-0.42, -0.98, 1.18), "inky", sides=8, bevel=0), pipe([(0, 0, 3.38), (0, 0, 4.0)], 0.03, "w", sides=6), raw([(0, 0, 3.6), (0, 0, 4.0), (0.6, 0.03, 3.82), (0, 0.02, 3.6), (0, 0.02, 4.0), (0.6, 0.05, 3.82)], [(0, 1, 2), (3, 4, 5), (0, 2, 5, 3), (1, 2, 5, 4)], c2)]
for n, (c, c2) in enumerate((("coral2", "teal"), ("teal", "coral2"), ("blue", "coral2"), ("lila", "sun"))): P[f"p_booth{n}"] = (lambda c=c, c2=c2: booth(c, c2))
@prop
def p_prizes():
    r = random.Random(5); o = [box((3.0, 0.8, 1.0), (0, 0, 0.5), "coral2", bevel=0.05), box((3.16, 0.98, 0.09), (0, 0, 1.03), "plank", bevel=0.035), box((2.9, 0.1, 2.5), (0, 1.26, 1.3), "navy", bevel=0.03)] + [box((2.8, 0.36, 0.05), (0, 1.08, z), "plank", bevel=0.015) for z in (1.25, 1.85)]
    o += [ball(0.17, (x, -0.41, 0.52), "sun", "brass", scale=(1, 0.3, 1)) for x in (-1.0, 0, 1.0)]
    for x in (-1.45, 1.45): o += [pipe([(x, y, 0), (x, y, 2.6)], 0.06, "w", sides=8) for y in (-0.36, 1.2)]
    for i in range(12):
        x, z, c = -1.2 + (i % 6) * 0.48, 1.29 + (i // 6) * 0.6, ("coral2", "teal", "sun", "pink2", "lila", "leaf3")[(i * 5 + i // 6) % 6]
        if i % 3 == 0: o += [ball(0.17, (x, 1.04, z + 0.17), c), torus(0.165, 0.02, (x, 1.04, z + 0.17), "w", seg=16, sides=5, rot=(0.5, 0, 0))]
        else: o += [ball(0.14, (x, 1.04, z + 0.13), c, scale=(1, 0.9, 1.05)), ball(0.11, (x, 1.0, z + 0.33), c), ball(0.055, (x, 0.9, z + 0.3), "w", sub=1), ball(0.018, (x, 0.85, z + 0.32), "inky", sub=1)] + [ball(0.045, (x + s * 0.09, 1.02, z + 0.42), c, sub=1) for s in (-1, 1)] + [ball(0.016, (x + s * 0.045, 0.9, z + 0.37), "inky", sub=1) for s in (-1, 1)]
    for i in range(10):
        a, b = -1.7 + 0.34 * i, -1.7 + 0.34 * (i + 1); c = "w" if i % 2 else "coral2"; q = [(1.5, 3.05), (0.2, 3.0), (-0.75, 2.62), (-0.8, 2.36)]; vs = [(x, y, z) for y, z in q for x in (a, b)] + [(x, y, z - 0.05) for y, z in q for x in (a, b)]
        o += [raw(vs, [(j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2) for j in range(3)] + [(8 + j * 2, 9 + j * 2, 11 + j * 2, 10 + j * 2) for j in range(3)] + [(6, 7, 15, 14), (0, 1, 9, 8)], c), ball(0.06, ((a + b) / 2, -0.8, 2.3), BULB[i % 4], "glow", sub=1)]
    return o + [torus(0.13, 0.03, (-1 + i * 0.3, -0.05, 1.11 + i % 2 * 0.0), ("teal", "sun", "pink2")[i % 3], seg=14, sides=5) for i in range(3)]
@prop
def p_lukas(): # the strongman: a tall board with a scale, a bell on top, an anvil in front (-y)
    o = [cyl(1.0, 0.1, (0, 0, 0.05), "stone", sides=28, bevel=0.03), box((0.72, 0.16, 4.5), (0, 0.1, 2.45), "navy", bevel=0.05), box((0.84, 0.12, 4.62), (0, 0.16, 2.45), "sun", "brass", bevel=0.05)]
    for i in range(10): z = 0.72 + i * 0.37; c = ("teal", "teal", "leaf3", "leaf3", "sun", "sun", "hazard", "hazard", "coral2", "red")[i]; o += [box((0.5 - 0.02 * (9 - i) * 0.9, 0.03, 0.27), (0, 0.01, z + 0.13), c, bevel=0.015), box((0.06, 0.04, 0.3), (0, -0.005, z + 0.13), "steelb", "brass", bevel=0)]
    o += [lathe([(0.36, 0), (0.33, 0.04), (0.25, 0.1), (0.22, 0.26), (0.1, 0.34), (0.0, 0.35)], (0, 0.0, 4.52), "sun", "brass", sides=24), ball(0.05, (0, 0, 4.5), "coral2", sub=2)] + [ball(0.07, (s * 0.46, 0.0, 0.7 + k * 0.45), BULB[k % 4], "glow", sub=1) for s in (-1, 1) for k in range(10)]
    # a friendly strong octopus leans on the top
    o += [ball(0.34, (0, 0.18, 5.1), "lila", scale=(1.05, 0.9, 1.0))] + face(0, -0.12, 5.16, 0.2) + [pipe([(s * 0.2, 0.12, 4.95), (s * 0.55, 0.05, 4.95), (s * 0.62, 0.0, 4.6), (s * 0.5, -0.02, 4.45)], 0.085, "lila", sides=8, r2=0.05) for s in (-1, 1)] + [cyl(0.2, 0.12, (0, 0.2, 5.46), "coral2", sides=16), cyl(0.3, 0.025, (0, 0.2, 5.4), "coral2", sides=18)]
    o += [box((0.46, 0.46, 0.34), (0, -0.62, 0.25), "plank2", bevel=0.04), cyl(0.21, 0.1, (0, -0.62, 0.47), "coral2", sides=22, bevel=0.03), torus(0.21, 0.02, (0, -0.62, 0.45), "sun", "brass", seg=22, sides=5), box((0.16, 0.5, 0.08), (0, -0.28, 0.3), "steelb", "brass", bevel=0.02)]
    return o + [raw([(x * 1.0, -0.02, 4.62), (x * 1.0 + 0.16, -0.02, 4.62), (x * 1.0 + 0.08, -0.02, 4.42)], [(0, 1, 2), (2, 1, 0)], "w", smooth_normals=False) for x in ()]
@prop
def p_lukas_puck(): return [cyl(0.11, 0.07, (0, -0.06, 0), "w", sides=18, rot=(P2, 0, 0), bevel=0.015), cyl(0.07, 0.08, (0, -0.065, 0), "coral2", sides=16, rot=(P2, 0, 0), bevel=0.01)]
@prop
def p_hammer(): # the handle lies in the glove, the head is 0.5 m above
    return [pipe([(0, 0, -0.1), (0, 0, 0.56)], 0.02, "plank", sides=8), cyl(0.1, 0.24, (0, 0, 0.58), "plank2", sides=18, rot=(P2, 0, 0), bevel=0.02)] + [torus(0.1, 0.012, (0, s * 0.08, 0.58), "sun", "brass", seg=18, sides=5, rot=(P2, 0, 0)) for s in (-1, 1)]
@prop
def p_balloons():
    o = []
    for i in range(7): a = i * 0.9; x, y, z = math.cos(a) * 0.42, math.sin(a) * 0.42, 2.8 + (i % 3) * 0.36; c = ("coral2", "sun", "teal", "pink2", "blue", "lila", "leaf3")[i]; o += [ball(0.27, (x, y, z), c, scale=(1, 1, 1.18)), cyl(0.05, 0.06, (x, y, z - 0.33), c, sides=8, r2=0.02, bevel=0), pipe([(x, y, z - 0.34), (x * 0.5, y * 0.5, 1.9), (0, 0, 1.0)], 0.008, "w", sides=3)]
    return o
@prop
def p_lighthouse(): # the way in looks to the town (+y)
    o = [lathe([(2.35, 0), (2.3, 0.5), (1.95, 0.7), (1.9, 0.9)], color="stone", sides=14)]; r = lambda z: 1.62 - z * 0.085
    for i in range(5): z = 0.9 + i * 1.7; o.append(lathe([(r(z), 0), (r(z + 0.85), 0.85), (r(z + 1.7), 1.7)], (0, 0, z), "w" if i % 2 else "coral2", sides=28))
    o += [torus(r(0.9 + i * 1.7) + 0.015, 0.05, (0, 0, 0.9 + i * 1.7), "w" if i % 2 == 0 else "coral2", seg=28, sides=6) for i in range(1, 5)]
    o += [lathe([(0.85, 0), (1.45, 0.3), (1.5, 0.45), (0.0, 0.46)], (0, 0, 9.2), "inky", sides=28), pipe([(math.sin(a) * 1.42, math.cos(a) * 1.42, 10.35) for a in (TAU * i / 28 for i in range(28))], 0.045, "sun", "brass", sides=6, closed=True)] + [cyl(0.03, 0.7, (math.sin(a) * 1.42, math.cos(a) * 1.42, 10.0), "inky", sides=6, bevel=0) for a in (TAU * i / 14 for i in range(14))]
    o += [cyl(0.72, 1.4, (0, 0, 10.35), "glow", "glow", sides=16, bevel=0)] + [box((0.08, 0.08, 1.45), (math.sin(a) * 0.76, math.cos(a) * 0.76, 10.38), "inky", bevel=0.015, rot=(0, 0, -a)) for a in (TAU * i / 8 for i in range(8))]
    o += [lathe([(1.12, 0), (1.05, 0.12), (0.75, 0.55), (0.3, 0.9), (0.12, 1.0)], (0, 0, 11.05), "coral2", sides=24), torus(1.1, 0.05, (0, 0, 11.08), "sun", "brass", seg=28, sides=6), ball(0.16, (0, 0, 12.15), "sun", "brass"), pipe([(0, 0, 12.2), (0, 0, 12.9)], 0.025, "inky", sides=5)]
    # door, steps, round windows
    y = r(1.6); o += [box((1.3, 0.35, 2.05), (0, y, 1.72), "w", bevel=0.05), cyl(0.65, 0.35, (0, y, 2.72), "w", sides=24, rot=(P2, 0, 0)), box((1.02, 0.4, 1.9), (0, y + 0.02, 1.66), "plank2", bevel=0.03), cyl(0.51, 0.4, (0, y + 0.02, 2.58), "plank2", sides=24, rot=(P2, 0, 0))] + [cyl(0.035, 2.2, (x, y + 0.28, 1.75), "inky", sides=6, bevel=0) for x in (-0.36, -0.12, 0.12, 0.36)] + [box((1.1, 0.06, 0.08), (0, y + 0.28, z), "inky", bevel=0.01) for z in (1.1, 2.3)] + [ball(0.07, (0.36, y + 0.32, 1.65), "sun", "brass")]
    o += [box((2.0 - i * 0.2, 0.45, 0.23), (0, 2.9 - i * 0.4, 0.11 + i * 0.22), "stone2", bevel=0.04) for i in range(3)]
    for a, z in ((0.0, 4.6), (1.9, 3.4), (-1.9, 6.2), (3.1, 5.2), (0.0, 7.6)): d = (math.sin(a), math.cos(a)); q = r(z); o += [cyl(0.36, 0.2, (d[0] * q, d[1] * q, z), "sun", "brass", sides=20, rot=(P2, 0, -a)), cyl(0.27, 0.24, (d[0] * q, d[1] * q, z), "glow", "glow", sides=18, rot=(P2, 0, -a)), box((0.04, 0.27, 0.54), (d[0] * q, d[1] * q, z), "w", bevel=0, rot=(0, 0, -a)), box((0.54, 0.27, 0.04), (d[0] * q, d[1] * q, z), "w", bevel=0, rot=(0, 0, -a))]
    return o
@prop
def p_fountain(): # where the lighthouse used to be: three fish spitting water
    o = [lathe([(1.95, 0), (1.95, 0.35), (2.05, 0.42), (2.05, 0.54), (1.8, 0.54), (1.78, 0.3), (0.0, 0.28)], color="stone2", sides=28), cyl(1.79, 0.05, (0, 0, 0.42), "waterc", "glow", sides=28, bevel=0), lathe([(0.55, 0), (0.35, 0.4), (0.26, 1.0), (0.4, 1.2), (0.95, 1.42), (1.0, 1.52), (0.86, 1.5), (0.0, 1.42)], (0, 0, 0.3), "stone2", sides=22), cyl(0.86, 0.04, (0, 0, 1.78), "waterc", "glow", sides=22, bevel=0)]
    for i in range(3):
        a = TAU * i / 3; q = Matrix.Rotation(a, 4, "Z"); parts = [ball(0.24, (0.2, 0, 2.2), "teal", scale=(1.25, 0.8, 1)), pipe([(0.1, 0, 2.15), (-0.05, 0, 2.45), (0.02, 0, 2.85)], 0.17, "teal", sides=8, r2=0.05), ball(0.17, (0.04, 0, 2.95), "sun", scale=(0.5, 1.3, 0.8), sub=1), torus(0.07, 0.03, (0.5, 0, 2.18), "coral2", seg=12, sides=5, rot=(0, P2, 0)), pipe([(0.52, 0, 2.18), (0.8, 0, 2.2), (1.1, 0, 1.75), (1.28, 0, 0.45)], 0.045, "foam", sides=6)] + face(0.32, 0, 2.32, 0.13, (1, 0), 1.2)
        bpy.context.view_layer.update()
        for ob in parts: ob.matrix_world = q @ ob.matrix_world
        o += parts
    return o + [ball(0.2, (math.cos(TAU * i / 3) * 1.28, math.sin(TAU * i / 3) * 1.28, 0.45), "foam", scale=(1, 1, 0.35), sub=1) for i in range(3)]

def ribbon(pts, wide, color, z, step=1.1):
    F = []; pts = [Vector((x, -q, z)) for x, q in pts]; out = [pts[0]]
    for a, b in zip(pts, pts[1:]): n = max(1, round((b - a).length / step)); out += [a + (b - a) * (i + 1) / n for i in range(n)]
    for _ in range(6): out = [out[0]] + [(out[i - 1] + out[i] * 2 + out[i + 1]) / 4 for i in range(1, len(out) - 1)] + [out[-1]]
    m = max(2, round(wide / 1.1)); vs, fs = [], []
    for i, p in enumerate(out):
        d = (out[min(len(out) - 1, i + 1)] - out[max(0, i - 1)]).normalized(); s = Vector((-d.y, d.x, 0)); vs += [p + s * (k / m - 0.5) * wide for k in range(m + 1)]
    for i in range(len(out) - 1):
        for k in range(m): a, b = i * (m + 1) + k, (i + 1) * (m + 1) + k; fs.append((a, b, b + 1, a + 1))
    o = raw(vs, fs, color); 
    if sum(f.normal.z for f in o.data.polygons) < 0: o.data.flip_normals()
    return o
@prop
def p_ground(): # lawn, paths and round places of the park
    r = random.Random(9); o = []; tones = [hex_rgb(c) for c in ("#4E8B4F", "#549355", "#48834B", "#5A9A58")]; vs, fs = [], []; X, Z = 40, 30
    for j in range(Z + 1): vs += [(-44 + i * 2.2, 86 - 0.5 + j * 2.2167, 0.0) for i in range(X + 1)]
    for j in range(Z): fs += [(j * (X + 1) + i, j * (X + 1) + i + 1, (j + 1) * (X + 1) + i + 1, (j + 1) * (X + 1) + i) for i in range(X)]
    lawn = raw(vs, fs, "leaf"); 
    if lawn.data.polygons[0].normal.z < 0: lawn.data.flip_normals()
    col = lawn.data.color_attributes["Col"].data
    for f in lawn.data.polygons:
        c = r.choice(tones)
        for li in f.loop_indices: col[li].color = (*c, 1)
    o.append(lawn); edge, way = "#B98F66", "#D8B58A"; PAL.update(edge=hex_rgb(edge), way=hex_rgb(way))
    ways = [([(0, -85.4), (0, -91)], 6.0), ([(0, -90.4), (-14, -93.6), (-27, -93.6), (-38, -93.4)], 4.0), ([(-27.1, -93.4), (-27.1, -96.6)], 3.4), ([(0, -90.4), (12, -92), (17, -96.6), (21.4, -97.4)], 4.0), ([(21.4, -96), (21.4, -99.6)], 3.2), ([(16, -94), (22, -90.4), (32, -86.8)], 3.0), ([(0, -90), (0, -93.6)], 5.4), ([(-11.4, -92.8), (-12.6, -104.4), (-2, -109.6), (10, -109.6), (13.2, -100), (14, -94.6)], 2.4), ([(10.6, -109.4), (12.2, -118), (12.4, -134), (11.8, -153)], 3.0)]
    for pts, q in ways: o += [ribbon(pts, q + 0.5, "edge", 0.012), ribbon(pts, q, "way", 0.022)]
    for x, z, q in ((0, -90.4, 5.4), (-27, -94, 3.0), (21.4, -97, 3.0), (-37, -94, 3.0)):
        for k, c, h in ((0.25, "edge", 0.016), (0, "way", 0.026)): o.append(raw([(x, -z, h)] + [(x + math.cos(TAU * i / 32) * (q + k) * e, -z + math.sin(TAU * i / 32) * (q + k) * e, h) for e in (0.5, 1) for i in range(32)], [(0, i + 1, (i + 1) % 32 + 1) for i in range(32)] + [(i + 1, i + 33, (i + 1) % 32 + 33, (i + 1) % 32 + 1) for i in range(32)], c)); f = o[-1]; f.data.polygons[0].normal.z < 0 and f.data.flip_normals()
    for i in range(160): # flowers in the grass
        x, z = r.uniform(-41, 41), r.uniform(-149, -98); c = r.choice(("w", "sun", "pink2", "coral2", "lila"))
        if any(abs(x - a[0]) < 2.4 and abs(z - a[2]) < 2.4 for a in D["coaster"][::3] + D["flume"][::3] if a[1] < 2.5) or (-14 < x < 15 and z > -112) or abs(x - D["KRAKEN"]["x"]) < 8 and z > -101: continue
        o += [ball(0.09, (x + dx, -z + dy, 0.13), c, sub=1) for dx, dy in ((0, 0), (0.2, 0.1), (-0.12, 0.18))]
    return o
@prop
def p_pond(): # the pool the flume ends in
    return [raw([(15.8, 114, 0.035)] + [(15.8 + math.cos(TAU * i / 30) * 3.4, 114 + math.sin(TAU * i / 30) * 5.6, 0.035) for i in range(30)], [(0, i + 1, (i + 1) % 30 + 1) for i in range(30)], "waterc", "glow")] + [ball(0.34 + 0.12 * (i % 3), (15.8 + math.cos(TAU * i / 30) * 3.5, 114 + math.sin(TAU * i / 30) * 5.7, 0.05), ("stone", "stone2")[i % 2], sub=1, scale=(1.1, 1, 0.7)) for i in range(30)]

# ───────── gulls ───────── (they look along +z of the game = -y here)
def wingplate(rows, color, thick=0.02):
    """rows: (x, front y, back y, z) from the shoulder outwards; a thin, slightly arched feather plane."""
    vs = []
    for x, f, b, z in rows: vs += [(x, f, z), (x, f * 0.45 + b * 0.55, z + 0.035), (x, b, z - 0.01)]
    n = len(vs); vs += [(x, y, z - thick) for x, y, z in vs]; fs = []
    for i in range(len(rows) - 1):
        for k in range(2): a = i * 3 + k; fs += [(a, a + 1, a + 4, a + 3), (n + a, n + a + 3, n + a + 4, n + a + 1)]
        fs += [(i * 3, i * 3 + 3, n + i * 3 + 3, n + i * 3), (i * 3 + 2, n + i * 3 + 2, n + i * 3 + 5, i * 3 + 5)]
    e = (len(rows) - 1) * 3; return raw(vs, fs + [(0, n, n + 1, 1), (1, n + 1, n + 2, 2), (e, e + 1, n + e + 1, n + e), (e + 1, e + 2, n + e + 2, n + e + 1)], color)
@prop
def gull_body():
    prof = [(-0.46, 0.035, 0.09), (-0.4, 0.062, 0.095), (-0.33, 0.085, 0.09), (-0.24, 0.088, 0.055), (-0.14, 0.115, 0.02), (0.0, 0.132, 0.0), (0.16, 0.118, 0.005), (0.3, 0.08, 0.02), (0.42, 0.04, 0.035)]; n, vs = 14, []
    for y, r, z in prof: vs += [(math.cos(TAU * k / n) * r, y, z + math.sin(TAU * k / n) * r * 0.92) for k in range(n)]
    o = [raw(vs, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(prof) - 1) for k in range(n)] + [tuple(range(n)), tuple(range(len(vs) - n, len(vs)))], "w")]
    o += [ball(0.1, (0, -0.4, 0.115), "w", sub=2, scale=(0.95, 1.1, 0.98)), lathe([(0.036, 0), (0.03, 0.07), (0.022, 0.13), (0.006, 0.17)], (0, -0.48, 0.1), "sun", sides=8, rot=(P2 + 0.12, 0, 0)), ball(0.014, (0, -0.615, 0.072), "red", sub=1)]
    for s in (-1, 1): o += [ball(0.019, (s * 0.074, -0.455, 0.15), "inky", sub=1), ball(0.007, (s * 0.086, -0.464, 0.158), "w", sub=1), pipe([(s * 0.045, 0.2, -0.06), (s * 0.045, 0.36, -0.045)], 0.011, "sun", sides=5), raw([(s * 0.045, 0.34, -0.05), (s * 0.045 - 0.035, 0.45, -0.045), (s * 0.045 + 0.035, 0.45, -0.045), (s * 0.045, 0.46, -0.035)], [(0, 1, 3), (0, 3, 2), (0, 2, 1), (1, 2, 3)], "sun")]
    o += [raw([(-0.05, 0.36, 0.035), (0.05, 0.36, 0.035), (0.13, 0.62, 0.03), (0.0, 0.66, 0.035), (-0.13, 0.62, 0.03), (-0.05, 0.36, 0.015), (0.05, 0.36, 0.015), (0.13, 0.62, 0.02), (0.0, 0.66, 0.025), (-0.13, 0.62, 0.02)], [(0, 1, 2, 3, 4), (5, 9, 8, 7, 6), (0, 1, 6, 5), (1, 2, 7, 6), (2, 3, 8, 7), (3, 4, 9, 8), (4, 0, 5, 9)], "w")]
    return o
@prop
def gull_wing(): return [wingplate([(0.0, -0.13, 0.17, 0.0), (0.16, -0.16, 0.17, 0.02), (0.36, -0.2, 0.12, 0.035)], "steelb")]
@prop
def gull_tip(): return [wingplate([(0.0, -0.2, 0.12, 0.0), (0.2, -0.13, 0.11, -0.005), (0.32, -0.04, 0.12, -0.012)], "steelb"), wingplate([(0.3, -0.055, 0.12, -0.01), (0.42, 0.03, 0.15, -0.02), (0.53, 0.14, 0.18, -0.03)], "inky")]
@prop
def gull_rest(): # standing: folded wings, legs down
    o = gull_body(); o = [x for x in o]
    for s in (-1, 1): o += [ball(0.2, (s * 0.1, 0.1, 0.03), "steelb", scale=(0.36, 1.45, 0.5), rot=(0.08, 0, s * -0.1)), ball(0.09, (s * 0.05, 0.42, 0.05), "inky", scale=(0.4, 1.6, 0.35), rot=(0.05, 0, s * 0.12), sub=1), pipe([(s * 0.05, 0.02, -0.1), (s * 0.05, 0.0, -0.3)], 0.013, "sun", sides=5), ball(0.05, (s * 0.05, -0.035, -0.3), "sun", scale=(0.8, 1.2, 0.2), sub=1)]
    return o

# ───────── on wheels ───────── (front = -y here = +z of the game)
def loft(secs, color, n=20, e=3.2, mat="matte"):
    """A body from cross-sections (y, half width, bottom, top)."""
    vs = []
    for y, hx, z0, z1 in secs: vs += [(x, y, (z0 + z1) / 2 + z) for x, z in (sup(TAU * k / n, hx, (z1 - z0) / 2, e) for k in range(n))]
    m = len(secs); return raw(vs, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(m - 1) for k in range(n)] + [tuple(range(n)), tuple(range((m - 1) * n, m * n))], color, mat)
def tyre(r, t, spokes, hub, x=0.0, y=0.0, z=0.0):
    o = [torus(r - t, t, (x, y, z), "inky", seg=26, sides=8, rot=(0, P2, 0)), torus(r - t * 2.1, t * 0.35, (x, y, z), "steelb", "brass", seg=24, sides=5, rot=(0, P2, 0)), cyl(hub, t * 2.6, (x, y, z), "steelb", "brass", sides=12, rot=(0, P2, 0))]
    return o + [pipe([(x, y, z), (x, y + math.sin(TAU * i / spokes) * (r - t * 2), z + math.cos(TAU * i / spokes) * (r - t * 2))], 0.006 if spokes > 8 else 0.03, "steelb", "brass", sides=4) for i in range(spokes)]
def bikebody(c, c2):
    f, b = -0.54, 0.5; o = [pipe([(0, f, 0.36), (0, f + 0.1, 0.62), (0, f + 0.17, 0.84)], 0.024, c, sides=8), pipe([(0, f + 0.17, 0.84), (0, f + 0.2, 0.98)], 0.018, "steelb", "brass", sides=8)]
    o += [pipe([(0, f + 0.15, 0.78), (0, 0.06, 0.4)], 0.028, c, sides=8), pipe([(0, f + 0.18, 0.82), (0, 0.02, 0.72), (0, 0.21, 0.72)], 0.024, c, sides=8), pipe([(0, 0.06, 0.38), (0, 0.23, 0.8)], 0.026, c, sides=8), pipe([(0, 0.24, 0.8), (0, 0.26, 0.9)], 0.016, "steelb", "brass", sides=8)]
    for s in (-1, 1): o += [pipe([(s * 0.03, 0.06, 0.38), (s * 0.045, b, 0.36)], 0.015, c, sides=6), pipe([(s * 0.03, 0.2, 0.72), (s * 0.045, b, 0.36)], 0.014, c, sides=6), pipe([(s * 0.045, f, 0.36), (s * 0.04, f + 0.1, 0.66)], 0.016, c, sides=6), pipe([(0, f + 0.2, 0.98), (s * 0.12, f + 0.18, 1.0), (s * 0.25, f + 0.26, 1.02), (s * 0.27, f + 0.36, 1.0)], 0.015, "steelb", "brass", sides=7), pipe([(s * 0.262, f + 0.3, 1.01), (s * 0.275, f + 0.42, 0.99)], 0.024, "seat", sides=8)]
    o += [ball(0.13, (0, 0.3, 0.935), "seat", scale=(0.95, 1.05, 0.32)), ball(0.07, (0, 0.17, 0.93), "seat", scale=(0.7, 1.5, 0.45)), ball(0.05, (0.1, f + 0.17, 1.04), "sun", "brass", scale=(1, 1, 0.8)), lathe([(0.03, 0), (0.065, 0.03), (0.07, 0.07)], (0, f - 0.02, 0.8), "sun", "brass", sides=14, rot=(P2, 0, 0)), ball(0.055, (0, f - 0.08, 0.8), "glow", "glow", sub=2)]
    for y, a0, a1 in ((f, 0.15, 2.5), (b, 0.3, 2.9)): o.append(strip_arc(y, 0.36, 0.385, a0, a1, 0.075, c2))
    o += [cyl(0.1, 0.02, (0.05, 0.06, 0.38), "sun", "brass", sides=18, rot=(0, P2, 0)), pipe([(0.05, 0.06, 0.48), (0.05, b, 0.41)], 0.009, "inky", sides=4), pipe([(0.05, 0.06, 0.28), (0.05, b, 0.32)], 0.009, "inky", sides=4)] # chain
    # basket with flowers
    o += [torus(0.17, 0.016, (0, f - 0.1 - 0.12, 0.98), "cork", seg=18, sides=5), torus(0.14, 0.014, (0, f - 0.22, 0.88), "cork", seg=18, sides=5), lathe([(0.0, 0), (0.12, 0.0), (0.165, 0.2)], (0, f - 0.22, 0.78), "plank", sides=16)] + [ball(0.055, (math.sin(i * 2.4) * 0.09, f - 0.22 + math.cos(i * 2.4) * 0.09, 1.02 + (i % 3) * 0.02), ("coral2", "sun", "pink2", "w")[i % 4], sub=2) for i in range(8)] + [ball(0.05, (math.sin(i * 2.4 + 1) * 0.1, f - 0.22 + math.cos(i * 2.4 + 1) * 0.1, 0.98), "leaf", sub=1) for i in range(5)]
    return o + [box((0.02, 0.3, 0.02), (s * 0.06, b + 0.02, 0.8), "steelb", "brass", bevel=0) for s in (-1, 1)] + [box((0.15, 0.3, 0.015), (0, b + 0.02, 0.815), "plank", bevel=0.004), ball(0.03, (0, b + 0.22, 0.72), "red", "glow", sub=1), pipe([(0, 0.25, 0.8), (0, b + 0.16, 0.8)], 0.012, "steelb", "brass", sides=5)]
def strip_arc(y, z, r, a0, a1, wide, color, x=0.0, n=12, t=0.015):
    """A mudguard: a curved band around a wheel at (x, y, z); angle 0 = in front, a quarter = on top."""
    vs = []
    for i in range(n + 1): a = a0 + (a1 - a0) * i / n; vs += [(x + s * wide / 2, y - math.cos(a) * q, z + math.sin(a) * q) for q in (r, r + t) for s in (-1, 1)]
    fs = [(0, 1, 3, 2), (n * 4, n * 4 + 2, n * 4 + 3, n * 4 + 1)]
    for i in range(n): p, q = i * 4, i * 4 + 4; fs += [(p, q, q + 1, p + 1), (p + 2, p + 3, q + 3, q + 2), (p, p + 2, q + 2, q), (p + 1, q + 1, q + 3, p + 3)]
    return raw(vs, fs, color)
BIKES = (("coral2", "w"), ("teal", "sun"), ("lila", "pink2"))
for n, (c, c2) in enumerate(BIKES):
    P[f"v_bike{n}"] = (lambda c=c, c2=c2: bikebody(c, c2))
    P[f"v_bikestill{n}"] = (lambda c=c, c2=c2: bikebody(c, c2) + tyre(0.36, 0.028, 12, 0.035, 0, -0.54, 0.36) + tyre(0.36, 0.028, 12, 0.035, 0, 0.5, 0.36) + [pipe([(0.03, 0.16, 0.36), (0.16, 0.26, 0.02)], 0.012, "steelb", "brass", sides=5)])
@prop
def v_bikewheel(): return tyre(0.36, 0.028, 12, 0.035)
@prop
def v_pedal(): # the cranks, turning around the origin
    return [q for s in (-1, 1) for q in (pipe([(s * 0.07, 0, 0), (s * 0.08, 0, s * 0.16)], 0.011, "steelb", "brass", sides=6), box((0.09, 0.07, 0.022), (s * 0.13, 0, s * 0.16), "inky", bevel=0.006))]
@prop
def v_wheel(): # of the cars: thick, with a hub cap
    return [torus(0.215, 0.095, (0, 0, 0), "inky", seg=26, sides=10, rot=(0, P2, 0)), cyl(0.2, 0.13, (0, 0, 0), "w", sides=22, rot=(0, P2, 0)), cyl(0.13, 0.16, (0, 0, 0), "sun", "brass", sides=18, rot=(0, P2, 0))] + [ball(0.026, (0.072, math.sin(TAU * i / 5) * 0.16, math.cos(TAU * i / 5) * 0.16), "steelb", "brass", sub=1) for i in range(5)]
def car(c, c2):
    """A small open beach car with a friendly face, four seats."""
    o = [loft([(-1.32, 0.36, 0.34, 0.56), (-1.26, 0.52, 0.27, 0.7), (-1.0, 0.6, 0.24, 0.8), (-0.62, 0.63, 0.24, 0.88), (-0.46, 0.63, 0.24, 0.88)], c), loft([(-0.48, 0.64, 0.22, 0.44), (0.95, 0.64, 0.22, 0.44)], c, e=5), loft([(0.86, 0.64, 0.22, 0.86), (1.1, 0.6, 0.25, 0.84), (1.3, 0.5, 0.3, 0.72), (1.36, 0.36, 0.38, 0.6)], c)]
    for s in (-1, 1):
        o += [raw([(s * 0.65, y, z) for y, z in ((-0.48, 0.4), (0.9, 0.4), (0.9, 0.84), (0.66, 0.84), (0.42, 0.66), (0.0, 0.62), (-0.3, 0.7), (-0.48, 0.86))] + [(s * 0.57, y, z) for y, z in ((-0.48, 0.4), (0.9, 0.4), (0.9, 0.84), (0.66, 0.84), (0.42, 0.66), (0.0, 0.62), (-0.3, 0.7), (-0.48, 0.86))], [tuple(range(8)), tuple(range(8, 16))] + [(i, (i + 1) % 8, (i + 1) % 8 + 8, i + 8) for i in range(8)], c), pipe([(s * 0.61, -0.47, 0.87), (s * 0.61, -0.3, 0.71), (s * 0.61, 0.0, 0.63), (s * 0.61, 0.42, 0.67), (s * 0.61, 0.66, 0.85), (s * 0.61, 0.9, 0.86)], 0.03, c2, sides=6)]
        o += [strip_arc(y, 0.31, 0.37, -0.1, math.pi + 0.1, 0.26, c2, s * 0.62, t=0.03) for y in (-0.86, 0.9)] + [box((0.1, 1.05, 0.07), (s * 0.68, 0.02, 0.25), "steelb", "brass", bevel=0.03)]
        o += [cyl(0.15, 0.12, (s * 0.35, -1.24, 0.68), "sun", "brass", sides=20, rot=(P2, 0, 0)), cyl(0.12, 0.14, (s * 0.35, -1.245, 0.68), "glow", "glow", sides=18, rot=(P2, 0, 0)), cyl(0.06, 0.06, (s * 0.42, 1.33, 0.56), "red", "glow", sides=12, rot=(P2, 0, 0)), pipe([(s * 0.6, -0.5, 0.86), (s * 0.57, -0.4, 1.24)], 0.028, "sun", "brass", sides=7), ball(0.05, (s * 0.74, -0.42, 0.95), "sun", "brass", scale=(1.3, 0.6, 1), sub=2)]
        for y in (-0.02, 0.62): o += [box((0.42, 0.36, 0.13), (s * 0.29, y, 0.47), "seat", bevel=0.055), box((0.42, 0.11, 0.42), (s * 0.29, y + 0.19, 0.72), "seat", bevel=0.05, rot=(-0.16, 0, 0))]
    o += [pipe([(-0.57, -0.4, 1.24), (0.57, -0.4, 1.24)], 0.028, "sun", "brass", sides=7), pipe([(-0.3, -1.33, 0.44), (-0.15, -1.36, 0.38), (0.15, -1.36, 0.38), (0.3, -1.33, 0.44)], 0.03, "sun", "brass", sides=7), box((1.2, 0.09, 0.09), (0, -1.36, 0.27), "steelb", "brass", bevel=0.04), box((1.2, 0.09, 0.09), (0, 1.38, 0.3), "steelb", "brass", bevel=0.04), ball(0.06, (0, -1.0, 0.85), "sun", "brass")]
    o += [box((1.1, 0.16, 0.24), (0, -0.5, 0.76), "plank", bevel=0.05), pipe([(0.29, -0.45, 0.78), (0.29, -0.3, 0.86)], 0.022, "inky", sides=6), torus(0.15, 0.022, (0.29, -0.29, 0.87), "w", seg=20, sides=6, rot=(1.05, 0, 0)), box((0.28, 0.02, 0.03), (0.29, -0.29, 0.87), "sun", "brass", bevel=0.005)]
    # a shell on the bonnet, a spare wheel and a surfboard rack at the back
    return o + [raw([(0, -0.82, 0.885)] + [(math.sin(a) * 0.2, -0.82 - math.cos(a) * 0.2, 0.86 + (0.015 if i % 2 else 0)) for i, a in enumerate(-1.2 + 2.4 * k / 10 for k in range(11))], [(0, i + 1, i + 2) for i in range(10)], "w")] + [torus(0.17, 0.07, (0, 1.4, 0.62), "inky", seg=22, sides=8, rot=(P2, 0, 0)), cyl(0.13, 0.08, (0, 1.41, 0.62), "w", sides=18, rot=(P2, 0, 0)), cyl(0.06, 0.11, (0, 1.42, 0.62), "sun", "brass", sides=12, rot=(P2, 0, 0))]
for n, (c, c2) in enumerate((("coral2", "w"), ("teal", "sun"), ("pink2", "lila"))): P[f"v_car{n}"] = (lambda c=c, c2=c2: car(c, c2))
@prop
def v_cart(): # the town boat on wheels: driver in front, a bench for passengers behind, an awning
    o = [loft([(-1.5, 0.12, 0.5, 0.78), (-1.38, 0.34, 0.38, 0.82), (-1.05, 0.58, 0.28, 0.82), (-0.5, 0.68, 0.25, 0.8), (0.9, 0.68, 0.25, 0.8), (1.25, 0.6, 0.3, 0.84), (1.32, 0.5, 0.36, 0.84)], "blue", n=22)]
    o += [pipe([(0, -1.56, 0.84), (s * 0.34, -1.36, 0.84), (s * 0.6, -1.0, 0.83), (s * 0.7, -0.4, 0.82), (s * 0.7, 0.9, 0.82), (s * 0.6, 1.27, 0.85)], 0.05, "w", sides=7) for s in (-1, 1)] + [pipe([(-0.6, 1.3, 0.85), (0.6, 1.3, 0.85)], 0.05, "w", sides=7)] + [pipe([(0, -1.5, 0.56), (s * 0.38, -1.33, 0.56), (s * 0.63, -1.0, 0.55), (s * 0.695, -0.4, 0.54), (s * 0.695, 0.9, 0.54), (s * 0.6, 1.28, 0.56)], 0.028, "sun", "brass", sides=6) for s in (-1, 1)]
    o += [raw([(-0.62, -0.9, 0.815), (0.62, -0.9, 0.815), (0.65, 1.2, 0.815), (-0.65, 1.2, 0.815)], [(0, 1, 2, 3)], "plank")]
    for y in (-0.28, 0.72): o += [box((1.16, 0.38, 0.1), (0, y, 1.08), "seat", bevel=0.045), box((1.16, 0.1, 0.44), (0, y + 0.2, 1.32), "seat", bevel=0.045), box((1.1, 0.3, 0.24), (0, y, 0.92), "plank2", bevel=0.02)]
    for s in (-1, 1): # posts, wheel arches, lanterns
        for y in (-0.88, 1.18): o.append(pipe([(s * 0.63, y, 0.82), (s * 0.64, y, 2.24)], 0.035, "sun", "brass", sides=8))
        o += [strip_arc(y, 0.31, 0.38, 0.05, math.pi - 0.05, 0.22, "w", s * 0.68, t=0.03) for y in (-0.8, 0.8)] + [cyl(0.075, 0.16, (s * 0.52, -1.24, 0.98), "glow", "glow", sides=12, bevel=0.02), cyl(0.09, 0.03, (s * 0.52, -1.24, 1.07), "sun", "brass", sides=12), cyl(0.09, 0.03, (s * 0.52, -1.24, 0.89), "sun", "brass", sides=12), ball(0.05, (s * 0.5, 1.34, 0.66), "red", "glow", sub=2)]
    n = 9 # the awning in stripes with a scalloped front
    for i in range(n):
        a, b = -1.12 + 2.56 * i / n, -1.12 + 2.56 * (i + 1) / n; c = "w" if i % 2 else "coral2"; prof = [(-0.78, 2.1), (-0.74, 2.24), (-0.4, 2.36), (0, 2.4), (0.4, 2.36), (0.74, 2.24), (0.78, 2.1)]; vs = [(x, y, z) for x, z in prof for y in (a, b)] + [(x * 0.97, y, z - 0.03) for x, z in prof for y in (a, b)]; m = len(prof)
        o.append(raw(vs, [(j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2) for j in range(m - 1)] + [(m * 2 + j * 2, m * 2 + j * 2 + 1, m * 2 + j * 2 + 3, m * 2 + j * 2 + 2) for j in range(m - 1)] + [(0, 1, m * 2 + 1, m * 2), (m * 2 - 2, m * 2 - 1, m * 4 - 1, m * 4 - 2)] + [q for j in range(m - 1) for q in ((j * 2, j * 2 + 2, m * 2 + j * 2 + 2, m * 2 + j * 2), (j * 2 + 1, j * 2 + 3, m * 2 + j * 2 + 3, m * 2 + j * 2 + 1))], c)); o += [ball(0.045, (s * 0.8, (a + b) / 2, 2.1), BULB[i % 4], "glow", sub=1) for s in (-1, 1)]
    o += [pipe([(0, -0.86, 0.82), (0, -0.74, 1.2)], 0.03, "inky", sides=6), torus(0.2, 0.025, (0, -0.72, 1.22), "sun", "brass", seg=20, sides=6, rot=(0.9, 0, 0))]
    return o + [ball(0.13, (0, -1.52, 0.98), "sun", "brass"), lathe([(0.1, 0), (0.06, 0.14), (0.0, 0.2)], (0, -1.02, 0.86), "sun", "brass", sides=14)] + [torus(0.17, 0.045, (0, 1.36, 1.04), "coral2", seg=20, sides=8, rot=(P2, 0, 0))]

@prop
def v_stop(): # where the town carts wait
    return [cyl(0.17, 0.08, (0, 0, 0.04), "stone", sides=14), pipe([(0, 0, 0), (0, 0, 2.35)], 0.045, "blue", sides=8), ball(0.08, (0, 0, 2.42), "sun", "brass"), cyl(0.34, 0.05, (0, 0, 2.02), "sun", "brass", sides=26, rot=(P2, 0, 0)), cyl(0.3, 0.07, (0, 0, 2.02), "w", sides=26, rot=(P2, 0, 0))] + [q for s in (-1, 1) for q in (box((0.36, 0.02, 0.1), (0, s * 0.04, 1.97), "blue", bevel=0.008), box((0.4, 0.02, 0.035), (0, s * 0.04, 2.16), "coral2", bevel=0.005), cyl(0.045, 0.03, (-0.1, s * 0.04, 1.9), "inky", sides=12, rot=(P2, 0, 0)), cyl(0.045, 0.03, (0.1, s * 0.04, 1.9), "inky", sides=12, rot=(P2, 0, 0)), box((0.015, 0.02, 0.14), (-0.15, s * 0.04, 2.08), "blue", bevel=0), box((0.015, 0.02, 0.14), (0.15, s * 0.04, 2.08), "blue", bevel=0))]

only = os.environ.get("ONLY_MODEL")
for name, fn in P.items():
    if only and name not in only.split(","): continue
    join(name, fn())
print("PARK COUNT", len(P))
if only:
    for ob in list(bpy.context.scene.collection.objects): shade(ob)
    preview("park.png", preview_dir())
else: done("park", {"*": 14000, "p_coaster_track": 34000, "p_flume_track": 16000, "p_fence": 16000, "p_carousel": 24000, "p_cable_line": 14000})
