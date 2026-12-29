"""All loose furniture and decoration (55+ props) and the four animals. One named object each."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset()
R = random.Random(7)
P2 = math.pi / 2
P = {}
def prop(fn):
    P[fn.__name__] = fn
    return fn

def legs(w, d, h, r=0.06, color="wood2"):
    return [cyl(r, h, (sx * w, sy * d, h / 2), color, sides=8) for sx in (1, -1) for sy in (1, -1)]

@prop
def barrel():
    return [lathe([(0.3, 0), (0.39, 0.25), (0.41, 0.48), (0.39, 0.72), (0.3, 0.96)], color="wood", sides=14)] + [torus(r, 0.025, (0, 0, z), "ink", seg=18, sides=6) for r, z in ((0.355, 0.14), (0.395, 0.7))] + [cyl(0.27, 0.03, (0, 0, 0.965), "wood3")]
@prop
def crate():
    return [box((0.8, 0.8, 0.75), (0, 0, 0.375), "wood3", bevel=0.07)] + [box((0.84, 0.84, 0.1), (0, 0, z), "wood2", bevel=0.03) for z in (0.08, 0.68)] + [box((0.1, 0.83, 0.62), (sx * 0.36, 0, 0.375), "wood", bevel=0.02) for sx in (1, -1)]
@prop
def bucket():
    return [lathe([(0.17, 0), (0.24, 0.38)], color="steel"), torus(0.235, 0.025, (0, 0, 0.38), "brass", "brass"), torus(0.2, 0.014, (0, 0, 0.38), "ink", rot=(P2, 0, 0), arc=math.pi, seg=12)]
@prop
def bottle():
    return [lathe([(0.09, 0), (0.11, 0.05), (0.11, 0.24), (0.04, 0.34), (0.04, 0.42)], color="green", sides=12), cyl(0.047, 0.05, (0, 0, 0.44), "rope", sides=10), box((0.17, 0.17, 0.09), (0, 0, 0.14), "cream", bevel=0.04)]
@prop
def ball_():
    return [ball(0.3, (0, 0, 0.3), "coral", sub=3), torus(0.302, 0.025, (0, 0, 0.3), "cream", seg=28, sides=6), torus(0.302, 0.025, (0, 0, 0.3), "cream", seg=28, sides=6, rot=(P2, 0, 0))]
@prop
def pipe_rack():
    o = []
    for z, c in ((0.5, "brass"), (1.1, "rust"), (1.7, "steel")):
        o += tube([(-1.6, 0, z), (1.0, 0, z), (1.4, 0, z + 0.35), (1.4, 0, 2.6)], 0.13, c, "brass" if c == "brass" else "matte", sides=10)
        o += [torus(0.15, 0.035, (x, 0, z), "ink", rot=(0, P2, 0), seg=14, sides=6) for x in (-1.1, 0.3)]
    return o + [box((0.16, 0.2, 2.2), (x, 0.12, 1.1), "ink", bevel=0.04) for x in (-1.45, 0.8)]
@prop
def boiler_tank():
    return [cyl(0.85, 2.2, (0, 0, 1.35), "rust", sides=20, bevel=0.3)] + [torus(0.86, 0.05, (0, 0, z), "brass", "brass", seg=28, sides=6) for z in (0.6, 1.3, 2.05)] + legs(0.5, 0.5, 0.4, 0.12, "ink") + [torus(0.28, 0.06, (0, -0.86, 1.1), "ink", rot=(P2, 0, 0)), ball(0.22, (0, -0.78, 1.1), "redglow", "glow", scale=(1, 0.5, 1)), cyl(0.2, 0.7, (0, 0, 2.7), "ink", sides=12)] + [ball(0.035, (0.86 * math.cos(a), 0.86 * math.sin(a), 1.75), "brass", "brass", sub=1) for a in (i * math.pi / 6 for i in range(12))]
@prop
def coal_pile():
    return [ball(R.uniform(0.12, 0.26), (R.uniform(-0.6, 0.6), R.uniform(-0.45, 0.45), R.uniform(0.05, 0.3)), "ink", sub=1, rot=(R.random() * 3, R.random() * 3, 0)) for _ in range(34)] + [box((0.1, 0.1, 1.1), (0.55, 0, 0.6), "wood", rot=(0, 0.5, 0)), box((0.3, 0.05, 0.34), (0.28, 0, 0.15), "steel", rot=(0, 0.5, 0))]
@prop
def valve_wheel():
    return [torus(0.42, 0.06, (0, 0, 1.3), "coral", rot=(P2, 0, 0), seg=24)] + [box((0.8, 0.07, 0.07), (0, 0, 1.3), "coral", rot=(0, a, 0)) for a in (0, 1.05, 2.09)] + [ball(0.1, (0, -0.02, 1.3), "brass", "brass"), cyl(0.09, 1.3, (0, 0.14, 0.65), "steel")]
@prop
def lamp_red():
    return [cyl(0.03, 0.5, (0, 0, 3.0), "ink", sides=6), lathe([(0.34, 2.55), (0.3, 2.68), (0.08, 2.76)], color="ink"), ball(0.16, (0, 0, 2.55), "redglow", "glow"), torus(0.17, 0.018, (0, 0, 2.52), "brass", "brass"), torus(0.17, 0.018, (0, 0, 2.55), "brass", "brass", rot=(P2, 0, 0))]
@prop
def lamp_warm():
    return [cyl(0.03, 0.5, (0, 0, 3.0), "brass", "brass", sides=6), lathe([(0.45, 2.55), (0.36, 2.72), (0.1, 2.8)], color="brass", mat="brass"), ball(0.2, (0, 0, 2.55), "glow", "glow", scale=(1, 1, 0.7)), torus(0.45, 0.03, (0, 0, 2.55), "brass", "brass", seg=24, sides=6)]
@prop
def net_pile():
    o = [ball(0.45, (0, 0, 0.08), "rope", scale=(1.3, 1, 0.35))]
    for i in range(5):
        o.append(torus(0.25 + i * 0.07, 0.022, (R.uniform(-0.1, 0.1), R.uniform(-0.1, 0.1), 0.2 - i * 0.02), "wood2", rot=(R.uniform(-0.3, 0.3), R.uniform(-0.3, 0.3), 0), seg=16, sides=5))
    return o + [ball(0.11, (x, y, 0.24), c) for x, y, c in ((0.35, -0.2, "coral"), (-0.4, 0.15, "brass"), (0.05, 0.3, "cream"))]
@prop
def anchor():
    return [box((0.14, 0.14, 1.3), (0, 0, 0.85), "ink", bevel=0.05), box((0.7, 0.12, 0.12), (0, 0, 1.3), "ink", bevel=0.04), torus(0.16, 0.05, (0, 0, 1.66), "ink", rot=(P2, 0, 0)), torus(0.48, 0.08, (0, 0, 0.62), "ink", rot=(P2, math.pi, 0), arc=math.pi, seg=16)] + [lathe([(0.14, 0), (0.0, 0.24)], (sx * 0.48, 0, 0.55), "ink", sides=8) for sx in (1, -1)]
@prop
def rope_coil():
    return [torus(0.36 - i * 0.012, 0.06, (0, 0, 0.06 + i * 0.09), "rope", seg=22) for i in range(4)] + tube([(0.34, 0, 0.36), (0.55, 0.1, 0.1), (0.75, -0.05, 0.06)], 0.055, "rope")
@prop
def sea_chest():
    return [box((1.0, 0.6, 0.45), (0, 0, 0.25), "wood", bevel=0.07), cyl(0.3, 1.0, (0, 0, 0.47), "wood2", sides=16, rot=(0, P2, 0))] + [box((0.08, 0.66, 0.5), (x, 0, 0.27), "brass", "brass", bevel=0.025) for x in (-0.38, 0.38)] + [torus(0.31, 0.04, (x, 0, 0.47), "brass", "brass", rot=(0, P2, 0)) for x in (-0.38, 0.38)] + [box((0.16, 0.07, 0.18), (0, -0.31, 0.45), "brass", "brass")]
@prop
def pump():
    return [box((1.3, 0.8, 0.2), (0, 0, 0.1), "ink", bevel=0.06), cyl(0.36, 0.9, (-0.2, 0, 0.62), "sea", sides=18, bevel=0.1, rot=(0, P2, 0)), torus(0.3, 0.07, (0.45, 0, 0.62), "brass", "brass", rot=(0, P2, 0))] + [box((0.5, 0.06, 0.06), (0.45, 0, 0.62), "brass", "brass", rot=(a, 0, 0)) for a in (0, P2)] + tube([(-0.5, 0, 0.8), (-0.5, 0, 1.5), (0.2, 0, 1.5)], 0.11, "rust") + [ball(0.16, (-0.1, -0.33, 0.95), "cream", scale=(1, 0.4, 1)), torus(0.16, 0.03, (-0.1, -0.35, 0.95), "brass", "brass", rot=(P2, 0, 0))]
@prop
def gauge_panel():
    o = [box((1.6, 0.14, 1.1), (0, 0, 1.55), "night", bevel=0.05), box((0.14, 0.12, 1.1), (-0.6, 0, 0.55), "ink"), box((0.14, 0.12, 1.1), (0.6, 0, 0.55), "ink")]
    for i, (x, z, r) in enumerate(((-0.45, 1.75, 0.24), (0.15, 1.8, 0.18), (0.55, 1.7, 0.16), (-0.2, 1.25, 0.15), (0.3, 1.28, 0.2))):
        o += [cyl(r, 0.06, (x, -0.08, z), "cream", rot=(P2, 0, 0), sides=18), torus(r, 0.03, (x, -0.1, z), "brass", "brass", rot=(P2, 0, 0)), box((0.02, 0.02, r * 0.8), (x + 0.03, -0.13, z + r * 0.25), "coral", bevel=0.005, rot=(0, 0.6 - i * 0.35, 0))]
    return o
@prop
def toolbox():
    return [box((0.8, 0.4, 0.34), (0, 0, 0.17), "coral", bevel=0.07), box((0.82, 0.42, 0.06), (0, 0, 0.34), "ink"), torus(0.2, 0.035, (0, 0, 0.36), "steel", rot=(P2, 0, 0), arc=math.pi, seg=12), box((0.12, 0.05, 0.1), (0, -0.21, 0.26), "brass", "brass")]
@prop
def mop():
    return [cyl(0.035, 1.5, (0, 0, 0.85), "wood3", sides=8, rot=(0.12, 0, 0))] + [tube([(0, 0.08, 0.16), (math.cos(a) * 0.2, math.sin(a) * 0.2 + 0.08, 0.03)], 0.035, "cream", sides=6) for a in (i * 0.63 for i in range(10))] + [cyl(0.09, 0.09, (0, 0.085, 0.18), "brass", "brass")]
@prop
def bar_counter():
    return [box((3.6, 0.7, 1.0), (0, 0, 0.5), "wood2", bevel=0.08), box((3.9, 0.95, 0.12), (0, 0, 1.06), "wood3", bevel=0.05), tube([(-1.7, -0.5, 0.22), (1.7, -0.5, 0.22)], 0.05, "brass", "brass")] + [box((0.5, 0.06, 0.7), (x, -0.37, 0.52), "sea", bevel=0.03) for x in (-1.35, -0.45, 0.45, 1.35)] + [lathe([(0.07, 0), (0.08, 0.2), (0.03, 0.3), (0.03, 0.36)], (x, 0, 1.12), c, sides=10) for x, c in ((-1.3, "green"), (-1.05, "coral"), (1.2, "sea"), (1.45, "brass"))]
@prop
def stool():
    return [cyl(0.28, 0.14, (0, 0, 0.72), "velvet", sides=16, bevel=0.06), cyl(0.07, 0.66, (0, 0, 0.34), "brass", "brass"), cyl(0.24, 0.07, (0, 0, 0.035), "brass", "brass"), torus(0.17, 0.025, (0, 0, 0.3), "brass", "brass")]
@prop
def palm():
    o = [lathe([(0.3, 0), (0.42, 0.55), (0.46, 0.62)], color="coral"), ball(0.38, (0, 0, 0.6), "wood2", sub=3, scale=(1, 1, 0.22))]
    o += tube([(0, 0, 0.6), (0.06, 0, 1.2), (0.02, 0.03, 1.75), (0.12, 0.05, 2.2)], 0.09, "wood", sides=8)
    for i in range(7):
        a = i * 2 * math.pi / 7
        for k, (d, z, s) in enumerate(((0.3, 2.36, 0.2), (0.62, 2.3, 0.18), (0.88, 2.1, 0.13))):
            o.append(ball(s, (0.12 + math.cos(a) * d, 0.05 + math.sin(a) * d, z), "green", sub=2, scale=(1.5, 0.75, 0.28), rot=(0, 0.25 * k, a)))
    return o + [ball(0.11, (0.12 + x, 0.05 + y, 2.2), "wood2") for x, y in ((0.1, 0), (-0.06, 0.08), (-0.05, -0.09))]
@prop
def deck_chair():
    return [box((0.7, 0.09, 1.1), (0, 0.35, 0.7), "cream", rot=(-0.55, 0, 0), bevel=0.035), box((0.7, 0.75, 0.09), (0, -0.2, 0.42), "cream", bevel=0.035)] + [box((0.2, 0.095, 1.12), (0, 0.345, 0.7), "coral", rot=(-0.55, 0, 0), bevel=0.02), box((0.2, 0.76, 0.095), (0, -0.2, 0.422), "coral", bevel=0.02)] + [box((0.09, 1.3, 0.09), (sx * 0.4, 0.05, 0.3), "wood", rot=(a, 0, 0)) for sx in (1, -1) for a in (0.45, -0.45)]
@prop
def sofa():
    return [box((2.2, 0.9, 0.35), (0, 0, 0.32), "velvet", bevel=0.14), box((2.2, 0.3, 0.8), (0, 0.36, 0.78), "velvet", bevel=0.14)] + [box((0.3, 0.9, 0.4), (sx * 1.1, 0, 0.64), "velvet", bevel=0.14) for sx in (1, -1)] + [box((0.92, 0.66, 0.18), (sx * 0.48, -0.09, 0.56), "velvet", bevel=0.08) for sx in (1, -1)] + legs(1.0, 0.33, 0.16, 0.07, "brass")
@prop
def armchair():
    return [box((1.0, 0.85, 0.36), (0, 0, 0.32), "sea", bevel=0.15), box((1.0, 0.3, 0.95), (0, 0.33, 0.86), "sea", bevel=0.14)] + [box((0.28, 0.85, 0.44), (sx * 0.52, 0, 0.62), "sea", bevel=0.13) for sx in (1, -1)] + [box((0.72, 0.6, 0.18), (0, -0.08, 0.56), "night", bevel=0.08)] + legs(0.42, 0.32, 0.16, 0.06, "brass")
@prop
def side_table():
    return [cyl(0.42, 0.09, (0, 0, 0.62), "wood3", sides=20), cyl(0.07, 0.55, (0, 0, 0.32), "wood2"), lathe([(0.28, 0), (0.08, 0.1)], color="wood2"), lathe([(0.08, 0), (0.12, 0.08), (0.05, 0.14), (0.07, 0.24)], (0.1, 0.05, 0.665), "brass", "brass"), cyl(0.07, 0.11, (-0.16, -0.1, 0.72), "cream", sides=10)]
@prop
def globe():
    return [ball(0.42, (0, 0, 1.05), "sea", sub=3)] + [ball(R.uniform(0.07, 0.17), tuple(Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-0.8, 0.8))).normalized() * 0.37 + Vector((0, 0, 1.05))), "sand", scale=(1, 1, 0.7)) for _ in range(8)] + [torus(0.5, 0.035, (0, 0, 1.05), "brass", "brass", rot=(P2, 0.4, 0), seg=28), cyl(0.06, 0.55, (0, 0, 0.3), "wood2"), lathe([(0.34, 0), (0.1, 0.12)], color="wood2")]
@prop
def gramophone():
    return [box((0.6, 0.6, 0.62), (0, 0, 0.31), "wood2", bevel=0.07), box((0.56, 0.56, 0.16), (0, 0, 0.7), "wood", bevel=0.05), cyl(0.23, 0.03, (0, 0, 0.8), "ink", sides=20), cyl(0.07, 0.032, (0, 0, 0.81), "coral"), lathe([(0.04, 0), (0.07, 0.25), (0.16, 0.45), (0.36, 0.62)], (0.1, 0.12, 0.84), "brass", "brass", rot=(0.75, 0.2, 0))]
@prop
def rug():
    return [box((4.0, 2.8, 0.025), (0, 0, 0.012), "velvet", bevel=0.008), box((3.6, 2.4, 0.028), (0, 0, 0.014), "brass", bevel=0.008), box((3.4, 2.2, 0.031), (0, 0, 0.0155), "night", bevel=0.008), box((1.1, 1.1, 0.034), (0, 0, 0.017), "coral", rot=(0, 0, math.pi / 4), bevel=0.008), box((0.6, 0.6, 0.037), (0, 0, 0.0185), "cream", rot=(0, 0, math.pi / 4), bevel=0.008)]
@prop
def umbrella_stand():
    return [lathe([(0.2, 0), (0.17, 0.5), (0.22, 0.56)], color="brass", mat="brass")] + [o for x, c, t in ((-0.07, "coral", 0.14), (0.08, "sea", -0.12), (0.0, "cream", 0.05)) for o in (cyl(0.022, 0.9, (x, 0, 0.7), "wood2", sides=6, rot=(0, t, 0)), lathe([(0.02, 0), (0.09, 0.14), (0.02, 0.5)], (x * 1.6, 0, 0.55), c, sides=10, rot=(0, t, 0)), torus(0.06, 0.022, (x + t * 0.55 + 0.06, 0, 1.14), "wood2", rot=(P2, 0, 0), arc=math.pi, seg=8))]
@prop
def treasure_pile():
    return [ball(0.55, (0, 0, 0.02), "gold", "brass", scale=(1.2, 1, 0.42))] + [cyl(0.09, 0.028, (R.uniform(-0.75, 0.75), R.uniform(-0.55, 0.55), R.uniform(0.02, 0.26)), "gold", "brass", sides=12, bevel=0.008, rot=(R.uniform(-0.5, 0.5), R.uniform(-0.5, 0.5), 0)) for _ in range(30)] + [lathe([(0.1, 0), (0.03, 0.05), (0.03, 0.18), (0.13, 0.3), (0.14, 0.38)], (0.2, 0.05, 0.2), "brass", "brass"), torus(0.14, 0.025, (-0.3, -0.1, 0.3), "cream", rot=(0.3, 0.2, 0)), ball(0.07, (-0.05, -0.2, 0.3), "coral", "glass", sub=1)]
@prop
def ship_wheel():
    o = [torus(0.55, 0.08, (0, 0, 1.25), "wood", rot=(P2, 0, 0), seg=28), torus(0.18, 0.05, (0, 0, 1.25), "brass", "brass", rot=(P2, 0, 0)), ball(0.1, (0, -0.04, 1.25), "brass", "brass")]
    for i in range(8):
        a = i * math.pi / 4
        o += tube([(0, 0, 1.25), (math.cos(a) * 0.74, 0, 1.25 + math.sin(a) * 0.74)], 0.038, "wood3") + [ball(0.065, (math.cos(a) * 0.76, 0, 1.25 + math.sin(a) * 0.76), "wood2")]
    return o + [box((0.28, 0.3, 1.2), (0, 0.22, 0.6), "wood2", bevel=0.07), box((0.6, 0.55, 0.1), (0, 0.22, 0.05), "brass", "brass")]
@prop
def telescope():
    return [tube([(x, y, 0), (0, 0, 1.15)], 0.045, "wood2", sides=8) for x, y in ((0.45, 0.2), (-0.45, 0.2), (0, -0.45))] + [cyl(0.11, 0.9, (0, 0, 1.3), "brass", "brass", rot=(1.25, 0, 0), sides=14), cyl(0.14, 0.14, (0, -0.45, 1.445), "ink", rot=(1.25, 0, 0), sides=14), cyl(0.07, 0.24, (0, 0.52, 1.13), "ink", rot=(1.25, 0, 0))]
@prop
def lifebuoy():
    return [torus(0.42, 0.12, (0, 0, 1.6), "coral", rot=(P2, 0, 0), seg=28, sides=10)] + [box((0.2, 0.27, 0.2), (math.cos(a) * 0.42, 0, 1.6 + math.sin(a) * 0.42), "cream", rot=(0, -a, 0), bevel=0.07) for a in (0.79, 2.36, 3.93, 5.5)] + [torus(0.55, 0.02, (0, 0, 1.6), "rope", rot=(P2, 0, 0), seg=24, sides=5)]
@prop
def stage():
    return [box((5.2, 2.2, 0.3), (0, 0, 0.15), "wood2", bevel=0.07), box((5.3, 0.1, 0.1), (0, -1.12, 0.29), "brass", "brass")] + [ball(0.08, (x, -1.14, 0.14), "glow", "glow", sub=1) for x in (-2.2, -1.1, 0, 1.1, 2.2)] + [box((0.42, 2.0, 0.02), (x, 0, 0.305), "wood3", bevel=0.005) for x in (-2.1, -1.05, 0, 1.05, 2.1)]
@prop
def curtain():
    return [cyl(0.19, 2.8, (-0.72 + i * 0.29, 0.04 * (i % 2), 1.45), "velvet", sides=10, bevel=0.1) for i in range(6)] + [box((2.0, 0.34, 0.2), (0, 0, 2.9), "brass", "brass", bevel=0.08), torus(0.2, 0.05, (-0.5, -0.1, 1.2), "brass", "brass", rot=(0.1, 0.1, 0))]
@prop
def music_stand():
    return [cyl(0.03, 1.1, (0, 0, 0.58), "brass", "brass", sides=8)] + [box((0.05, 0.5, 0.04), (0, 0, 0.04), "brass", "brass", rot=(0, 0, a)) for a in (0, 2.09, 4.19)] + [box((0.62, 0.05, 0.4), (0, 0, 1.25), "brass", "brass", rot=(-0.35, 0, 0)), box((0.48, 0.03, 0.3), (0, -0.04, 1.27), "cream", rot=(-0.35, 0, 0))]
@prop
def double_bass():
    return [ball(0.42, (0, 0, 0.6), "wood", sub=3, scale=(1, 0.4, 1.05)), ball(0.3, (0, 0, 1.14), "wood", sub=3, scale=(1, 0.42, 1)), box((0.11, 0.09, 0.95), (0, -0.14, 1.55), "ink"), torus(0.08, 0.04, (0, -0.14, 2.07), "wood2", rot=(0, P2, 0)), cyl(0.025, 0.24, (0, 0, 0.1), "steel"), box((0.18, 0.05, 0.16), (0, -0.19, 0.55), "ink")] + [box((0.008, 0.008, 1.4), (x, -0.205, 1.25), "cream", bevel=0) for x in (-0.03, -0.01, 0.01, 0.03)] + [torus(0.09, 0.016, (sx * 0.2, -0.165, 0.72), "ink", rot=(P2, 0, 0), arc=3.6, seg=10) for sx in (1, -1)]
@prop
def velvet_rope():
    return [o for x in (-0.9, 0.9) for o in (cyl(0.055, 0.95, (x, 0, 0.5), "brass", "brass"), lathe([(0.2, 0), (0.08, 0.08)], (x, 0, 0), "brass", "brass"), ball(0.09, (x, 0, 1.0), "brass", "brass"))] + tube([(-0.88, 0, 0.92), (-0.45, 0, 0.72), (0, 0, 0.66), (0.45, 0, 0.72), (0.88, 0, 0.92)], 0.05, "velvet")
@prop
def chandelier():
    o = [cyl(0.03, 0.5, (0, 0, 3.05), "brass", "brass", sides=6), ball(0.16, (0, 0, 2.75), "brass", "brass"), torus(0.75, 0.05, (0, 0, 2.6), "brass", "brass", seg=32), torus(0.4, 0.04, (0, 0, 2.95), "brass", "brass", seg=24)]
    for i in range(10):
        a = i * math.pi / 5
        x, y = math.cos(a) * 0.75, math.sin(a) * 0.75
        o += [cyl(0.035, 0.14, (x, y, 2.7), "cream", sides=8), ball(0.055, (x, y, 2.82), "glow", "glow", scale=(1, 1, 1.4)), lathe([(0.0, 0), (0.045, 0.06), (0.0, 0.14)], (x, y, 2.38), "glass", "glass", sides=8)]
        if i % 2 == 0: o += tube([(0, 0, 2.75), (x, y, 2.6)], 0.022, "brass", "brass", sides=6)
    return o
@prop
def fish_tank():
    return [box((1.8, 0.6, 0.6), (0, 0, 0.3), "wood2", bevel=0.07), box((1.7, 0.55, 0.9), (0, 0, 1.06), "glass", "glass", bevel=0.05), box((1.6, 0.45, 0.14), (0, 0, 0.68), "sand"), box((1.8, 0.62, 0.1), (0, 0, 1.55), "brass", "brass")] + [o for x, z, c in ((-0.45, 1.1, "coral"), (0.3, 1.25, "gold"), (0.55, 0.95, "pink")) for o in (ball(0.12, (x, 0, z), c, scale=(1.4, 0.6, 0.9)), lathe([(0.01, 0), (0.09, 0.12)], (x - 0.24, 0, z), c, sides=4, rot=(0, P2, 0)))] + [tube([(x, 0, 0.7), (x + 0.08, 0, 0.95), (x - 0.02, 0, 1.2)], 0.035, "green", sides=6) for x in (-0.65, 0.05, 0.7)]
@prop
def column():
    return [box((0.7, 0.7, 0.3), (0, 0, 0.15), "cream", bevel=0.07), cyl(0.24, 2.6, (0, 0, 1.6), "cream", sides=20, r2=0.2), box((0.65, 0.65, 0.25), (0, 0, 3.02), "cream", bevel=0.07), torus(0.25, 0.04, (0, 0, 0.36), "brass", "brass"), torus(0.22, 0.04, (0, 0, 2.86), "brass", "brass")] + [box((0.06, 0.06, 2.3), (math.cos(a) * 0.22, math.sin(a) * 0.22, 1.6), "brass", "brass", bevel=0.02) for a in (i * math.pi / 4 for i in range(8))]
@prop
def vase():
    return [box((0.55, 0.55, 0.8), (0, 0, 0.4), "night", bevel=0.07), lathe([(0.12, 0), (0.28, 0.22), (0.24, 0.38), (0.09, 0.52), (0.14, 0.62)], (0, 0, 0.8), "sea", sides=18), torus(0.265, 0.02, (0, 0, 1.06), "brass", "brass")] + [ball(0.09, (x, y, z), c) for x, y, z, c in ((0.1, 0, 1.58, "coral"), (-0.1, 0.05, 1.66, "cream"), (0, -0.1, 1.52, "pink"))] + [tube([(0, 0, 1.3), (x, y, z - 0.05)], 0.015, "green", sides=5) for x, y, z in ((0.1, 0, 1.58), (-0.1, 0.05, 1.66), (0, -0.1, 1.52))]
@prop
def piano():
    return [box((1.9, 1.3, 0.34), (0, 0.2, 0.85), "ink", bevel=0.12), box((1.9, 0.4, 0.14), (0, -0.62, 0.78), "ink", bevel=0.05), box((1.7, 0.28, 0.05), (0, -0.66, 0.87), "white", bevel=0.01)] + [box((0.055, 0.16, 0.05), (-0.78 + i * 0.13, -0.61, 0.9), "ink", bevel=0.008) for i in range(13) if i % 7 not in (2, 6)] + [box((1.85, 1.1, 0.07), (0, 0.32, 1.35), "ink", rot=(0.55, 0, 0)), box((0.05, 0.05, 0.55), (0.7, 0.4, 1.22), "brass", "brass")] + legs(0.8, 0.55, 0.7, 0.08, "ink") + [box((1.2, 0.45, 0.14), (0, -1.25, 0.55), "velvet", bevel=0.05)] + [cyl(0.05, 0.5, (x, -1.25, 0.25), "ink", sides=8) for x in (-0.5, 0.5)]
@prop
def clock():
    return [box((0.75, 0.45, 2.3), (0, 0, 1.15), "wood2", bevel=0.1), lathe([(0.45, 0), (0.3, 0.2), (0.05, 0.34)], (0, 0, 2.3), "brass", "brass", sides=8), cyl(0.27, 0.08, (0, -0.24, 1.85), "cream", rot=(P2, 0, 0), sides=24), torus(0.28, 0.035, (0, -0.27, 1.85), "brass", "brass", rot=(P2, 0, 0)), box((0.025, 0.02, 0.2), (0, -0.29, 1.93), "ink", bevel=0.005), box((0.14, 0.02, 0.025), (0.06, -0.29, 1.85), "ink", bevel=0.005), box((0.42, 0.04, 0.9), (0, -0.23, 0.95), "glass", "glass"), cyl(0.012, 0.55, (0, -0.2, 1.1), "brass", "brass", sides=6), cyl(0.11, 0.04, (0, -0.2, 0.8), "brass", "brass", rot=(P2, 0, 0))]
@prop
def buffet():
    return [box((2.8, 0.9, 0.85), (0, 0, 0.425), "cream", bevel=0.09), box((3.0, 1.05, 0.08), (0, 0, 0.89), "white", bevel=0.03), box((2.82, 0.92, 0.14), (0, 0, 0.6), "velvet", bevel=0.03)] + [o for x, c in ((-0.9, "coral"), (0, "sand"), (0.9, "green")) for o in (cyl(0.3, 0.05, (x, 0, 0.96), "brass", "brass", sides=20), ball(0.16, (x, 0, 1.04), c, scale=(1.2, 1, 0.8)), ball(0.09, (x + 0.15, 0.08, 1.03), "cream"), ball(0.08, (x - 0.14, -0.06, 1.02), c))]
@prop
def champagne_tower():
    o = [cyl(0.6, 0.75, (0, 0, 0.375), "night", sides=20, bevel=0.08), torus(0.6, 0.035, (0, 0, 0.75), "brass", "brass", seg=28)]
    for tier, n in enumerate((3, 2, 1)):
        for i in range(n):
            for j in range(n):
                x, y, z = (i - (n - 1) / 2) * 0.26, (j - (n - 1) / 2) * 0.26, 0.77 + tier * 0.27
                o += [lathe([(0.07, 0), (0.015, 0.02), (0.015, 0.11), (0.11, 0.2), (0.115, 0.26)], (x, y, z), "glass", "glass", sides=10), cyl(0.085, 0.02, (x, y, z + 0.21), "gold", sides=10)]
    return o
@prop
def ship_bell():
    return [box((0.12, 0.12, 1.7), (x, 0, 0.85), "wood2") for x in (-0.45, 0.45)] + [box((1.15, 0.18, 0.16), (0, 0, 1.72), "wood", bevel=0.05), lathe([(0.34, 0), (0.27, 0.1), (0.19, 0.36), (0.09, 0.46)], (0, 0, 1.1), "brass", "brass", sides=20), torus(0.33, 0.035, (0, 0, 1.11), "brass", "brass", seg=24), ball(0.08, (0, 0, 1.08), "ink"), cyl(0.04, 0.12, (0, 0, 1.6), "ink"), tube([(0, 0, 1.08), (0.1, -0.08, 0.75)], 0.022, "rope")]
@prop
def locker():
    return [box((1.0, 0.6, 2.1), (0, 0, 1.05), "sea", bevel=0.08), box((0.86, 0.05, 1.9), (0, -0.31, 1.08), "night", bevel=0.02)] + [box((0.5, 0.03, 0.05), (0, -0.345, z), "ink", bevel=0.01) for z in (1.68, 1.8, 1.92)] + [ball(0.05, (0.3, -0.37, 1.1), "brass", "brass"), torus(0.09, 0.022, (0, -0.35, 1.45), "brass", "brass", rot=(P2, 0, 0))]
@prop
def bench():
    return [box((2.2, 0.55, 0.14), (0, 0, 0.5), "wood3", bevel=0.05)] + [box((0.16, 0.5, 0.44), (x, 0, 0.22), "brass", "brass", bevel=0.05) for x in (-0.9, 0.9)] + [box((0.6, 0.4, 0.08), (0.5, 0, 0.6), "cream", bevel=0.035, rot=(0, 0, 0.2))]
@prop
def horn():
    return [cyl(0.06, 1.2, (0, 0, 0.6), "brass", "brass"), lathe([(0.25, 0), (0.1, 0.08)], color="wood2"), lathe([(0.06, 0), (0.09, 0.3), (0.19, 0.5), (0.4, 0.66)], (0, 0.14, 1.3), "brass", "brass", sides=20, rot=(1.45, 0, 0)), ball(0.17, (0, 0.28, 1.22), "coral"), torus(0.4, 0.035, (0, -0.51, 1.38), "brass", "brass", rot=(1.45, 0, 0), seg=26)]
@prop
def diving_suit_stand():
    return [cyl(0.06, 1.2, (0, 0, 0.6), "wood2"), lathe([(0.34, 0), (0.1, 0.1)], color="wood2"), ball(0.33, (0, 0, 1.55), "brass", "brass", sub=3), torus(0.17, 0.045, (0, -0.3, 1.55), "brass", "brass", rot=(P2, 0, 0)), ball(0.16, (0, -0.25, 1.55), "glass", "glass", scale=(1, 0.5, 1)), lathe([(0.42, 0), (0.3, 0.14), (0.18, 0.22)], (0, 0, 1.08), "brass", "brass")] + [ball(0.03, (math.cos(a) * 0.33, math.sin(a) * 0.33, 1.2), "brass", "brass", sub=1) for a in (i * math.pi / 5 for i in range(10))]
@prop
def porthole():
    return [torus(0.55, 0.11, (0, 0, 1.6), "brass", "brass", rot=(P2, 0, 0), seg=28, sides=10), cyl(0.52, 0.05, (0, 0.04, 1.6), "night", rot=(P2, 0, 0), sides=28), ball(0.5, (0, 0.02, 1.6), "glass", "glass", scale=(1, 0.16, 1))] + [ball(0.045, (math.cos(a) * 0.55, -0.11, 1.6 + math.sin(a) * 0.55), "ink", sub=1) for a in (i * math.pi / 4 for i in range(8))] + [ball(0.09, (0.15, 0.03, 1.5), "coral", scale=(1.5, 0.3, 0.8)), ball(0.06, (-0.2, 0.03, 1.78), "gold", scale=(1.5, 0.3, 0.8))]
@prop
def leak_pipe():
    return tube([(-0.7, 0, 0.5), (0, 0, 0.5), (0, 0, 1.2), (0.6, 0, 1.2)], 0.13, "rust") + [torus(0.15, 0.04, (0, 0, z), "ink") for z in (0.65, 1.05)] + [torus(0.11, 0.035, (-0.02, -0.14, 0.86), "coral", rot=(P2, 0, 0)), ball(0.05, (0, -0.13, 0.86), "glass", "glass", scale=(1, 1, 1.6))]
@prop
def feed_trough():
    return [box((1.3, 0.55, 0.3), (0, 0, 0.55), "wood", bevel=0.08), box((1.14, 0.4, 0.08), (0, 0, 0.7), "sand")] + legs(0.55, 0.18, 0.42, 0.055) + [ball(0.06, (R.uniform(-0.5, 0.5), R.uniform(-0.15, 0.15), 0.76), "coral", sub=1) for _ in range(12)]
@prop
def bottle_crate():
    return [box((0.9, 0.6, 0.3), (0, 0, 0.15), "wood3", bevel=0.05)] + [o for x in (-0.28, 0, 0.28) for y in (-0.13, 0.13) for o in (cyl(0.09, 0.3, (x, y, 0.38), "green", sides=10), cyl(0.035, 0.14, (x, y, 0.59), "green", sides=8))]
@prop
def lever_big():
    return [box((1.1, 0.8, 0.3), (0, 0, 0.15), "ink", bevel=0.09), box((0.9, 0.6, 0.22), (0, 0, 0.38), "brass", "brass", bevel=0.07), cyl(0.2, 0.62, (0, 0, 0.5), "steel", rot=(0, P2, 0))] + [ball(0.05, (x, -0.3, 0.5), "brass", "brass", sub=1) for x in (-0.3, 0.3)]
@prop
def lever_arm():
    return [cyl(0.08, 1.2, (0, 0, 0.6), "steel"), ball(0.19, (0, 0, 1.24), "coral", sub=3), torus(0.11, 0.035, (0, 0, 1.02), "brass", "brass")]
@prop
def feed_bowl():
    return [lathe([(0.2, 0), (0.32, 0.16), (0.3, 0.2)], color="sea"), ball(0.2, (0, 0, 0.14), "sand", scale=(1.2, 1.2, 0.5))]

# ── animals (their eyes face -Y) ──
def eyes(x, y, z, r=0.07):
    return [o for sx in (1, -1) for o in (ball(r, (sx * x, y, z), "white"), ball(r * 0.5, (sx * x, y - r * 0.8, z), "ink", sub=1))]
@prop
def crab():
    o = [ball(0.2, (0, 0, 0.16), "coral", sub=3, scale=(1.35, 1, 0.65))] + eyes(0.09, -0.14, 0.33, 0.055) + [cyl(0.018, 0.12, (sx * 0.09, -0.11, 0.27), "coral", sides=6) for sx in (1, -1)]
    for sx in (1, -1):
        o += tube([(sx * 0.2, -0.08, 0.15), (sx * 0.34, -0.18, 0.17)], 0.035, "coral") + [ball(0.1, (sx * 0.37, -0.23, 0.2), "coral", scale=(1, 0.85, 0.8)), ball(0.05, (sx * 0.41, -0.3, 0.24), "coral", scale=(0.7, 1.4, 0.7))]
        for y in (-0.02, 0.09, 0.18):
            o += tube([(sx * 0.2, y, 0.14), (sx * 0.36, y * 1.5, 0.15), (sx * 0.42, y * 1.7, 0.02)], 0.028, "coral", sides=6)
    return o
@prop
def octopus():
    o = [ball(0.45, (0, 0, 0.82), "pink", sub=3, scale=(1, 0.95, 1.12))] + eyes(0.17, -0.38, 0.86, 0.12) + [box((0.2, 0.08, 0.05), (sx * 0.17, -0.46, 1.01), "ink", rot=(0, sx * 0.4, 0), bevel=0.02) for sx in (1, -1)] + [torus(0.1, 0.028, (0, -0.42, 0.6), "ink", rot=(P2, 0, 0), arc=math.pi, seg=10)]
    for i in range(8):
        a = i * math.pi / 4 + 0.39
        c, s = math.cos(a), math.sin(a)
        path = [(c * d - s * w, s * d + c * w, z) for d, z, w in ((0.25, 0.55, 0), (0.5, 0.22, 0.05), (0.76, 0.1, -0.02), (0.96, 0.16, -0.08), (1.02, 0.34, -0.05))]
        for k, (p0, p1) in enumerate(zip(path, path[1:])):
            o += tube([p0, p1], 0.14 - k * 0.03, "pink", sides=8) + [ball(0.14 - k * 0.03, p1, "pink", sub=2)]
    return o + [cyl(0.2, 0.2, (0, 0, 1.36), "ink", sides=14), cyl(0.3, 0.035, (0, 0, 1.27), "ink", sides=18), torus(0.205, 0.028, (0, 0, 1.31), "coral")]
@prop
def gull():
    return [ball(0.2, (0, 0.02, 0.26), "white", sub=3, scale=(0.85, 1.35, 0.85)), ball(0.13, (0, -0.21, 0.46), "white", sub=2), lathe([(0.055, 0), (0.03, 0.09), (0.008, 0.17)], (0, -0.31, 0.45), "gold", sides=8, rot=(P2, 0, 0))] + eyes(0.065, -0.3, 0.5, 0.03) + [ball(0.14, (sx * 0.17, 0.05, 0.3), "steel", scale=(0.35, 1.4, 0.6)) for sx in (1, -1)] + [box((0.16, 0.2, 0.05), (0, 0.34, 0.27), "ink", rot=(0.3, 0, 0))] + [o for sx in (1, -1) for o in (cyl(0.018, 0.14, (sx * 0.07, 0, 0.08), "gold", sides=6), box((0.09, 0.13, 0.025), (sx * 0.07, -0.03, 0.012), "gold"))]
@prop
def puffer():
    o = [ball(0.3, (0, 0, 0.4), "sand", sub=3), ball(0.27, (0, -0.03, 0.34), "cream", sub=3)] + eyes(0.11, -0.26, 0.5, 0.085) + [torus(0.055, 0.025, (0, -0.305, 0.36), "coral", rot=(P2, 0, 0))]
    for i in range(34):
        z = 1 - 2 * (i + 0.5) / 34
        a = i * 2.399963
        v = Vector((math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z))
        if v.y < -0.6: continue
        s = lathe([(0.04, 0), (0.0, 0.12)], (0, 0, 0), "wood3", sides=6)
        s.rotation_mode = "QUATERNION"; s.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(v)
        s.location = Vector((0, 0, 0.4)) + v * 0.28
        o.append(s)
    return o + [ball(0.1, (sx * 0.33, 0.02, 0.38), "gold", scale=(0.9, 0.25, 0.7)) for sx in (1, -1)]

for name, fn in P.items():
    join(name.rstrip("_"), fn())
print("PROP COUNT", len(P))
done("props", {"*": 2600})
