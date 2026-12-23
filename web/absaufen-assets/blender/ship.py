# Workplaces of the jobs, visitors of the events, the lift and the hidden chamber.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset()
R = random.Random(19)
P2 = math.pi / 2
P = {}
def prop(fn):
    P[fn.__name__] = fn
    return fn
def eyes(x, y, z, r):
    return [ball(r, (sx * x, y, z), "white", sub=2) for sx in (1, -1)] + [ball(r * 0.5, (sx * x, y - r * 0.72, z), "ink", sub=2) for sx in (1, -1)]

@prop
def job_coal():  # a small furnace with its mouth open, coal in front, the shovel leaning
    return [box((1.2, 0.7, 1.25), (0, 0.15, 0.68), "ink", bevel=0.1), box((1.32, 0.8, 0.1), (0, 0.15, 1.34), "brass", "brass", bevel=0.03), cyl(0.3, 0.14, (0, -0.2, 0.78), "brass", "brass", rot=(P2, 0, 0), sides=22), cyl(0.22, 0.16, (0, -0.21, 0.78), "glow", "glow", rot=(P2, 0, 0), sides=20), cyl(0.13, 0.9, (0.36, 0.25, 1.75), "steel"), torus(0.14, 0.03, (0.36, 0.25, 1.6), "brass", "brass")] + \
           [ball(R.uniform(0.09, 0.16), (R.uniform(-0.55, 0.55), R.uniform(-0.72, -0.46), 0.08), "ink", sub=1) for _ in range(14)] + [cyl(0.025, 1.1, (-0.72, -0.12, 0.72), "wood", rot=(0.1, 0.12, 0)), box((0.24, 0.05, 0.3), (-0.79, -0.18, 0.18), "steel", bevel=0.02), torus(0.06, 0.018, (-0.65, -0.06, 1.28), "wood2", rot=(P2, 0, 0), seg=12, sides=6)]
@prop
def job_glasses():  # a serving trolley with a tray full of glasses (lemonade, no liquor)
    o = [box((1.2, 0.55, 0.06), (0, 0, 0.82), "brass", "brass", bevel=0.02), box((1.1, 0.48, 0.05), (0, 0, 0.32), "wood2", bevel=0.02)] + [cyl(0.025, 0.72, (x, y, 0.5), "brass", "brass", sides=8) for x in (-0.54, 0.54) for y in (-0.22, 0.22)] + [torus(0.08, 0.03, (x, y, 0.09), "ink", rot=(P2, 0, 0), seg=14, sides=6) for x in (-0.54, 0.54) for y in (-0.22, 0.22)]
    for i, (x, y) in enumerate(((-0.38, -0.1), (-0.2, 0.1), (0, -0.1), (0.2, 0.1), (0.38, -0.1), (-0.02, 0.14))):
        o += [cyl(0.05, 0.16, (x, y, 0.94), ("coral", "gold", "sea")[i % 3], sides=12, r2=0.065), cyl(0.062, 0.2, (x, y, 0.96), "glass", "glass", sides=12, r2=0.078), box((0.012, 0.012, 0.18), (x + 0.03, y, 1.08), "white", bevel=0, rot=(0, 0.25, 0))]
    return o + [tube([(-0.6, 0, 0.84), (-0.78, 0, 1.0), (-0.78, 0, 1.04)], 0.025, "brass", "brass"), box((0.4, 0.3, 0.12), (0.2, 0, 0.42), "cream", bevel=0.04)]
@prop
def job_pipes():  # a board with four pipe pieces that can be turned
    o = [box((1.5, 0.14, 1.0), (0, 0.1, 1.05), "wood2", bevel=0.04), box((1.6, 0.18, 0.09), (0, 0.1, 1.58), "brass", "brass", bevel=0.02), box((1.6, 0.18, 0.09), (0, 0.1, 0.52), "brass", "brass", bevel=0.02)] + [box((0.1, 0.12, 0.6), (x, 0.12, 0.28), "wood3", bevel=0.02) for x in (-0.6, 0.6)] + [box((0.1, 0.6, 0.08), (x, 0.1, 0.04), "wood3", bevel=0.02) for x in (-0.6, 0.6)]
    for i in range(4):
        x = -0.54 + i * 0.36
        o += [cyl(0.15, 0.05, (x, -0.0, 1.05), "night", rot=(P2, 0, 0), sides=20), torus(0.15, 0.02, (x, -0.03, 1.05), "brass", "brass", rot=(P2, 0, 0), seg=18, sides=6)]
        o += [tube([(x - 0.13, -0.06, 1.05), (x, -0.07, 1.05), (x, -0.06, 1.18)] if i % 2 else [(x - 0.13, -0.06, 1.05), (x + 0.13, -0.06, 1.05)], 0.045, "rust")]
    return o + [torus(0.1, 0.025, (0.6, -0.05, 1.35), "coral", rot=(P2, 0, 0)), tube([(-0.86, 0.05, 0.1), (-0.86, 0.05, 1.05), (-0.72, 0, 1.05)], 0.05, "rust"), tube([(0.72, 0, 1.05), (0.86, 0.05, 1.05), (0.86, 0.05, 2.0)], 0.05, "rust")]
@prop
def job_freight():  # three chutes with an anchor, a fish and a star sign, parcels in front
    o = [box((1.7, 0.6, 0.9), (0, 0.1, 0.5), "wood", bevel=0.06), box((1.8, 0.66, 0.08), (0, 0.1, 0.98), "wood3", bevel=0.02)]
    for i, c in enumerate(("coral", "sea", "gold")):
        x = -0.54 + i * 0.54
        o += [box((0.42, 0.1, 0.5), (x, -0.2, 0.55), "night", bevel=0.03), box((0.46, 0.06, 0.06), (x, -0.22, 0.83), c, bevel=0.02), box((0.4, 0.05, 0.34), (x, 0.3, 1.28), c, bevel=0.03)]
    o += [torus(0.06, 0.018, (-0.54, 0.25, 1.36), "cream", rot=(P2, 0, 0), seg=14, sides=6), box((0.02, 0.03, 0.2), (-0.54, 0.25, 1.25), "cream", bevel=0), torus(0.09, 0.018, (-0.54, 0.25, 1.24), "cream", rot=(P2, 0, 0), seg=16, sides=6, arc=math.pi)]
    o += [ball(0.09, (0, 0.26, 1.28), "cream", scale=(1.4, 0.3, 0.8)), box((0.08, 0.03, 0.12), (0.13, 0.26, 1.28), "cream", bevel=0, rot=(0, 0.78, 0))]
    o += [box((0.13, 0.03, 0.13), (0.54, 0.26, 1.28), "cream", bevel=0, rot=(0, k, 0)) for k in (0, 0.78)]
    return o + [box((0.36, 0.3, 0.26), (-0.95, -0.3, 0.13), "sand", bevel=0.03), box((0.37, 0.05, 0.265), (-0.95, -0.3, 0.13), "coral", bevel=0), box((0.28, 0.28, 0.24), (0.98, -0.25, 0.12), "wood2", bevel=0.03, rot=(0, 0, 0.4)), box((0.285, 0.05, 0.245), (0.98, -0.25, 0.12), "gold", bevel=0, rot=(0, 0, 0.4))]
@prop
def safe():  # drifts along outside and is hauled in through the hatch
    return [box((0.95, 0.75, 0.95), (0, 0, 0.62), "sea", bevel=0.09), box((0.78, 0.06, 0.78), (0, -0.38, 0.62), "steel", bevel=0.05), cyl(0.12, 0.08, (0.12, -0.43, 0.68), "brass", "brass", rot=(P2, 0, 0), sides=20), torus(0.16, 0.022, (-0.18, -0.45, 0.58), "brass", "brass", rot=(P2, 0, 0)), box((0.3, 0.03, 0.03), (-0.18, -0.45, 0.58), "brass", "brass", bevel=0), box((0.03, 0.03, 0.3), (-0.18, -0.45, 0.58), "brass", "brass", bevel=0)] + \
           [ball(0.07, (x, y, 0.12), "brass", "brass", sub=2) for x in (-0.36, 0.36) for y in (-0.26, 0.26)] + [tube([(0.3, 0, 1.1), (0.34, -0.05, 1.3), (0.2, 0.05, 1.55), (0.3, 0, 1.75)], 0.03, "green"), ball(0.08, (-0.3, -0.36, 0.95), "coral", sub=2, scale=(1, 0.6, 1)), ball(0.06, (-0.18, -0.38, 0.98), "pink", sub=2, scale=(1, 0.6, 1))]
@prop
def suitcase():  # the stowaway: a suitcase with feet and a guilty look
    return [box((0.62, 0.26, 0.44), (0, 0, 0.36), "rust", bevel=0.06), box((0.64, 0.275, 0.05), (0, 0, 0.4), "wood3", bevel=0.01)] + [box((0.06, 0.28, 0.46), (x, 0, 0.36), "sand", bevel=0.015) for x in (-0.2, 0.2)] + [tube([(-0.1, 0, 0.57), (-0.08, 0, 0.66), (0.08, 0, 0.66), (0.1, 0, 0.57)], 0.022, "ink")] + eyes(0.1, -0.13, 0.47, 0.055) + \
           [box((0.12, 0.22, 0.08), (sx * 0.17, -0.05, 0.04), "coral", bevel=0.03) for sx in (1, -1)] + [cyl(0.03, 0.12, (sx * 0.17, 0, 0.12), "cream", sides=8) for sx in (1, -1)] + [box((0.13, 0.02, 0.09), (0.2, -0.14, 0.27), "cream", bevel=0, rot=(0, 0.2, 0)), box((0.1, 0.02, 0.07), (-0.24, -0.14, 0.26), "gold", bevel=0, rot=(0, -0.3, 0))]
@prop
def moray_guest():  # Frau Muräne on a visit: fur collar, spectacles, handbag
    o = [lathe([(0.42, 0), (0.36, 0.25), (0.22, 0.75), (0.26, 0.95)], color="velvet", sides=18), torus(0.4, 0.05, (0, 0, 0.06), "gold", "brass", seg=22, sides=8)] + tube([(0, 0.05, 0.9), (0, 0.06, 1.25), (0.02, -0.04, 1.58)], 0.17, "green", sides=14)
    o += [ball(0.13, (math.cos(a) * 0.24, math.sin(a) * 0.2, 0.98), "cream", sub=2) for a in (i * math.pi / 5 for i in range(10))]
    o += [ball(0.23, (0.02, -0.16, 1.7), "green", sub=3, scale=(0.95, 1.35, 0.9)), ball(0.13, (0.02, -0.46, 1.63), "green", sub=2, scale=(1.1, 1.2, 0.6)), box((0.2, 0.05, 0.02), (0.02, -0.6, 1.61), "ink", bevel=0.005)]
    o += [ball(0.05, (0.02 + sx * 0.13, -0.39, 1.8), "white", sub=2) for sx in (1, -1)] + [ball(0.024, (0.02 + sx * 0.13, -0.43, 1.8), "ink", sub=1) for sx in (1, -1)] + [torus(0.075, 0.013, (0.02 + sx * 0.13, -0.44, 1.8), "gold", "brass", rot=(P2, 0, 0), seg=16, sides=5) for sx in (1, -1)]
    return o + [lathe([(0.3, 0), (0.28, 0.03), (0.14, 0.05), (0.12, 0.18), (0.0, 0.2)], (0.02, -0.06, 1.87), "ink", sides=18), ball(0.06, (0.14, -0.1, 1.98), "coral", sub=2), box((0.3, 0.14, 0.22), (0.42, -0.12, 0.62), "gold", bevel=0.04), torus(0.1, 0.018, (0.42, -0.12, 0.76), "brass", "brass", rot=(P2, 0, 0), arc=math.pi), ball(0.1, (0.36, -0.06, 0.84), "green", sub=2)]
@prop
def lift_cabin():  # 2.4 m wide, 2.5 m deep, open towards the front (−Y); walls, ceiling lamp, button board
    o = [box((2.4, 2.5, 0.05), (0, 0, 0.026), "velvet", bevel=0), box((2.4, 2.5, 0.1), (0, 0, 2.85), "wood3", bevel=0.02), box((2.4, 0.08, 2.8), (0, 1.21, 1.4), "wood2", bevel=0.01)] + [box((0.08, 2.5, 2.8), (sx * 1.16, 0, 1.4), "wood2", bevel=0.01) for sx in (1, -1)]
    o += [box((1.6, 0.03, 1.2), (0, 1.16, 1.75), "steel", "glass", bevel=0.01), box((1.7, 0.04, 0.06), (0, 1.15, 2.38), "brass", "brass", bevel=0.01), box((1.7, 0.04, 0.06), (0, 1.15, 1.12), "brass", "brass", bevel=0.01)] + [tube([(sx * 1.05, -0.9, 0.95), (sx * 1.05, 0.95, 0.95)], 0.03, "brass", "brass") for sx in (1, -1)]
    o += [cyl(0.34, 0.08, (0, 0, 2.77), "brass", "brass", sides=24), cyl(0.26, 0.06, (0, 0, 2.73), "glow", "glow", sides=24)]
    o += [box((0.04, 0.3, 0.6), (1.1, -0.55, 1.45), "brass", "brass", bevel=0.015)] + [cyl(0.055, 0.05, (1.07, -0.55, 1.27 + i * 0.18), c, "glow" if i == 2 else "matte", rot=(0, P2, 0), sides=14) for i, c in enumerate(("coral", "gold", "sea"))]
    # frame around the opening with a dial above
    o += [box((0.2, 0.16, 2.95), (sx * 1.2, -1.22, 1.48), "brass", "brass", bevel=0.03) for sx in (1, -1)] + [box((2.6, 0.16, 0.42), (0, -1.22, 2.82), "wood3", bevel=0.04), cyl(0.17, 0.06, (0, -1.31, 2.82), "cream", rot=(P2, 0, 0), sides=24), torus(0.17, 0.02, (0, -1.33, 2.82), "brass", "brass", rot=(P2, 0, 0))]
    return o
@prop
def lift_needle():
    return [box((0.02, 0.02, 0.14), (0, 0, 0.06), "coral", bevel=0), ball(0.022, (0, 0, 0), "ink", sub=1)]
@prop
def lift_door():  # one leaf, 1.1 m wide, origin at its middle
    return [box((1.12, 0.06, 2.6), (0, 0, 1.31), "sea", bevel=0.015), box((0.86, 0.03, 0.95), (0, -0.03, 1.9), "brass", "brass", bevel=0.02), box((0.78, 0.03, 0.87), (0, -0.04, 1.9), "night", bevel=0.01), box((0.86, 0.03, 0.8), (0, -0.03, 0.72), "brass", "brass", bevel=0.02), box((0.78, 0.03, 0.72), (0, -0.04, 0.72), "sea", bevel=0.01)] + \
           [ball(0.09, (0, -0.04, 1.9), "gold", "brass", scale=(1, 0.4, 1)), [box((0.03, 0.02, 0.3), (math.sin(a) * 0.22, -0.055, 1.9 + math.cos(a) * 0.22), "gold", "brass", bevel=0, rot=(0, a, 0)) for a in (i * math.pi / 4 for i in range(8))]]
@prop
def lift_call():  # button beside the doors
    return [box((0.16, 0.05, 0.28), (0, 0, 1.3), "brass", "brass", bevel=0.015), cyl(0.045, 0.05, (0, -0.03, 1.3), "glow", "glow", rot=(P2, 0, 0), sides=16)]
@prop
def secret_chest():  # what the hidden chamber keeps
    return [box((0.9, 0.55, 0.42), (0, 0, 0.24), "wood3", bevel=0.05), box((0.94, 0.6, 0.06), (0, 0, 0.44), "gold", "brass", bevel=0.02), [box((0.07, 0.58, 0.44), (x, 0, 0.24), "gold", "brass", bevel=0.015) for x in (-0.3, 0.3)], [ball(R.uniform(0.05, 0.09), (R.uniform(-0.34, 0.34), R.uniform(-0.17, 0.17), 0.5), c, "brass" if c == "gold" else "matte", sub=1) for c in ("gold", "gold", "coral", "gold", "sea", "gold", "gold", "pink", "gold", "gold")], box((0.9, 0.12, 0.42), (0, 0.32, 0.68), "wood3", bevel=0.05, rot=(-0.3, 0, 0))]
@prop
def hammock():
    return [tube([(-1.1, 0, 1.25), (-0.6, 0, 0.75), (0, 0, 0.58), (0.6, 0, 0.75), (1.1, 0, 1.25)], 0.05, "rope"), box((1.3, 0.62, 0.06), (0, 0, 0.62), "coral", bevel=0.03), box((0.36, 0.5, 0.12), (-0.5, 0, 0.72), "cream", bevel=0.05, rot=(0, 0.25, 0))] + [cyl(0.05, 1.5, (sx * 1.15, 0, 0.75), "wood2", sides=10) for sx in (1, -1)]

for name, fn in P.items(): join(name, fn())
done("ship", {"*": 5200})
