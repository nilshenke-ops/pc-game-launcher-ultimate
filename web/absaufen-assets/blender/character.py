"""Diver figure: round helmet, short body, thick gloves, big boots. A rig of 12 joints as object
hierarchy (animated in code), 8 helmets, 8 back pieces and a little hat (the seagull can steal it).
Everything from the wardrobe is in clothes.py."""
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
            ball(r, (0, -0.19, H), "glass", "glass", scale=(1, 0.45, 1))]  # eyes and mouth come from the client

def bolts(n, r, z, color="brass"):
    return [ball(0.022, (r * math.cos(a), r * math.sin(a), z), color, "brass", sub=1) for a in (2 * math.pi * i / n for i in range(n))]

helmets = [
    lambda: [ball(0.235, (0, 0, H), "brass", "brass", sub=3)] + port() + bolts(8, 0.2, H - 0.11),
    lambda: [ball(0.235, (0, 0, H), W, "tint", sub=3)] + port(0.15) + [torus(0.24, 0.022, (0, 0, H), "brass", "brass", rot=(math.pi / 2, 0, math.pi / 2))],
    lambda: [box((0.44, 0.4, 0.4), (0, 0, H), "brass", "brass", bevel=0.09)] + port(0.12) + [cyl(0.05, 0.08, (0, 0, H + 0.23), "coral")],
    lambda: [ball(0.235, (0, 0, H), "glass", "glass", sub=3), ball(0.13, (0, 0.02, H - 0.02), "cream", sub=2), torus(0.17, 0.035, (0, 0, H - 0.17), "brass", "brass")],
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

# what is left when a part of the suit is pawned
F, P90 = -0.24, math.pi / 2
part("plaster", "head", [box((0.17, 0.02, 0.05), (0.06, F - 0.035, H + 0.02), "sand", bevel=0.008, rot=(0, a, 0)) for a in (0.7, -0.7)])
part("roller", "hips", [box((0.42, 0.36, 0.12), (0, 0, 0.5), "wood3", bevel=0.04)] + [cyl(0.07, 0.05, (sx * 0.19, sy * 0.13, 0.43), "ink", rot=(0, P90, 0), sides=14) for sx in (1, -1) for sy in (1, -1)])

export("character.glb", shade_kw={"ground": False, "strength": 0.45})
d = preview_dir()
if d:
    for o in list(bpy.context.scene.collection.objects):
        if o.name.startswith(("helmet_", "back_", "hat", "plaster", "roller")) and not o.name.endswith("_0"): o.hide_render = True
    for o in list(bpy.context.scene.collection.objects):
        if o.name.startswith(("helmet_", "back_", "hat", "plaster", "roller")) and not o.name.endswith("_0"): bpy.data.objects.remove(o)
    preview("character.png", d)
