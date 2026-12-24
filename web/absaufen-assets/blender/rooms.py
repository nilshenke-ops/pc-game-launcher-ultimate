"""Room modules (11 floors with their own pattern, 12 × 16 m) and the parts of the ship around them:
hull panel with porthole, door frame, stair flight, railing, deck tile, ceiling beams and the dome."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset()
P2 = math.pi / 2
R = random.Random(5)

def slab(x, y, w, d, color, lift=0.0):
    return box((w - 0.04, d - 0.04, 0.1), (x, y, -0.05 + lift), color, bevel=0.02, seg=1)

def planks(a, b, run=4.0):
    out = []
    for i in range(16):
        x, y = -6 + i * 0.75 + 0.375, -8
        off = R.uniform(1, run)
        while y < 8 - 0.01:
            l = min(off, 8 - y); off = run
            out.append(slab(x, y + l / 2, 0.75, l, a if R.random() < 0.6 else b))
            y += l
    return out

def checker(a, b, s=2.0):
    return [slab(-6 + s / 2 + i * s, -8 + s / 2 + j * s, s, s, a if (i + j) % 2 else b) for i in range(int(12 / s)) for j in range(int(16 / s))]

def plates(a, b):
    out = checker(a, a, 2.0)
    out += [ball(0.05, (-6 + i * 2 + dx, -8 + j * 2 + dy, 0.0), b, "brass", sub=1, scale=(1, 1, 0.5)) for i in range(6) for j in range(8) for dx in (0.2, 1.8) for dy in (0.2, 1.8) if (i + j) % 2 == 0]
    return out

def border(color="brass", mat="brass"):
    return [box((11.6, 0.12, 0.03), (0, sy * 7.6, 0.005), color, mat, bevel=0.01) for sy in (1, -1)] + [box((0.12, 15.2, 0.03), (sx * 5.8, 0, 0.005), color, mat, bevel=0.01) for sx in (1, -1)]

def medallion(c1, c2, r=2.4):
    return [cyl(r, 0.02, (0, 0, 0.0), c1, sides=32, bevel=0), torus(r, 0.06, (0, 0, 0.0), "brass", "brass", seg=40, sides=6)] + \
           [box((0.25, r * 0.75, 0.025), (math.sin(a) * r * 0.55, math.cos(a) * r * 0.55, 0.004), c2, rot=(0, 0, -a), bevel=0.006) for a in (i * math.pi / 6 for i in range(12))]

def stripes(a, b, along_x=False):
    if along_x: return [slab(0, -8 + j + 0.5, 12, 1, a if j % 2 else b) for j in range(16)]
    return [slab(-6 + i + 0.5, 0, 1, 16, a if i % 2 else b) for i in range(12)]

def grate(y):
    return [box((3.2, 1.1, 0.03), (0, y, 0.0), "ink", bevel=0.008)] + [box((0.12, 0.9, 0.035), (-1.35 + i * 0.3, y, 0.004), "steel", bevel=0.01) for i in range(10)]

floors = {
    "boiler_room": lambda: plates("steel", "brass") + grate(-4) + border("rust", "matte"),
    "crab_dock": lambda: planks("wood2", "wood", 3.0) + [box((11.6, 0.3, 0.04), (0, y, 0.004), "sand") for y in (-6, 6)],
    "pump_room": lambda: checker("steel", "night") + grate(3) + grate(-3),
    "boiler_bar": lambda: planks("wood3", "wood") + border(),
    "dice_lounge": lambda: stripes("wood3", "wood", True) + medallion("sea", "cream") + border(),
    "chest_cabin": lambda: planks("wood", "wood2") + border() + medallion("night", "brass", 1.9),
    "cannon_stage": lambda: checker("velvet", "night") + border(),
    "card_salon": lambda: stripes("night", "sea") + border() + medallion("velvet", "brass"),
    "grand_hall": lambda: checker("cream", "night", 1.0) + border() + medallion("velvet", "cream", 2.9),
    "captain_hall": lambda: [slab(-9 + 1 + i * 2, -9 + 1 + j * 2, 2, 2, "night" if (i + j) % 2 else "sea") for i in range(9) for j in range(9)] + medallion("velvet", "brass", 4.2),
    "locker_room": lambda: [slab(-6 + 0.75 + i * 1.5, -5 + 0.625 + j * 1.25, 1.5, 1.25, "sea" if (i + j) % 2 else "cream") for i in range(8) for j in range(8)],
}
def tiles_round(c1, c2, c3):  # fan pattern for the glass rooms
    return checker(c1, c2, 1.5 if False else 2.0) + [torus(r, 0.05, (0, 0, 0.0), c3, "brass" if c3 == "brass" else "glow", seg=44, sides=6) for r in (1.6, 3.2, 4.8)]
def strips(a, n=5):  # glowing floor strips
    return [box((0.08, 14.6, 0.03), (-4.8 + i * 9.6 / (n - 1), 0, 0.004), a, "glow", bevel=0) for i in range(n)]
def diamonds(a, b, c):
    out = checker(a, a, 2.0)
    return out + [box((0.92, 0.92, 0.02), (-5 + i * 2, -7 + j * 2, 0.0), b if (i + j) % 2 else c, rot=(0, 0, 0.785), bevel=0.004) for i in range(6) for j in range(8)]
def deck(w, d):  # harbour: broad planks, 28 × 18.8 m, a compass rose in the middle
    out = []
    for i in range(int(w)):
        y = -9.4
        while y < d / 2 - 0.01:
            l = min(R.uniform(2.5, 6), 9 - y); out.append(slab(-w / 2 + i + 0.5, y + l / 2, 1, l, ("wood3", "wood", "wood3", "rope")[int(R.random() * 4)])); y += l
    return out + [box((w - 0.4, 0.14, 0.03), (0, sy * 8.7, 0.004), "brass", "brass", bevel=0) for sy in (1, -1)] + medallion("night", "cream", 2.0)
floors.update({
    "palm_court": lambda: diamonds("cream", "coral", "sea") + border(),
    "gear_hall": lambda: plates("rust", "brass") + [torus(2.6, 0.12, (0, 0, 0), "steel", seg=40, sides=6)] + [box((0.5, 0.5, 0.03), (math.cos(a) * 2.85, math.sin(a) * 2.85, 0.0), "steel", rot=(0, 0, a), bevel=0.01) for a in (i * math.pi / 8 for i in range(16))] + grate(-5.4) + grate(5.4),
    "mirror_salon": lambda: diamonds("velvet", "cream", "gold") + border(),
    "glass_tunnel": lambda: tiles_round("night", "sea", "sea") + strips("sea", 2) + border(),
    "gold_vault": lambda: checker("night", "steel", 2.0) + medallion("gold", "ink", 2.7) + border("gold", "brass"),
    "reef_garden": lambda: checker("sand", "sand", 2.0) + [ball(R.uniform(0.3, 0.9), (R.uniform(-5, 5), R.uniform(-7, 7), -0.02), ("sea", "coral", "pink", "gold")[i % 4], scale=(1, 1, 0.03)) for i in range(22)] + border("coral", "matte"),
    "pearl_hall": lambda: tiles_round("cream", "pink", "brass") + medallion("sea", "cream", 1.5) + border(),
    "harbour": lambda: deck(28, 18),
})
# a dark sheet under the tiles: otherwise the water of the deck below shines through the joints
UNDER = {"captain_hall": (18, 18), "locker_room": (12, 10), "harbour": (28, 18.4)}
for name, fn in floors.items():
    w, d = UNDER.get(name, (12, 16))
    join("floor_" + name, fn(), box((w, d, 0.02), (0, -0.2 if name == "harbour" else 0, -0.1), "ink", bevel=0))

# hull panel: 4 m wide, 3.4 high, centred on x, faces -Y
join("hull_panel",
     box((4.0, 0.2, 3.4), (0, 0.1, 1.7), "night", bevel=0.02, seg=1, cuts=3), box((4.0, 0.3, 1.0), (0, 0.06, 0.5), "wood2", bevel=0.05, seg=1, cuts=3),
     box((4.0, 0.36, 0.14), (0, 0.03, 1.05), "brass", "brass", bevel=0.05, seg=1), box((4.0, 0.34, 0.2), (0, 0.04, 3.28), "wood3", bevel=0.07, seg=1),
     [box((0.24, 0.34, 3.4), (x, 0.04, 1.7), "wood", bevel=0.08, seg=1) for x in (-1.88, 1.88)],
     torus(0.62, 0.13, (0, -0.03, 1.98), "brass", "brass", rot=(P2, 0, 0), seg=22, sides=6), cyl(0.58, 0.04, (0, 0.0, 1.98), "sea", "glow", rot=(P2, 0, 0), sides=28, bevel=0),
     [ball(0.05, (math.cos(a) * 0.62, -0.16, 1.98 + math.sin(a) * 0.62), "ink", sub=1) for a in (i * math.pi / 4 for i in range(8))],
     [box((0.5, 0.06, 0.55), (x, -0.1, 0.5), "wood", bevel=0.025, seg=1) for x in (-1.2, 0, 1.2)])
join("fish_silhouette", ball(0.12, (0, 0, 0), "ink", scale=(1.8, 0.2, 0.9)), lathe([(0.0, 0), (0.1, 0.16)], (-0.34, 0, 0), "ink", sides=4, rot=(0, P2, 0)))

# door frame on a partition: opening along Y (world z), used rotated as needed
join("doorframe",
     [box((0.5, 0.45, 3.1), (0, sy * 3.0, 1.55), "wood", bevel=0.1, seg=1) for sy in (1, -1)], [box((0.6, 0.55, 0.3), (0, sy * 3.0, 0.15), "brass", "brass", bevel=0.08, seg=1) for sy in (1, -1)],
     box((0.55, 6.5, 0.45), (0, 0, 3.0), "wood2", bevel=0.12, seg=1), [box((0.6, 0.5 - i * 0.12, 0.12), (0, 0, 2.72 - i * 0.12), "brass", "brass", bevel=0.035, seg=1) for i in range(3)],
     [ball(0.11, (sx * 0.34, sy * 2.62, 2.55), "glow", "glow") for sx in (1, -1) for sy in (1, -1)])

join("partition", box((0.4, 1.0, 3.1), (0, 0, 1.55), "night", bevel=0.03, seg=1, cuts=2), box((0.46, 1.0, 1.0), (0, 0, 0.5), "wood2", bevel=0.04, seg=1, cuts=2),
     box((0.52, 1.0, 0.12), (0, 0, 1.05), "brass", "brass"), box((0.52, 1.0, 0.16), (0, 0, 3.02), "wood3"))

# stair: rises along +X from 0 to 3.4 over 10 m, 3 m wide
join("stair",
     [box((0.56, 3.0, 0.18), (0.25 + i * 0.5, 0, (i + 0.5) * 0.17 - 0.09), "wood3" if i % 2 else "wood", bevel=0.04, seg=1) for i in range(20)],
     [box((10.6, 0.14, 0.35), (5, sy * 1.45, 1.55), "wood2", bevel=0.05, seg=1, rot=(0, -math.atan2(3.4, 10), 0)) for sy in (1, -1)],
     [box((0.1, 0.1, 1.0), (x, sy * 1.45, x * 0.34 + 0.45), "brass", "brass") for sy in (1, -1) for x in (0.4, 3.4, 6.4, 9.4)],
     [tube([(0.2, sy * 1.45, 1.02), (9.8, sy * 1.45, 4.28)], 0.06, "brass", "brass") for sy in (1, -1)])

join("railing", box((2.0, 0.12, 0.1), (0, 0, 0.98), "wood3", bevel=0.04, seg=1), box((2.0, 0.07, 0.06), (0, 0, 0.55), "brass", "brass"),
     [box((0.1, 0.1, 1.0), (x, 0, 0.5), "brass", "brass") for x in (-0.95, 0, 0.95)], [ball(0.075, (x, 0, 1.08), "brass", "brass") for x in (-0.95, 0.95)])

join("deck_tile", box((0.96, 0.96, 0.14), (0, 0, -0.07), "wood2", bevel=0.03))
join("ceiling_beams", [box((11.8, 0.4, 0.24), (0, y, 3.14), "wood2", bevel=0.08) for y in (-6, -2, 2, 6)],
     [box((0.3, 15.8, 0.18), (x, 0, 3.2), "wood", bevel=0.06) for x in (-3, 3)],
     [ball(0.09, (x, y, 3.0), "brass", "brass", sub=1) for x in (-3, 3) for y in (-6, -2, 2, 6)])
join("ceiling", [box((2.96, 16, 0.08), (-4.5 + i * 3, 0, 3.3), "night", bevel=0.02, cuts=2) for i in range(4)])
join("dome", [torus(9.0, 0.16, (0, 0, 3.0), "brass", "brass", seg=48, sides=8), torus(6.4, 0.11, (0, 0, 7.4), "brass", "brass", seg=40), torus(2.2, 0.09, (0, 0, 9.5), "brass", "brass", seg=24)],
     [tube([(9 * math.cos(a), 9 * math.sin(a), 3.0), (8.1 * math.cos(a), 8.1 * math.sin(a), 5.6), (6.4 * math.cos(a), 6.4 * math.sin(a), 7.4), (2.2 * math.cos(a), 2.2 * math.sin(a), 9.5), (0, 0, 9.8)], 0.09, "brass", "brass", sides=6) for a in (i * math.pi / 6 for i in range(12))],
     ball(0.4, (0, 0, 9.8), "glow", "glow"))

done("rooms", {"*": 15000}, {"ground": False, "strength": 0.45})
