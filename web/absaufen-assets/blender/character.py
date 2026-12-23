"""Diver figure: round helmet, short body, thick gloves, big boots. A rig of 12 joints as object
hierarchy (animated in code), 8 helmets, 8 back pieces and a little hat (the seagull can steal it)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset()
W = (0.8, 0.8, 0.8)  # tintable parts are light; the client multiplies the player colour
JOINTS = {}

def joint(name, pos, parent=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    wpos = Vector(pos)
    e.location = wpos - (JOINTS[parent][1] if parent else Vector())
    if parent: e.parent = JOINTS[parent][0]
    JOINTS[name] = (e, wpos)
    return e

def part(name, parent, objs):
    """joins shapes given in model coordinates and hangs them on a joint"""
    ob = join(name, *objs, origin=JOINTS[parent][1])
    ob.parent = JOINTS[parent][0]
    ob.location = (0, 0, 0)
    return ob

joint("root", (0, 0, 0))
joint("hips", (0, 0, 0.55), "root")
joint("chest", (0, 0, 0.75), "hips")
joint("head", (0, 0, 1.12), "chest")
for s, sx in (("L", 1), ("R", -1)):
    joint("arm" + s, (sx * 0.27, 0, 0.99), "chest")
    joint("hand" + s, (sx * 0.37, 0, 0.66), "arm" + s)
    joint("leg" + s, (sx * 0.13, 0, 0.52), "hips")
    joint("foot" + s, (sx * 0.14, 0, 0.18), "leg" + s)

part("torso", "chest", [
    lathe([(0.17, 0.55), (0.27, 0.68), (0.29, 0.86), (0.24, 1.02), (0.14, 1.1)], color=W, mat="tint", sides=16),
    torus(0.2, 0.045, (0, 0, 1.09), "brass", "brass", seg=16, sides=6),
    torus(0.255, 0.035, (0, 0, 0.66), "ink", seg=18, sides=6),
    box((0.1, 0.05, 0.08), (0, -0.265, 0.66), "brass", "brass"),
    cyl(0.055, 0.05, (0.11, -0.27, 0.9), "brass", "brass", sides=10, rot=(math.pi / 2, 0, 0)),
])
for s, sx in (("L", 1), ("R", -1)):
    part("sleeve" + s, "arm" + s, [tube([(sx * 0.27, 0, 0.99), (sx * 0.36, 0, 0.72)], 0.078, W, "tint", sides=10), ball(0.095, (sx * 0.27, 0, 0.99), W, "tint")])
    part("glove" + s, "hand" + s, [
        torus(0.075, 0.032, (sx * 0.37, 0, 0.69), "brass", "brass", seg=12, sides=6),
        ball(0.11, (sx * 0.385, -0.01, 0.6), "coral", scale=(0.95, 1, 1.05)),
        ball(0.05, (sx * 0.3, -0.06, 0.61), "coral", sub=1),
    ])
    part("thigh" + s, "leg" + s, [tube([(sx * 0.13, 0, 0.56), (sx * 0.14, 0, 0.22)], 0.095, W, "tint", sides=10)])
    part("boot" + s, "foot" + s, [
        box((0.2, 0.32, 0.14), (sx * 0.145, -0.04, 0.085), "ink", bevel=0.06),
        box((0.22, 0.34, 0.045), (sx * 0.145, -0.04, 0.025), "brass", "brass", bevel=0.02),
        cyl(0.1, 0.12, (sx * 0.14, 0, 0.19), "ink", sides=12),
    ])

H = 1.32  # helmet centre
def port(r=0.14, frame="brass"):
    return [torus(r, 0.032, (0, -0.215, H), frame, "brass" if frame == "brass" else "matte", seg=18, sides=6, rot=(math.pi / 2, 0, 0)),
            ball(r, (0, -0.19, H), "glass", "glass", scale=(1, 0.45, 1)),
            ball(0.028, (-0.05, -0.18, H + 0.02), "white"), ball(0.028, (0.05, -0.18, H + 0.02), "white"),
            ball(0.014, (-0.05, -0.208, H + 0.02), "ink", sub=1), ball(0.014, (0.05, -0.208, H + 0.02), "ink", sub=1)]

def bolts(n, r, z, color="brass"):
    return [ball(0.022, (r * math.cos(a), r * math.sin(a), z), color, "brass", sub=1) for a in (2 * math.pi * i / n for i in range(n))]

helmets = [
    lambda: [ball(0.235, (0, 0, H), "brass", "brass", sub=3)] + port() + bolts(8, 0.2, H - 0.11),
    lambda: [ball(0.235, (0, 0, H), W, "tint", sub=3)] + port(0.15) + [torus(0.24, 0.022, (0, 0, H), "brass", "brass", rot=(math.pi / 2, 0, math.pi / 2))],
    lambda: [box((0.44, 0.4, 0.4), (0, 0, H), "brass", "brass", bevel=0.09)] + port(0.12) + [cyl(0.05, 0.08, (0, 0, H + 0.23), "coral")],
    lambda: [ball(0.235, (0, 0, H), "glass", "glass", sub=3), ball(0.13, (0, 0.02, H - 0.02), "cream", sub=2), ball(0.022, (-0.045, -0.105, H), "ink", sub=1), ball(0.022, (0.045, -0.105, H), "ink", sub=1), torus(0.17, 0.035, (0, 0, H - 0.17), "brass", "brass")],
    lambda: [ball(0.23, (0, 0, H), "coral", sub=3)] + port(0.13) + [ball(0.07, (sx * 0.14, -0.02, H + 0.19), "coral") for sx in (1, -1)] + [ball(0.03, (sx * 0.14, -0.08, H + 0.21), "ink", sub=1) for sx in (1, -1)],
    lambda: [lathe([(0.2, H - 0.17), (0.25, H), (0.21, H + 0.15), (0.09, H + 0.24), (0.03, H + 0.3)], color="sea", sides=16)] + port() + [ball(0.05, (0, 0, H + 0.32), "glow", "glow")],
    lambda: [ball(0.235, (0, 0, H), "night", sub=3)] + port(0.16, "brass") + [lathe([(0.0, 0), (0.06, 0.02), (0.0, 0.2)], (0, 0.02, H + 0.2), "brass", "brass", sides=10)] + bolts(10, 0.22, H - 0.06),
    lambda: [cyl(0.22, 0.36, (0, 0, H), "steel", sides=14, bevel=0.07)] + port(0.12) + [torus(0.225, 0.025, (0, 0, H + z), "ink") for z in (-0.12, 0.12)] + [tube([(0.2, 0, H + 0.1), (0.3, 0, H + 0.2), (0.3, 0, H + 0.33)], 0.025, "brass", "brass")],
]
for i, f in enumerate(helmets):
    part(f"helmet_{i}", "head", f())

backs = [
    lambda: [cyl(0.085, 0.42, (sx * 0.1, 0.3, 0.86), "brass", "brass", sides=12, bevel=0.05) for sx in (1, -1)] + [box((0.3, 0.05, 0.06), (0, 0.28, 0.92), "ink")],
    lambda: [cyl(0.14, 0.45, (0, 0.33, 0.86), "coral", sides=14, bevel=0.08), torus(0.145, 0.02, (0, 0.33, 0.9), "cream")],
    lambda: [box((0.34, 0.18, 0.38), (0, 0.33, 0.83), "wood3", bevel=0.06), box((0.36, 0.2, 0.06), (0, 0.33, 0.92), "rope")],
    lambda: [ball(0.2, (0, 0.36, 0.86), "green", scale=(1, 0.65, 1.15)), torus(0.13, 0.025, (0, 0.47, 0.86), "wood2", rot=(math.pi / 2, 0, 0))],
    lambda: [torus(0.19, 0.065, (0, 0.32, 0.86), "coral", rot=(math.pi / 2, 0, 0), seg=20, sides=10)] + [box((0.1, 0.15, 0.1), (math.cos(a) * 0.19, 0.32, 0.86 + math.sin(a) * 0.19), "cream") for a in (0.78, 2.36, 3.93, 5.5)],
    lambda: [lathe([(0.02, 0), (0.12, 0.1), (0.14, 0.3), (0.08, 0.45), (0.02, 0.5)], (0, 0.34, 0.62), "sea", sides=12), box((0.04, 0.2, 0.16), (0, 0.43, 0.72), "coral")],
    lambda: [ball(0.13, (sx * 0.16, 0.3, 0.92), "white", scale=(1.2, 0.35, 1.7), rot=(0, sx * 0.5, 0)) for sx in (1, -1)],
    lambda: [box((0.32, 0.14, 0.3), (0, 0.3, 0.86), "steel", bevel=0.05), tube([(0.1, 0.32, 0.98), (0.1, 0.32, 1.45), (0.1, 0.18, 1.55)], 0.04, "brass", "brass"), ball(0.035, (-0.08, 0.39, 0.88), "redglow", "glow")],
]
for i, f in enumerate(backs):
    part(f"back_{i}", "chest", f())

part("hat", "head", [cyl(0.12, 0.09, (0, 0, H + 0.27), "cream", sides=14), cyl(0.165, 0.028, (0, -0.02, H + 0.225), "ink", sides=16), torus(0.122, 0.018, (0, 0, H + 0.25), "coral"), ball(0.03, (0, -0.12, H + 0.29), "brass", "brass", sub=1)])

# ───────── clothes ─────────  top_N on the head, wear_N on the chest, trinket_N where its joint says
T = H + 0.21  # where a hat sits
hats = [  # 2…13 (1 is the captain's hat above)
    lambda: [cyl(0.15, 0.08, (0, 0, T + 0.03), "white", sides=18), torus(0.15, 0.03, (0, 0, T), "sea"), box((0.03, 0.01, 0.14), (0.05, 0.16, T - 0.06), "sea", bevel=0, rot=(0, 0.2, 0)), box((0.03, 0.01, 0.14), (-0.03, 0.16, T - 0.06), "sea", bevel=0, rot=(0, -0.2, 0)), ball(0.03, (0, 0, T + 0.09), "coral")],
    lambda: [lathe([(0.13, 0), (0.1, 0.17)], (0, 0, T - 0.02), "velvet", sides=18), tube([(0, 0, T + 0.16), (0.07, 0, T + 0.18), (0.13, 0, T + 0.05)], 0.01, "gold"), ball(0.025, (0.13, 0, T + 0.03), "gold")],
    lambda: [cyl(0.12, 0.26, (0, 0, T + 0.12), "ink", sides=20, bevel=0.02), cyl(0.2, 0.025, (0, 0, T), "ink", sides=22, bevel=0.008), torus(0.122, 0.018, (0, 0, T + 0.04), "coral", seg=20, sides=5)],
    lambda: [torus(0.14, 0.03, (0, 0, T), "gold", "brass", seg=20)] + [lathe([(0.045, 0), (0.0, 0.14)], (math.cos(a) * 0.14, math.sin(a) * 0.14, T), "gold", "brass", sides=6) for a in (i * math.pi / 3 + 0.52 for i in range(6))] + [ball(0.022, (math.cos(a) * 0.14, math.sin(a) * 0.14, T + 0.15), "coral" if i % 2 else "sea", "glow", sub=1) for i, a in enumerate(k * math.pi / 3 + 0.52 for k in range(6))],
    lambda: [lathe([(0.13, 0), (0.03, 0.32)], (0, 0, T), "coral", sides=16), box((0.32, 0.32, 0.025), (0, 0, T), "coral", bevel=0.01), torus(0.095, 0.02, (0, 0, T + 0.12), "white", seg=18, sides=5), torus(0.062, 0.018, (0, 0, T + 0.22), "white", seg=16, sides=5)],
    lambda: [lathe([(0.17, 0), (0.12, 0.2)], (0, 0, T - 0.03), "steel", sides=18), torus(0.17, 0.014, (0, 0, T - 0.02), "brass", "brass", seg=20, sides=5), torus(0.15, 0.01, (0, 0, T), "ink", rot=(0.5, 0, 0), seg=18, sides=4)],
    lambda: [ball(0.17, (0, 0.02, T + 0.02), "steel", scale=(0.95, 1.35, 0.7)), lathe([(0.07, 0), (0.0, 0.2)], (0, 0.06, T + 0.1), "steel", sides=4, rot=(-0.35, 0, 0)), box((0.03, 0.16, 0.18), (0, 0.27, T + 0.08), "steel", bevel=0.01, rot=(0.4, 0, 0))] + [lathe([(0.02, 0), (0.0, -0.05)], (x, -0.19, T - 0.02), "white", sides=5) for x in (-0.09, -0.045, 0, 0.045, 0.09)] + [ball(0.022, (sx * 0.12, -0.12, T + 0.07), "ink", sub=1) for sx in (1, -1)],
    lambda: [ball(0.16, (0, 0, T - 0.01), "gold", scale=(1, 1, 0.7)), cyl(0.012, 0.1, (0, 0, T + 0.13), "ink", sides=6), box((0.36, 0.05, 0.015), (0, 0, T + 0.18), "coral", bevel=0.004, rot=(0, 0.1, 0.6)), ball(0.022, (0, 0, T + 0.19), "sea", sub=1), box((0.16, 0.12, 0.015), (0, -0.19, T - 0.03), "sea", bevel=0.005)],
    lambda: [cyl(0.13, 0.1, (0, 0, T + 0.03), "white", sides=18)] + [ball(0.085, (math.cos(a) * 0.09, math.sin(a) * 0.09, T + 0.14), "white") for a in (i * 1.257 for i in range(5))] + [ball(0.09, (0, 0, T + 0.18), "white")],
    lambda: [ball(0.15, (0, 0, T), "ink", scale=(1, 1, 0.75)), box((0.44, 0.05, 0.14), (0, -0.12, T + 0.06), "ink", bevel=0.05, rot=(-0.25, 0, 0)), box((0.4, 0.05, 0.12), (0, 0.13, T + 0.04), "ink", bevel=0.04, rot=(0.25, 0, 0)), ball(0.03, (0, -0.155, T + 0.09), "white"), tube([(-0.05, -0.155, T + 0.03), (0.05, -0.155, T + 0.055)], 0.009, "white", sides=5), tube([(-0.05, -0.155, T + 0.055), (0.05, -0.155, T + 0.03)], 0.009, "white", sides=5)],
    lambda: [torus(0.14, 0.022, (0, 0, T + 0.17), "gold", "glow", seg=24, sides=6), tube([(0, 0.12, T - 0.02), (0, 0.14, T + 0.16)], 0.008, "brass", "brass", sides=5)],
    lambda: [ball(0.14, (0, 0.01, T + 0.08), "pink", sub=3, scale=(1, 1, 1.05))] + [ball(0.035, (sx * 0.055, -0.115, T + 0.1), "white", sub=2) for sx in (1, -1)] + [ball(0.017, (sx * 0.055, -0.145, T + 0.1), "ink", sub=1) for sx in (1, -1)] + [tube([(math.cos(a) * 0.1, math.sin(a) * 0.1, T), (math.cos(a) * 0.2, math.sin(a) * 0.2, T - 0.05), (math.cos(a) * 0.24, math.sin(a) * 0.24, T + 0.01)], 0.03, "pink", sides=6) for a in (i * math.pi / 4 for i in range(8))],
]
for i, f in enumerate(hats): part(f"top_{i + 2}", "head", f())
P90 = math.pi / 2
wear = [  # 1…8 on the chest
    lambda: [torus(0.21, 0.055, (0, 0, 1.07), "coral", seg=20), box((0.1, 0.05, 0.3), (0.09, -0.26, 0.92), "coral", bevel=0.02, rot=(0.1, 0.12, 0)), box((0.1, 0.052, 0.05), (0.075, -0.27, 0.8), "cream", bevel=0.01, rot=(0.1, 0.12, 0))],
    lambda: [ball(0.035, (0, -0.25, 1.02), "coral")] + [lathe([(0.015, 0), (0.07, 0.12)], (0, -0.25, 1.02), "coral", sides=8, rot=(0, sx * P90, 0)) for sx in (1, -1)],
    lambda: [box((0.36, 0.05, 0.36), (0, -0.265, 0.78), "cream", bevel=0.03, rot=(-0.06, 0, 0)), box((0.2, 0.04, 0.1), (0, -0.295, 0.74), "sea", bevel=0.015), torus(0.285, 0.018, (0, 0, 0.9), "cream", seg=24, sides=5)],
    lambda: [lathe([(0.285, 0.68), (0.31, 0.86), (0.265, 1.01)], color="velvet", sides=18), box((0.07, 0.05, 0.32), (0, -0.29, 0.85), "cream", bevel=0.01)] + [ball(0.018, (0, -0.325, z), "gold", "brass", sub=1) for z in (0.76, 0.85, 0.94)],
    lambda: [torus(0.2, 0.035, (0, 0, 1.06), "gold", "brass", seg=20, sides=6), box((0.5, 0.04, 0.72), (0, 0.46, 0.72), "velvet", bevel=0.02, rot=(0.2, 0, 0)), box((0.52, 0.045, 0.06), (0, 0.53, 0.37), "gold", bevel=0.01, rot=(0.2, 0, 0))],
    lambda: [lathe([(0.27, 0.03), (0.46, 0.0), (0.45, 0.03), (0.26, 0.09)], (0, 0, 0.62), "pink", sides=22), lathe([(0.26, 0.03), (0.4, 0.02), (0.39, 0.05), (0.25, 0.1)], (0, 0, 0.67), "white", sides=22)] + [ball(0.022, (math.cos(a) * 0.45, math.sin(a) * 0.45, 0.635), "gold", sub=1) for a in (i * math.pi / 6 for i in range(12))],
    lambda: [lathe([(0.32, 0.56), (0.3, 0.7), (0.32, 0.88), (0.27, 1.03)], color="sea", sides=18), torus(0.24, 0.04, (0, 0, 1.03), "sea", seg=20), box((0.02, 0.04, 0.42), (0, -0.31, 0.8), "gold", "brass", bevel=0), [ball(0.02, (sx * 0.07, -0.315, z), "gold", "brass", sub=1) for sx in (1, -1) for z in (0.7, 0.8, 0.9)]],
    lambda: [ball(0.09, (sx * 0.11, -0.25, 0.92), "pink" if sx > 0 else "cream", scale=(1, 0.5, 1)) for sx in (1, -1)] + [torus(0.28, 0.012, (0, 0, 0.92), "rope", seg=22, sides=5)] + [box((0.012, 0.03, 0.13), (sx * 0.11 + d, -0.295, 0.92), "rust", bevel=0, rot=(0, d * 5, 0)) for sx in (1, -1) for d in (-0.035, 0, 0.035)],
]
for i, f in enumerate(wear): part(f"wear_{i + 1}", "chest", f())
F = -0.24  # in front of the porthole
trinkets = [  # 1…8: (joint, parts)
    ("chest", lambda: [box((0.06, 0.02, 0.1), (0.13, -0.285, 0.97), "sea", bevel=0.004), cyl(0.045, 0.02, (0.13, -0.295, 0.89), "gold", "brass", rot=(P90, 0, 0), sides=16)]),
    ("chest", lambda: [ball(0.026, (math.cos(a) * 0.23, math.sin(a) * 0.24, 1.0 - 0.07 * max(0, -math.sin(a))), "white", "glow", sub=1) for a in (i * math.pi / 9 for i in range(18))]),
    ("head", lambda: [torus(0.075, 0.014, (0.06, F - 0.03, H + 0.02), "gold", "brass", rot=(P90, 0, 0), seg=18, sides=6), tube([(0.13, F, H), (0.2, -0.16, H - 0.12)], 0.006, "gold", "brass", sides=4)]),
    ("chest", lambda: [torus(0.05, 0.016, (math.cos(a) * 0.23, math.sin(a) * 0.25, 1.0 - 0.1 * max(0, -math.sin(a))), "gold", "brass", rot=(P90 if i % 2 else 0, 0, a), seg=10, sides=5) for i, a in enumerate(k * math.pi / 8 for k in range(16))] + [cyl(0.075, 0.03, (0, -0.31, 0.83), "gold", "brass", rot=(P90, 0, 0), sides=18)]),
    ("head", lambda: [box((0.13, 0.03, 0.085), (sx * 0.075, F - 0.03, H + 0.02), "ink", bevel=0.02) for sx in (1, -1)] + [box((0.05, 0.03, 0.02), (0, F - 0.03, H + 0.04), "ink", bevel=0.004)]),
    ("head", lambda: [ball(0.045, (sx * 0.05, F - 0.03, H - 0.075), "wood2", scale=(1.5, 0.5, 0.7), rot=(0, sx * 0.4, 0)) for sx in (1, -1)] + [ball(0.022, (sx * 0.13, F - 0.02, H - 0.05), "wood2", scale=(1.4, 0.7, 0.8), rot=(0, -sx * 0.6, 0)) for sx in (1, -1)]),
    ("head", lambda: [ball(0.035, (0.17 + math.cos(a) * 0.045, -0.13, H + 0.16 + math.sin(a) * 0.045), "pink", scale=(1, 0.5, 1)) for a in (i * 1.257 for i in range(5))] + [ball(0.026, (0.17, -0.15, H + 0.16), "gold", sub=1)]),
    ("hips", lambda: [torus(0.03, 0.008, (0.3, -0.06, 0.66), "ink", rot=(P90, 0, 0), seg=10, sides=4), cyl(0.05, 0.02, (0.3, -0.06, 0.61), "brass", "brass", sides=10), cyl(0.04, 0.1, (0.3, -0.06, 0.55), "glow", "glow", sides=10), cyl(0.05, 0.02, (0.3, -0.06, 0.49), "brass", "brass", sides=10)]),
]
for i, (j, f) in enumerate(trinkets): part(f"trinket_{i + 1}", j, f())
# what is left when a part of the suit is pawned
part("plaster", "head", [box((0.17, 0.02, 0.05), (0.06, F - 0.035, H + 0.02), "sand", bevel=0.008, rot=(0, a, 0)) for a in (0.7, -0.7)])
part("roller", "hips", [box((0.42, 0.36, 0.12), (0, 0, 0.5), "wood3", bevel=0.04)] + [cyl(0.07, 0.05, (sx * 0.19, sy * 0.13, 0.43), "ink", rot=(0, P90, 0), sides=14) for sx in (1, -1) for sy in (1, -1)])

export("character.glb", shade_kw={"ground": False, "strength": 0.45})
d = preview_dir()
if d:
    for o in list(bpy.context.scene.collection.objects):
        if o.name.startswith(("helmet_", "back_", "top_", "wear_", "trinket_", "hat", "plaster", "roller")) and not o.name.endswith("_0"): o.hide_render = True
    for o in list(bpy.context.scene.collection.objects):
        if o.name.startswith(("helmet_", "back_", "top_", "wear_", "trinket_", "hat", "plaster", "roller")) and not o.name.endswith("_0"): bpy.data.objects.remove(o)
    preview("character.png", d)
