"""The 25 things from the shop and the crate. Real objects in the room: 25–60 cm, origin on the floor, front −Y."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset()
P2 = math.pi / 2
P = {}
def item(fn):
    P["i_" + fn.__name__] = fn
    return fn
def eyes(x, y, z, r):
    return [ball(r, (sx * x, y, z), "white", sub=2) for sx in (1, -1)] + [ball(r * 0.5, (sx * x, y - r * 0.72, z), "ink", sub=1) for sx in (1, -1)]

@item
def grate():
    return [tube([(-0.2, 0, 0.16), (0.16, 0, 0.16)], 0.018, "cream"), ball(0.075, (0.2, 0, 0.17), "cream", scale=(1.2, 0.6, 1)), ball(0.02, (0.22, -0.045, 0.19), "ink", sub=1)] + [tube([(x, 0, 0.16), (x - 0.05, 0, 0.16 + s * h)], 0.012, "cream", sides=6) for x, h in ((0.09, 0.12), (0.02, 0.13), (-0.05, 0.11), (-0.12, 0.08)) for s in (1, -1)] + [box((0.03, 0.02, 0.16), (-0.22, 0, 0.16), "cream", bevel=0.008), ball(0.04, (0.05, 0, 0.3), "gold", "glow", sub=1)]
@item
def pump():
    return [box((0.36, 0.2, 0.05), (0, 0, 0.03), "ink", bevel=0.02), cyl(0.09, 0.3, (0, 0, 0.2), "coral", sides=14), cyl(0.015, 0.14, (0, 0, 0.4), "steel", sides=8), cyl(0.02, 0.26, (0, 0, 0.47), "wood", rot=(0, P2, 0), sides=8), tube([(0.08, 0, 0.1), (0.2, 0, 0.12), (0.22, -0.1, 0.05)], 0.022, "ink")]
@item
def police():
    return [box((0.26, 0.05, 0.36), (0, 0, 0.19), "cream", bevel=0.012), box((0.27, 0.052, 0.07), (0, 0, 0.33), "sea", bevel=0.01), [box((0.17, 0.056, 0.012), (0, 0, 0.27 - i * 0.04), "ink", bevel=0) for i in range(4)], cyl(0.045, 0.02, (0.07, -0.03, 0.08), "coral", rot=(P2, 0, 0), sides=14), torus(0.06, 0.016, (-0.06, -0.03, 0.1), "gold", "brass", rot=(P2, 0, 0), seg=14, sides=5)]
@item
def hook():
    return [cyl(0.03, 0.2, (0, 0, 0.42), "brass", "brass"), torus(0.035, 0.012, (0, 0, 0.54), "brass", "brass", rot=(P2, 0, 0), seg=12, sides=5)] + [torus(0.1, 0.026, (sx * 0.1, 0, 0.2), "steel", rot=(P2, math.pi, 0), arc=math.pi, seg=12) for sx in (1, -1)] + [tube([(0, 0, 0.36), (0, 0, 0.2)], 0.026, "steel")] + [lathe([(0.035, 0), (0.0, 0.09)], (sx * 0.2, 0, 0.2), "steel", sides=8) for sx in (1, -1)]
@item
def lock():
    return [box((0.3, 0.14, 0.24), (0, 0, 0.13), "gold", "brass", bevel=0.04), torus(0.1, 0.03, (0, 0, 0.26), "steel", rot=(P2, 0, 0), arc=math.pi, seg=14), cyl(0.035, 0.03, (0, -0.075, 0.15), "ink", rot=(P2, 0, 0), sides=12), box((0.025, 0.03, 0.08), (0, -0.075, 0.1), "ink", bevel=0.004)]
@item
def whistle():
    return [cyl(0.09, 0.09, (0.05, 0, 0.11), "coral", rot=(P2, 0, 0), sides=18), box((0.2, 0.09, 0.06), (-0.08, 0, 0.17), "coral", bevel=0.015), box((0.05, 0.05, 0.03), (0.0, 0, 0.205), "ink", bevel=0), ball(0.03, (0.05, -0.03, 0.11), "cream"), torus(0.03, 0.01, (0.15, 0, 0.15), "brass", "brass", rot=(P2, 0, 0), seg=10, sides=5)]
@item
def megaphone():
    return [lathe([(0.05, 0), (0.08, 0.12), (0.19, 0.36), (0.2, 0.38), (0.17, 0.35)], (0, 0.2, 0.22), "cream", sides=18, rot=(P2, 0, 0)), torus(0.195, 0.02, (0, -0.17, 0.22), "coral", rot=(P2, 0, 0), seg=22, sides=6), box((0.05, 0.06, 0.18), (0, 0.06, 0.1), "ink", bevel=0.02), cyl(0.06, 0.05, (0, 0.22, 0.22), "coral", rot=(P2, 0, 0))]
@item
def glove():
    return [ball(0.12, (0, 0, 0.24), "sea", scale=(1, 0.7, 1.1)), cyl(0.09, 0.14, (0, 0, 0.08), "sea", sides=14), torus(0.09, 0.02, (0, 0, 0.03), "brass", "brass")] + [ball(0.04, (-0.09 + i * 0.06, 0, 0.36 + (0.03 if 0 < i < 3 else 0)), "sea", scale=(0.8, 0.8, 1.6)) for i in range(4)] + [ball(0.04, (0.14, 0, 0.24), "sea", scale=(1.4, 0.8, 0.9))] + [torus(0.026, 0.01, (x, -0.085, z), "cream", rot=(P2, 0, 0), seg=10, sides=5) for x, z in ((-0.05, 0.27), (0.05, 0.27), (0, 0.19))]
@item
def boots():
    return [b for sx in (1, -1) for b in (box((0.13, 0.26, 0.1), (sx * 0.09, -0.02, 0.08), "steel", bevel=0.035), box((0.15, 0.29, 0.04), (sx * 0.09, -0.02, 0.025), "ink", bevel=0.01), cyl(0.06, 0.17, (sx * 0.09, 0.05, 0.2), "steel", sides=12), torus(0.062, 0.014, (sx * 0.09, 0.05, 0.27), "brass", "brass", seg=12, sides=5))]
@item
def bell():
    return [lathe([(0.2, 0), (0.2, 0.12), (0.17, 0.26), (0.08, 0.35), (0.03, 0.37)], (0, 0, 0.02), "gold", "brass", sides=20), torus(0.2, 0.018, (0, 0, 0.04), "ink", seg=20, sides=5), torus(0.05, 0.016, (0, 0, 0.42), "brass", "brass", rot=(P2, 0, 0), seg=12, sides=5), cyl(0.07, 0.03, (0, -0.17, 0.17), "sea", "glow", rot=(P2, 0, 0), sides=14)]
@item
def bubble():
    return [cyl(0.045, 0.24, (0, 0, 0.13), "pink", sides=12), cyl(0.05, 0.05, (0, 0, 0.27), "cream", sides=12), tube([(0, 0, 0.3), (0, 0, 0.36)], 0.01, "ink"), torus(0.06, 0.012, (0, 0, 0.42), "ink", rot=(P2, 0, 0), seg=16, sides=5), ball(0.055, (0.02, -0.04, 0.44), "white", "glass", sub=2), ball(0.035, (0.12, 0, 0.5), "white", "glass", sub=2)]
@item
def hat():
    return [cyl(0.15, 0.11, (0, 0, 0.12), "cream", sides=18), cyl(0.2, 0.03, (0, -0.03, 0.05), "ink", sides=20), torus(0.153, 0.02, (0, 0, 0.08), "coral"), ball(0.035, (0, -0.15, 0.13), "gold", "brass", sub=1), box((0.05, 0.01, 0.07), (0.09, -0.15, 0.03), "white", bevel=0, rot=(0, 0.3, 0))]
@item
def tooth():
    return [lathe([(0.13, 0), (0.11, 0.1), (0.05, 0.24), (0.0, 0.36)], (0, 0, 0.03), "white", sides=10), box((0.28, 0.1, 0.07), (0, 0, 0.05), "rust", bevel=0.03), torus(0.13, 0.012, (0, 0, 0.09), "rope", seg=16, sides=5)]
@item
def oyster():
    return [ball(0.2, (0, 0, 0.08), "gold", "brass", scale=(1.1, 0.9, 0.35)), ball(0.2, (0, 0.1, 0.24), "gold", "brass", scale=(1.1, 0.3, 0.9), rot=(-0.4, 0, 0)), ball(0.075, (0, -0.03, 0.17), "white", "glow", sub=3)]
@item
def crate():
    return [box((0.44, 0.44, 0.4), (0, 0, 0.21), "wood3", bevel=0.03)] + [box((0.47, 0.47, 0.06), (0, 0, z), "wood2", bevel=0.015) for z in (0.05, 0.38)] + [box((0.2, 0.02, 0.2), (0, -0.225, 0.21), "coral", bevel=0.01), box((0.05, 0.03, 0.12), (0, -0.23, 0.22), "cream", bevel=0.005), ball(0.05, (-0.2, -0.16, 0.4), "green", scale=(1.6, 1, 0.4))]
@item
def eel():
    o = []
    pts = [(math.cos(a) * (0.17 - i * 0.004), math.sin(a) * (0.17 - i * 0.004), 0.06 + i * 0.012) for i, a in enumerate(k * 0.5 for k in range(15))]
    o += tube(pts, 0.045, "gold", sides=8) + [ball(0.07, (pts[-1][0], pts[-1][1] - 0.02, pts[-1][2] + 0.07), "gold", scale=(1, 1.3, 0.9))]
    h = pts[-1]
    return o + [ball(0.02, (h[0] + sx * 0.04, h[1] - 0.08, h[2] + 0.1), "white", sub=1) for sx in (1, -1)] + [box((0.03, 0.02, 0.12), (0.02 + i * 0.09, 0, 0.34 + i * 0.03), "glow", "glow", bevel=0.004, rot=(0, 0.6 - i, 0)) for i in range(2)]
@item
def fizz():
    return [lathe([(0.085, 0), (0.1, 0.05), (0.1, 0.22), (0.045, 0.31), (0.045, 0.38)], (0, 0, 0), "pink", sides=14), cyl(0.05, 0.03, (0, 0, 0.395), "gold", "brass", sides=12), box((0.15, 0.15, 0.09), (0, 0, 0.14), "cream", bevel=0.04)] + [ball(0.018, (0.03 * math.cos(i * 2), -0.1, 0.1 + i * 0.03), "white", "glow", sub=1) for i in range(4)]
@item
def harpoon():
    return [tube([(0, 0.32, 0.1), (0, -0.3, 0.1)], 0.028, "wood"), box((0.05, 0.16, 0.12), (0, 0.18, 0.07), "wood2", bevel=0.02), tube([(0, -0.3, 0.1), (0, -0.44, 0.1)], 0.012, "steel"), torus(0.07, 0.022, (0, -0.5, 0.1), "coral", "matte", rot=(P2 * 0, 0, 0), arc=4.7, seg=14), torus(0.07, 0.014, (0, 0.02, 0.15), "brass", "brass", rot=(0, P2, 0)), ball(0.05, (0, 0.33, 0.1), "brass", "brass")]
@item
def camera():
    return [box((0.3, 0.17, 0.22), (0, 0, 0.14), "gold", bevel=0.045), cyl(0.075, 0.12, (0, -0.12, 0.14), "ink", rot=(P2, 0, 0), sides=18), cyl(0.055, 0.02, (0, -0.185, 0.14), "sea", "glow", rot=(P2, 0, 0), sides=18), box((0.09, 0.07, 0.06), (0.09, -0.02, 0.28), "white", "glow", bevel=0.015), cyl(0.025, 0.03, (-0.09, 0, 0.27), "coral", sides=10), torus(0.06, 0.014, (0.18, 0, 0.14), "ink", rot=(P2, 0, 0), seg=12, sides=5)]
@item
def mic():
    return [cyl(0.12, 0.03, (0, 0, 0.02), "ink", sides=18), tube([(0, 0, 0.03), (0, 0, 0.3)], 0.022, "brass", "brass"), ball(0.09, (0, 0, 0.38), "steel", sub=3, scale=(1, 0.8, 1.15)), torus(0.092, 0.016, (0, 0, 0.38), "brass", "brass", seg=18, sides=5), box((0.012, 0.15, 0.17), (0.035, 0, 0.38), "ink", bevel=0), box((0.012, 0.15, 0.17), (-0.035, 0, 0.38), "ink", bevel=0)]
@item
def hourglass():
    return [cyl(0.17, 0.05, (0, 0, 0.03), "wood", sides=18), cyl(0.17, 0.05, (0, 0, 0.55), "wood", sides=18), lathe([(0.13, 0), (0.12, 0.1), (0.025, 0.24), (0.12, 0.38), (0.13, 0.48)], (0, 0, 0.05), "glass", "glass", sides=16), lathe([(0.11, 0), (0.06, 0.07), (0.0, 0.12)], (0, 0, 0.06), "sand", sides=14), lathe([(0.015, 0), (0.08, 0.1)], (0, 0, 0.3), "sand", sides=14)] + [cyl(0.016, 0.5, (math.cos(a) * 0.145, math.sin(a) * 0.145, 0.29), "brass", "brass", sides=8) for a in (0.5, 2.6, 4.7)]
@item
def figure():
    return [box((0.24, 0.24, 0.1), (0, 0, 0.05), "wood2", bevel=0.03), lathe([(0.1, 0), (0.13, 0.12), (0.09, 0.26), (0.05, 0.32)], (0, 0, 0.1), "gold", sides=14), ball(0.085, (0, -0.01, 0.5), "wood3", sub=2), ball(0.095, (0, 0.03, 0.52), "coral", sub=2), tube([(0.09, 0, 0.36), (0.19, -0.1, 0.44), (0.2, -0.16, 0.56)], 0.026, "wood3"), tube([(-0.09, 0, 0.36), (-0.19, -0.1, 0.44), (-0.2, -0.16, 0.56)], 0.026, "wood3"), torus(0.07, 0.016, (0, -0.01, 0.6), "gold", "glow", seg=16, sides=5)] + [ball(0.013, (sx * 0.03, -0.09, 0.51), "ink", sub=1) for sx in (1, -1)]
@item
def paddle():
    return [tube([(0, 0.36, 0.06), (0, -0.14, 0.06)], 0.024, "wood3"), box((0.2, 0.4, 0.035), (0, -0.32, 0.06), "coral", bevel=0.014), box((0.04, 0.38, 0.045), (0, -0.31, 0.06), "cream", bevel=0.01), cyl(0.03, 0.12, (0, 0.38, 0.06), "wood", rot=(0, P2, 0), sides=8)]
@item
def jelly():
    return [ball(0.14, (0, 0, 0.32), "pink", "glow", sub=3, scale=(1, 1, 0.8)), torus(0.125, 0.026, (0, 0, 0.27), "cream", seg=16, sides=6)] + [tube([(math.cos(a) * 0.08, math.sin(a) * 0.08, 0.27), (math.cos(a) * 0.12, math.sin(a) * 0.12, 0.15), (math.cos(a) * 0.07, math.sin(a) * 0.07, 0.03)], 0.014, "pink", sides=5) for a in (i * math.pi / 3 for i in range(6))] + eyes(0.05, -0.11, 0.33, 0.03)
@item
def rat():
    return [ball(0.12, (0, 0.04, 0.12), "steel", sub=3, scale=(0.9, 1.4, 0.95)), ball(0.08, (0, -0.13, 0.16), "steel", sub=2, scale=(0.9, 1.2, 0.9)), ball(0.022, (0, -0.23, 0.15), "coral", sub=1), tube([(0, 0.2, 0.08), (0.08, 0.3, 0.05), (0.02, 0.4, 0.08)], 0.012, "pink", sides=5), cyl(0.05, 0.05, (0, -0.11, 0.26), "ink", sides=12), cyl(0.075, 0.012, (0, -0.11, 0.235), "ink", sides=14)] + [ball(0.04, (sx * 0.065, -0.08, 0.23), "pink", scale=(1, 0.4, 1)) for sx in (1, -1)] + [ball(0.014, (sx * 0.035, -0.2, 0.19), "white", sub=1) for sx in (1, -1)] + [ball(0.03, (sx * 0.07, y, 0.03), "pink", sub=1) for sx in (1, -1) for y in (-0.08, 0.12)]

for name, fn in P.items(): join(name, fn())
# a stamp-sized parcel for upgrades on the shelf
for i, (n, c) in enumerate((("amp", "gold"), ("hubris", "coral"), ("insure", "sea"), ("lucky", "green"))):
    join("i_" + n, box((0.3, 0.08, 0.36), (0, 0, 0.2), c, bevel=0.03), box((0.34, 0.06, 0.4), (0, 0.01, 0.2), "brass", "brass", bevel=0.02),
         {"amp": lambda: [torus(0.05 + k * 0.035, 0.012, (0, -0.05, 0.2), "cream", rot=(P2, 0, 0), seg=16, sides=5) for k in range(3)], "hubris": lambda: [box((0.05, 0.03, 0.2), (0, -0.05, 0.17), "cream", bevel=0.01), lathe([(0.09, 0), (0.0, 0.1)], (0, -0.05, 0.25), "cream", sides=4)],
          "insure": lambda: [torus(0.09, 0.03, (0, -0.05, 0.2), "cream", rot=(P2, 0, 0), seg=18, sides=6)], "lucky": lambda: [ball(0.05, (math.cos(a) * 0.055, -0.05, 0.21 + math.sin(a) * 0.055), "cream", scale=(1, 0.4, 1)) for a in (0.785, 2.356, 3.927, 5.498)]}[n]())
print("ITEM COUNT", len(P))
done("items", {"*": 2600})
