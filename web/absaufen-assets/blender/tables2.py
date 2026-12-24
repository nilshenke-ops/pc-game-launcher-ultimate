"""The eleven newer tables, their moving parts, the betting console and the big coin of the finale.
Everything flat with numbers on it (felts, scales, wheel rings) is drawn by the client, so odds never live in a model."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset()
P2 = math.pi / 2

def base(w, d, h, top="velvet", body="wood2", trim="brass"):
    return [box((w, d, h - 0.12), (0, 0, (h - 0.12) / 2 + 0.08), body, bevel=0.14),
            box((w + 0.16, d + 0.16, 0.14), (0, 0, h), "wood3", bevel=0.06),
            box((w - 0.16, d - 0.16, 0.04), (0, 0, h + 0.075), top, bevel=0.015),
            box((w + 0.06, d + 0.06, 0.09), (0, 0, 0.14), trim, "brass", bevel=0.04)] + \
           [ball(0.11, (sx * (w / 2 - 0.12), sy * (d / 2 - 0.12), 0.09), trim, "brass") for sx in (1, -1) for sy in (1, -1)]

def ring_lights(R, z, n, y=0.0):
    return [ball(0.045, (math.cos(a) * R, y + math.sin(a) * R, z), "glow", "glow", sub=1) for a in (i * 2 * math.pi / n for i in range(n))]

# 9 · Strudel-Roulette: a long table with a copper whirlpool bowl
join("table_roulette", base(3.4, 1.7, 0.85, "green"),
     lathe([(0.3, 0), (0.74, 0.03), (0.8, 0.13), (0.74, 0.17), (0.66, 0.11), (0.6, 0.07)], (-1.0, 0, 0.9), "wood", sides=36),
     torus(0.77, 0.035, (-1.0, 0, 1.06), "brass", "brass", seg=40, sides=6),
     [ball(0.04, (-1.0 + math.cos(a) * 0.7, math.sin(a) * 0.7, 1.04), "brass", "brass", sub=1, scale=(1.4, 0.6, 0.6), rot=(0, 0, a)) for a in (i * math.pi / 4 for i in range(8))],
     [box((0.55, 0.05, 0.4), (x, -0.86, 0.48), "sea", bevel=0.02) for x in (-1.1, 0, 1.1)],
     [cyl(0.05, 0.16, (1.58, y, 0.98), "coral" if i % 2 else "cream", sides=12) for i, y in enumerate((-0.6, -0.45, -0.3))])
join("roulette_rotor", lathe([(0.6, 0), (0.6, 0.03), (0.42, 0.01), (0.3, 0.05), (0.12, 0.1), (0.07, 0.24), (0.0, 0.3)], (0, 0, 0), "rust", sides=37),
     [torus(0.16, 0.022, (0, 0, 0.17), "brass", "brass", seg=16, sides=6)], [ball(0.045, (math.cos(a) * 0.16, math.sin(a) * 0.16, 0.17), "brass", "brass", sub=1) for a in (0, P2, 2 * P2, 3 * P2)])

# 10 · Steuerrad des Glücks: a ship's wheel as tall as a diver
join("table_helm", box((2.2, 1.0, 0.24), (0, 0.1, 0.12), "wood2", bevel=0.09), box((2.3, 1.1, 0.08), (0, 0.1, 0.06), "brass", "brass", bevel=0.03),
     [box((0.2, 0.24, 1.75), (sx * 0.42, 0.42, 1.05), "wood", bevel=0.06, rot=(0, sx * 0.16, 0)) for sx in (1, -1)],
     box((0.5, 0.36, 0.42), (0, 0.4, 1.78), "wood3", bevel=0.1), cyl(0.1, 0.5, (0, 0.2, 1.78), "brass", "brass", rot=(P2, 0, 0)),
     tube([(0, 0.42, 1.95), (0, 0.42, 3.02), (0, 0.02, 3.02)], 0.05, "brass", "brass"),
     lathe([(0.0, 0), (0.13, 0.26), (0.06, 0.34)], (0, 0.02, 2.76), "coral", sides=10),
     [cyl(0.13, 0.06, (sx * 0.85, -0.18, 0.27), "coral", sides=16) for sx in (1, -1)], ring_lights(0, 0, 0))
rim = [torus(0.98, 0.07, (0, 0, 0), "wood", rot=(P2, 0, 0), seg=48, sides=8), torus(0.36, 0.05, (0, -0.02, 0), "brass", "brass", rot=(P2, 0, 0), seg=28), cyl(0.92, 0.05, (0, 0.04, 0), "night", rot=(P2, 0, 0), sides=48, bevel=0), ball(0.17, (0, -0.06, 0), "brass", "brass", scale=(1, 0.6, 1))]
for i in range(8):
    a = i * math.pi / 4
    rim += [tube([(math.cos(a) * 1.0, 0, math.sin(a) * 1.0), (math.cos(a) * 1.2, 0, math.sin(a) * 1.2)], 0.04, "wood3"), ball(0.065, (math.cos(a) * 1.22, 0, math.sin(a) * 1.22), "wood3")]
join("helm_rotor", rim)

# 11 · Muschel-Baccarat: two giant shells hold the hands
def scallop(x, c, c2):
    return [ball(0.085, (x + math.cos(a) * 0.52, 0.42 + math.sin(a) * 0.3, 1.0), c if i % 2 else c2, scale=(1, 1, 0.7)) for i, a in enumerate(math.pi * k / 8 for k in range(9))] + \
           [ball(0.5, (x, 0.36, 0.94), c, scale=(1.05, 0.62, 0.12)), ball(0.09, (x, 0.12, 0.99), c2, scale=(1.6, 0.7, 0.6))]
join("table_baccarat", base(2.9, 1.6, 0.9, "velvet"), scallop(-0.78, "cream", "sand"), scallop(0.78, "pink", "coral"),
     [box((0.03, 1.3, 0.01), (0, 0, 0.99), "brass", "brass", bevel=0)], box((0.36, 0.5, 0.26), (1.2, -0.35, 1.08), "ink", bevel=0.05), box((0.3, 0.06, 0.1), (1.2, -0.61, 1.02), "cream", bevel=0.02))

# 12 · Kapitänspoker: the captain's desk with lantern and hat stand
join("table_poker", base(1.9, 1.1, 0.9, "night"), box((1.9, 0.14, 0.34), (0, 0.5, 1.12), "wood", bevel=0.05), [box((0.46, 0.04, 0.2), (x, 0.42, 1.12), "wood3", bevel=0.02) for x in (-0.6, 0, 0.6)],
     [ball(0.03, (x, 0.39, 1.12), "brass", "brass", sub=1) for x in (-0.6, 0, 0.6)],
     cyl(0.1, 0.06, (-0.78, 0.46, 1.33), "brass", "brass"), cyl(0.085, 0.24, (-0.78, 0.46, 1.47), "glow", "glow", sides=12), lathe([(0.11, 0), (0.05, 0.1), (0.02, 0.14)], (-0.78, 0.46, 1.58), "brass", "brass", sides=12), torus(0.06, 0.012, (-0.78, 0.46, 1.76), "brass", "brass", rot=(P2, 0, 0)),
     tube([(0.78, 0.48, 1.28), (0.78, 0.48, 1.9)], 0.03, "wood3"), cyl(0.17, 0.12, (0.78, 0.48, 1.98), "cream"), cyl(0.23, 0.035, (0.78, 0.45, 1.92), "ink", sides=18), ball(0.035, (0.78, 0.3, 1.99), "brass", "brass", sub=1),
     [cyl(0.05, 0.03, (0.72 - (i // 4) * 0.12, -0.38, 0.99 + (i % 4) * 0.032), ("coral", "cream", "sea")[i // 4 % 3], sides=12, bevel=0) for i in range(10)])

# 13 · Hafenquerung: ten lanes of water, a pier on both sides
join("table_crossing", base(3.3, 1.3, 0.8, "sand"),
     [box((0.255, 1.12, 0.02), (-1.17 + i * 0.26, 0, 0.885), "sea" if i % 2 else "night", bevel=0) for i in range(10)],
     [box((0.24, 1.16, 0.09), (x, 0, 0.92), "wood3", bevel=0.02) for x in (-1.44, 1.44)], [cyl(0.045, 0.16, (x, y, 0.98), "wood", sides=8) for x in (-1.36, 1.36) for y in (-0.52, 0.52)],
     tube([(1.5, 0.42, 0.95), (1.5, 0.42, 1.55)], 0.022, "brass", "brass"), box((0.02, 0.26, 0.17), (1.5, 0.28, 1.45), "coral", bevel=0),
     [torus(0.075, 0.026, (-1.17 + i * 0.26, -0.6, 0.92), "coral" if i % 2 else "cream", seg=12, sides=6) for i in range(10)])
join("cross_boat", lathe([(0.02, 0), (0.09, 0.04), (0.1, 0.09)], (0, 0, 0), "coral", sides=10), box((0.09, 0.16, 0.07), (0, 0.01, 0.12), "cream", bevel=0.015), cyl(0.025, 0.1, (0, 0.03, 0.2), "ink", sides=8), box((0.15, 0.3, 0.05), (0, 0, 0.05), "coral", bevel=0.02))

# 14 · Perlen-Keno: an oyster board behind the table
join("table_keno", base(2.7, 1.2, 0.8, "night"), box((2.66, 0.16, 1.62), (0, 0.42, 1.72), "wood", bevel=0.06), box((2.74, 0.2, 0.1), (0, 0.42, 2.55), "brass", "brass", bevel=0.04),
     [ball(0.09, (x, 0.42, 2.63), "pink" if i % 2 else "cream", scale=(1.2, 0.8, 1)) for i, x in enumerate(-1.2 + k * 0.3 for k in range(9))],
     [box((0.12, 0.24, 1.75), (x, 0.42, 1.7), "brass", "brass", bevel=0.04) for x in (-1.36, 1.36)], box((1.2, 0.36, 0.1), (0, -0.25, 0.92), "wood3", bevel=0.03))

# 15 · Krakenturm: eight floors with three hatches each
def tower_body():
    o = [box((1.72, 0.9, 0.3), (0, 0.05, 0.15), "wood2", bevel=0.09), box((1.8, 0.98, 0.08), (0, 0.05, 0.07), "brass", "brass", bevel=0.03), box((1.5, 0.56, 2.36), (0, 0.14, 1.44), "night", bevel=0.05)]
    for i in range(9): o.append(box((1.6, 0.66, 0.045), (0, 0.13, 0.3 + i * 0.285), "brass", "brass", bevel=0.012))
    for x in (-0.78, 0.78): o.append(cyl(0.07, 2.4, (x, -0.12, 1.45), "wood", sides=10))
    o += [box((1.66, 0.8, 0.1), (0, 0.1, 2.64), "wood3", bevel=0.04)] + [box((0.2, 0.12, 0.14), (x, -0.24, 2.74), "wood3", bevel=0.03) for x in (-0.7, -0.35, 0, 0.35, 0.7)]
    return o
join("table_tower", tower_body())
join("tower_hatch", box((0.42, 0.04, 0.215), (0, 0, 0.1075), "wood3", bevel=0.02), torus(0.05, 0.014, (0, -0.03, 0.1), "brass", "brass", rot=(P2, 0, 0), seg=12, sides=5), [box((0.05, 0.05, 0.2), (x, -0.004, 0.107), "ink", bevel=0.01) for x in (-0.15, 0.15)])
def tentacle():
    pts = [(0, 0.1, 0), (0, -0.12, 0.02), (0.03, -0.3, 0.1), (0.0, -0.42, 0.24), (-0.08, -0.4, 0.36), (-0.12, -0.3, 0.38)]
    o = []
    for k, (a, b) in enumerate(zip(pts, pts[1:])): o += tube([a, b], 0.075 - k * 0.011, "pink", sides=8) + [ball(0.075 - k * 0.011, b, "pink", sub=2)]
    return o + [ball(0.02, (0.045 - k * 0.01, -0.16 - k * 0.09, 0.0 + k * 0.05), "cream", sub=1) for k in range(4)]
join("tentacle", tentacle())

# 16 · Blasenbrett: bubbles rise between pins into thirteen pots
def plinko():
    o = [box((2.0, 0.8, 0.62), (0, 0.05, 0.33), "wood2", bevel=0.1), box((2.1, 0.9, 0.08), (0, 0.05, 0.07), "brass", "brass", bevel=0.03), box((1.96, 0.12, 2.1), (0, 0.22, 1.72), "night", bevel=0.04),
         box((0.12, 0.3, 2.2), (-0.98, 0.16, 1.72), "wood", bevel=0.04), box((0.12, 0.3, 2.2), (0.98, 0.16, 1.72), "wood", bevel=0.04), box((2.1, 0.34, 0.12), (0, 0.16, 2.86), "wood3", bevel=0.05),
         lathe([(0.16, 0), (0.1, 0.12), (0.06, 0.2)], (0, 0.06, 0.64), "brass", "brass", sides=14)]
    for row in range(12):
        z = 0.98 + row * 0.115
        for k in range(row + 1): o.append(cyl(0.013, 0.12, ((k - row / 2) * 0.135, 0.1, z), "brass", "brass", sides=6, rot=(P2, 0, 0), bevel=0))
    for k in range(14): o.append(box((0.014, 0.12, 0.24), ((k - 6.5) * 0.135, 0.1, 2.46), "brass", "brass", bevel=0))
    return o + [ball(0.05, (x, -0.02, 2.93), "glow", "glow", sub=1) for x in (-0.8, -0.4, 0, 0.4, 0.8)]
join("table_plinko", plinko())

# 17 · Tiefenlot: a tall tank with winch
join("table_depth", base(2.1, 1.1, 0.7, "sea"), [cyl(0.05, 2.0, (sx * 0.62, sy * 0.28, 1.75), "brass", "brass", sides=10) for sx in (1, -1) for sy in (1, -1)],
     box((1.36, 0.7, 0.1), (0, 0, 2.76), "wood3", bevel=0.04), box((1.36, 0.7, 0.08), (0, 0, 0.8), "brass", "brass", bevel=0.03), box((1.2, 0.04, 1.86), (0, 0.27, 1.76), "night", bevel=0.01),
     cyl(0.13, 0.5, (0, 0, 2.95), "wood", rot=(0, P2, 0), sides=14), [torus(0.15, 0.03, (x, 0, 2.95), "brass", "brass", rot=(0, P2, 0), seg=16, sides=6) for x in (-0.24, 0.24)], tube([(0.28, 0, 2.95), (0.46, 0, 2.95), (0.46, 0, 2.78)], 0.025, "ink"),
     [ball(0.16, (x, -0.02, 0.88), "sand", scale=(1.4, 1, 0.35)) for x in (-0.35, 0.05, 0.4)], tube([(-0.42, 0.1, 0.86), (-0.4, 0.08, 1.1), (-0.46, 0.1, 1.25)], 0.03, "green"), box((1.16, 0.5, 1.8), (0, 0, 1.76), "glass", "glass", bevel=0.01))
join("plumb", lathe([(0.0, 0), (0.09, 0.08), (0.11, 0.24), (0.05, 0.34), (0.03, 0.38)], (0, 0, 0), "steel", sides=14), torus(0.03, 0.01, (0, 0, 0.4), "brass", "brass", rot=(P2, 0, 0), seg=10, sides=5), torus(0.112, 0.016, (0, 0, 0.22), "coral", seg=16, sides=5))

# 18 · Hafenwürfel: a wooden fish trough with bollards
join("table_craps", base(3.1, 1.5, 0.82, "green"),
     [box((3.2, 0.12, 0.26), (0, sy * 0.76, 0.98), "wood", bevel=0.05) for sy in (1, -1)], [box((0.12, 1.6, 0.26), (sx * 1.54, 0, 0.98), "wood", bevel=0.05) for sx in (1, -1)],
     [lathe([(0.1, 0), (0.08, 0.14), (0.13, 0.2), (0.1, 0.26)], (sx * 1.5, sy * 0.72, 1.06), "ink", sides=12) for sx in (1, -1) for sy in (1, -1)],
     [torus(0.13, 0.03, (sx * 1.5, 0.72, 1.16), "rope", seg=14, sides=6) for sx in (1, -1)], [box((0.6, 0.05, 0.3), (x, -0.755, 0.45), "coral" if i % 2 else "sea", bevel=0.02) for i, x in enumerate((-1, 0, 1))])

# 19 · Seeminen: five by five lids on a pool
join("table_mines", base(2.3, 1.5, 0.8, "sea"), [box((2.3, 0.12, 0.12), (0, sy * 0.72, 0.9), "brass", "brass", bevel=0.04) for sy in (1, -1)], [box((0.12, 1.5, 0.12), (sx * 1.12, 0, 0.9), "brass", "brass", bevel=0.04) for sx in (1, -1)],
     [cyl(0.11, 0.02, (-0.52 + i * 0.26, -0.52 + j * 0.26, 0.895), "ink", sides=14, bevel=0) for i in range(5) for j in range(5)],
     tube([(0.92, 0.5, 0.9), (0.92, 0.5, 1.5)], 0.03, "ink"), ball(0.09, (0.92, 0.5, 1.56), "redglow", "glow"), tube([(-0.92, 0.5, 0.9), (-0.92, 0.5, 1.5)], 0.03, "ink"), ball(0.09, (-0.92, 0.5, 1.56), "redglow", "glow"))
join("mine_cap", lathe([(0.11, 0), (0.115, 0.03), (0.07, 0.08), (0.03, 0.09)], (0, 0, 0), "coral", sides=14), torus(0.105, 0.014, (0, 0, 0.02), "cream", seg=14, sides=5), ball(0.03, (0, 0, 0.1), "brass", "brass", sub=1))
def mine():
    o = [ball(0.1, (0, 0, 0.1), "ink", sub=2), torus(0.1, 0.012, (0, 0, 0.1), "steel", seg=16, sides=5)]
    for i in range(12):
        z = 1 - 2 * (i + 0.5) / 12; a = i * 2.399963; r = math.sqrt(1 - z * z); v = Vector((math.cos(a) * r, math.sin(a) * r, z))
        o.append(ball(0.022, Vector((0, 0, 0.1)) + v * 0.112, "coral", sub=1))
    return o
join("seamine", mine())

# the betting console: every table has one at its right front corner
join("bet_console", cyl(0.2, 0.06, (0, 0, 0.03), "brass", "brass", sides=18), cyl(0.06, 0.86, (0, 0, 0.45), "wood2", sides=12), box((0.5, 0.34, 0.13), (0, 0, 0.94), "wood", bevel=0.05, rot=(0.5, 0, 0)), box((0.54, 0.38, 0.05), (0, 0.02, 0.9), "brass", "brass", bevel=0.02, rot=(0.5, 0, 0)),
     [box((0.052, 0.04, 0.03), (0.1 + (i % 3) * 0.062, -0.095 + (i // 3) * 0.052, 0.962 + (i // 3) * 0.028), "cream" if i < 9 else "coral", bevel=0.008, rot=(0.5, 0, 0)) for i in range(12)], box((0.05, 0.12, 0.02), (-0.2, -0.13, 0.95), "ink", bevel=0.004, rot=(0.5, 0, 0)))

# the coin of the last throw: helm on one side, kraken on the other
def coin():
    o = [cyl(1.1, 0.14, (0, 0, 0), "gold", "brass", sides=48, bevel=0.03), torus(1.02, 0.045, (0, 0, 0.07), "brass", "brass", seg=48, sides=6), torus(1.02, 0.045, (0, 0, -0.07), "brass", "brass", seg=48, sides=6)]
    o += [ball(0.03, (math.cos(a) * 0.9, math.sin(a) * 0.9, sz * 0.075), "cream", sub=1) for a in (i * math.pi / 12 for i in range(24)) for sz in (1, -1)]
    o += [torus(0.42, 0.05, (0, 0, 0.09), "wood2", seg=28, sides=6), ball(0.11, (0, 0, 0.09), "wood2", scale=(1, 1, 0.5))] + [box((1.36, 0.075, 0.06), (0, 0, 0.09), "wood2", rot=(0, 0, a), bevel=0.02) for a in (i * math.pi / 4 for i in range(4))]
    o += [ball(0.34, (0, 0.14, -0.07), "pink", scale=(1, 1.1, 0.3))] + [ball(0.055, (sx * 0.12, 0.12, -0.17), "white", sub=2) for sx in (1, -1)] + [ball(0.026, (sx * 0.12, 0.12, -0.215), "ink", sub=1) for sx in (1, -1)]
    for i in range(6):
        x = -0.35 + i * 0.14
        o += tube([(x * 0.7, -0.1, -0.09), (x * 1.3, -0.35, -0.09), (x * 1.7, -0.5, -0.09), (x * 1.5, -0.62, -0.09)], 0.05, "pink", sides=6)
    return o
join("big_coin", coin())

done("tables2", {"*": 6500})
