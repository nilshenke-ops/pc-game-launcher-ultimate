"""The eight game tables plus their moving parts (wheel, cannon, reel symbols, chests, die, lever)."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset()
P2 = math.pi / 2

def base(w, d, h, top="velvet", body="wood2"):
    return [box((w, d, h - 0.12), (0, 0, (h - 0.12) / 2 + 0.08), body, bevel=0.14),
            box((w + 0.16, d + 0.16, 0.14), (0, 0, h), "wood3", bevel=0.06),
            box((w - 0.16, d - 0.16, 0.04), (0, 0, h + 0.075), top, bevel=0.015),
            box((w + 0.06, d + 0.06, 0.09), (0, 0, 0.14), "brass", "brass", bevel=0.04)] + \
           [ball(0.11, (sx * (w / 2 - 0.12), sy * (d / 2 - 0.12), 0.09), "brass", "brass") for sx in (1, -1) for sy in (1, -1)] + \
           [box((0.42, 0.05, h * 0.45), (x, -d / 2 - 0.005, h * 0.55), "sea", bevel=0.02) for x in (-w / 3, 0, w / 3)]

def sign(z, color="night", w=1.5):
    return [box((w, 0.14, 0.5), (0, 0.62, z), color, bevel=0.06), box((w + 0.1, 0.1, 0.08), (0, 0.62, z + 0.28), "brass", "brass"),
            box((w + 0.1, 0.1, 0.08), (0, 0.62, z - 0.28), "brass", "brass")] + [cyl(0.05, z - 0.8, (sx * (w / 2 - 0.1), 0.66, (z - 0.8) / 2 + 0.8), "brass", "brass") for sx in (1, -1)] + \
           [ball(0.06, (x, 0.53, z + 0.3), "glow", "glow", sub=1) for x in (-w / 2 + 0.15, -w / 6, w / 6, w / 2 - 0.15)]

# 1 · Druckkessel: a fat riveted boiler with a big gauge and a whistle
join("table_boiler", base(2.4, 1.3, 0.95, "night"),
     cyl(0.55, 1.2, (0, 0.2, 1.65), "rust", sides=22, bevel=0.22), lathe([(0.56, 0), (0.4, 0.22), (0.12, 0.34)], (0, 0.2, 2.2), "brass", "brass", sides=22),
     [torus(0.56, 0.045, (0, 0.2, z), "brass", "brass", seg=28, sides=6) for z in (1.25, 2.08)],
     [ball(0.035, (0.56 * math.cos(a), 0.2 + 0.56 * math.sin(a), 1.45), "brass", "brass", sub=1) for a in (i * math.pi / 8 for i in range(16))],
     cyl(0.36, 0.08, (0, -0.38, 1.72), "cream", rot=(P2, 0, 0), sides=28), torus(0.37, 0.055, (0, -0.4, 1.72), "brass", "brass", rot=(P2, 0, 0), seg=28),
     [box((0.03, 0.02, 0.09), (math.cos(a) * 0.27, -0.43, 1.72 + math.sin(a) * 0.27), "coral" if a < 0.8 else "ink", bevel=0.004, rot=(0, P2 - a, 0)) for a in (-0.5 + i * 0.52 for i in range(9))],
     tube([(-0.55, 0.2, 1.4), (-0.95, 0.2, 1.4), (-0.95, 0.2, 2.45)], 0.09, "steel"), tube([(0.55, 0.2, 1.9), (0.92, 0.2, 1.9), (0.92, 0.2, 2.3)], 0.09, "brass", "brass"),
     lathe([(0.09, 0), (0.15, 0.14), (0.05, 0.26)], (0.92, 0.2, 2.28), "coral"), cyl(0.12, 0.08, (-0.95, 0.2, 2.5), "coral"))
join("boiler_needle", box((0.035, 0.02, 0.3), (0, -0.45, 1.84), "coral", bevel=0.008), ball(0.05, (0, -0.45, 1.72), "ink"), origin=(0, -0.45, 1.72))

# 2 · Kanonenrad: wheel behind, cannon in front
join("table_cannon",
     box((2.6, 0.9, 0.22), (0, 0.45, 0.11), "wood2", bevel=0.08), [box((0.18, 0.22, 2.1), (sx * 0.95, 0.75, 1.05), "wood", bevel=0.05, rot=(0, -sx * 0.2, 0)) for sx in (1, -1)],
     lathe([(0.1, 0), (0.16, 0.1), (0.0, 0.34)], (0, 0.5, 3.18), "coral", rot=(math.pi, 0, 0)), box((0.3, 0.18, 0.2), (0, 0.6, 3.28), "brass", "brass"))
W = []
for i in range(24):
    kind = "cream" if i in (0, 12) else ("coral" if (i % 2 == 1 if i < 12 else i % 2 == 0) else "sea")
    a0, a1 = i * math.pi / 12, (i + 1) * math.pi / 12
    bm = bmesh.new()
    pts = [(0.18 * math.sin(a0), 0.18 * math.cos(a0)), (1.15 * math.sin(a0), 1.15 * math.cos(a0)), (1.15 * math.sin(a1), 1.15 * math.cos(a1)), (0.18 * math.sin(a1), 0.18 * math.cos(a1))]
    front = [bm.verts.new((x, -0.07, z)) for x, z in pts]
    back = [bm.verts.new((x, 0.07, z)) for x, z in pts]
    bm.faces.new(front); bm.faces.new(list(reversed(back)))
    for k in range(4): bm.faces.new((front[k], back[k], back[(k + 1) % 4], front[(k + 1) % 4]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    W.append(place(mesh_obj("seg", bm, kind), (0, 0.55, 1.95)))
    am = a0 + math.pi / 24
    W.append(ball(0.035, (1.12 * math.sin(a0), 0.46, 1.95 + 1.12 * math.cos(a0)), "brass", "brass", sub=1))
    if i in (0, 12): W.append(ball(0.11, (0.82 * math.sin(am), 0.45, 1.95 + 0.82 * math.cos(am)), "white", "glass"))
join("wheel_disc", W, torus(1.19, 0.07, (0, 0.55, 1.95), "brass", "brass", rot=(P2, 0, 0), seg=40), ball(0.2, (0, 0.46, 1.95), "brass", "brass", scale=(1, 0.6, 1)), origin=(0, 0.55, 1.95))
join("cannon_barrel",
     lathe([(0.3, 0), (0.34, 0.1), (0.27, 0.2), (0.23, 1.15), (0.3, 1.25), (0.3, 1.32)], (0, -0.95, 0.72), "ink", sides=20, rot=(-0.85, 0, 0)),
     [torus(r, 0.035, (0, -0.95 + math.sin(0.85) * z, 0.72 + math.cos(0.85) * z), "brass", "brass", rot=(-0.85, 0, 0)) for r, z in ((0.3, 0.3), (0.26, 0.85), (0.31, 1.3))],
     ball(0.14, (0, -1.05, 0.63), "brass", "brass"), origin=(0, -0.9, 0.72))
join("cannon_base", [cyl(0.3, 0.14, (sx * 0.38, -0.9, 0.3), "wood", rot=(0, P2, 0), sides=16) for sx in (1, -1)], [torus(0.3, 0.035, (sx * 0.45, -0.9, 0.3), "brass", "brass", rot=(0, P2, 0)) for sx in (1, -1)], box((0.66, 0.7, 0.3), (0, -0.85, 0.4), "wood2", bevel=0.09))

# 3 · Muschel-Automat: a chrome shell cabinet with three windows and a big lever
shell = [ball(0.2, (0.78 * math.cos(a), 0.12, 2.18 + 0.62 * math.sin(a)), "pink" if i % 2 else "cream", scale=(1.1, 0.75, 1.1)) for i, a in enumerate(math.pi * k / 8 for k in range(9))]
join("table_slots", box((1.8, 0.85, 1.05), (0, 0.1, 0.55), "velvet", bevel=0.16), box((1.9, 0.95, 0.14), (0, 0.1, 0.1), "brass", "brass"),
     box((1.66, 0.6, 0.9), (0, 0.2, 1.62), "night", bevel=0.12), box((1.76, 0.7, 0.13), (0, 0.18, 1.12), "brass", "brass", bevel=0.05),
     [box((0.46, 0.05, 0.6), (x, -0.11, 1.65), "cream", bevel=0.03) for x in (-0.52, 0, 0.52)],
     [box((0.06, 0.1, 0.72), (x, -0.12, 1.65), "brass", "brass", bevel=0.02) for x in (-0.79, -0.26, 0.26, 0.79)],
     [box((1.66, 0.1, 0.07), (0, -0.12, z), "brass", "brass", bevel=0.02) for z in (1.3, 2.0)],
     shell, ball(0.16, (0, 0.1, 2.5), "white", "glass"), box((1.0, 0.3, 0.12), (0, -0.45, 0.82), "brass", "brass", bevel=0.05), box((0.5, 0.05, 0.18), (0, -0.34, 0.55), "ink", bevel=0.02),
     cyl(0.11, 0.2, (0.97, 0.05, 1.2), "brass", "brass", rot=(0, P2, 0)))
join("slot_lever", tube([(1.08, 0.05, 1.2), (1.18, 0.05, 1.95)], 0.045, "steel"), ball(0.13, (1.19, 0.05, 2.02), "coral", sub=3), origin=(1.08, 0.05, 1.2))
join("sym_0", ball(0.12, (0, 0, 0), "cream", scale=(1.25, 0.4, 1)), [box((0.02, 0.03, 0.19), (x, -0.05, 0), "rope", bevel=0.006, rot=(0, x * 4, 0)) for x in (-0.07, 0, 0.07)])
join("sym_1", ball(0.1, (0, 0, -0.02), "coral", scale=(1.3, 0.5, 0.8)), [ball(0.05, (sx * 0.12, 0, 0.09), "coral") for sx in (1, -1)], [ball(0.022, (sx * 0.04, -0.05, 0.03), "white", sub=1) for sx in (1, -1)])
join("sym_2", torus(0.11, 0.028, (0, 0, -0.01), "ink", rot=(P2, 0, 0), arc=math.pi, seg=10), box((0.04, 0.04, 0.24), (0, 0, 0.01), "ink"), box((0.15, 0.04, 0.035), (0, 0, 0.08), "ink"), origin=(0, 0, 0))
join("sym_3", ball(0.11, (0, 0, 0), "white", "glass", sub=3), ball(0.03, (-0.035, -0.09, 0.04), "cream", "glow", sub=1))
join("sym_4", [ball(0.07, (math.cos(a) * 0.09, 0, math.sin(a) * 0.09), "gold", "brass") for a in (P2 + i * 2 * math.pi / 5 for i in range(5))], ball(0.075, (0, -0.02, 0), "gold", "brass"))

# 4 · Krabbenrennen: a long sand track with five lanes
join("table_crabs", base(3.4, 1.7, 0.85, "sand"),
     [box((2.9, 0.035, 0.07), (0, -0.72 + i * 0.29, 0.98), "wood", bevel=0.01) for i in range(6)],
     box((0.09, 1.5, 0.03), (1.3, 0, 0.955), "white", bevel=0.005), [box((0.09, 0.15, 0.035), (1.3, -0.6 + i * 0.3, 0.957), "ink", bevel=0.004) for i in range(5)],
     box((0.14, 1.55, 0.3), (-1.5, 0, 1.08), "brass", "brass"), [cyl(0.04, 0.9, (1.55, y, 1.4), "wood") for y in (-0.8, 0.8)],
     box((0.06, 1.66, 0.24), (1.55, 0, 1.82), "coral", bevel=0.02), [box((0.07, 0.18, 0.12), (1.55, -0.6 + i * 0.4, 1.82), "cream", bevel=0.01) for i in range(4)])

# 5 · Alle Mann!: a huge brass push lever with a bell
join("table_allin", cyl(1.25, 0.25, (0, 0, 0.125), "night", sides=8, bevel=0.07), cyl(0.95, 0.2, (0, 0, 0.34), "brass", "brass", sides=8, bevel=0.06),
     cyl(0.4, 0.7, (0, 0, 0.78), "wood2", sides=16, bevel=0.1), torus(0.41, 0.05, (0, 0, 1.1), "brass", "brass"),
     [ball(0.09, (math.cos(a) * 1.05, math.sin(a) * 1.05, 0.33), "glow", "glow", sub=1) for a in (i * math.pi / 4 + 0.39 for i in range(8))],
     [box((0.13, 0.13, 1.9), (sx * 1.0, 0.55, 1.0), "brass", "brass", bevel=0.05) for sx in (1, -1)], box((2.3, 0.18, 0.16), (0, 0.55, 2.0), "wood", bevel=0.06),
     lathe([(0.36, 0), (0.28, 0.1), (0.2, 0.36), (0.08, 0.46)], (0, 0.55, 1.42), "brass", "brass", sides=20), ball(0.09, (0, 0.55, 1.4), "ink"))
join("allin_button", cyl(0.34, 0.2, (0, 0, 1.24), "coral", sides=24, bevel=0.08), ball(0.3, (0, 0, 1.32), "coral", scale=(1, 1, 0.4)), origin=(0, 0, 1.2))

# 6 · Achtarm-Würfeln: a round felt table with a raised rim
join("table_dice", cyl(0.35, 0.8, (0, 0, 0.45), "wood2", sides=16), lathe([(0.8, 0), (0.45, 0.12), (0.35, 0.18)], color="wood2", sides=24),
     cyl(1.3, 0.16, (0, 0, 0.9), "wood3", sides=32, bevel=0.06), cyl(1.12, 0.04, (0, 0, 0.99), "sea", sides=32), torus(1.21, 0.09, (0, 0, 1.0), "brass", "brass", seg=40, sides=8),
     torus(0.36, 0.04, (0, 0, 0.5), "brass", "brass"), [ball(0.05, (math.cos(a) * 1.29, math.sin(a) * 1.29, 0.9), "glow", "glow", sub=1) for a in (i * math.pi / 6 for i in range(12))])
PIPS = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (-1, 1), (1, -1), (1, 1)], 5: [(-1, -1), (-1, 1), (0, 0), (1, -1), (1, 1)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}
# face normals in Blender space: 1 up, 6 down, 2 front (-Y), 5 back, 3 right (+X), 4 left
FACES = {1: (Vector((0, 0, 1)), Vector((1, 0, 0)), Vector((0, 1, 0))), 6: (Vector((0, 0, -1)), Vector((1, 0, 0)), Vector((0, -1, 0))),
         2: (Vector((0, -1, 0)), Vector((1, 0, 0)), Vector((0, 0, 1))), 5: (Vector((0, 1, 0)), Vector((-1, 0, 0)), Vector((0, 0, 1))),
         3: (Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))), 4: (Vector((-1, 0, 0)), Vector((0, -1, 0)), Vector((0, 0, 1)))}
dp = [box((0.2, 0.2, 0.2), (0, 0, 0), "cream", bevel=0.04)]
for n, (nrm, u, v) in FACES.items():
    dp += [ball(0.022, nrm * 0.096 + u * a * 0.052 + v * b * 0.052, "coral" if n == 1 else "ink", sub=1) for a, b in PIPS[n]]
join("die", dp)

# 7 · Truhenkette: a shelf with room for six chests
join("table_chests", base(3.3, 1.2, 0.75, "night"), box((3.2, 0.3, 0.35), (0, 0.42, 0.95), "wood", bevel=0.09))
join("chest_base", box((0.4, 0.34, 0.2), (0, 0, 0.1), "wood", bevel=0.035), [box((0.05, 0.36, 0.22), (x, 0, 0.11), "brass", "brass", bevel=0.012) for x in (-0.13, 0.13)], box((0.08, 0.03, 0.09), (0, -0.175, 0.17), "brass", "brass"))
join("chest_lid", cyl(0.17, 0.4, (0, 0, 0.2), "wood2", rot=(0, P2, 0), sides=14), [torus(0.175, 0.022, (x, 0, 0.2), "brass", "brass", rot=(0, P2, 0)) for x in (-0.13, 0.13)], origin=(0, 0.17, 0.2))

# 8 · Angel-Blackjack: a pool in a wooden rim, fishing rod included
join("table_blackjack", base(2.9, 1.6, 0.9, "sea"),
     torus(0.6, 0.1, (0, 0.05, 1.0), "brass", "brass", seg=36, sides=8), cyl(0.58, 0.02, (0, 0.05, 0.99), "glass", "glass", sides=36),
     [ball(0.08, (random.Random(i).uniform(-0.4, 0.4), 0.05 + random.Random(i + 9).uniform(-0.3, 0.3), 1.0), c, scale=(1.5, 0.7, 0.25), rot=(0, 0, i)) for i, c in enumerate(("coral", "gold", "pink", "cream", "coral"))],
     tube([(1.3, -0.4, 0.98), (1.25, -0.2, 2.0)], 0.03, "wood"), torus(0.09, 0.03, (1.29, -0.36, 1.2), "brass", "brass", rot=(0, P2, 0)), tube([(1.25, -0.2, 2.0), (0.4, 0.05, 1.05)], 0.008, "cream", sides=4))

done("tables", {"*": 5000})
