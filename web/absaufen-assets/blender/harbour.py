"""The floating harbour (office with the creditor, shop, press, games, boat) and the decoration of the newer rooms."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset()
R = random.Random(11)
P2 = math.pi / 2
P = {}
def prop(fn):
    P[fn.__name__] = fn
    return fn

# ───────── sections ─────────
@prop
def parasol():
    o = [cyl(0.22, 0.12, (0, 0, 0.06), "ink", sides=16), cyl(0.035, 2.3, (0, 0, 1.2), "wood3", sides=8), ball(0.05, (0, 0, 2.62), "brass", "brass")]
    for i in range(8):
        a0, a1 = i * math.pi / 4, (i + 1) * math.pi / 4
        bm = bmesh.new()
        v = [bm.verts.new(p) for p in ((0, 0, 2.58), (math.cos(a0) * 1.15, math.sin(a0) * 1.15, 2.12), (math.cos((a0 + a1) / 2) * 1.05, math.sin((a0 + a1) / 2) * 1.05, 2.05), (math.cos(a1) * 1.15, math.sin(a1) * 1.15, 2.12))]
        w = [bm.verts.new((p.co.x, p.co.y, p.co.z - 0.03)) for p in v]
        for q in ((v[0], v[1], v[2]), (v[0], v[2], v[3]), (w[0], w[2], w[1]), (w[0], w[3], w[2]), (v[1], w[1], w[2], v[2]), (v[2], w[2], w[3], v[3])): bm.faces.new(q)
        o.append(mesh_obj("p", bm, "coral" if i % 2 else "cream"))
    return o
def gear(r, z, x, y, c, mat="matte", n=12):
    return [cyl(r, 0.14, (x, y, z), c, mat, sides=24, rot=(P2, 0, 0), bevel=0.02), cyl(r * 0.28, 0.2, (x, y, z), "ink", sides=14, rot=(P2, 0, 0))] + [box((r * 0.26, 0.14, r * 0.26), (x + math.cos(a) * r * 1.05, y, z + math.sin(a) * r * 1.05), c, mat, bevel=0.02, rot=(0, -a, 0)) for a in (i * 2 * math.pi / n for i in range(n))]
@prop
def gear_stack():
    return [box((1.9, 0.5, 0.3), (0, 0.05, 0.15), "ink", bevel=0.06), box((0.14, 0.2, 2.4), (-0.85, 0.15, 1.3), "steel"), box((0.14, 0.2, 2.4), (0.85, 0.15, 1.3), "steel")] + gear(0.62, 1.05, -0.3, 0, "brass", "brass", 14) + gear(0.4, 1.72, 0.52, -0.02, "rust") + gear(0.3, 2.3, -0.1, 0.02, "steel", n=9)
@prop
def steam_vent():
    return [cyl(0.34, 0.2, (0, 0, 0.1), "ink", sides=18), cyl(0.22, 0.9, (0, 0, 0.6), "rust", sides=16), torus(0.24, 0.04, (0, 0, 0.35), "brass", "brass"), torus(0.24, 0.04, (0, 0, 0.98), "brass", "brass"), lathe([(0.2, 0), (0.3, 0.16), (0.27, 0.2), (0.16, 0.05)], (0, 0, 1.03), "ink", sides=16), ball(0.12, (0, -0.24, 0.66), "cream", scale=(1, 0.4, 1)), torus(0.12, 0.022, (0, -0.27, 0.66), "brass", "brass", rot=(P2, 0, 0), seg=14, sides=5)]
@prop
def mirror():
    return [box((1.2, 0.1, 2.3), (0, 0, 1.3), "gold", "brass", bevel=0.05), box((1.0, 0.04, 2.06), (0, -0.05, 1.3), "glass", "glow", bevel=0.01), ball(0.16, (0, -0.02, 2.5), "gold", "brass", scale=(1.6, 0.5, 1)), box((1.3, 0.3, 0.14), (0, 0, 0.07), "wood2", bevel=0.05)] + [ball(0.07, (sx * 0.6, -0.03, z), "gold", "brass") for sx in (1, -1) for z in (0.3, 1.3, 2.3)]
@prop
def aquarium_wall():
    o = [box((3.1, 0.5, 0.5), (0, 0, 0.25), "night", bevel=0.08), box((3.1, 0.5, 0.2), (0, 0, 2.9), "night", bevel=0.06), box((2.9, 0.06, 2.3), (0, 0.2, 1.65), "sea", "glow", bevel=0.01), box((2.9, 0.34, 2.3), (0, -0.02, 1.65), "glass", "glass", bevel=0.01)]
    o += [cyl(0.09, 2.4, (sx * 1.5, -0.16, 1.7), "brass", "brass", sides=12) for sx in (1, -1)]
    for i in range(7):
        x, z = R.uniform(-1.2, 1.2), R.uniform(0.9, 2.5); c = ("coral", "gold", "pink", "cream")[i % 4]
        o += [ball(0.1, (x, 0.05, z), c, scale=(1.6, 0.4, 0.9)), ball(0.06, (x - 0.17, 0.05, z), c, scale=(0.8, 0.3, 1.3))]
    return o + [tube([(x, 0.05, 0.5), (x + 0.08, 0.05, 0.9), (x - 0.05, 0.05, 1.3)], 0.045, "green") for x in (-1.1, -0.2, 0.9)]
@prop
def coral_lamp():
    o = [ball(0.32, (0, 0, 0.05), "wood3", scale=(1, 1, 0.4))]
    for i in range(5):
        a = i * 1.257; x, y = math.cos(a), math.sin(a); h = 0.9 + 0.22 * (i % 3)
        o += tube([(x * 0.1, y * 0.1, 0.1), (x * 0.2, y * 0.2, h * 0.6), (x * 0.34, y * 0.34, h)], 0.055, "coral" if i % 2 else "pink") + [ball(0.1, (x * 0.35, y * 0.35, h + 0.06), "glow" if i % 2 else "pink", "glow", sub=2)]
    return o
@prop
def coral_reef():
    o = []
    for i in range(16):
        x, y = R.uniform(-0.95, 0.95), R.uniform(-0.32, 0.32); c = ("coral", "pink", "gold", "sea", "cream")[i % 5]; r = R.uniform(0.14, 0.32)
        if i % 3 == 0: o += tube([(x, y, 0), (x + 0.06, y, 0.4), (x - 0.05, y, 0.75 + r)], 0.06, c) + [ball(0.1, (x - 0.05, y, 0.78 + r), c)]
        else: o.append(ball(r, (x, y, r * 0.6), c, scale=(1, 1, 0.9)))
    return o
@prop
def glow_jelly():
    o = [ball(0.3, (0, 0, 1.75), "pink", "glow", sub=3, scale=(1, 1, 0.72)), torus(0.27, 0.05, (0, 0, 1.68), "cream", "glow", seg=20)]
    return o + [tube([(math.cos(a) * 0.17, math.sin(a) * 0.17, 1.66), (math.cos(a) * 0.23, math.sin(a) * 0.23, 1.35), (math.cos(a) * 0.14, math.sin(a) * 0.14, 1.02)], 0.022, "pink", "glow", sides=5) for a in (i * math.pi / 3 for i in range(6))]
@prop
def vault_door():
    o = [box((2.7, 0.5, 2.9), (0, 0.1, 1.45), "steel", bevel=0.12), cyl(1.18, 0.3, (0, -0.16, 1.45), "gold", "brass", rot=(P2, 0, 0), sides=40), cyl(0.95, 0.12, (0, -0.34, 1.45), "steel", rot=(P2, 0, 0), sides=36), torus(0.46, 0.055, (0, -0.52, 1.45), "brass", "brass", rot=(P2, 0, 0), seg=28), cyl(0.12, 0.3, (0, -0.46, 1.45), "brass", "brass", rot=(P2, 0, 0))]
    o += [box((0.92, 0.06, 0.06), (0, -0.52, 1.45), "brass", "brass", rot=(0, a, 0)) for a in (0, 1.047, 2.094)] + [ball(0.07, (math.cos(a) * 1.06, -0.33, 1.45 + math.sin(a) * 1.06), "ink") for a in (i * math.pi / 6 for i in range(12))]
    return o
@prop
def gold_bars():
    o = [box((1.3, 0.9, 0.12), (0, 0, 0.06), "wood2", bevel=0.03)]
    for lvl, n in enumerate((4, 3, 2, 1)):
        for i in range(n):
            for k in ((-0.21, 0.21) if lvl < 3 else (0,)): o.append(box((0.26, 0.38, 0.14), ((i - (n - 1) / 2) * 0.29, k, 0.2 + lvl * 0.15), "gold", "brass", bevel=0.03))
    return o
@prop
def giant_shell():
    o = [ball(0.55, (0, 0, 0.12), "cream", scale=(2, 1, 0.35))]
    for i in range(9):
        a = math.pi * i / 8; o.append(tube([(0, 0.35, 0.25), (math.cos(a) * 0.95, 0.42, 0.35 + math.sin(a) * 1.15)], 0.13, "pink" if i % 2 else "cream", sides=8)); o.append(ball(0.17, (math.cos(a) * 0.95, 0.42, 0.35 + math.sin(a) * 1.15), "pink" if i % 2 else "cream"))
    return o + [ball(0.3, (0, -0.05, 0.52), "white", "glow", sub=3)]
@prop
def lamp_deep():
    return [cyl(0.03, 0.5, (0, 0, 3.0), "brass", "brass", sides=6), torus(0.34, 0.035, (0, 0, 2.62), "brass", "brass", seg=24, sides=6), ball(0.27, (0, 0, 2.6), "sea", "glow", sub=3, scale=(1, 1, 0.8)), ball(0.1, (0, 0, 2.6), "glow", "glow")] + [box((0.03, 0.03, 0.4), (math.cos(a) * 0.3, math.sin(a) * 0.3, 2.62), "brass", "brass", bevel=0) for a in (i * P2 for i in range(4))]

# ───────── every round ─────────
@prop
def lift_hatch():
    return [box((1.5, 0.6, 1.0), (0, 0, 0.5), "wood2", bevel=0.08), box((1.6, 0.7, 0.1), (0, 0, 1.02), "brass", "brass"), box((1.4, 0.5, 1.3), (0, 0.08, 1.7), "night", bevel=0.05), box((1.1, 0.08, 0.95), (0, -0.16, 1.62), "ink", bevel=0.03), [box((1.12, 0.05, 0.035), (0, -0.2, 1.75 + i * 0.09), "steel", bevel=0) for i in range(4)],
            box((1.5, 0.6, 0.16), (0, 0.06, 2.4), "coral", bevel=0.05), ball(0.09, (0.55, -0.22, 2.4), "glow", "glow"), tube([(-0.62, -0.1, 2.4), (-0.62, -0.1, 3.3)], 0.03, "rope"), tube([(0.62, -0.1, 2.4), (0.62, -0.1, 3.3)], 0.03, "rope")]
@prop
def closing_bell():
    return [box((0.6, 0.6, 0.14), (0, 0, 0.07), "wood2", bevel=0.05), box((0.14, 0.14, 1.9), (0, 0.18, 1.0), "wood", bevel=0.04), box((0.14, 0.62, 0.12), (0, -0.05, 1.92), "wood", bevel=0.04), lathe([(0.24, 0), (0.19, 0.08), (0.14, 0.26), (0.05, 0.34)], (0, -0.2, 1.48), "gold", "brass", sides=18), ball(0.06, (0, -0.2, 1.47), "ink"), tube([(0, -0.2, 1.45), (0, -0.2, 1.12)], 0.018, "rope"), ball(0.045, (0, -0.2, 1.1), "coral")]
def eyes(x, y, z, r):
    return [ball(r, (sx * x, y, z), "white", sub=2) for sx in (1, -1)] + [ball(r * 0.5, (sx * x, y - r * 0.72, z), "ink", sub=2) for sx in (1, -1)]
@prop
def barnabas():  # the smuggler: a walrus in a striped shirt
    return [lathe([(0.3, 0), (0.46, 0.3), (0.42, 0.75), (0.28, 1.05)], color="cream", sides=18)] + [torus(r, 0.035, (0, 0, z), "night", seg=22, sides=6) for r, z in ((0.44, 0.24), (0.47, 0.42), (0.45, 0.6), (0.4, 0.78))] + [ball(0.34, (0, -0.02, 1.28), "wood3", sub=3, scale=(1, 0.95, 0.95)), ball(0.13, (0.1, -0.3, 1.18), "sand"), ball(0.13, (-0.1, -0.3, 1.18), "sand"), ball(0.055, (0, -0.4, 1.27), "ink")] + \
           [lathe([(0.04, 0), (0.025, -0.16), (0.0, -0.26)], (sx * 0.1, -0.36, 1.12), "white", sides=8) for sx in (1, -1)] + eyes(0.13, -0.27, 1.42, 0.065) + [cyl(0.24, 0.12, (0, 0.02, 1.6), "coral", sides=18, bevel=0.05), ball(0.05, (0, 0.02, 1.69), "coral")] + [ball(0.15, (sx * 0.47, -0.12, 0.72), "wood3", scale=(0.7, 1, 1.4)) for sx in (1, -1)] + [box((0.24, 0.4, 0.1), (sx * 0.2, -0.12, 0.05), "ink", bevel=0.04) for sx in (1, -1)]

# ───────── harbour ─────────
@prop
def office():  # Frau Kommerzienrätin Muräne behind her desk
    o = [box((4.2, 0.16, 2.9), (0, 0.9, 1.45), "velvet", bevel=0.03), box((4.3, 0.24, 0.2), (0, 0.88, 2.92), "brass", "brass", bevel=0.06), box((2.6, 0.9, 0.86), (0, -0.2, 0.43), "wood2", bevel=0.08), box((2.8, 1.05, 0.1), (0, -0.2, 0.9), "wood3", bevel=0.04), [box((0.7, 0.04, 0.5), (x, -0.67, 0.45), "wood", bevel=0.03) for x in (-0.8, 0, 0.8)]]
    # moray: long neck out of a fur collar, spectacles
    o += tube([(0, 0.35, 0.8), (0, 0.32, 1.3), (0.02, 0.22, 1.62)], 0.2, "green", sides=14) + [ball(0.24, (0.02, 0.08, 1.75), "green", sub=3, scale=(0.95, 1.35, 0.9)), ball(0.13, (0.02, -0.22, 1.68), "green", sub=2, scale=(1.1, 1.2, 0.6)), box((0.2, 0.05, 0.02), (0.02, -0.36, 1.66), "ink", bevel=0.005)]
    o += [ball(0.13, (math.cos(a) * 0.27, 0.33 + math.sin(a) * 0.22, 1.12), "cream", sub=2) for a in (i * math.pi / 5 for i in range(10))] + [box((0.6, 0.42, 0.4), (0, 0.38, 0.95), "ink", bevel=0.12)]
    o += [ball(0.05, (0.02 + sx * 0.13, -0.15, 1.85), "white", sub=2) for sx in (1, -1)] + [ball(0.024, (0.02 + sx * 0.13, -0.19, 1.85), "ink", sub=1) for sx in (1, -1)] + [torus(0.075, 0.013, (0.02 + sx * 0.13, -0.2, 1.85), "gold", "brass", rot=(P2, 0, 0), seg=16, sides=5) for sx in (1, -1)]
    o += [lathe([(0.05, 0), (0.09, 0.05), (0.02, 0.15)], (0.02, 0.18, 1.96), "pink", sides=10), ball(0.04, (0.16, 0.18, 1.98), "white", "glow", sub=2)]
    # speaking tube, ledger, stamp, lamp
    o += tube([(-1.0, 0.1, 0.9), (-1.0, 0.1, 1.45), (-0.78, -0.12, 1.55)], 0.05, "brass", "brass") + [lathe([(0.05, 0), (0.17, 0.16)], (-0.8, -0.1, 1.54), "brass", "brass", sides=14, rot=(1.1, 0, 0.6))]
    o += [box((0.5, 0.36, 0.05), (0.05, -0.35, 0.97), "cream", bevel=0.01), box((0.03, 0.36, 0.06), (0.05, -0.35, 0.975), "velvet", bevel=0), cyl(0.05, 0.12, (0.5, -0.4, 1.01), "coral", sides=10), cyl(0.12, 0.03, (0.95, -0.2, 0.96), "brass", "brass"), cyl(0.02, 0.4, (0.95, -0.2, 1.15), "brass", "brass"), lathe([(0.2, 0), (0.1, 0.16)], (0.95, -0.2, 1.33), "green", sides=14), ball(0.07, (0.95, -0.2, 1.36), "glow", "glow")]
    o += [box((0.46, 0.06, 0.6), (x, 0.8, 2.0), "brass", "brass", bevel=0.02) for x in (-1.5, 1.5)] + [box((0.36, 0.04, 0.5), (x, 0.76, 2.0), "sea", bevel=0.01) for x in (-1.5, 1.5)]
    return o + [box((0.6, 0.3, 1.0), (-1.75, 0.62, 0.5), "steel", bevel=0.05)] + [box((0.5, 0.03, 0.2), (-1.75, 0.45, 0.25 + i * 0.28), "ink", bevel=0.01) for i in range(3)]
@prop
def shop_shelf():
    o = [box((4.9, 0.08, 2.5), (0, 0.32, 1.25), "wood2", bevel=0.02)] + [box((0.12, 0.8, 2.5), (x, 0, 1.25), "wood", bevel=0.03) for x in (-2.42, 2.42)] + [box((4.8, 0.8, 0.08), (0, 0, z), "wood3", bevel=0.02) for z in (0.12, 1.04, 1.98)]
    o += [box((5.0, 0.5, 0.42), (0, -0.05, 2.68), "coral", bevel=0.08)] + [box((0.6, 0.7, 0.05), (-2.1 + i * 0.6, -0.42, 2.46), "cream" if i % 2 else "coral", bevel=0.015, rot=(-0.55, 0, 0)) for i in range(8)]
    for i in range(14):
        x = -2.15 + i * 0.33; c = ("green", "sea", "gold", "pink", "rust")[i % 5]
        o.append(cyl(0.09, 0.26, (x, 0.1, 2.16), c, "matte", sides=10) if i % 3 else box((0.2, 0.22, 0.2), (x, 0.1, 2.12), c, bevel=0.03))
        o.append(box((0.24, 0.4, 0.3), (x, 0.1, 0.32), "wood3" if i % 2 else "rope", bevel=0.05))
    return o
@prop
def shop_till():
    return [box((1.5, 0.9, 0.9), (0, 0, 0.45), "wood", bevel=0.08), box((1.6, 1.0, 0.08), (0, 0, 0.93), "wood3", bevel=0.03), box((0.56, 0.5, 0.26), (-0.36, 0.1, 1.1), "brass", "brass", bevel=0.06), box((0.5, 0.26, 0.28), (-0.36, 0.2, 1.34), "brass", "brass", bevel=0.06), box((0.4, 0.03, 0.14), (-0.36, 0.05, 1.38), "cream", bevel=0.01)] + [cyl(0.035, 0.05, (-0.54 + (i % 4) * 0.12, -0.1 - (i // 4) * 0.08, 1.25 - (i // 4) * 0.04), "cream" if i % 3 else "coral", sides=8) for i in range(8)] + [tube([(-0.06, 0.1, 1.05), (0.06, 0.1, 1.3)], 0.02, "steel"), ball(0.04, (0.06, 0.1, 1.32), "coral"), cyl(0.12, 0.05, (0.45, -0.2, 0.99), "wood2"), lathe([(0.1, 0), (0.07, 0.07), (0.02, 0.09)], (0.45, -0.2, 1.01), "gold", "brass", sides=14)]
@prop
def shop_crate():
    return [box((0.8, 0.56, 0.06), (0, 0, 0.05), "wood2")] + [box((0.8, 0.04, 0.12), (0, sy * 0.27, 0.12 + k * 0.15), "wood3", bevel=0.012) for sy in (1, -1) for k in range(2)] + [box((0.04, 0.56, 0.12), (sx * 0.39, 0, 0.12 + k * 0.15), "wood3", bevel=0.012) for sx in (1, -1) for k in range(2)]
@prop
def wardrobe():
    o = [box((2.4, 0.1, 2.4), (0, 0.4, 1.3), "wood2", bevel=0.03), box((2.5, 0.95, 0.14), (0, 0, 2.5), "wood3", bevel=0.05), box((2.4, 0.9, 0.36), (0, 0, 0.2), "wood", bevel=0.06)] + [box((0.12, 0.9, 2.1), (sx * 1.15, 0, 1.4), "wood", bevel=0.03) for sx in (1, -1)] + [cyl(0.03, 2.2, (0, 0.05, 2.1), "brass", "brass", rot=(0, P2, 0), sides=8)]
    for i, c in enumerate(("coral", "night", "gold", "velvet", "sea", "pink", "cream", "green")):
        x = -0.92 + i * 0.26; o += [box((0.1, 0.5, 0.8), (x, 0.05, 1.6), c, bevel=0.04), torus(0.04, 0.01, (x, 0.05, 2.08), "ink", rot=(P2, 0, 0), seg=10, sides=4)]
    return o + [cyl(0.16, 0.16, (-0.6, -0.1, 0.46), "ink"), cyl(0.24, 0.03, (-0.6, -0.1, 0.4), "ink"), lathe([(0.2, 0), (0.0, 0.42)], (0.1, -0.1, 0.38), "coral", sides=12), cyl(0.17, 0.12, (0.7, -0.1, 0.44), "cream")]
@prop
def pawn_press():
    return [box((1.9, 1.5, 0.3), (0, 0, 0.15), "ink", bevel=0.08), box((1.5, 1.1, 0.5), (0, 0, 0.52), "steel", bevel=0.1), box((1.2, 0.8, 0.12), (0, 0, 0.84), "coral", bevel=0.04)] + [cyl(0.11, 1.9, (sx * 0.72, 0.1, 1.5), "brass", "brass", sides=14) for sx in (1, -1)] + [box((1.8, 0.8, 0.36), (0, 0.1, 2.5), "steel", bevel=0.1), cyl(0.12, 0.6, (0, 0.1, 2.05), "brass", "brass"), box((1.1, 0.7, 0.2), (0, 0.1, 1.72), "ink", bevel=0.05), torus(0.42, 0.05, (0, 0.1, 2.85), "coral", seg=24), box((0.84, 0.06, 0.06), (0, 0.1, 2.85), "coral"), box((0.06, 0.84, 0.06), (0, 0.1, 2.85), "coral"), cyl(0.07, 0.3, (0, 0.1, 2.75), "brass", "brass"), lathe([(0.1, 0), (0.24, 0.12), (0.2, 0.3), (0.04, 0.34)], (0.72, -0.62, 0.3), "brass", "brass", sides=14), ball(0.09, (-0.85, -0.3, 2.5), "redglow", "glow")]
@prop
def notice_board():  # hangs on the right wall, faces −X
    o = [box((0.12, 3.0, 1.7), (0, 0, 1.6), "wood3", bevel=0.04)] + [box((0.2, 3.2, 0.14), (0, 0, z), "wood", bevel=0.05) for z in (0.75, 2.48)] + [box((0.2, 0.14, 1.9), (0, sy * 1.55, 1.6), "wood", bevel=0.05) for sy in (1, -1)]
    for i in range(7):
        y, z = -1.2 + (i % 4) * 0.8, 1.95 if i < 4 else 1.2; o += [box((0.02, 0.52, 0.6), (-0.08, y + 0.1 * (i > 3), z), "cream", bevel=0, rot=(R.uniform(-0.08, 0.08), 0, 0)), ball(0.025, (-0.1, y + 0.1 * (i > 3), z + 0.25), "coral", sub=1)]
    return o
@prop
def hoop():  # stands behind the ring: ring centre is 0.6 m in front (+Z world = −Y here), turned by the level
    return [box((0.6, 0.5, 0.16), (0, -0.25, 0.08), "ink", bevel=0.05), cyl(0.06, 3.3, (0, -0.2, 1.7), "steel", sides=10), box((1.5, 0.08, 1.0), (0, -0.05, 2.95), "cream", bevel=0.03), box((0.5, 0.03, 0.36), (0, 0.0, 2.8), "coral", bevel=0.01), torus(0.42, 0.035, (0, 0.6, 2.55), "coral", seg=26, sides=6), box((0.08, 0.2, 0.05), (0, 0.1, 2.55), "coral")] + [tube([(math.cos(a) * 0.41, 0.6 + math.sin(a) * 0.41, 2.54), (math.cos(a + 0.3) * 0.28, 0.6 + math.sin(a + 0.3) * 0.28, 2.15)], 0.012, "white", sides=4) for a in (i * math.pi / 5 for i in range(10))]
@prop
def slide():  # modelled in place: steps (x −8…−5.6), tower (−9.6…−8), chute (−13…−9.6), z 6.2…7.8 world = y −6.2…−7.8
    o = [box((0.6, 1.6, 0.12), (-7.7 + (3 - i) * 0.6 , -7.0, 0.4 * (i + 1) - 0.06), "wood3", bevel=0.03) for i in range(4)]
    o += [box((1.6, 1.6, 0.14), (-8.8, -7.0, 1.93), "wood3", bevel=0.04)] + [box((0.14, 0.14, 3.0), (x, y, 1.5), "coral" if x > -9 else "sea", bevel=0.04) for x in (-9.5, -8.1) for y in (-6.3, -7.7)] + [box((1.5, 0.08, 0.1), (-8.8, y, 2.9), "brass", "brass") for y in (-6.3, -7.7)]
    a = math.atan2(2, 3.4); L = math.hypot(2, 3.4)
    o += [box((L, 1.4, 0.08), (-11.3, -7.0, 0.98), "gold", bevel=0.03, rot=(0, -a, 0))] + [box((L, 0.12, 0.34), (-11.3, y, 1.1), "coral", bevel=0.05, rot=(0, -a, 0)) for y in (-6.26, -7.74)]
    return o + [lathe([(0.9, 0), (0.0, 0.5)], (-8.8, -7.0, 2.95), "coral", sides=8)]
@prop
def trampoline():
    return [torus(1.0, 0.07, (0, 0, 0.42), "coral", seg=32), cyl(0.94, 0.03, (0, 0, 0.42), "ink", sides=32, bevel=0)] + [cyl(0.045, 0.42, (math.cos(a) * 0.98, math.sin(a) * 0.98, 0.21), "steel", sides=8) for a in (i * math.pi / 3 for i in range(6))] + [torus(0.5, 0.02, (0, 0, 0.435), "cream", seg=24, sides=4)]
@prop
def seesaw_base():
    return [box((0.5, 0.9, 0.12), (0, 0, 0.06), "ink", bevel=0.04), lathe([(0.24, 0), (0.05, 0.32)], (0, 0, 0.05), "sea", sides=10)]
@prop
def seesaw_plank():
    return [box((3.4, 0.6, 0.08), (0, 0, 0), "wood3", bevel=0.03)] + [box((0.5, 0.62, 0.05), (sx * 1.35, 0, 0.05), "coral", bevel=0.02) for sx in (1, -1)] + [torus(0.13, 0.025, (sx * 0.95, 0, 0.08), "brass", "brass", rot=(0, P2, 0), arc=math.pi, seg=10) for sx in (1, -1)]
@prop
def boat():  # 4.4 × 2.4 m, floor at 0.05
    o = [box((4.3, 2.3, 0.1), (0, 0, 0.0), "wood3", bevel=0.03)] + [box((4.5, 0.16, 0.7), (0, sy * 1.22, 0.3), "coral", bevel=0.06) for sy in (1, -1)] + [box((0.16, 2.5, 0.7), (sx * 2.2, 0, 0.3), "coral", bevel=0.06) for sx in (1, -1)] + [box((4.6, 0.24, 0.08), (0, sy * 1.22, 0.68), "cream", bevel=0.03) for sy in (1, -1)]
    o += [box((0.36, 2.2, 0.08), (x, 0, 0.42), "wood", bevel=0.03) for x in (-1.2, 0.1, 1.4)] + [cyl(0.05, 1.7, (-1.9, 0, 0.95), "brass", "brass"), ball(0.14, (-1.9, 0, 1.86), "glow", "glow"), torus(0.15, 0.02, (-1.9, 0, 1.86), "brass", "brass"), torus(0.34, 0.09, (2.32, 0, 0.45), "cream", rot=(0, P2, 0), seg=18)]
    return o + [box((0.3, 0.36, 0.5), (2.1, 0.7, 0.7), "ink", bevel=0.06), box((0.34, 0.4, 0.14), (2.1, 0.7, 1.0), "sea", bevel=0.04)]
@prop
def harbour_lamp():
    return [cyl(0.16, 0.1, (0, 0, 0.05), "ink", sides=14), lathe([(0.09, 0), (0.05, 0.3), (0.045, 2.6)], (0, 0, 0.1), "ink", sides=10), torus(0.07, 0.025, (0, 0, 1.2), "brass", "brass", seg=12, sides=5), box((0.3, 0.3, 0.05), (0, 0, 2.72), "ink", bevel=0.01), box((0.22, 0.22, 0.32), (0, 0, 2.9), "glow", "glow", bevel=0.02), lathe([(0.22, 0), (0.03, 0.18)], (0, 0, 3.06), "ink", sides=4, rot=(0, 0, 0.785))]
@prop
def pontoon():  # floating edge of the harbour
    return [box((3.9, 0.5, 0.5), (0, 0, -0.25), "wood2", bevel=0.08), box((4.0, 0.14, 0.1), (0, -0.14, 0.9), "rope", bevel=0.04)] + [cyl(0.07, 1.0, (x, -0.14, 0.45), "wood", sides=8) for x in (-1.95, 0)] + [torus(0.28, 0.1, (0.9, -0.32, -0.2), "ink", rot=(P2, 0, 0), seg=16, sides=8)]

for name, fn in P.items(): join(name, fn())
print("HARBOUR COUNT", len(P))
done("harbour", {"*": 5200})
