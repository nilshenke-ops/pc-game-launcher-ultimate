"""The castle, the beach, the farm and the lake on both sides of the town. Measures from lands.json (shared/lands.ts)."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "wood.py")).read().split("# ───────── the wood ─────────")[0])
J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lands.json"))); P = {}
PAL.update({k: hex_rgb(v) for k, v in dict(st1="#B9AFA2", st2="#A79C90", st3="#CBC1B1", st4="#8F857C", slate="#4B5F86", slate2="#5B7099", slate3="#3E5075", banner="#C23B4E", sand="#F0D9A6", sand2="#E6C98E", sand3="#F7E6BE", wet="#C9AC78", barn="#B8402F", barn2="#A33628", barnw="#F4EAD6", roofb="#5B5563", hay="#E9C25A", hay2="#D6A93F", hay3="#F4D984", earth="#7A5638", earth2="#8C6644", wheat="#E3C15C", wheat2="#CFA544", palm1="#2E6B3E", palm2="#4E9A48", palm3="#9BD05F", pig="#F2A9A9", pig2="#E38D8F", cowd="#4A3A36", iron="#58606B", mud="#6B4A34", corn1="#3E7A35", corn2="#62A244", corn3="#A9CF62", lake1="#3F9DB0", lake2="#5DB9C4", lake3="#83D0CF", pad1="#4D9A4A", pad2="#6FBE57").items()})
def q3(a, b, c, d, y0, y1): return (b - a, d - c, y1 - y0), ((a + b) / 2, -(c + d) / 2, (y0 + y1) / 2)
def bx(a, b, c, d, y0, y1, col, bevel=0.03): s, l = q3(min(a, b), max(a, b), min(c, d), max(c, d), y0, y1); return box(s, l, col, bevel=bevel)
def paint(o, fn): # colours by place
    at = o.data.color_attributes["Col"].data; m = o.matrix_world
    for p in o.data.polygons:
        c = fn(m @ p.center)
        for li in p.loop_indices: at[li].color = (*c, 1)
    return o
def ways(idx, wide, e="edge", w_="way", h=0.0): o = []; return [n for k, i in enumerate(idx) for l in [J["LAND_WAYS"][i]] for n in (ribbon([tuple(p) for p in l], wide + 0.5, e, h + 0.012 + k * 0.0007), ribbon([tuple(p) for p in l], wide, w_, h + 0.026 + k * 0.0007))]
def near_way(x, z, r):
    for l in J["LAND_WAYS"]:
        for (ax, az), (bx_, bz) in zip(l, l[1:]):
            L = (bx_ - ax) ** 2 + (bz - az) ** 2; t = max(0, min(1, ((x - ax) * (bx_ - ax) + (z - az) * (bz - az)) / L))
            if math.hypot(ax + (bx_ - ax) * t - x, az + (bz - az) * t - z) < r: return True
    return False
def bloom(x, z, seed, h=0.0, n=6, cols=("w", "sun", "pink2", "lila", "coral2")): g = R(seed); c = cols[seed % len(cols)]; return tuft(x, z, seed, "moss2", 1.3) + [n_ for _ in range(n) for px, py, q in [(x + g.uniform(-0.45, 0.45), -z + g.uniform(-0.45, 0.45), g.uniform(0.2, 0.36))] for n_ in (pipe([(px, py, h), (px, py, h + q)], 0.011, "oakl3", sides=3), cyl(0.03, 0.05, (px, py, h + q + 0.02), c, sides=6, r2=0.085, bevel=0))]
def wild(n, x0, x1, z0, z1, seed, skip=lambda x, z: False, bushes=True):
    g = R(seed); o = []
    for k in range(n):
        x, z = g.uniform(x0, x1), g.uniform(z0, z1)
        if near_way(x, z, 1.9) or skip(x, z): continue
        o += bloom(x, z, k) if k % 4 == 0 else tuft(x, z, k, ("moss2", "oakl", "oakl2")[k % 3], 1.5) if k % 4 < 3 else foliage([((x, -z, 0.2), g.uniform(0.35, 0.6)), ((x + 0.4, -z + 0.15, 0.15), 0.34)], ("lf1", "lf2", "lf3") if k % 8 == 3 else ("lg1", "lg2", "lg3"), 0.24, k, 6) if bushes and k % 12 < 8 else [lump((x, -z, 0.08), g.uniform(0.2, 0.45), ("rock", "rock2", "rock3")[k % 3], k, 2, 0.2, (1.2, 1, 0.7))]
    return o

# ───────── grounds ─────────
GREEN = ("moss3", "moss", "moss2", "oakl")
def moat_hole(x, z): return any(a < x < b and c < z < d for a, b, c, d in J["MOAT"])
@prop
def l_west():
    C = J["CASTLE"]; o = [meadow(-132, -44, -92, 20, 2.2, GREEN, seed=11)] + ways((0, 1, 2, 3, 4, 5, 6), 2.6)
    for a, b, c, d in J["MOAT"]: o.append(meadow(a, b, c, d, 1.6, ("lake1", "lake2", "lake1"), 0.05, 4))
    g = R(3); ring = [(-118.7, -62.7, -65.3, -62.7), (-65.3, -62.7, -65.3, -40.2), (-65.3, -35.8, -65.3, -13.3), (-65.3, -13.3, -118.7, -13.3), (-118.7, -13.3, -118.7, -62.7), (-113.3, -57.3, -94.2, -57.3), (-89.8, -57.3, -70.7, -57.3), (-70.7, -57.3, -70.7, -40.2), (-70.7, -35.8, -70.7, -18.7), (-70.7, -18.7, -113.3, -18.7), (-113.3, -18.7, -113.3, -57.3)]
    for x0, z0, x1, z1 in ring: # the edge of the moat: rough blocks
        L = math.hypot(x1 - x0, z1 - z0); n = round(L / 1.0)
        for k in range(n): t = (k + 0.5) / n; o.append(box((0.5 if x0 == x1 else L / n - 0.05, 0.5 if z0 == z1 else L / n - 0.05, g.uniform(0.2, 0.34)), (x0 + (x1 - x0) * t, -(z0 + (z1 - z0) * t), 0.1), ("st1", "st2", "st4")[k % 3], bevel=0.04))
    for k in range(34): # reeds and lilies in it
        a, b, c, d = g.choice(J["MOAT"]); x, z = g.uniform(a + 0.5, b - 0.5), g.uniform(c + 0.5, d - 0.5); o += [cyl(0.34, 0.02, (x, -z, 0.07), "pad1", sides=12, bevel=0)] + ([ball(0.1, (x, -z, 0.13), ("pink2", "w")[k % 2], sub=1)] if k % 3 == 0 else [])
    for bridge, along_ in (((-68, C["east"]), 0), ((C["north"], -60), 1)): # wooden bridges with chains
        x, z = bridge; n = 17
        for k in range(n): t = -3.1 + 6.2 * (k + 0.5) / n; o.append(box((0.34, 4.0, 0.08) if not along_ else (4.0, 0.34, 0.08), (x + (t if not along_ else 0), -z + (t if along_ else 0), 0.07), ("plank", "plank2", "oakb2")[k % 3], bevel=0.015))
        for s in (-1, 1):
            pt = lambda t, h: (x + (t if not along_ else s * 2.15), -z + (t if along_ else s * 2.15), h); o += [pipe([pt(t, -0.1), pt(t, 1.05)], 0.07, "oakb", sides=7) for t in (-3, -1, 1, 3)] + [pipe([pt(-3, 0.98), pt(3, 0.98)], 0.05, "oakb2", sides=6), pipe([pt(-3, 0.5), pt(3, 0.5)], 0.035, "oakb2", sides=6)]
    o.append(blades(2600, -131, -50.5, -91, 18, 3, lambda x, z: -119.5 < x < -64.5 and -63.5 < z < -12.5 or near_way(x, z, 1.7)))
    o += wild(300, -131, -51, -91, 18, 5, lambda x, z: -119.5 < x < -64.5 and -63.5 < z < -12.5)
    o.append(meadow(C["x0"] + 1.6, C["x1"] - 1.6, C["z0"] + 1.6, C["z1"] - 1.6, 1.3, ("st2", "way", "st1", "way"), 0.03, 7)) # the yard
    o += [bx(C["x1"] - 1.7, C["x1"] + 1, C["east"] - 2, C["east"] + 2, 0.0, 0.05, "st2", 0), bx(C["north"] - 2, C["north"] + 2, C["z0"] - 1, C["z0"] + 1.7, 0.0, 0.05, "st2", 0)]
    for k in range(60): x = -131 + k * 1.47; o.append(lump((x, -19.9 + g.uniform(-0.25, 0.2), 0.1), g.uniform(0.5, 1.15), ("rock", "rock2", "rock3")[k % 3], k, 2, 0.2, (1, 1, 0.8))) # the shore
    return o
@prop
def l_parkgrass(): # grass, flowers and bushes on the lawn of the park, not on its ways and not under the rides
    D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "park.json"))); low = [(a[0], a[2]) for a in D["coaster"] + D["flume"] if a[1] < 1.6]; K = D["KRAKEN"]
    W_ = [([(0, -85.4), (0, -91)], 6.0), ([(0, -90.4), (-14, -93.6), (-27, -93.6), (-38, -93.4)], 4.0), ([(-27.1, -93.4), (-27.1, -96.6)], 3.4), ([(0, -90.4), (12, -92), (17, -96.6), (21.4, -97.4)], 4.0), ([(21.4, -96), (21.4, -99.6)], 3.2), ([(16, -94), (22, -90.4), (32, -86.8)], 3.0), ([(0, -90), (0, -93.6)], 5.4), ([(-11.4, -92.8), (-12.6, -104.4), (-2, -109.6), (10, -109.6), (13.2, -100), (14, -94.6)], 2.4), ([(10.6, -109.4), (12.2, -118), (12.4, -134), (11.8, -153)], 3.0)]
    def no(x, z):
        if math.hypot(x, z + 90.4) < 6.2 or math.hypot(x + 27, z + 94) < 3.8 or math.hypot(x - 21.4, z + 97) < 3.8 or math.hypot(x + 37, z + 94) < 3.8 or math.hypot(x - K["x"], z - K["z"]) < 7.6 or abs(x) < 6 and -102 < z < -90 or 11 < x < 21 and -121 < z < -107 or abs(x) > 41.4 or z > -87.5: return True
        if (-37 < x < -15 or 12 < x < 29) and -106 < z < -94: return True
        if any(math.hypot(x - a, z - b) < 1.7 for a, b in low[::4]): return True
        for l, q in W_:
            for (ax, az), (bx_, bz) in zip(l, l[1:]):
                t = max(0, min(1, ((x - ax) * (bx_ - ax) + (z - az) * (bz - az)) / max(0.01, (bx_ - ax) ** 2 + (bz - az) ** 2)))
                if math.hypot(ax + (bx_ - ax) * t - x, az + (bz - az) * t - z) < q / 2 + 0.6: return True
        return False
    o = [blades(4200, -42, 42, -149.5, -87, 21, no, tall=0.26)]; g = R(22) # nothing one could run into
    for k in range(200): x, z = g.uniform(-41, 41), g.uniform(-149, -88); o += [] if no(x, z) else bloom(x, z, k) if k % 2 else tuft(x, z, k, ("moss2", "oakl", "oakl2")[k % 3], 1.5)
    return o
@prop
def l_beach():
    wx = J["BEACH"]["water"]; edge = lambda z: wx + 3.2 * math.sin(z * 0.11) + 1.3 * math.sin(z * 0.27 + 1); g = R(6)
    o = [meadow(44, 132, -58, 20, 2, ("sand2", "sand", "sand3", "sand"), seed=12), meadow(44, 56, -60, 20, 2, GREEN, 0.008, 13, hole=lambda x, z: x > 51 + 2 * math.sin(z * 0.3))] + ways((9, 10, 11, 12), 2.4, "plank2", "plank")
    for w0, h, c in ((0, 0.03, "wet"), (1.6, 0.045, "foam"), (2.0, 0.055, "lake3"), (6, 0.062, "lake2"), (11, 0.068, "lake1")): # the sea comes in over the sand
        n = 40; o.append(up(raw([p for i in range(n + 1) for z in [-60 + 80 * i / n] for p in ((edge(z) + w0 + 0.3 * math.sin(z + w0), -z, h), (150, -z, h))], [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(n)], c, smooth_normals=False)))
    for k in range(5): z0 = -52 + k * 15; o.append(up(raw([p for i in range(9) for z in [z0 + i * 1.1] for x in [edge(z) + 7 + k % 2 * 3 + math.sin(i * 0.8) * 0.4] for p in ((x, -z, 0.075), (x + 0.3 * math.sin(math.pi * i / 8) + 0.02, -z, 0.075))], [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(8)], "foam", smooth_normals=False)))
    for k in range(70): # shells, starfish, pebbles
        x, z = g.uniform(56, 111), g.uniform(-56, 18)
        if near_way(x, z, 1.6): continue
        o += [ball(0.12, (x, -z, 0.04), ("w", "pink2", "sand3")[k % 3], sub=1, scale=(1, 0.8, 0.5))] if k % 3 else [pipe([(x, -z, 0.05), (x + math.cos(t) * 0.24, -z + math.sin(t) * 0.24, 0.03)], 0.05, "coral2", sides=5, r2=0.02) for t in (TAU * i / 5 for i in range(5))]
    for k in range(60): x, z = g.uniform(45, 52), g.uniform(-58, 18); o += bloom(x, z, k) if k % 3 == 0 else tuft(x, z, k, "oakl", 1.6)
    for k in range(40): x, z = g.uniform(53, 108), g.choice((g.uniform(-58, -52), g.uniform(-58, 18))); o += tuft(x, z, k, "wheat2", 2) if not near_way(x, z, 1.5) and not (64 < x < 80 and -6 < z < 9) else [] # marram
    for k in range(31): x = 51.5 + k * 1.95; o += [pipe([(x, -19.75, -0.2), (x, -19.75, 0.62)], 0.13, "plank2", sides=7)] + [pipe([(x, -19.75, 0.5), (x + 0.97, -19.75, 0.38), (x + 1.95, -19.75, 0.5)], 0.035, "w", sides=5)]
    return o
@prop
def l_farm():
    g = R(8); o = [meadow(44, 132, -152, -57.5, 2.2, ("moss", "moss2", "oakl", "oakl2"), seed=14)] + ways((11, 12, 13, 14, 15, 16, 17, 18), 2.3, "earth", "earth2")
    for F, c in ((J["FIELD_CORN"], ("earth", "mud", "earth2")), (J["FIELD_SUN"], ("earth", "mud", "earth2")), (dict(x0=106, x1=128, z0=-151, z1=-130), ("earth", "earth2", "mud"))): o.append(meadow(F["x0"] - 0.6, F["x1"] + 0.6, F["z0"] - 0.6, F["z1"] + 0.6, 1.5, c, 0.015, 9))
    for k in range(13): o.append(ribbon([(106.5, -150 + k * 1.6), (127.5, -150 + k * 1.6)], 0.5, "earth2", 0.05))
    for x, z, r in ((62, -108, 2.3), (66.5, -104, 1.5)): o += [disc(x, z, r + 0.3, "mud", 0.02, 22, wob=0.25), disc(x, z, r, "earth", 0.03, 22, wob=0.3, seed=4)]
    for a, b, c, d in J["FARM_FENCES"]: # split-rail fence
        L = math.hypot(c - a, d - b); n = max(1, round(L / 2.0))
        for k in range(n + 1): t = k / n; o.append(pipe([(a + (c - a) * t, -(b + (d - b) * t), -0.1), (a + (c - a) * t + 0.02, -(b + (d - b) * t), 1.18)], 0.075, "oakb", sides=7))
        for h in (0.42, 0.72, 1.02):
            for k in range(n): t, u = k / n, (k + 1) / n; w_ = 0.05 if (k + int(h * 10)) % 2 else -0.05; o.append(pipe([(a + (c - a) * t + w_, -(b + (d - b) * t) + w_, h + g.uniform(-0.03, 0.03)), (a + (c - a) * u + w_, -(b + (d - b) * u) + w_, h + g.uniform(-0.03, 0.03))], 0.045, ("plank", "oakb2")[k % 2], sides=5))
    def skip(x, z): return 56 < x < 76 and -93 < z < -77 or 84 < x < 98 and -84 < z < -73 or 50 < x < 130 and z < -126 or 108 < x < 116 and -84 < z < -76
    o.append(blades(2400, 51, 131, -126, -60, 4, lambda x, z: skip(x, z) or near_way(x, z, 1.6)))
    o += wild(260, 51, 131, -126, -58, 15, skip)
    for x0, x1, z0, z1 in ((105, 125, -121, -101), (79, 99, -121, -101)): o += [n for k in range(50) for n in tuft(g.uniform(x0, x1), g.uniform(z0, z1), k, ("oakl", "oakl2")[k % 2], 1.3)]
    o += [bx(60, 66, -113, -112.3, 0, 0.5, "plank2"), bx(60.15, 65.85, -112.95, -112.35, 0.34, 0.44, "wheat", 0), bx(95, 99, -121.4, -120.7, 0, 0.5, "iron"), bx(95.1, 98.9, -121.3, -120.8, 0.38, 0.44, "lake2", 0)] # trough and water
    return o
def in_lake(x, z, k=1.0): L = J["LAKE"]; t = math.atan2(z - L["z"], x - L["x"]); w_ = 1 + 0.07 * math.sin(t * 3 + 1) + 0.05 * math.sin(t * 5); return ((x - L["x"]) / (L["rx"] * w_)) ** 2 + ((z - L["z"]) / (L["rz"] * w_)) ** 2 < k * k
@prop
def l_lake():
    g = R(9); L = J["LAKE"]; I = L["island"]; o = [meadow(-44, 132, -266, -221.5, 2.4, ("moss3", "moss", "moss2", "oakl2"), seed=16), meadow(44, 132, -222, -151.5, 2.2, ("moss3", "moss", "moss2", "oakl2"), seed=17)] + ways((18, 19, 20, 21, 22, 23, 24, 25), 2.3)
    def sheet(k, c, h, e=48): w_ = lambda t: 1 + 0.07 * math.sin(t * 3 + 1) + 0.05 * math.sin(t * 5); return up(raw([(L["x"], -L["z"], h)] + [(L["x"] + math.cos(t) * L["rx"] * k * w_(t), -(L["z"] + math.sin(t) * L["rz"] * k * w_(t)), h) for t in (TAU * i / e for i in range(e))], [(0, i + 1, (i + 1) % e + 1) for i in range(e)], c, smooth_normals=False))
    o += [sheet(1.05, "wet", 0.03), sheet(1.0, "lake3", 0.045), sheet(0.9, "lake2", 0.055), sheet(0.68, "lake1", 0.063)]
    o += [disc(I["x"], I["z"], I["r"] + 0.6, "lake3", 0.07, 30, wob=0.12), disc(I["x"], I["z"], I["r"], "sand2", 0.08, 30, wob=0.12), disc(I["x"], I["z"], I["r"] - 1.1, "moss2", 0.095, 30, wob=0.12)]
    for i, (x, z) in enumerate(J["PADS"]): # the big pads one can bounce on
        o += [lathe([(0, 0.3), (0.95, 0.3), (1.15, 0.4), (1.22, 0.38), (1.0, 0.2), (0.3, 0.1)], (x, -z, 0), "pad2", sides=22), raw([(x, -z, 0.315), (x + 1.12, -z + 0.28, 0.4), (x + 1.12, -z - 0.28, 0.4)], [(0, 2, 1)], "lake2")] + [pipe([(x, -z, 0.32), (x + math.cos(t) * 1.0, -z + math.sin(t) * 1.0, 0.33)], 0.025, "pad1", sides=4) for t in (0.9, 1.9, 2.9, 3.9, 4.9)]
        if i % 2: o += [ball(0.2, (x - 0.5 + math.cos(t) * 0.17, -z + math.sin(t) * 0.17, 0.5), ("pink2", "w")[i % 4 // 2], sub=2, scale=(0.55, 0.55, 1.2)) for t in (TAU * k / 6 for k in range(6))] + [ball(0.1, (x - 0.5, -z, 0.52), "sun", sub=1)]
    for k in range(70): # reeds, small lilies, stones around
        t = g.random() * TAU; q = g.uniform(0.93, 1.04); x, z = L["x"] + math.cos(t) * L["rx"] * q, L["z"] + math.sin(t) * L["rz"] * q
        if 89 < x < 95 and z > -208: continue
        o += [n for j in range(4) for px, py, h in [(x + g.uniform(-0.5, 0.5), -z + g.uniform(-0.5, 0.5), g.uniform(1.0, 1.7))] for n in (pipe([(px, py, 0), (px + 0.06, py, h)], 0.02, "oakl3", sides=4), pipe([(px + 0.06, py, h), (px + 0.07, py, h + 0.28)], 0.05, "plank2", sides=6))] if k % 2 else [lump((x, -z, 0.06), g.uniform(0.3, 0.7), ("rock", "rock2", "rock3")[k % 3], k, 2, 0.2, (1.2, 1, 0.6))]
    for k in range(30):
        x, z = g.uniform(65, 120), g.uniform(-226, -190)
        if in_lake(x, z, 0.88) and math.hypot(x - I["x"], z - I["z"]) > 9: o += [cyl(0.36, 0.02, (x, -z, 0.08), "pad1", sides=12, bevel=0)] + ([ball(0.1, (x, -z, 0.14), "pink2", sub=1)] if k % 3 == 0 else [])
    Q = L["jetty"]; n = 50
    for k in range(n): z = Q["z1"] + (Q["z0"] - Q["z1"]) * (k + 0.5) / n; o.append(box((2.2, 0.35, 0.07), ((Q["x0"] + Q["x1"]) / 2 + g.uniform(-0.03, 0.03), -z, 0.3), ("plank", "plank2", "oakb2")[k % 3], bevel=0.012))
    for k in range(9): z = Q["z1"] - 0.3 - k * 2.38; o += [pipe([(x, -z, -0.1), (x, -z, 0.95 if k % 2 == 0 else 0.4)], 0.09, "oakb", sides=7) for x in (Q["x0"] + 0.06, Q["x1"] - 0.06)]
    o.append(blades(4200, -43, 131, -264, -153, 5, lambda x, z: in_lake(x, z, 1.06) or x < 46 and z > -224 or near_way(x, z, 1.6)))
    o += wild(560, -43, 131, -264, -153, 19, lambda x, z: in_lake(x, z, 1.1) or x < 46 and z > -224)
    for cx, cz, c in ((-20, -254, "lila"), (6, -228, "coral2"), (44, -254, "sun"), (118, -250, "pink2"), (124, -160, "w"), (50, -212, "lila")): # fields of flowers in one colour
        for k in range(46): a, r = g.random() * TAU, math.sqrt(g.random()) * 5.5; x, z = cx + math.cos(a) * r, cz + math.sin(a) * r * 0.7; o += bloom(x, z, k, n=6, cols=(c,)) if not near_way(x, z, 1.8) else []
    x, z = J["CAMP"]; o += [disc(x, z, 3, "way", 0.034, 24, wob=0.1)] + [lump((x + math.cos(t) * 0.75, -z + math.sin(t) * 0.75, 0.1), 0.2, ("rock", "rock2")[i % 2], i, 1, 0.2) for i, t in enumerate(TAU * k / 10 for k in range(10))] + [pipe([(x + math.cos(t) * 0.5, -z + math.sin(t) * 0.5, 0.08), (x, -z, 0.5)], 0.08, "oakb", sides=7) for t in (0.2, 1.7, 3.1, 4.6)] + [lathe([(0, 0), (0.22, 0.12), (0.18, 0.36), (0, 0.85)], (x, -z, 0.16), "ember", "glow", sides=9), lathe([(0, 0.02), (0.13, 0.1), (0, 0.5)], (x, -z - 0.1, 0.16), "sun", "glow", sides=8)]
    for k, (a, b) in enumerate(((60.6, -191.2), (65.4, -190.8), (63.2, -192.2))): o += shift([cyl(0.25, 1.7, (0, 0, 0.27), "oakb", sides=12, rot=(0, P2, 0), bevel=0.02), cyl(0.2, 1.72, (0, 0, 0.27), "oakb2", sides=12, rot=(0, P2, 0), bevel=0)], a, -b, (0.7, -0.7, 0)[k])
    return o

# ───────── castle ─────────
def stones(a, b, c, d, y0, y1, seed, face): # single blocks that stand out of a wall; face = (nx, nz)
    g = R(seed); o = []; nx, nz = face; L = (d - c) if nx else (b - a); n = round(L * (y1 - y0) * 0.85)
    for k in range(n):
        u, h = g.uniform(0.35, L - 0.35), y0 + 0.25 + round(g.uniform(0, (y1 - y0 - 0.5) / 0.42)) * 0.42; w_ = g.uniform(0.35, 0.75)
        x = (b if nx > 0 else a) if nx else a + u; z = (d if nz > 0 else c) if nz else c + u
        o.append(box((0.07 if nx else w_, 0.07 if nz else w_, 0.34), (x + nx * 0.015, -(z + nz * 0.015), h), ("st1", "st2", "st3", "st4")[k % 4], bevel=0))
    return o
def merlons(x0, z0, x1, z1, y): L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / 1.5)); al = abs(x1 - x0) > abs(z1 - z0); o = [bx(min(x0, x1) - (0 if al else 0.18), max(x0, x1) + (0 if al else 0.18), min(z0, z1) - (0.18 if al else 0), max(z0, z1) + (0.18 if al else 0), y - 0.06, y + 0.55, "st2")]; return o + [n_ for k in range(n) for t in [(k + 0.5) / n] for X, Z in [(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)] for n_ in (box((0.8 if al else 0.4, 0.4 if al else 0.8, 0.62), (X, -Z, y + 0.84), ("st1", "st3")[k % 2], bevel=0.04), box((0.88 if al else 0.48, 0.48 if al else 0.88, 0.1), (X, -Z, y + 1.18), "st4", bevel=0.03))]
def torch(x, y, z, dx=0, dy=0): return [pipe([(x, y, z - 0.25), (x + dx * 0.24, y + dy * 0.24, z + 0.12)], 0.035, "iron", sides=5), lathe([(0.05, 0), (0.12, 0.14), (0.1, 0.16)], (x + dx * 0.26, y + dy * 0.26, z + 0.1), "iron", sides=8), lathe([(0, 0), (0.1, 0.1), (0.07, 0.26), (0, 0.46)], (x + dx * 0.26, y + dy * 0.26, z + 0.22), "ember", "glow", sides=7), ball(0.07, (x + dx * 0.26, y + dy * 0.26, z + 0.34), "sun", "glow", sub=1)]
def flag(x, y, z, h=1.6, c="banner", c2="sun"): return [pipe([(x, y, z), (x, y, z + h)], 0.045, "plank2", sides=6), ball(0.09, (x, y, z + h), "sun", "brass", sub=1)] + [raw([(x + 0.03 + i * 0.28, y + math.sin(i * 1.1) * 0.08, z + h - 0.08 - j * 0.34 - i * 0.045 * (1 - 2 * j / 2)) for i in range(5) for j in range(3)], [(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(4) for j in range(2)] + [(i * 3 + j + 3, i * 3 + j + 4, i * 3 + j + 1, i * 3 + j) for i in range(4) for j in range(2)], c)]
def cloth(x, y, z, nx, ny, w_, h, c, c2="sun"): # a banner on a wall
    sx, sy = -ny, nx; p = lambda u, v, e=0.05: (x + sx * u + nx * e, y + sy * u + ny * e, z - v); f = [(0, 1, 2, 3, 4), (4, 3, 2, 1, 0)]
    return [raw([p(-w_ / 2, 0), p(w_ / 2, 0), p(w_ / 2, h * 0.84), p(0, h), p(-w_ / 2, h * 0.84)], f, c), raw([p(-w_ / 2, h * 0.1, 0.06), p(w_ / 2, h * 0.1, 0.06), p(w_ / 2, h * 0.16, 0.06), p(-w_ / 2, h * 0.16, 0.06)], [(0, 1, 2, 3), (3, 2, 1, 0)], c2), ball(w_ * 0.2, p(0, h * 0.46, 0.06), c2, sub=2, scale=(0.3 if nx else 1, 0.3 if ny else 1, 1)), pipe([p(-w_ / 2 - 0.08, 0), p(w_ / 2 + 0.08, 0)], 0.035, "sun", "brass", sides=6)]
@prop
def l_castle():
    C = J["CASTLE"]; x0, x1, z0, z1, T_ = C["x0"], C["x1"], C["z0"], C["z1"], C["top"]; L = C["wall"]; e, n = C["east"], C["north"]; o = []
    walls = [(x1 - L, x1, z0, e - 2), (x1 - L, x1, e + 2, z1), (x0, n - 2, z0, z0 + L), (n + 2, x1, z0, z0 + L), (x0, x0 + L, z0, z1), (x0, x1, z1 - L, z1)]
    for i, (a, b, c, d) in enumerate(walls):
        s, l = q3(a, b, c, d, 0, T_ - 0.06); o.append(box(s, l, ("st2", "st1")[i % 2], bevel=0.02)); f = [(1, 0), (-1, 0)] if b - a < d - c else [(0, 1), (0, -1)]
        for k, fc in enumerate(f): o += stones(a, b, c, d, 0, T_, i * 9 + k, fc)
        o.append(bx(a - 0.12, b + 0.12, c - 0.12, d + 0.12, 0, 0.45, "st4", 0.06))
    for a, b, c, d in ((x1 - L, x1, e - 2, e + 2), (n - 2, n + 2, z0, z0 + L)): # the gates: an arch, a raised portcullis, two banners
        ew = b - a < d - c; o.append(bx(a, b, c, d, 3.5, T_ - 0.06, "st1")); mid = ((a + b) / 2, (c + d) / 2)
        for k in range(9):
            t = math.pi * (k + 0.5) / 9; u, h = math.cos(t) * 2.0, 2.55 + math.sin(t) * 1.05; o.append(box((L + 0.3 if ew else 0.62, 0.62 if ew else L + 0.3, 0.42), (mid[0] + (0 if ew else u), -mid[1] + (u if ew else 0), h), ("st3", "st4")[k % 2], rot=((0, 0, 0)), bevel=0.05))
        for k in range(8): u = -1.6 + k * 0.457; o.append(pipe([(mid[0] + (0 if ew else u), -mid[1] + (u if ew else 0), 3.5), (mid[0] + (0 if ew else u), -mid[1] + (u if ew else 0), 2.95)], 0.045, "iron", sides=5, r2=0.03))
        o += [n_ for s in (-1, 1) for n_ in (cloth(x1 + 0.02, -e + s * 3.1, 3.7, 1, 0, 0.95, 2.2, "banner") + torch(x1 + 0.03, -e + s * 2.35, 2.1, 1, 0) if ew else cloth(n + s * 3.1, -z0 + 0.02, 3.7, 0, 1, 0.95, 2.2, "slate2") + torch(n + s * 2.35, -z0 + 0.03, 2.1, 0, 1))]
    w_ = C["walk"]
    for a, b, c, d in ((x0 + L, x0 + w_, z0 + L, z1 - L), (x1 - w_, x1 - L, z0 + L, z1 - L), (x0 + L, x1 - L, z0 + L, z0 + w_), (x0 + L, x1 - L, z1 - w_, z1 - L)): # the wooden walk on the inside, on beams
        ew = b - a > d - c; m = round(max(b - a, d - c) / 0.5)
        for k in range(m): t = (k + 0.5) / m; o.append(box(((b - a) / m - 0.03, d - c, 0.1) if ew else (b - a, (d - c) / m - 0.03, 0.1), (a + (b - a) * t if ew else (a + b) / 2, -((c + d) / 2 if ew else c + (d - c) * t), T_ - 0.05), ("plank", "plank2", "oakb2")[k % 3], bevel=0.01))
        for k in range(0, m, 5):
            t = (k + 0.5) / m; X, Z = (a + (b - a) * t, (c + d) / 2) if ew else ((a + b) / 2, c + (d - c) * t); ix, iz = (0, 1 if c < -40 else -1) if ew else (1 if a < -92 else -1, 0); o.append(pipe([(X - ix * 0.55, -Z + iz * 0.55, 3.0), (X + ix * 0.55, -Z - iz * 0.55, T_ - 0.14)], 0.08, "oakb", sides=6))
    for a, b, c, d in ((x0 + L - 0.05, x0 + L, z0, z1), ): pass
    for a, b, c, d in walls: o.append(bx(a, b, c, d, T_ - 0.08, T_, "st3", 0)) if True else None
    for a, b, c, d in ((x1 - L, x1, e - 2, e + 2), (n - 2, n + 2, z0, z0 + L)): o.append(bx(a, b, c, d, T_ - 0.08, T_, "st3", 0))
    o += merlons(x0 + 0.18, z0, x0 + 0.18, z1, T_) + merlons(x1 - 0.18, z0, x1 - 0.18, z1, T_) + merlons(x0, z0 + 0.18, x1, z0 + 0.18, T_) + merlons(x0, z1 - 0.18, x1, z1 - 0.18, T_)
    S = J["STAIR"]
    def rail(a, b): m = max(1, round(math.dist(a, b) / 1.3)); return [pipe([(a[0], -a[1], a[2] + 0.98), (b[0], -b[1], b[2] + 0.98)], 0.05, "oakb2", sides=6), pipe([(a[0], -a[1], a[2] + 0.52), (b[0], -b[1], b[2] + 0.52)], 0.03, "oakb2", sides=5)] + [pipe([(a[0] + (b[0] - a[0]) * k / m, -(a[1] + (b[1] - a[1]) * k / m), a[2] + (b[2] - a[2]) * k / m), (a[0] + (b[0] - a[0]) * k / m, -(a[1] + (b[1] - a[1]) * k / m), a[2] + (b[2] - a[2]) * k / m + 1.02)], 0.045, "oakb", sides=6) for k in range(m + 1)]
    for a, b in (((x0 + w_, z0 + w_, T_), (x0 + w_, z1 - w_, T_)), ((x1 - w_, z0 + w_, T_), (x1 - w_, z1 - w_, T_)), ((x0 + w_, z0 + w_, T_), (x1 - w_, z0 + w_, T_)), ((x0 + w_, z1 - w_, T_), (S["x1"], z1 - w_, T_)), ((S["x1"] + 2, z1 - w_, T_), (x1 - w_, z1 - w_, T_)), ((S["x1"] + 2, S["z0"], T_), (S["x1"] + 2, S["z1"], T_)), ((S["x1"], S["z0"], T_), (S["x1"] + 2, S["z0"], T_)), ((S["x0"], S["z0"], 0), (S["x1"], S["z0"], T_))): o += rail(a, b)
    m = 20
    for k in range(m): a = S["x0"] + (S["x1"] - S["x0"]) * k / m; h = T_ * (k + 1) / m; o.append(bx(a, a + (S["x1"] - S["x0"]) / m, S["z0"], S["z1"], 0, h, ("st1", "st2", "st3")[k % 3], 0.02))
    o.append(bx(S["x1"], S["x1"] + 2, S["z0"], S["z1"], 0, T_, "st2"))
    for i, (x, z) in enumerate(J["TOWERS"]): # round towers with a slate roof on posts
        r = 2.95; y = -z; o.append(lathe([(r + 0.35, 0), (r + 0.3, 0.5), (r + 0.02, 0.62), (r, 3.4), (r + 0.22, 3.75), (r + 0.22, T_), (0, T_)], (x, y, 0), "st2", sides=20))
        g = R(i + 40)
        for k in range(64): t, h = g.random() * TAU, 0.8 + (k % 7) * 0.4; o.append(box((0.1, g.uniform(0.35, 0.7), 0.32), (x + math.cos(t) * r, y + math.sin(t) * r, h), ("st1", "st3", "st4")[k % 3], rot=(0, 0, t), bevel=0.025))
        s, q = (1 if x > -92 else -1), (1 if z > -38 else -1)
        for k in range(20):
            t = TAU * (k + 0.5) / 20; cx, cz = math.cos(t), -math.sin(t)
            if cx * s < -0.3 and cz * q < 0.5 or cz * q < -0.3 and cx * s < 0.5: continue # open to the walls
            o += [box((0.36, 0.95, 0.6), (x + math.cos(t) * (r + 0.02), y + math.sin(t) * (r + 0.02), T_ + 0.3), "st1", rot=(0, 0, t), bevel=0.03)] + ([box((0.4, 0.6, 0.6), (x + math.cos(t) * (r + 0.02), y + math.sin(t) * (r + 0.02), T_ + 0.86), "st3", rot=(0, 0, t), bevel=0.04)] if k % 2 else [])
        o += [pipe([(x + sx * 1.85, y + sy * 1.85, T_), (x + sx * 1.85, y + sy * 1.85, T_ + 2.9)], 0.15, "oakb", sides=8) for sx in (-1, 1) for sy in (-1, 1)] + [lathe([(3.35, 0), (3.1, 0.08), (2.2, 1.15), (1.15, 2.75), (0.3, 4.3), (0, 4.7)], (x, y, T_ + 2.75), ("slate", "slate3")[i % 2], sides=16), lathe([(3.3, 0.0), (0, 0.3)], (x, y, T_ + 2.72), "oakb", sides=16)]
        for j in range(4): R0 = 3.3 - j * 0.75; o += [box((0.5, 0.6, 0.05), (x + math.cos(t) * (R0 - 0.15), y + math.sin(t) * (R0 - 0.15), T_ + 2.95 + j * 0.9 + (0.1 if j else 0)), ("slate2", "slate", "slate3")[(k + j) % 3], rot=(0, math.atan2(1.05 + j * 0.25, 0.9), t), bevel=0.01) for k in range(14 - j * 3) for t in [TAU * (k + 0.5 * (j % 2)) / (14 - j * 3)]]
        o += flag(x, y, T_ + 7.3, 1.7, ("banner", "teal")[i % 2])
        for t in (math.atan2(-q, s) + 0.5, math.atan2(-q, s) - 0.5): o += [box((0.1, 0.28, 1.0), (x + math.cos(t) * (r + 0.04), y + math.sin(t) * (r + 0.04), 2.2), "inky", rot=(0, 0, t), bevel=0.02)]
    return o
@prop
def l_hall(): # great hall, yard
    H = J["HALL"]; Y = J["YARD"]; x0, x1, z0, z1, h, t, D_ = H["x0"], H["x1"], H["z0"], H["z1"], H["h"], H["t"], H["door"]; o = [bx(x0, x1, z0, z1, 0.0, 0.045, "plank2", 0)]
    for a, b, c, d in ((x0, x0 + t, z0, z1), (x0, x1, z0, z0 + t), (x0, x1, z1 - t, z1), (x1 - t, x1, z0, D_ - 1.5), (x1 - t, x1, D_ + 1.5, z1)): o.append(bx(a, b, c, d, 0, h, "st3"))
    o += [bx(x1 - t, x1, D_ - 1.5, D_ + 1.5, 3, h, "st3")] + stones(x0, x1, z0, z1, 0, h, 3, (1, 0)) + stones(x0, x1, z0, z1, 0, h, 4, (0, 1)) + stones(x0, x1, z0, z1, 0, h, 5, (0, -1)) + stones(x0, x0 + t, z0, z1, 0, h, 6, (1, 0)) + stones(x0, x1, z0, z0 + t, 0, h, 7, (0, 1)) + stones(x0, x1, z1 - t, z1, 0, h, 8, (0, -1)) + stones(x1 - t, x1, z0, D_ - 1.6, 0, h, 9, (-1, 0)) + stones(x1 - t, x1, D_ + 1.6, z1, 0, h, 10, (-1, 0))
    for z in [z0 + 0.1, z1 - 0.1, D_ - 1.62, D_ + 1.62, -44.6, -33.4]: o.append(bx(x1 - 0.02, x1 + 0.1, z - 0.13, z + 0.13, 0, h, "oakb"))
    o.append(bx(x1 - 0.02, x1 + 0.12, z0, z1, h - 0.3, h, "oakb"))
    for z in (-45.9, -42.9, -35.1, -32.1): # tall coloured windows, outside and inside
        for X in (x1 + 0.03, x1 - t - 0.03): o += [box((0.06, 1.0, 1.9), (X, -z, 2.5), "glow", "glow", bevel=0.01), box((0.1, 0.07, 1.9), (X, -z, 2.5), "oakb", bevel=0), box((0.1, 1.0, 0.07), (X, -z, 2.3), "oakb", bevel=0), box((0.1, 1.2, 0.12), (X, -z, 1.5), "st4", bevel=0.02), box((0.1, 1.2, 0.12), (X, -z, 3.5), "st4", bevel=0.02)] + [box((0.07, 0.42, 0.4), (X, -z + s * 0.25, q), c, "glow", bevel=0) for s, q, c in ((-1, 3.1, "coral2"), (1, 2.7, "teal"), (-1, 2.0, "lila"), (1, 1.8, "sun"))]
    mx = (x0 + x1) / 2; top = h + 3.4
    for s, e in ((-1, x0 - 0.5), (1, x1 + 0.5)): # slate roof, tile by tile
        rows, cols_ = 9, 20
        o.append(raw([(mx, -z0 + 0.5, top), (mx, -z1 - 0.5, top), (e, -z1 - 0.5, h - 0.15), (e, -z0 + 0.5, h - 0.15), (mx, -z0 + 0.5, top - 0.2), (mx, -z1 - 0.5, top - 0.2), (e, -z1 - 0.5, h - 0.35), (e, -z0 + 0.5, h - 0.35)], [(0, 1, 2, 3), (7, 6, 5, 4), (2, 6, 7, 3)], "slate3"))
        for r in range(rows):
            for c in range(cols_): u = (r + 0.5) / rows; z = z0 - 0.5 + (z1 - z0 + 1) * (c + 0.5 + (r % 2) * 0.3) / cols_; o.append(box((0.72, (z1 - z0 + 1) / cols_ - 0.05, 0.07), (mx + (e - mx) * u, -min(z1 + 0.3, z), top + (h - 0.15 - top) * u + 0.06), ("slate", "slate2", "slate3")[(r * 7 + c * 3) % 3], rot=(0, s * math.atan2(top - h + 0.15, abs(e - mx)), 0), bevel=0.012))
    o += [pipe([(mx, -z0 + 0.6, top + 0.08), (mx, -z1 - 0.6, top + 0.08)], 0.14, "slate3", sides=8)] + flag(mx, -z1 - 0.4, top, 1.5) + flag(mx, -z0 + 0.4, top, 1.5)
    for z in (z0, z1): o.append(raw([(x0, -z, h), (x1, -z, h), (mx, -z, top - 0.1)], [(0, 1, 2), (2, 1, 0)], "st1"))
    for z in range(-47, -30, 3): o += [pipe([(x0 + 0.4, -z, h - 0.1), (x1 - 0.4, -z, h - 0.1)], 0.14, "oakb", sides=7), pipe([(mx, -z, h - 0.1), (mx, -z, top - 0.3)], 0.11, "oakb", sides=7), pipe([(x0 + 0.6, -z, h), (mx, -z, top - 0.5), (x1 - 0.6, -z, h)], 0.1, "oakb2", sides=6)]
    tx, tz = Y["throne"]; y = -tz; o += [bx(tx - 1.0, tx + 2.2, tz - 2.2, tz + 2.2, 0, 0.14, "st2", 0.04), bx(tx - 0.9, tx + 1.5, tz - 1.6, tz + 1.6, 0.14, 0.24, "st1", 0.04), box((0.9, 1.1, 0.5), (tx, y, 0.45), "oakb", bevel=0.05), box((0.8, 0.9, 0.16), (tx + 0.05, y, 0.76), "banner", bevel=0.07), box((0.2, 1.2, 2.0), (tx - 0.42, y, 1.3), "oakb", bevel=0.05), box((0.1, 0.8, 1.2), (tx - 0.3, y, 1.4), "banner", bevel=0.04)] + [n_ for s in (-1, 1) for n_ in (box((0.9, 0.16, 0.14), (tx + 0.05, y + s * 0.55, 1.08), "sun", "brass", bevel=0.03), ball(0.12, (tx + 0.5, y + s * 0.55, 1.12), "sun", "brass"), cyl(0.05, 0.5, (tx - 0.42, y + s * 0.55, 2.5), "sun", "brass", sides=8, r2=0.01, bevel=0), ball(0.08, (tx - 0.42, y + s * 0.55, 2.72), "coral2", sub=1))] + [lathe([(0.34, 0), (0.36, 0.14), (0.3, 0.14), (0.28, 0)], (tx - 0.42, y, 2.3), "sun", "brass", sides=14)] + [cyl(0.05, 0.2, (tx - 0.42 + math.cos(a) * 0.32, y + math.sin(a) * 0.32, 2.5), "sun", "brass", sides=5, r2=0.01, bevel=0) for a in (TAU * k / 7 for k in range(7))]
    o += [bx(tx + 2.2, x1 - 0.6, D_ - 0.8, D_ + 0.8, 0.045, 0.075, "banner", 0), bx(tx + 2.2, x1 - 0.6, D_ - 0.9, D_ - 0.78, 0.05, 0.08, "sun", 0), bx(tx + 2.2, x1 - 0.6, D_ + 0.78, D_ + 0.9, 0.05, 0.08, "sun", 0)]
    ax, az = Y["table"]; o += [bx(ax - 0.6, ax + 0.6, az - 2.5, az + 2.5, 0.72, 0.82, "plank", 0.03)] + [bx(ax - 0.5, ax + 0.5, az + s * 2 - 0.09, az + s * 2 + 0.09, 0, 0.74, "plank2") for s in (-1, 1)] + [bx(ax + s * 1.1 - 0.2, ax + s * 1.1 + 0.2, az - 2.3, az + 2.3, 0.4, 0.47, "plank2", 0.02) for s in (-1, 1)] + [pipe([(ax + s * 1.1, -az + q * 1.9, 0), (ax + s * 1.1, -az + q * 1.9, 0.42)], 0.07, "oakb", sides=6) for s in (-1, 1) for q in (-1, 1)]
    for k in range(5): z = az - 2 + k; o += [lathe([(0.02, 0), (0.19, 0.02), (0.22, 0.05), (0.0, 0.03)], (ax + (0.3 if k % 2 else -0.3), -z, 0.82), "w", sides=14), lathe([(0.07, 0), (0.02, 0.05), (0.03, 0.12), (0.08, 0.2), (0.06, 0.24), (0, 0.16)], (ax + (0.05 if k % 2 else -0.05), -z + 0.3, 0.82), "sun", "brass", sides=10)] + ([ball(0.13, (ax - 0.25, -z, 0.95), "hay2", sub=2, scale=(1.5, 0.9, 0.7))] if k == 2 else [ball(0.08, (ax, -z - 0.2, 0.9), ("coral2", "oakl2", "lila")[k % 3], sub=1)])
    o += [torus(0.9, 0.06, (ax, -az, 3.3), "iron", seg=22, sides=6)] + [pipe([(ax + math.cos(a) * 0.9, -az + math.sin(a) * 0.9, 3.3), (ax, -az, 4.3)], 0.02, "iron", sides=4) for a in (0, 2.1, 4.2)] + [n_ for a in (TAU * k / 8 for k in range(8)) for n_ in (cyl(0.05, 0.2, (ax + math.cos(a) * 0.9, -az + math.sin(a) * 0.9, 3.45), "w", sides=7, bevel=0), ball(0.06, (ax + math.cos(a) * 0.9, -az + math.sin(a) * 0.9, 3.62), "glow", "glow", sub=1, scale=(0.8, 0.8, 1.5)))]
    fx, fz = Y["fire"]; o += [bx(fx - 1.3, fx - 0.8, z0 + 0.5, fz + 0.45, 0, 1.7, "st4"), bx(fx + 0.8, fx + 1.3, z0 + 0.5, fz + 0.45, 0, 1.7, "st4"), bx(fx - 1.45, fx + 1.45, z0 + 0.5, fz + 0.55, 1.7, 1.95, "st2"), bx(fx - 0.8, fx + 0.8, z0 + 0.5, z0 + 0.55, 0, 1.7, "inky", 0), bx(fx - 0.9, fx + 0.9, z0 + 0.5, fz + 0.3, 1.95, h, "st3")] + [pipe([(fx - 0.5, -fz + 0.1 * s, 0.14 + s * 0.06), (fx + 0.5, -fz - 0.1 * s, 0.14 + s * 0.06)], 0.1, "oakb", sides=7) for s in (-1, 1)] + [lathe([(0, 0), (0.28, 0.14), (0.2, 0.45), (0, 1.0)], (fx, -fz, 0.2), "ember", "glow", sides=9), lathe([(0, 0), (0.16, 0.1), (0, 0.6)], (fx + 0.1, -fz - 0.14, 0.2), "sun", "glow", sides=8)]
    for z, c in ((-45.5, "banner"), (-42.2, "teal"), (-35.8, "teal"), (-32.5, "banner")): o += cloth(x0 + t + 0.02, -z, 3.9, 1, 0, 0.9, 1.9, c)
    for z in (-41, -37): o += torch(x0 + t, -z, 2.2, 1, 0)
    wx, wz = Y["well"]; o += [lathe([(0.98, 0), (0.98, 0.85), (1.05, 0.95), (0.74, 0.95), (0.72, 0.4), (0, 0.4)], (wx, -wz, 0), "st2", sides=16), cyl(0.72, 0.02, (wx, -wz, 0.55), "lake1", sides=16, bevel=0)] + [box((0.1, 0.36, 0.2), (wx + math.cos(a) * 0.98, -wz + math.sin(a) * 0.98, 0.2 + 0.25 * (k % 3)), ("st1", "st3", "st4")[k % 3], rot=(0, 0, a), bevel=0.02) for k in range(24) for a in [TAU * k * 0.131]] + [pipe([(wx + s * 0.95, -wz, 0.9), (wx + s * 0.95, -wz, 2.3)], 0.07, "oakb", sides=7) for s in (-1, 1)] + [cyl(0.1, 1.9, (wx, -wz, 1.9), "oakb2", sides=9, rot=(0, P2, 0), bevel=0), pipe([(wx, -wz, 1.9), (wx, -wz, 1.15)], 0.02, "w", sides=4), lathe([(0.12, 0), (0.17, 0.3), (0.14, 0.3), (0, 0.04)], (wx, -wz, 0.88), "plank", sides=10)] + [raw([(wx - 1.3, -wz + s * 0.95, 2.2), (wx + 1.3, -wz + s * 0.95, 2.2), (wx + 1.3, -wz, 2.95), (wx - 1.3, -wz, 2.95)], [(0, 1, 2, 3), (3, 2, 1, 0)], "slate" if s > 0 else "slate2") for s in (-1, 1)]
    for i, (sx, sz) in enumerate(Y["stalls"]): # market stalls with striped awnings
        o += [bx(sx - 1.4, sx + 1.4, sz - 0.1, sz + 0.6, 0, 0.85, "plank2"), bx(sx - 1.5, sx + 1.5, sz - 0.2, sz + 0.72, 0.85, 0.93, "plank")] + [pipe([(sx + a * 1.42, -sz + b * 0.68, 0), (sx + a * 1.42, -sz + b * 0.68, 2.2 if b < 0 else 2.6)], 0.05, "oakb", sides=6) for a in (-1, 1) for b in (-1, 1)]
        for k in range(8): a = sx - 1.6 + k * 0.4; o.append(raw([(a, -sz + 0.85, 2.65), (a + 0.4, -sz + 0.85, 2.65), (a + 0.4, -sz - 0.95, 2.15), (a, -sz - 0.95, 2.15), (a + 0.4, -sz - 0.97, 1.95), (a + 0.2, -sz - 0.98, 1.85), (a, -sz - 0.97, 1.95)], [(0, 3, 2, 1), (1, 2, 3, 0), (3, 6, 5, 4, 2), (2, 4, 5, 6, 3)], (("coral2", "w"), ("teal", "w"))[i][k % 2]))
        g = R(i); o += [n_ for b in range(4) for X in [sx - 1.05 + b * 0.7] for n_ in [box((0.58, 0.5, 0.14), (X, -sz - 0.25, 1.0), "oakb2", bevel=0.02)] + [ball(0.1, (X + g.uniform(-0.2, 0.2), -sz - 0.25 + g.uniform(-0.17, 0.17), 1.12 + g.random() * 0.06), (("coral2", "oakl2", "sun", "lila"), ("hay2", "w", "autumn", "pink2"))[i][b], sub=1) for _ in range(9)]]
    sx, sz = Y["smithy"]; o += [bx(sx - 1.7, sx + 1.7, sz + 0.5, sz + 0.8, 0, 2.3, "st4"), bx(sx - 1.6, sx - 0.3, sz - 0.3, sz + 0.5, 0, 0.9, "st2"), lathe([(0, 0), (0.3, 0.08), (0.24, 0.2), (0, 0.24)], (sx - 0.95, -sz, 0.86), "ember", "glow", sides=9), box((0.34, 0.3, 0.5), (sx + 0.8, -sz + 0.35, 0.25), "oakb", bevel=0.04), box((0.7, 0.26, 0.2), (sx + 0.8, -sz + 0.35, 0.6), "iron", bevel=0.04), cyl(0.1, 0.34, (sx + 1.28, -sz + 0.35, 0.62), "iron", sides=8, r2=0.02, rot=(0, P2, 0), bevel=0)] + [pipe([(sx + a * 1.65, -sz + 0.75, 0), (sx + a * 1.65, -sz + 0.75, 2.2)], 0.07, "oakb", sides=7) for a in (-1, 1)] + [raw([(sx - 1.9, -sz - 0.9, 2.75), (sx + 1.9, -sz - 0.9, 2.75), (sx + 1.9, -sz + 0.95, 2.15), (sx - 1.9, -sz + 0.95, 2.15)], [(0, 1, 2, 3), (3, 2, 1, 0)], "slate2")] + [n_ for k in range(4) for n_ in (pipe([(sx - 0.2 + k * 0.4, -sz - 0.48, 1.9), (sx - 0.2 + k * 0.4, -sz - 0.48, 1.45)], 0.03, "iron", sides=5), torus(0.1, 0.025, (sx - 0.2 + k * 0.4, -sz - 0.46, 1.36), "iron", seg=12, sides=5, rot=(P2, 0, 0)))]
    cx, cz = Y["cart"]; o += [bx(cx - 0.7, cx + 0.7, cz - 1.2, cz + 1.1, 0.55, 0.66, "plank"), lump((cx, -cz, 1.0), 0.72, "hay", 3, 3, 0.12, (1.0, 1.5, 0.75)), lump((cx + 0.1, -cz + 0.3, 1.35), 0.45, "hay3", 5, 2, 0.15, (1, 1.2, 0.6))] + [n_ for s in (-1, 1) for n_ in (bx(cx + s * 0.72 - 0.04, cx + s * 0.72 + 0.04, cz - 1.2, cz + 1.1, 0.66, 1.05, "plank2"), torus(0.46, 0.06, (cx + s * 0.86, -cz, 0.46), "oakb", seg=20, sides=6, rot=(0, P2, 0)), pipe([(cx + s * 0.5, -cz - 1.1, 0.6), (cx + s * 0.4, -cz - 2.2, 0.3)], 0.05, "oakb2", sides=6))] + [pipe([(cx + s * 0.86, -cz + math.cos(a) * 0.44, 0.46 + math.sin(a) * 0.44), (cx + s * 0.86, -cz - math.cos(a) * 0.44, 0.46 - math.sin(a) * 0.44)], 0.03, "oakb2", sides=4) for s in (-1, 1) for a in (0, 0.8, 1.6, 2.4)]
    g = R(77); o += [pipe([(cx + g.uniform(-0.8, 0.8), -cz + g.uniform(-1.1, 1.1), g.uniform(0.9, 1.5)), (cx + g.uniform(-0.9, 0.9), -cz + g.uniform(-1.3, 1.3), g.uniform(0.8, 1.5))], 0.012, "hay3", sides=3) for _ in range(40)]
    for bxx, bz in ((-77, -33), (-77.6, -33.9), (-92.6, -25.8), (-107, -26), (-94, -49.8)): o += [lathe([(0.28, 0), (0.36, 0.25), (0.36, 0.55), (0.28, 0.8), (0, 0.78)], (bxx, -bz, 0), "plank", sides=14)] + [torus(0.35, 0.025, (bxx, -bz, q), "iron", seg=16, sides=5) for q in (0.2, 0.6)]
    return o
@prop
def l_armour(): # an empty suit of armour; its helmet is not quite closed
    return [cyl(0.34, 0.12, (0, 0, 0.06), "st4", sides=14), box((0.5, 0.34, 0.1), (0, 0, 0.16), "plank2", bevel=0.02)] + [n_ for s in (-1, 1) for n_ in (lathe([(0.1, 0), (0.12, 0.2), (0.09, 0.42), (0.13, 0.8)], (s * 0.14, 0, 0.24), "steelb", "brass", sides=12), ball(0.1, (s * 0.14, -0.07, 0.24), "steelb", "brass", scale=(1, 1.7, 0.6)), ball(0.17, (s * 0.36, 0, 1.58), "steelb", "brass", scale=(1, 1, 0.8)), pipe([(s * 0.38, 0, 1.5), (s * 0.43, -0.05, 1.2), (s * 0.3, -0.24, 1.05)], 0.075, "steelb", "brass", sides=9), ball(0.09, (s * 0.28, -0.27, 1.05), "iron", "brass", sub=2))] + [lathe([(0.2, 0), (0.24, 0.1), (0.19, 0.26), (0.28, 0.5), (0.25, 0.68), (0.1, 0.74)], (0, 0, 1.0), "steelb", "brass", sides=16), lathe([(0.15, 0), (0.18, 0.12), (0.17, 0.28), (0.08, 0.38), (0, 0.4)], (0, 0, 1.74), "steelb", "brass", sides=16), box((0.27, 0.05, 0.05), (0, -0.16, 1.92), "inky", bevel=0), box((0.03, 0.06, 0.2), (0, -0.17, 1.84), "steelb", "brass", bevel=0)] + [pipe([(0, 0.05, 2.1), (0, 0.2, 2.34), (0, 0.38, 2.22)], 0.07, "banner", sides=7, r2=0.02)] + [ball(0.03, (s * 0.06, -0.15, 1.92), "sun", "glow", sub=1) for s in (-1, 1)] + [pipe([(0.0, -0.3, 0.2), (0.0, -0.3, 1.25)], 0.035, "plank2", sides=6), box((0.22, 0.05, 0.16), (0, -0.3, 1.32), "banner", bevel=0.02)]
@prop
def l_bell(): return [pipe([(s * 0.75, 0, 0), (s * 0.62, 0, 1.9)], 0.1, "oakb", sides=8) for s in (-1, 1)] + [pipe([(-0.85, 0, 1.9), (0.85, 0, 1.9)], 0.1, "oakb2", sides=8), lathe([(0.52, 0), (0.46, 0.08), (0.34, 0.3), (0.28, 0.6), (0.16, 0.76), (0, 0.8)], (0, 0, 0.95), "sun", "brass", sides=22), ball(0.1, (0, 0, 0.94), "iron", sub=2), torus(0.09, 0.03, (0, 0, 1.8), "iron", seg=12, sides=5, rot=(P2, 0, 0)), pipe([(0, 0, 0.9), (0.03, -0.05, 0.5)], 0.02, "w", sides=5)]

# ───────── beach ─────────
@prop
def l_palm():
    g = R(5); pts = [(0, 0, -0.2), (0.12, 0, 1.1), (0.4, 0.05, 2.5), (0.85, 0.05, 3.9), (1.25, 0.05, 4.9)]; o = [pipe(pts, 0.24, "oakb2", sides=10, r2=0.14)]; top = Vector(pts[-1])
    for k in range(13): t = k / 12 * 3.99; i = int(t); p = Vector(pts[i]).lerp(Vector(pts[i + 1]), t - i); r = 0.25 - 0.1 * k / 12; o.append(lathe([(r * 0.9, -0.1), (r * 1.18, 0.08), (r * 0.9, 0.12)], tuple(p), ("oakb2", "plank")[k % 2], sides=10))
    vs, fs, cs, ns = [], [], [], []
    for k in range(13): # fronds: a bent spine with leaflets on both sides
        a = TAU * k / 13 + g.uniform(-0.1, 0.1); L = g.uniform(1.9, 2.5); rise = (0.9, 0.45, 0.15)[k % 3]; d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-math.sin(a), math.cos(a), 0)); sp = lambda u: top + d * (L * u) + Vector((0, 0, rise * 4 * u * (0.55 - u) - 0.9 * u ** 2.4 + 0.1)); o.append(pipe([tuple(sp(u / 6)) for u in range(7)], 0.035, "palm2", sides=4, r2=0.01)); m = 12
        for j in range(1, m + 1):
            u = j / m; w_ = 0.62 * math.sin(math.pi * (0.12 + 0.83 * u)) + 0.08; c = mixc(PAL["palm1"], PAL["palm3"], 0.25 + 0.6 * u * g.uniform(0.6, 1.1) + (0.15 if k % 3 == 0 else 0))
            for q in (-1, 1): b = len(vs); p0, p1 = sp(u - 0.05), sp(min(1, u + 0.045)); tip = sp(min(1.02, u + 0.1)) + s * q * w_ - Vector((0, 0, 0.16 + 0.2 * w_)); vs += [p0, p1, tip, (p0 + p1) / 2 + s * q * w_ * 0.5 + Vector((0, 0, 0.02))]; cs += [mixc(c, PAL["palm1"], 0.5), c, mixc(c, PAL["palm3"], 0.4), c]; fs += [(b, b + 3, b + 1), (b + 3, b + 2, b + 1)]; n_ = (Vector((0, 0, 1)) + s * q * 0.3).normalized(); ns += [n_] * 4
    return o + [leafmesh(vs, fs, cs, ns, True)] + [ball(0.15, (top.x + math.cos(a) * 0.2, top.y + math.sin(a) * 0.2, top.z - 0.1), "plank2", sub=2) for a in (0.3, 2.2, 4.1)]
def shade_(c, c2):
    o = [cyl(0.045, 2.5, (0, 0, 1.2), "w", sides=8, bevel=0), ball(0.07, (0, 0, 2.62), "sun", "brass", sub=1)]; n = 10
    for k in range(n): a, b = TAU * k / n, TAU * (k + 1) / n; m = (a + b) / 2; v = [(0, 0, 2.52), (math.cos(a) * 0.85, math.sin(a) * 0.85, 2.36), (math.cos(b) * 0.85, math.sin(b) * 0.85, 2.36), (math.cos(a) * 1.6, math.sin(a) * 1.6, 1.98), (math.cos(b) * 1.6, math.sin(b) * 1.6, 1.98), (math.cos(m) * 1.6, math.sin(m) * 1.6, 1.84)]; o += [raw(v, [(0, 1, 2), (1, 3, 4, 2), (3, 5, 4), (2, 1, 0), (2, 4, 3, 1), (4, 5, 3)], (c, c2)[k % 2], smooth_normals=False), pipe([(0, 0, 2.3), (math.cos(a) * 1.55, math.sin(a) * 1.55, 1.98)], 0.015, "w", sides=3)]
    L = [bx(0.68, 1.32, -1.25 + k * 0.17 - 0.07, -1.25 + k * 0.17 + 0.07, 0.34, 0.38, "plank", 0.01) for k in range(10)] + [pipe([(x, y, 0), (x, y, 0.36)], 0.04, "plank2", sides=6) for x in (0.72, 1.28) for y in (1.2, -0.5)]
    back = [box((0.64, 0.14, 0.04), (1.0, -0.55 - k * 0.14, 0.42 + k * 0.1), "plank", rot=(-0.6, 0, 0), bevel=0.01) for k in range(5)]; towel = [box((0.5, 1.4, 0.03), (1.0, 0.45, 0.4), c, bevel=0.01), box((0.5, 0.16, 0.035), (1.0, 0.9, 0.4), c2, bevel=0.01), box((0.5, 0.16, 0.035), (1.0, 0.3, 0.4), c2, bevel=0.01)]
    return o + L + back + towel + [lathe([(0.12, 0), (0.16, 0.24), (0.13, 0.24), (0, 0.03)], (-0.7, -0.6, 0), c, sides=12), torus(0.14, 0.014, (-0.7, -0.6, 0.27), "w", seg=14, sides=4, rot=(P2, 0, 0))]
for _k, (_a, _b) in enumerate((("coral2", "w"), ("teal", "w"), ("sun", "coral2"))): P[f"l_shade{_k}"] = lambda a=_a, b=_b: shade_(a, b)
@prop
def l_sandcastle(): # as big as a house: one walks in between its walls
    S_ = J["BEACH"]["sand"]; g = R(4); o = []
    for a, b, c, d, y0, y1 in J["SAND_WALLS"]:
        o.append(bx(a, b, c, d, 0, y1 - 0.25, "sand2", 0.1)); al = b - a > d - c; L = max(b - a, d - c); n = max(1, round(L / 0.95)); o.append(bx(a - 0.06, b + 0.06, c - 0.06, d + 0.06, y1 - 0.34, y1 - 0.2, "sand3", 0.04))
        for k in range(n): t = (k + 0.5) / n; x, z = (a + (b - a) * t, (c + d) / 2) if al else ((a + b) / 2, c + (d - c) * t); o.append(box((0.52 if al else min(0.9, b - a) - 0.1, min(0.9, d - c) - 0.1 if al else 0.52, 0.42), (x, -z, y1 + 0.0), "sand", bevel=0.07))
        for k in range(round(L * 1.2)): t = g.random(); s = g.choice((-1, 1)); x, z = (a + (b - a) * t, c if s < 0 else d) if al else (a if s < 0 else b, c + (d - c) * t); o.append(ball(0.09, (x, -z, g.uniform(0.3, y1 - 0.5)), ("w", "pink2", "foam", "sand3")[k % 4], sub=1, scale=(1 if al else 0.4, 0.4 if al else 1, 0.8)))
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, y = S_["x"] + sx * 6, -(S_["z"] + sz * 4.9); o += [lathe([(1.25, 0), (1.15, 0.5), (1.0, 2.3), (1.2, 2.5), (1.2, 2.9), (0.95, 2.9), (0.95, 2.6)], (x, y, 0), "sand", sides=18), lathe([(1.1, 0), (0.55, 1.1), (0.12, 2.0), (0, 2.05)], (x, y, 2.65), ("sand2", "sand3")[sx > 0], sides=16)] + [box((0.3, 0.34, 0.34), (x + math.cos(a) * 1.08, y + math.sin(a) * 1.08, 3.0), "sand3", rot=(0, 0, a), bevel=0.05) for a in (TAU * k / 8 for k in range(8))] + [pipe([(x, y, 4.6), (x, y, 5.5)], 0.03, "plank", sides=5), raw([(x + 0.03, y, 5.45), (x + 0.75, y + 0.05, 5.25), (x + 0.03, y, 5.05)], [(0, 1, 2), (2, 1, 0)], ("coral2", "teal")[sz > 0])] + [box((0.2, 0.3, 0.55), (x + math.cos(a) * 1.06, y + math.sin(a) * 1.06, 1.5), "plank2", rot=(0, 0, a), bevel=0.05) for a in (0.4, 2.0, 3.6, 5.2)]
    x, y = S_["x"], -(S_["z"] + 4.9); o += [box((0.7, 1.0, 0.5), (x + math.cos(t) * 1.45, y, 1.55 + math.sin(t) * 0.95), "sand3", rot=(0, -t + P2, 0), bevel=0.06) for t in (math.pi * (k + 0.5) / 5 for k in range(5))]
    bx_, by = S_["x"] + 8.6, -(S_["z"] + 6.2); o += [lathe([(0.55, 0), (0.75, 1.05), (0.8, 1.1), (0.68, 1.1), (0.5, 0.1)], (bx_, by, 0), "coral2", sides=18), torus(0.72, 0.045, (bx_, by, 1.15), "w", seg=20, sides=5, rot=(0.9, 0, 0))] + shift([box((0.5, 0.06, 0.6), (0, 0, 0.3), "teal", bevel=0.03), pipe([(0, 0, 0.55), (0, 0, 1.9)], 0.06, "teal", sides=7), pipe([(-0.22, 0, 1.9), (0.22, 0, 1.9)], 0.06, "teal", sides=7)], bx_ + 1.5, by + 0.4, 0.5)
    return o
@prop
def l_wreck(): # half an old ship in the sand, open to the west
    x, z = J["BEACH"]["wreck"]; o = []; L = lambda t: 1 - 0.55 * max(0, t) ** 2.2
    for s in (-1, 1):
        for h in range(8):
            for k in range(8):
                t0, t1 = k / 8, (k + 1) / 8
                if (h > 5 and (k * 5 + h * 3 + s) % 4 == 0) or (h > 6 and k < 2): continue
                f = lambda t, q: (x - 4.2 + 9.2 * t, -z + s * (1.55 + 0.9 * math.sin(min(1, q / 6) * P2)) * (1 - 0.72 * max(0, (t - 0.55) / 0.45) ** 2), q * 0.36 + 0.9 * max(0, t - 0.5) ** 2 * 2); p = [f(t0, h), f(t1, h), f(t1, h + 0.94), f(t0, h + 0.94)]; n_ = Vector((0, s * 0.07, 0)); q = [tuple(Vector(v) + n_) for v in p]; o.append(raw(p + q, [(0, 1, 2, 3), (3, 2, 1, 0), (4, 5, 6, 7), (7, 6, 5, 4), (2, 3, 7, 6), (6, 7, 3, 2)], ("plank2", "oakb", "oakb2", "plank")[(h * 3 + k) % 4], smooth_normals=False))
        for k in range(7): t = (k + 0.2) / 7; o.append(pipe([(x - 4.2 + 9.2 * t, -z + s * (1.5 + 0.9 * math.sin(min(1, q / 6) * P2)) * (1 - 0.72 * max(0, (t - 0.55) / 0.45) ** 2), q * 0.36) for q in range(0, 9 + k % 2)], 0.09, "oakb", sides=6))
    o += [pipe([(x - 1.5, -z, 0), (x - 1.9, -z + 0.2, 5.4)], 0.17, "oakb", sides=9, r2=0.1), pipe([(x - 3.3, -z + 0.7, 4.3), (x - 0.2, -z - 0.5, 4.0)], 0.08, "oakb2", sides=7), pipe([(x + 4.4, -z, 2.4), (x + 7.0, -z, 3.5)], 0.13, "oakb", sides=8, r2=0.05)] + [raw([(x - 3.1, -z + 0.62, 4.25), (x - 1.8, -z + 0.15, 4.15), (x - 0.5, -z - 0.4, 4.0), (x - 0.6, -z - 0.5, 2.9), (x - 1.3, -z - 0.1, 2.3), (x - 1.9, -z + 0.1, 2.9), (x - 2.7, -z + 0.5, 2.5)], [(0, 1, 5, 6), (1, 2, 3, 4, 5), (6, 5, 1, 0), (5, 4, 3, 2, 1)], "w")]
    return o + [lump((x + dx, -z + dy, 0), r, "sand2", i, 2, 0.15, (1.5, 1, 0.5)) for i, (dx, dy, r) in enumerate(((-3, 2.9, 1.2), (1, -3.0, 1.4), (3.5, 2.6, 1.1), (5.6, 0, 1.3)))] + [lathe([(0.28, 0), (0.36, 0.25), (0.36, 0.55), (0.28, 0.8), (0, 0.78)], (x - 5.2, -z + 1.6, 0), "plank", sides=14), cyl(0.13, 0.04, (x + 4.2, -z - 0.9, 1.5), "sun", "brass", sides=14)]
@prop
def l_bar():
    x, z = J["BEACH"]["bar"]; y = -z; o = [bx(x - 2.2, x + 2.2, z + 0.9, z + 1.4, 0, 1.0, "plank"), bx(x - 2.35, x + 2.35, z + 0.75, z + 1.6, 1.0, 1.1, "plank2"), bx(x - 2.1, x + 2.1, z - 1.45, z - 1.35, 0, 2.3, "plank2")] + [bx(x - 2.2 + k * 0.4, x - 1.86 + k * 0.4, z + 1.39, z + 1.44, 0.05, 0.95, ("teal", "w", "coral2", "w")[k % 4]) for k in range(11)] + [pipe([(x + a * 2.15, y + b * 1.4, 0), (x + a * 2.15, y + b * 1.4, 2.6)], 0.09, "oakb2", sides=7) for a in (-1, 1) for b in (-1, 1)]
    for lay in range(5): # a roof of palm leaves
        r0, r1 = 1 - lay * 0.19, 1 - lay * 0.19 - 0.3; h = 2.35 + lay * 0.34; n = 34 - lay * 5
        for k in range(n): a = TAU * (k + lay * 0.5) / n; g = 0.07; o.append(raw([(x + math.cos(a - g) * 3.2 * r1, y + math.sin(a - g) * 2.5 * r1, h + 0.55), (x + math.cos(a + g) * 3.2 * r1, y + math.sin(a + g) * 2.5 * r1, h + 0.55), (x + math.cos(a + g * 1.3) * 3.2 * r0, y + math.sin(a + g * 1.3) * 2.5 * r0, h), (x + math.cos(a) * 3.35 * r0, y + math.sin(a) * 2.65 * r0, h - 0.14), (x + math.cos(a - g * 1.3) * 3.2 * r0, y + math.sin(a - g * 1.3) * 2.5 * r0, h)], [(0, 4, 3, 2, 1), (1, 2, 3, 4, 0)], ("hay", "hay2", "hay3")[(k + lay) % 3], smooth_normals=False))
    o += [lathe([(0.06, 0), (0.07, 0.24), (0.03, 0.32), (0.03, 0.4)], (x - 1.5 + k * 0.5, y + 1.25, 1.4), ("teal", "coral2", "sun", "lila", "oakl2", "pink2")[k], sides=9) for k in range(6)] + [bx(x - 1.8, x + 1.8, z - 1.36, z - 1.1, 1.34, 1.4, "plank")] + [n_ for k in range(3) for X in [x - 1.3 + k * 1.3] for n_ in (lathe([(0.06, 0), (0.09, 0.28), (0.08, 0.28), (0, 0.2)], (X, y - 1.2, 1.1), ("coral2", "sun", "teal")[k], sides=10), pipe([(X, y - 1.2, 1.2), (X + 0.1, y - 1.2, 1.55)], 0.012, "w", sides=4), cyl(0.3, 0.06, (X, y - 2.1, 0.78), "plank", sides=14), cyl(0.05, 0.76, (X, y - 2.1, 0.38), "oakb", sides=7, bevel=0))] + [ball(0.08, (x - 2.2 + k * 0.55, y - 1.9, 2.3 - 0.12 * math.sin(k / 8 * math.pi)), BULB[k % 4], "glow", sub=1) for k in range(9)]
    return o + [box((1.9, 0.08, 0.5), (x, y - 1.75, 2.75), "navy", bevel=0.03), lathe([(0, 0), (0.1, 0.02), (0.04, 0.05), (0.03, 0.14), (0.15, 0.3), (0.13, 0.3), (0, 0.16)], (x, y - 1.83, 2.6), "sun", "glow", sides=12)]
@prop
def l_guard():
    G_ = J["GUARD"]; d, st, sl = G_["deck"], G_["stairs"], G_["slide"]; x, y = (d["x0"] + d["x1"]) / 2, -(d["z0"] + d["z1"]) / 2; h = d["y"]; o = [box((0.33, 3.4, 0.1), (d["x0"] + 0.17 + k * 0.34, y, h - 0.05), ("w", "plank")[k % 2], bevel=0.012) for k in range(10)] + [pipe([(x + a * 1.9, y + b * 1.9, 0), (x + a * 1.5, y + b * 1.5, h)], 0.11, "w", sides=8) for a in (-1, 1) for b in (-1, 1)] + [pipe([(x - 1.75, y + b * 1.75, 0.8), (x + 1.55, y + b * 1.55, 2.5)], 0.05, "coral2", sides=6) for b in (-1, 1)]
    for a, b in (((d["x0"], d["z0"]), (d["x1"], d["z0"])), ((d["x0"], d["z1"]), (d["x1"], d["z1"])), ((d["x0"], d["z0"]), (d["x0"], st["z0"])), ((d["x0"], st["z1"]), (d["x0"], d["z1"])), ((d["x1"], d["z0"]), (d["x1"], sl["z0"])), ((d["x1"], sl["z1"]), (d["x1"], d["z1"]))): n = max(1, round(math.dist(a, b) / 0.8)); o += [pipe([(a[0], -a[1], h + q), (b[0], -b[1], h + q)], 0.045, c, sides=7) for q, c in ((0.98, "coral2"), (0.5, "w"))] + [pipe([(a[0] + (b[0] - a[0]) * k / n, -(a[1] + (b[1] - a[1]) * k / n), h), (a[0] + (b[0] - a[0]) * k / n, -(a[1] + (b[1] - a[1]) * k / n), h + 1)], 0.04, "w", sides=6) for k in range(n + 1)]
    o += [pipe([(x + a * 1.5, y + b * 1.5, h), (x + a * 1.5, y + b * 1.5, h + 2.3)], 0.06, "w", sides=7) for a in (-1, 1) for b in (-1, 1)] + [raw([(x + math.cos(a) * 2.5, y + math.sin(a) * 2.5, h + 2.15), (x + math.cos(b) * 2.5, y + math.sin(b) * 2.5, h + 2.15), (x, y, h + 3.3)], [(0, 1, 2), (2, 1, 0)], ("coral2", "w")[k % 2], smooth_normals=False) for k in range(8) for a, b in [(TAU * (k + 0.5) / 8, TAU * (k + 1.5) / 8)]] + flag(x, y, h + 3.2, 1.0, "sun")
    n = 16
    for k in range(n): t = (k + 0.5) / n; o.append(box((0.42, 1.36, 0.08), (st["x0"] + (st["x1"] - st["x0"]) * t, y, h * t - 0.02), ("w", "plank")[k % 2], bevel=0.012))
    for s in (-1, 1): o += [pipe([(st["x0"], y + s * 0.72, -0.1), (st["x1"], y + s * 0.72, h - 0.08)], 0.07, "plank2", sides=7), pipe([(st["x0"], y + s * 0.72, 0.95), (st["x1"], y + s * 0.72, h + 0.95)], 0.04, "coral2", sides=7)] + [pipe([(st["x0"] + (st["x1"] - st["x0"]) * k / 5, y + s * 0.72, h * k / 5), (st["x0"] + (st["x1"] - st["x0"]) * k / 5, y + s * 0.72, h * k / 5 + 0.95)], 0.035, "w", sides=6) for k in range(6)]
    prof = [(-0.7, 0.34), (-0.62, 0.05), (-0.3, 0), (0.3, 0), (0.62, 0.05), (0.7, 0.34)]; m = 10; pts = [(sl["x0"] + (sl["x1"] - sl["x0"]) * i / m, h * (1 - i / m)) for i in range(m + 1)]; o.append(raw([(px, y + a, pz + b + 0.02) for px, pz in pts for a, b in prof], [f for i in range(m) for j in range(5) for f in ((i * 6 + j, i * 6 + j + 1, i * 6 + j + 7, i * 6 + j + 6), (i * 6 + j + 6, i * 6 + j + 7, i * 6 + j + 1, i * 6 + j))], "sun", smooth_normals=False))
    return o + [pipe([(px, y + s * 0.5, 0), (px, y + s * 0.4, pz)], 0.05, "w", sides=6) for px, pz in pts[2:-2:3] for s in (-1, 1)] + [torus(0.34, 0.1, (x - 0.9, y - 1.85, h + 0.55), "coral2", seg=20, sides=8, rot=(P2, 0, 0))]
@prop
def l_bouncy(): # a bouncy castle
    Q = J["PAD"]; x0, x1, z0, z1 = Q["x0"], Q["x1"], Q["z0"], Q["z1"]; o = [bx(x0, x1, z0, z1, 0, 0.42, "blue", 0.14)] + [pipe([(x0 + 0.2, -z0 - 0.35 - k * 0.72, 0.38), (x1 - 0.2, -z0 - 0.35 - k * 0.72, 0.38)], 0.34, ("sun", "coral2", "teal")[k % 3], sides=12) for k in range(7)]
    for s, X in ((-1, x0 - 0.25), (1, x1 + 0.25)): o += [pipe([(X, -z0, 0.35 + k * 0.44), (X, -z1, 0.35 + k * 0.44)], 0.28, ("coral2", "sun", "teal")[k % 3], sides=12) for k in range(3)]
    o += [pipe([(x0 - 0.25, -z0 + 0.25, 0.35 + k * 0.44), (x1 + 0.25, -z0 + 0.25, 0.35 + k * 0.44)], 0.28, ("teal", "coral2", "sun")[k % 3], sides=12) for k in range(5)]
    for X in (x0 - 0.25, x1 + 0.25):
        for Z, hh in ((z0 - 0.25, 3.2), (z1 - 0.1, 2.3)): o += [lathe([(0.45, 0), (0.55, 0.3), (0.46, 0.6), (0.56, 0.9), (0.47, 1.2), (0.56, 1.5), (0.46, 1.8), (0.5, hh), (0, hh + 0.05)], (X, -Z, 0), "lila", sides=14), lathe([(0.72, 0), (0.6, 0.1), (0.1, 1.15), (0, 1.2)], (X, -Z, hh), "sun", sides=14), ball(0.14, (X, -Z, hh + 1.25), "coral2", sub=2)]
    return o
@prop
def l_pier():
    p = J["BEACH"]["pier"]; x0, x1, z, H_, h = p["x0"], p["x1"], p["z"], p["half"], p["y"]; n = 64; g = R(3); o = [box(((x1 - x0) / n - 0.03, H_ * 2 + 0.1, 0.07), (x0 + (x1 - x0) * (k + 0.5) / n, -z + g.uniform(-0.04, 0.04), h - 0.035), ("plank", "plank2", "oakb2", "plank")[k % 4], bevel=0.01) for k in range(n)]
    for k in range(12):
        x = x0 + 1 + (x1 - x0 - 1.1) * k / 11
        for s in (-1, 1): o += [pipe([(x, -z + s * (H_ + 0.05), -0.2), (x, -z + s * (H_ + 0.05), 1.35)], 0.09, "oakb", sides=8), lathe([(0.11, 0), (0.12, 0.05), (0, 0.1)], (x, -z + s * (H_ + 0.05), 1.34), "w", sides=8)] + ([pipe([(x + (x1 - x0 - 1.1) / 11 * u / 4, -z + s * (H_ + 0.05), 1.15 - 0.22 * math.sin(math.pi * u / 4)) for u in range(5)], 0.035, "w", sides=5)] if k < 11 else []) + (lantern(x, -z + s * (H_ + 0.05) - s * 0.25, 1.6) if k % 4 == 1 else [])
    return o + [torus(0.3, 0.09, (x1 - 0.4, -z + H_ - 0.1, 0.95), "coral2", seg=18, sides=7, rot=(P2, 0, 0)), box((1.3, 0.4, 0.07), (x1 - 1.2, -z + 1.1, h + 0.42), "plank", bevel=0.02), box((0.1, 0.36, 0.4), (x1 - 1.7, -z + 1.1, h + 0.2), "oakb", bevel=0.01), box((0.1, 0.36, 0.4), (x1 - 0.7, -z + 1.1, h + 0.2), "oakb", bevel=0.01)]
@prop
def l_crab(): return [ball(0.2, (0, 0, 0.17), "coral2", sub=3, scale=(1.35, 1, 0.65))] + [n_ for s in (-1, 1) for n_ in [pipe([(s * 0.2, -0.1, 0.17), (s * 0.38, -0.24, 0.24)], 0.035, "coral2", sides=6), ball(0.1, (s * 0.42, -0.3, 0.28), "red", sub=2, scale=(0.8, 1.2, 0.7)), pipe([(s * 0.07, -0.13, 0.26), (s * 0.08, -0.17, 0.38)], 0.018, "coral2", sides=5)] + [pipe([(s * 0.2, 0.02 + k * 0.08, 0.16), (s * 0.36, 0.03 + k * 0.1, 0.2), (s * 0.44, 0.03 + k * 0.12, 0.02)], 0.022, "red", sides=5) for k in range(3)]] + face2(0, -0.19, 0.4, 0.08, 0.05)

# ───────── farm ─────────
@prop
def l_barn():
    B = J["BARN"]; x0, x1, z0, z1, h = B["x0"], B["x1"], B["z0"], B["z1"], B["h"]; o = []; g = R(2); mz = (z0 + z1) / 2; top = h + 3.6
    o.append(bx(x0, x1, z0, z1, 0, 0.04, "earth2", 0))
    def boards(a, b, c, d, y0, y1): # upright boards, red with white frames
        al = b - a > d - c; L = max(b - a, d - c); n = max(1, round(L / 0.36)); return [bx(a + (b - a) * k / n + 0.008, a + (b - a) * (k + 1) / n - 0.008, c, d, y0, y1, ("barn", "barn2", "barn")[(k * 7) % 3], 0.012) if al else bx(a, b, c + (d - c) * k / n + 0.008, c + (d - c) * (k + 1) / n - 0.008, y0, y1, ("barn", "barn2", "barn")[(k * 7) % 3], 0.012) for k in range(n)]
    s, e, H_, t = B["south"], B["east"], B["half"], B["t"]
    for q in ((x0, s - H_, z1 - t, z1, 0, h), (s + H_, x1, z1 - t, z1, 0, h), (s - H_, s + H_, z1 - t, z1, 3.3, h), (x0, x1, z0, z0 + t, 0, h), (x0, x0 + t, z0, z1, 0, h), (x1 - t, x1, z0, e - H_, 0, h), (x1 - t, x1, e + H_, z1, 0, h), (x1 - t, x1, e - H_, e + H_, 3.3, h)): o += boards(*q)
    W_ = "barnw"; o += [bx(a - 0.14, a + 0.14, b - 0.14, b + 0.14, 0, h, W_) for a in (x0, x1) for b in (z0, z1)] + [bx(s + k * (H_ + 0.12) - 0.13, s + k * (H_ + 0.12) + 0.13, z1 - 0.02, z1 + 0.08, 0, 3.45, W_) for k in (-1, 1)] + [bx(s - H_ - 0.25, s + H_ + 0.25, z1 - 0.02, z1 + 0.1, 3.3, 3.55, W_), bx(x1 - 0.02, x1 + 0.1, e - H_ - 0.25, e + H_ + 0.25, 3.3, 3.55, W_)] + [bx(x1 - 0.02, x1 + 0.08, e + k * (H_ + 0.12) - 0.13, e + k * (H_ + 0.12) + 0.13, 0, 3.45, W_) for k in (-1, 1)]
    for k in (-1, 1): # the open doors, folded back against the wall, with a cross
        cx = s + k * (H_ * 1.62 + 0.55); o += [bx(cx - 0.95, cx + 0.95, z1 + 0.1, z1 + 0.18, 0.1, 3.2, "barn2")] + [bx(cx + q * 0.88 - 0.09, cx + q * 0.88 + 0.09, z1 + 0.16, z1 + 0.22, 0.1, 3.2, W_) for q in (-1, 1)] + [bx(cx - 0.95, cx + 0.95, z1 + 0.16, z1 + 0.22, q, q + 0.18, W_) for q in (0.1, 1.56, 3.02)] + [pipe([(cx - 0.85 * q, -z1 - 0.2, 0.25), (cx + 0.85 * q, -z1 - 0.2, 1.55)], 0.06, W_, sides=4) for q in (-1, 1)] + [pipe([(cx - 0.85 * q, -z1 - 0.2, 1.75), (cx + 0.85 * q, -z1 - 0.2, 3.05)], 0.06, W_, sides=4) for q in (-1, 1)]
    for X, d in ((x0, -1), (x1, 1)): # gables with a round window and a beam for the hay
        pr = [(z0, h), (z0 + 1.6, h + 2.3), (mz, top), (z1 - 1.6, h + 2.3), (z1, h)]; o += [raw([(X, -a, b) for a, b in pr], [(0, 1, 2, 3, 4), (4, 3, 2, 1, 0)], "barn"), cyl(0.62, 0.1, (X + d * 0.03, -mz, h + 1.6), W_, sides=20, rot=(0, P2, 0)), cyl(0.48, 0.14, (X + d * 0.03, -mz, h + 1.6), "glow", "glow", sides=20, rot=(0, P2, 0)), box((0.16, 0.07, 1.0), (X + d * 0.04, -mz, h + 1.6), W_, bevel=0), box((0.16, 1.0, 0.07), (X + d * 0.04, -mz, h + 1.6), W_, bevel=0)] + [pipe([(X + d * 0.06, -a, b), (X + d * 0.06, -c, f)], 0.12, W_, sides=4) for (a, b), (c, f) in zip(pr, pr[1:])] + [box((0.05, 0.05, 2.0), (X + d * 0.01, -mz + q * 0.5, h + 1.0), "barn2", bevel=0) for q in range(-8, 9) if abs(q) > 1 and abs(q) < 8]
    for a, b in ((z0 - 0.5, 0), (z1 + 0.5, 1)): # bent roof, shingle rows
        pr = [(a, h - 0.25), (z0 + 1.6 if b == 0 else z1 - 1.6, h + 2.4), (mz, top + 0.12)]
        for (p, q), (r, u) in zip(pr, pr[1:]):
            rows = 5
            for i in range(rows):
                f0, f1 = i / rows, (i + 1.18) / rows; c = ("roofb", "slate3")[i % 2]; A0, A1 = (p + (r - p) * f0, q + (u - q) * f0), (p + (r - p) * f1, q + (u - q) * f1); o.append(raw([(x0 - 0.6, -A0[0], A0[1] + 0.1), (x1 + 0.6, -A0[0], A0[1] + 0.1), (x1 + 0.6, -A1[0], A1[1] + 0.02), (x0 - 0.6, -A1[0], A1[1] + 0.02), (x0 - 0.6, -A0[0], A0[1] - 0.04), (x1 + 0.6, -A0[0], A0[1] - 0.04)], [(0, 1, 2, 3), (3, 2, 1, 0), (0, 4, 5, 1), (1, 5, 4, 0)], "roofb" if i % 2 else "st4", smooth_normals=False))
    Lf = B["loft"]; n = 30; o += [bx(Lf["x0"], Lf["x1"], z0 + (z1 - z0) * k / n, z0 + (z1 - z0) * (k + 1) / n - 0.02, Lf["y"] - 0.1, Lf["y"], ("plank", "plank2", "oakb2")[k % 3], 0.008) for k in range(n)] + [bx(x0 + 0.3, Lf["x1"], z - 0.1, z + 0.1, Lf["y"] - 0.3, Lf["y"] - 0.1, "oakb") for z in (-90, -87.4, -84.6, -82, -79.6)] + [pipe([(Lf["x1"] - 0.3, -z, 0), (Lf["x1"] - 0.3, -z, Lf["y"] - 0.1)], 0.15, "oakb", sides=8) for z in (-87.4, -80)]
    Q = J["LOFT_RAMP"]; m = 14
    for k in range(m): t = (k + 0.5) / m; o.append(box((0.5, Q["z1"] - Q["z0"], 0.08), (Q["x0"] + (Q["x1"] - Q["x0"]) * t, -(Q["z0"] + Q["z1"]) / 2, Lf["y"] * (1 - t) - 0.02), ("plank", "plank2")[k % 2], bevel=0.012))
    o += [pipe([(Q["x0"], -Q["z1"], Lf["y"] + 0.95), (Q["x1"], -Q["z1"], 0.95)], 0.045, "oakb2", sides=6), pipe([(Q["x0"], -Q["z1"], Lf["y"] - 0.1), (Q["x1"], -Q["z1"], -0.1)], 0.08, "oakb", sides=6)] + [pipe([(Q["x0"] + (Q["x1"] - Q["x0"]) * k / 5, -Q["z1"], Lf["y"] * (1 - k / 5)), (Q["x0"] + (Q["x1"] - Q["x0"]) * k / 5, -Q["z1"], Lf["y"] * (1 - k / 5) + 0.95)], 0.035, "oakb", sides=6) for k in range(6)]
    zz = J["HAY_PAD"]; o += [pipe([(Lf["x1"] - 0.04, -Q["z1"], Lf["y"] + q), (Lf["x1"] - 0.04, -zz["z0"], Lf["y"] + q)], 0.045, "oakb2", sides=6) for q in (0.5, 0.95)] + [pipe([(Lf["x1"] - 0.04, -z, Lf["y"]), (Lf["x1"] - 0.04, -z, Lf["y"] + 1)], 0.05, "oakb", sides=6) for z in (-88.9, -87.4, -85.9, zz["z0"])]
    hx, hz = (zz["x0"] + zz["x1"]) / 2, (zz["z0"] + zz["z1"]) / 2; o += [lump((hx, -hz, 0.25), 1.6, "hay", 3, 3, 0.1, (1.05, 1.1, 0.5)), lump((hx + 0.3, -hz + 0.3, 0.55), 1.0, "hay3", 5, 3, 0.1, (1.2, 1.2, 0.45))] + [pipe([(hx + math.cos(a) * r, -hz + math.sin(a) * r, 0.95 - r * 0.38), (hx + math.cos(a + 0.3) * (r + 0.3), -hz + math.sin(a + 0.3) * (r + 0.3), 0.98 - r * 0.4)], 0.014, ("hay3", "hay2")[k % 2], sides=3) for k in range(70) for a, r in [(g.random() * TAU, g.uniform(0, 1.7))]]
    for x, z, q in ((59, -90, 2.8), (60.3, -90.1, 2.8), (59, -88.8, 2.8), (59.4, -90, 3.6), (59, -80, 2.8), (72.8, -79.9, 0), (72.9, -81.2, 0), (72.8, -80.5, 0.8)): o += shift(bale(), x, -z, g.uniform(-0.1, 0.1), q)
    for x in (62, 66, 70): o += [pipe([(x, -z0 - 0.3, h), (x, -z1 + 0.3, h)], 0.13, "oakb", sides=7)]
    return o + lantern(66, 85, 3.9) + [pipe([(66, 85, 4.4), (66, 85, 4.6)], 0.015, "iron", sides=4)]
def bale(): return [box((1.2, 0.8, 0.78), (0, 0, 0.4), "hay", bevel=0.07)] + [box((0.06, 0.84, 0.82), (s * 0.3, 0, 0.4), "plank2", bevel=0.01) for s in (-1, 1)] + [pipe([(x, y, z), (x + 0.16, y + 0.05 * s, z + 0.06)], 0.012, "hay3", sides=3) for k in range(14) for s in [1 if k % 2 else -1] for x, y, z in [(-0.5 + (k * 0.37) % 1.0, s * 0.41, 0.15 + (k * 0.23) % 0.6)]]
@prop
def l_bale(): # a round one
    o = [cyl(0.62, 1.15, (0, 0, 0.62), "hay", sides=22, rot=(0, P2, 0), bevel=0.05)]
    for s in (-1, 1): o += [torus(r, 0.025, (s * 0.58, 0, 0.62), "hay2", seg=20, sides=4, rot=(0, P2, 0)) for r in (0.14, 0.28, 0.42, 0.55)]
    return o + [torus(0.63, 0.018, (x, 0, 0.62), "w", seg=24, sides=4, rot=(0, P2, 0)) for x in (-0.3, 0, 0.3)]
@prop
def l_mill():
    M = J["MILL"]; h = M["h"]; r = M["half"]; o = [lathe([(r + 0.25, 0), (r + 0.15, 0.7), (r, 0.85), (r * 0.72, h - 1.6), (r * 0.8, h - 1.4), (0, h - 1.4)], (0, 0, 0), "barnw", sides=12), lathe([(r + 0.3, 0), (r + 0.25, 0.8), (r, 0.9)], (0, 0, 0), "st2", sides=12)]
    g = R(3)
    for k in range(36): a = TAU * k / 36; o.append(box((0.12, 0.5, 0.26), (math.cos(a) * (r + 0.18), math.sin(a) * (r + 0.18), 0.2 + (k % 3) * 0.24), ("st1", "st3", "st4")[k % 3], rot=(0, 0, a), bevel=0.03))
    for k in range(12): a = TAU * (k + 0.5) / 12; o.append(pipe([(math.cos(a) * (r + 0.02), math.sin(a) * (r + 0.02), 0.85), (math.cos(a) * r * 0.74, math.sin(a) * r * 0.74, h - 1.6)], 0.055, "oakb2", sides=4))
    R1 = r * 0.84 + 0.75; o += [cyl(R1, 0.1, (0, 0, 3.6), "plank", sides=12, bevel=0.02)] + [pipe([(math.cos(a) * R1, math.sin(a) * R1, q), (math.cos(b) * R1, math.sin(b) * R1, q)], 0.035, "oakb2", sides=5) for k in range(12) for a, b in [(TAU * k / 12, TAU * (k + 1) / 12)] for q in (4.1, 4.5)] + [pipe([(math.cos(a) * R1, math.sin(a) * R1, 3.6), (math.cos(a) * R1, math.sin(a) * R1, 4.55)], 0.04, "oakb", sides=5) for a in (TAU * k / 12 for k in range(12))] + [pipe([(math.cos(a) * r * 0.9, math.sin(a) * r * 0.9, 2.7), (math.cos(a) * R1 * 0.95, math.sin(a) * R1 * 0.95, 3.55)], 0.06, "oakb", sides=5) for a in (TAU * k / 12 for k in range(12))]
    o += [lathe([(r * 0.92, 0), (r * 0.86, 0.5), (r * 0.55, 1.35), (0, 1.9)], (0, 0, h - 1.45), "barn", sides=14), ball(0.14, (0, 0, h + 0.5), "sun", "brass"), cyl(0.2, 1.4, (0, -r * 0.75, M["hub"]), "oakb", sides=10, rot=(P2, 0, 0))]
    for a, q in ((-P2, 5.4), (0.3, 2.4), (2.6, 2.6), (1.5, 5.3), (math.pi, 5.2)): rr = r * (1 - 0.28 * (q - 0.85) / (h - 2.45)); o += [box((0.16, 0.86, 1.0), (math.cos(a) * rr, math.sin(a) * rr, q), "oakb", rot=(0, 0, a), bevel=0.03), box((0.2, 0.68, 0.82), (math.cos(a) * rr, math.sin(a) * rr, q), "glow", "glow", rot=(0, 0, a), bevel=0.01), box((0.24, 0.05, 0.84), (math.cos(a) * rr, math.sin(a) * rr, q), "oakb", rot=(0, 0, a), bevel=0), box((0.24, 0.7, 0.05), (math.cos(a) * rr, math.sin(a) * rr, q), "oakb", rot=(0, 0, a), bevel=0)]
    return o + [box((1.2, 0.3, 2.1), (0, -r - 0.02, 1.05), "oakb", bevel=0.04), box((1.0, 0.34, 1.95), (0, -r - 0.04, 1.0), "teal", bevel=0.03), ball(0.06, (0.35, -r - 0.24, 1.0), "sun", "brass", sub=1)] + [lump((x, -r - 0.9 + k * 0.2, 0.28), 0.32, "barnw", k, 2, 0.1, (0.8, 0.8, 1.1)) for k, x in enumerate((-1.5, -1.05, -1.35))]
@prop
def l_sails(): # origin = the hub, they turn around the y axis of Blender
    o = [ball(0.3, (0, -0.1, 0), "oakb", sub=2)]
    for k in range(4):
        s = [pipe([(0, 0, 0), (0, 0, 4.7)], 0.09, "oakb", sides=6, r2=0.05)] + [pipe([(0.0, 0, 0.9 + i * 0.42), (1.0, 0.1, 0.9 + i * 0.42)], 0.025, "oakb2", sides=4) for i in range(10)] + [pipe([(x, 0.1 * x, 0.9), (x, 0.1 * x, 4.68)], 0.025, "oakb2", sides=4) for x in (0.5, 1.0)] + [raw([(0.06, -0.03, 1.0), (0.97, 0.06, 1.0), (0.97, 0.06, 4.55), (0.06, -0.03, 4.55)], [(0, 1, 2, 3), (3, 2, 1, 0)], ("w", "coral2")[k % 2])]
        m = Matrix.Rotation(k * P2, 4, "Y"); bpy.context.view_layer.update()
        for n_ in list(flat(s)): n_.matrix_world = m @ n_.matrix_world
        o += s
    return o
@prop
def l_farmhouse():
    F = J["FARMHOUSE"]; x0, x1, z0, z1 = F["x0"], F["x1"], F["z0"], F["z1"]; h = 3.2; mz = (z0 + z1) / 2; top = h + 3; o = [bx(x0, x1, z0, z1, 0, h, "barnw"), bx(x0 - 0.1, x1 + 0.1, z0 - 0.1, z1 + 0.1, 0, 0.45, "st2", 0.05)]
    for X in (x0, x1): o.append(raw([(X, -z0, h), (X, -z1, h), (X, -mz, top)], [(0, 1, 2), (2, 1, 0)], "barnw"))
    for x in (x0 + 0.1, x0 + 2.5, x1 - 2.5, x1 - 0.1): o += [bx(x - 0.1, x + 0.1, z1 - 0.02, z1 + 0.06, 0.4, h, "oakb"), bx(x - 0.1, x + 0.1, z0 - 0.06, z0 + 0.02, 0.4, h, "oakb")]
    for z in (z0 - 0.04, z1 + 0.04): o += [bx(x0, x1, z - 0.05, z + 0.05, h - 0.2, h, "oakb"), bx(x0, x1, z - 0.05, z + 0.05, 1.55, 1.7, "oakb")] + [pipe([(x0 + 0.1 + q * (x1 - x0 - 0.2), -z, 0.45), (x0 + (2.5 if q == 0 else x1 - x0 - 2.5), -z, 1.6)], 0.08, "oakb", sides=4) for q in (0, 1)]
    for s, e in ((1, z1 + 0.7), (-1, z0 - 0.7)): # thatch in thick layers
        for i in range(6): u0, u1 = i / 6, (i + 1.25) / 6; a = lambda u, d=0: (e + (mz - e) * min(1, u), h - 0.35 + (top + 0.35 - h + 0.35) * min(1, u) + d); p, q = a(u0), a(u1); o.append(raw([(x0 - 0.5, -p[0], p[1] + 0.24), (x1 + 0.5, -p[0], p[1] + 0.24), (x1 + 0.5, -q[0], q[1] + 0.1), (x0 - 0.5, -q[0], q[1] + 0.1), (x0 - 0.5, -p[0], p[1] - 0.05), (x1 + 0.5, -p[0], p[1] - 0.05)], [(0, 1, 2, 3), (3, 2, 1, 0), (0, 4, 5, 1), (1, 5, 4, 0)], ("hay2", "wheat2", "hay")[i % 3], smooth_normals=False))
    o += [pipe([(x0 - 0.5, -mz, top + 0.36), (x1 + 0.5, -mz, top + 0.36)], 0.22, "hay", sides=8), bx(x1 - 2.2, x1 - 1.3, mz - 1.2, mz - 0.4, top - 1.2, top + 1.3, "barn2"), bx(x1 - 2.3, x1 - 1.2, mz - 1.3, mz - 0.3, top + 1.3, top + 1.45, "st4")]
    cx = (x0 + x1) / 2; o += [bx(cx - 0.65, cx + 0.65, z1 - 0.02, z1 + 0.1, 0, 2.3, "oakb"), bx(cx - 0.5, cx + 0.5, z1, z1 + 0.14, 0.1, 2.15, "teal"), bx(cx - 1, cx + 1, z1, z1 + 0.9, 0, 0.14, "st1"), cyl(0.18, 0.05, (cx, -z1 - 0.15, 1.7), "glow", "glow", sides=14, rot=(P2, 0, 0)), ball(0.05, (cx + 0.36, -z1 - 0.18, 1.1), "sun", "brass", sub=1)]
    for x in (x0 + 1.3, x0 + 3.3, x1 - 3.3, x1 - 1.3):
        for z, d in ((z1, 1), (z0, -1)):
            y = -z - d * 0.04; o += [box((1.0, 0.12, 1.0), (x, y, 2.3), "oakb", bevel=0.02), box((0.84, 0.16, 0.84), (x, y, 2.3), "glow", "glow", bevel=0.01), box((0.05, 0.2, 0.84), (x, y, 2.3), "barnw", bevel=0), box((0.84, 0.2, 0.05), (x, y, 2.3), "barnw", bevel=0), box((1.1, 0.34, 0.24), (x, y - d * 0.16, 1.72), "plank2", bevel=0.03)] + [box((0.36, 0.08, 1.0), (x + k * 0.72, y - d * 0.03, 2.3), "teal", bevel=0.02) for k in (-1, 1)] + [ball(0.1, (x - 0.42 + k * 0.17, y - d * 0.18, 1.9), ("coral2", "w", "pink2")[k % 3], sub=1) for k in range(6)]
    return o
@prop
def l_tractor():
    o = [box((0.72, 1.5, 0.66), (0, -0.75, 1.0), "coral2", bevel=0.1), box((0.9, 1.0, 0.4), (0, 0.6, 0.85), "coral2", bevel=0.06), box((0.6, 0.06, 0.48), (0, -1.5, 1.0), "iron", bevel=0.02), cyl(0.06, 0.8, (0.2, -1.0, 1.7), "iron", sides=10), cyl(0.08, 0.14, (0.2, -1.0, 2.1), "iron", sides=10), box((0.5, 0.45, 0.12), (0, 0.7, 1.15), "inky", bevel=0.05), box((0.5, 0.1, 0.5), (0, 0.95, 1.4), "inky", bevel=0.05), pipe([(0, -0.05, 1.3), (0, 0.15, 1.55)], 0.03, "iron", sides=6), torus(0.2, 0.03, (0, 0.17, 1.57), "inky", seg=18, sides=6, rot=(0.7, 0, 0))] + [pipe([(s * 0.45, y, 1.0), (s * 0.45, y, 2.35)], 0.035, "iron", sides=6) for s in (-1, 1) for y in (0.15, 1.1)] + [box((1.15, 1.25, 0.08), (0, 0.62, 2.38), "coral2", bevel=0.04)]
    for s in (-1, 1):
        for y, r, w_ in ((0.6, 0.72, 0.36), (-1.15, 0.42, 0.24)): X = s * (0.66 if r > 0.5 else 0.55); o += [torus(r - 0.14, 0.17 if r > 0.5 else 0.12, (X, y, r), "inky", seg=26, sides=9, rot=(0, P2, 0)), cyl(r - 0.2, w_ * 0.6, (X, y, r), "sun", sides=20, rot=(0, P2, 0), bevel=0.02), cyl(0.1, w_ * 0.8, (X, y, r), "iron", sides=10, rot=(0, P2, 0))] + [box((w_ * 0.95, 0.12, 0.1), (X, y + math.cos(a) * r, r + math.sin(a) * r), "inky", rot=(a + P2, 0, 0), bevel=0.01) for a in (TAU * k / 14 for k in range(14))]
        o += [box((0.42, 1.2, 0.06), (s * 0.66, 0.6, 1.52), "coral2", bevel=0.03), ball(0.11, (s * 0.24, -1.53, 1.15), "sun", "glow", sub=2, scale=(1, 0.5, 1))]
    return o
def eyes(x, y, z, r, s): return face2(x, y, z, r, s)
@prop
def l_cow():
    o = [ball(0.5, (0, 0.1, 0.92), "barnw", sub=3, scale=(0.82, 1.5, 0.82)), ball(0.3, (0, -0.82, 1.22), "barnw", sub=3, scale=(0.85, 1.05, 0.95)), ball(0.21, (0, -1.06, 1.1), "pig", sub=3, scale=(1.05, 0.75, 0.78)), pipe([(0, -0.5, 1.0), (0, -0.75, 1.18)], 0.24, "barnw", sides=10), ball(0.16, (0, 0.42, 0.56), "pig", sub=2), pipe([(0, 0.85, 1.15), (0.06, 1.0, 0.9), (0.04, 1.02, 0.55)], 0.03, "barnw", sides=5), ball(0.07, (0.04, 1.02, 0.5), "cowd", sub=1), torus(0.22, 0.03, (0, -0.6, 1.05), "coral2", seg=18, sides=6, rot=(0.9, 0, 0)), lathe([(0.1, 0), (0.07, 0.14), (0, 0.17)], (0, -0.78, 0.74), "sun", "brass", sides=10)]
    for p, r, sc in (((0.3, 0.3, 1.14), 0.26, (0.6, 1.2, 0.8)), ((-0.34, -0.15, 0.98), 0.24, (0.5, 1, 1)), ((0.05, 0.62, 1.2), 0.25, (1, 1, 0.5)), ((0.33, -0.3, 0.8), 0.17, (0.5, 1, 1)), ((-0.15, -0.8, 1.42), 0.14, (0.9, 1, 0.7))): o.append(ball(r, p, "cowd", sub=2, scale=sc))
    for sx in (-1, 1):
        for y in (-0.38, 0.55): o += [pipe([(sx * 0.24, y, 0.7), (sx * 0.25, y, 0.1)], 0.1, "barnw", sides=8, r2=0.08), cyl(0.095, 0.14, (sx * 0.25, y, 0.07), "cowd", sides=10)]
        o += [pipe([(sx * 0.14, -0.78, 1.46), (sx * 0.27, -0.8, 1.56), (sx * 0.28, -0.82, 1.68)], 0.045, "sand3", sides=7, r2=0.012), ball(0.1, (sx * 0.34, -0.74, 1.3), "cowd" if sx > 0 else "barnw", sub=2, scale=(1.3, 0.5, 0.7)), ball(0.03, (sx * 0.08, -1.21, 1.13), "pig2", sub=1)]
    return o + eyes(0, -1.06, 1.34, 0.12, 0.05)
@prop
def l_sheep():
    g = R(6); o = [lump((0, 0.05, 0.62), 0.42, "barnw", 3, 3, 0.05, (0.9, 1.25, 0.85))] + [ball(0.14, (math.cos(a) * math.sqrt(1 - q * q) * 0.38, 0.05 + math.sin(a) * math.sqrt(1 - q * q) * 0.52, 0.64 + q * 0.34), ("w", "barnw")[k % 2], sub=2) for k in range(44) for q, a in [(1 - 1.55 * (k + 0.5) / 44, k * 2.4)]]
    o += [ball(0.18, (0, -0.58, 0.82), "cowd", sub=3, scale=(0.8, 1.1, 0.95)), ball(0.15, (0, -0.5, 0.99), "w", sub=2, scale=(1, 0.9, 0.7)), ball(0.08, (0, 0.62, 0.7), "w", sub=2)]
    return o + [pipe([(sx * 0.19, y, 0.35), (sx * 0.19, y, 0.02)], 0.055, "cowd", sides=7) for sx in (-1, 1) for y in (-0.26, 0.32)] + [ball(0.08, (sx * 0.2, -0.53, 0.88), "cowd", sub=2, scale=(1.4, 0.5, 0.6)) for sx in (-1, 1)] + eyes(0, -0.72, 0.89, 0.075, 0.042)
@prop
def l_pig(): return [ball(0.4, (0, 0.05, 0.5), "pig", sub=3, scale=(0.85, 1.3, 0.85)), ball(0.27, (0, -0.48, 0.62), "pig", sub=3), cyl(0.12, 0.12, (0, -0.76, 0.58), "pig2", sides=14, rot=(P2, 0, 0), bevel=0.03)] + [cyl(0.026, 0.02, (s * 0.045, -0.825, 0.58), "mud", sides=8, rot=(P2, 0, 0), bevel=0) for s in (-1, 1)] + [pipe([(sx * 0.18, y, 0.26), (sx * 0.18, y, 0.0)], 0.075, "pig2", sides=8) for sx in (-1, 1) for y in (-0.22, 0.34)] + [raw([(sx * 0.1, -0.44, 0.84), (sx * 0.24, -0.42, 0.76), (sx * 0.22, -0.6, 0.94)], [(0, 1, 2), (2, 1, 0)], "pig2") for sx in (-1, 1)] + [pipe([(math.cos(k * 0.9) * 0.05, 0.56 + k * 0.022, 0.62 + math.sin(k * 0.9) * 0.05) for k in range(11)], 0.02, "pig2", sides=5), lump((0.2, 0.2, 0.3), 0.18, "mud", 3, 2, 0.15, (0.6, 1.2, 0.7))] + eyes(0, -0.7, 0.74, 0.1, 0.045)
@prop
def l_hen(): return [ball(0.16, (0, 0.02, 0.24), "w", sub=3, scale=(0.85, 1.2, 0.95)), ball(0.09, (0, -0.16, 0.43), "w", sub=2), pipe([(0, -0.1, 0.28), (0, -0.15, 0.42)], 0.08, "w", sides=8), cyl(0.03, 0.07, (0, -0.26, 0.42), "sun", sides=6, r2=0.005, rot=(P2, 0, 0), bevel=0), ball(0.03, (0, -0.24, 0.37), "red", sub=1)] + [ball(0.035, (0, -0.19 + k * 0.045, 0.53 - abs(k - 1) * 0.01), "red", sub=1) for k in range(3)] + [pipe([(s * 0.03, 0.14, 0.3), (s * 0.05, 0.28, 0.46)], 0.05, ("w", "hay")[s > 0], sides=6, r2=0.02) for s in (-1, 0, 1)] + [ball(0.1, (s * 0.13, 0.03, 0.25), "hay", sub=2, scale=(0.35, 1.2, 0.8)) for s in (-1, 1)] + [pipe([(s * 0.05, 0, 0.12), (s * 0.05, 0, 0.01), (s * 0.05, -0.07, 0.01)], 0.012, "sun", sides=4) for s in (-1, 1)] + face2(0, -0.235, 0.46, 0.045, 0.02)
@prop
def l_frog(): return [ball(0.17, (0, 0, 0.13), "pad2", sub=3, scale=(1, 1.1, 0.75)), ball(0.12, (0, -0.06, 0.1), "corn3", sub=2, scale=(1, 1, 0.7))] + [n_ for s in (-1, 1) for n_ in (ball(0.05, (s * 0.08, -0.1, 0.25), "pad2", sub=2), ball(0.09, (s * 0.15, 0.08, 0.08), "pad1", sub=2, scale=(0.7, 1.4, 0.8)), pipe([(s * 0.12, -0.08, 0.08), (s * 0.17, -0.18, 0.02)], 0.03, "pad1", sides=6))] + face2(0, -0.14, 0.265, 0.08, 0.035) + [pipe([(-0.09, -0.165, 0.13), (0, -0.19, 0.11), (0.09, -0.165, 0.13)], 0.009, "lg1", sides=4)]
@prop
def l_scarecrow(): return [pipe([(0, 0, 0), (0, 0, 2.0)], 0.055, "oakb", sides=7), pipe([(-0.85, 0, 1.42), (0.85, 0, 1.42)], 0.045, "oakb", sides=7), lathe([(0.34, 0), (0.28, 0.35), (0.3, 0.72), (0.14, 0.82)], (0, 0, 0.72), "blue", sides=10), box((0.18, 0.05, 0.18), (0.1, -0.29, 1.0), "coral2", bevel=0.01), box((0.15, 0.05, 0.15), (-0.12, -0.3, 1.25), "sun", bevel=0.01), ball(0.22, (0, 0, 1.78), "wheat", sub=3, scale=(0.95, 0.9, 1)), lathe([(0.46, 0), (0.42, 0.05), (0.24, 0.07), (0.17, 0.36), (0.02, 0.52), (0, 0.52)], (0, 0, 1.9), "hay2", sides=14), torus(0.24, 0.035, (0, 0, 2.0), "coral2", seg=18, sides=5), cyl(0.035, 0.2, (0, -0.28, 1.76), "autumn", sides=7, r2=0.005, rot=(P2, 0, 0), bevel=0)] + [n_ for s in (-1, 1) for n_ in [pipe([(s * 0.16, 0, 1.45), (s * 0.66, 0, 1.42)], 0.12, "blue", sides=9, r2=0.1)] + [pipe([(s * 0.66, 0, 1.42), (s * (0.9 + 0.03 * k), 0.05 * k - 0.08, 1.34 + 0.04 * k)], 0.014, "hay", sides=3) for k in range(5)]] + face2(0, -0.185, 1.84, 0.075, 0.04) + [pipe([(-0.09, -0.19, 1.68), (0, -0.215, 1.65), (0.09, -0.19, 1.68)], 0.012, "inky", sides=4)] + [pipe([(0.1 * math.cos(k), 0.1 * math.sin(k), 0.78), (0.2 * math.cos(k), 0.2 * math.sin(k), 0.5)], 0.014, "hay", sides=3) for k in range(9)] + [ball(0.1, (0.62, 0, 1.63), "inky", sub=2, scale=(0.8, 1.3, 0.9)), ball(0.06, (0.62, -0.13, 1.73), "inky", sub=2), cyl(0.018, 0.07, (0.62, -0.21, 1.73), "sun", sides=5, r2=0.003, rot=(P2, 0, 0), bevel=0)]
@prop
def l_corn(): # every row of corn
    g = R(4); vs, fs, cs, ns, o = [], [], [], [], []
    def blade(p, d, L, c): # one long bent leaf
        s = Vector((-d.y, d.x, 0)) * 0.055; b = len(vs); q = [p, p + d * L * 0.4 + Vector((0, 0, L * 0.45)), p + d * L * 0.8 + Vector((0, 0, L * 0.35)), p + d * L + Vector((0, 0, -0.02))]; w_ = (0.7, 1.2, 0.9, 0.05)
        for i, v in enumerate(q): vs.extend([v - s * w_[i], v + s * w_[i]]); cs.extend([mixc(PAL["corn1"], PAL["corn3"], c + i * 0.13)] * 2); ns.extend([(Vector((0, 0, 1)) + d * 0.4).normalized()] * 2)
        for i in range(3): a = b + i * 2; fs.extend([(a, a + 2, a + 3, a + 1)])
    for a, b, c, d in J["CORN"]:
        n = max(1, round((b - a) / 0.44)); o.append(bx(a, b, c + 0.1, d - 0.1, 0, 0.12, "mud", 0.04))
        for k in range(n):
            x, y = a + (b - a) * (k + 0.5) / n, -(c + d) / 2 + g.uniform(-0.16, 0.16); h = g.uniform(1.9, 2.4); i0 = len(vs); t0 = g.random() * TAU
            for q in range(3): t = TAU * q / 3; vs.extend([Vector((x + math.cos(t) * 0.035, y + math.sin(t) * 0.035, 0)), Vector((x + math.cos(t) * 0.02, y + math.sin(t) * 0.02, h))]); cs.extend([PAL["corn1"], PAL["corn3"]]); ns.extend([Vector((math.cos(t), math.sin(t), 0))] * 2)
            for q in range(3): u = (q + 1) % 3; fs.append((i0 + q * 2, i0 + u * 2, i0 + u * 2 + 1, i0 + q * 2 + 1))
            for q in range(7): t = t0 + q * 2.5; blade(Vector((x, y, 0.25 + q * h * 0.115)), Vector((math.cos(t), math.sin(t), 0)), g.uniform(0.5, 0.78), g.uniform(0, 0.5))
            if k % 2 == 0: t = g.random() * TAU; o += [ball(0.075, (x + math.cos(t) * 0.1, y + math.sin(t) * 0.1, h * 0.55), "sun", sub=1, scale=(0.8, 0.8, 2.0))]
            o += [pipe([(x, y, h), (x + 0.07 * math.cos(q * 2.1), y + 0.07 * math.sin(q * 2.1), h + 0.22)], 0.014, "hay3", sides=3) for q in range(3)]
    return o + [leafmesh(vs, fs, cs, ns, True)]
@prop
def l_sunflower():
    o = [pipe([(0, 0, 0), (0.03, 0, 1.0), (0, -0.06, 1.72)], 0.035, "corn2", sides=6)]; c = Vector((0, -0.12, 1.78))
    for k in range(14): a = TAU * k / 14; u = Vector((math.cos(a), 0, math.sin(a))); s = Vector((-math.sin(a), 0, math.cos(a))) * 0.07; f = Vector((0, -0.05, 0)); o.append(raw([tuple(c + u * 0.14 - s * 0.6), tuple(c + u * 0.14 + s * 0.6), tuple(c + u * 0.27 + s + f), tuple(c + u * 0.38), tuple(c + u * 0.27 - s + f)], [(0, 1, 2, 3, 4), (4, 3, 2, 1, 0)], ("sun", "hay")[k % 2], smooth_normals=False))
    o += [cyl(0.17, 0.07, tuple(c), "mud", sides=16, rot=(P2, 0, 0), bevel=0.02), torus(0.1, 0.02, (c.x, c.y - 0.04, c.z), "plank", seg=14, sides=4, rot=(P2, 0, 0))]
    return o + [leafy([((math.cos(t) * 0.1, math.sin(t) * 0.1, z), (math.cos(t) * 0.5, math.sin(t) * 0.5, 0.9)) for t, z in ((0.4, 0.5), (2.5, 0.7), (4.4, 0.95), (1.2, 1.15), (5.6, 0.4))], ("corn1", "corn2", "corn3"), 0.42, 3, 0, 1.5, lift=0.0)]
@prop
def l_pumpkin(): return [ball(0.42, (math.cos(a) * 0.3, math.sin(a) * 0.3, 0.5), ("autumn", "gold")[k % 2], sub=3, scale=(0.85, 0.85, 1.12)) for k, a in enumerate(TAU * i / 9 for i in range(9))] + [pipe([(0, 0, 0.85), (0.03, 0.02, 1.08), (0.14, 0.05, 1.2)], 0.075, "oakl3", sides=7, r2=0.05), leafy([((0.45, 0.3, 0.35), (0.4, 0.3, 0.8)), ((-0.5, -0.4, 0.2), (-0.4, -0.3, 0.8)), ((0.2, -0.6, 0.15), (0.1, -0.5, 0.8))], ("corn1", "corn2", "corn3"), 0.5, 5, 0, 1, lift=0.1), pipe([(0.3, 0.3, 0.05), (0.8, 0.5, 0.04), (1.1, 0.2, 0.04)], 0.03, "corn2", sides=5)]

# ───────── lake ─────────
def tent(c, c2):
    o = []; n = 8
    for s in (-1, 1):
        for k in range(n): y0, y1 = -1.3 + 2.6 * k / n, -1.3 + 2.6 * (k + 1) / n; sag = lambda y: 1.85 - 0.1 * math.cos(y * 1.2); o.append(raw([(0, y0, sag(y0)), (0, y1, sag(y1)), (s * 0.72, y1, 0.82), (s * 0.72, y0, 0.82), (s * 1.3, y1, 0.02), (s * 1.3, y0, 0.02)], [(0, 1, 2, 3), (3, 2, 4, 5), (3, 2, 1, 0), (5, 4, 2, 3)], (c, c2)[k % 2], smooth_normals=False))
        o += [pipe([(s * 0.72, -s * 0 + y, 0.82), (s * 1.85, y * 1.15, 0.0)], 0.012, "w", sides=3) for y in (-1.3, 1.3)]
    return o + [raw([(0, 1.28, 1.83), (-1.28, 1.28, 0.02), (1.28, 1.28, 0.02)], [(0, 1, 2), (2, 1, 0)], c), raw([(0, -1.2, 1.8), (-1.25, -1.2, 0.02), (1.25, -1.2, 0.02)], [(0, 1, 2), (2, 1, 0)], "navy")] + [raw([(0, -1.26, 1.82), (s * 1.28, -1.3, 0.02), (s * 0.66, -1.5, 0.02)], [(0, 1, 2), (2, 1, 0)], c2) for s in (-1, 1)] + [pipe([(0, y, 0), (0, y, 2.0)], 0.04, "plank", sides=6) for y in (-1.3, 1.3)] + [ball(0.06, (0, -1.3, 2.02), "sun", "brass", sub=1), box((0.9, 1.6, 0.1), (0, 0.1, 0.06), "teal", bevel=0.04)]
for _k, (_a, _b) in enumerate((("coral2", "w"), ("teal", "sun"), ("blue", "w"))): P[f"l_tent{_k}"] = lambda a=_a, b=_b: tent(a, b)
@prop
def l_hive(): return [box((0.7, 0.7, 0.08), (0, 0, 0.32), "plank2", bevel=0.02)] + [pipe([(x, y, 0), (x, y, 0.32)], 0.04, "oakb", sides=6) for x in (-0.28, 0.28) for y in (-0.28, 0.28)] + [torus(r, 0.085, (0, 0, 0.44 + k * 0.125), ("hay", "hay2")[k % 2], seg=20, sides=7) for k, r in enumerate((0.26, 0.29, 0.28, 0.25, 0.19, 0.11))] + [lathe([(0.28, 0), (0.27, 0.35), (0.15, 0.66), (0, 0.72)], (0, 0, 0.38), "hay2", sides=14), cyl(0.07, 0.08, (0, -0.35, 0.5), "inky", sides=12, rot=(P2, 0, 0), bevel=0)] + [n_ for k in range(5) for a in [k * 1.3] for p in [(math.cos(a) * 0.55, math.sin(a) * 0.55 - 0.1, 0.6 + k * 0.12)] for n_ in (ball(0.035, p, "sun", sub=1, scale=(0.8, 1.3, 0.8)), ball(0.02, (p[0], p[1] + 0.03, p[2]), "inky", sub=1), ball(0.03, (p[0], p[1], p[2] + 0.035), "w", sub=1, scale=(1.4, 0.6, 0.2)))]
# ───────── the far country around the world ─────────
@prop
def l_around():
    W_ = J["WORLD"]; X, N = W_["x"], W_["north"]; g = R(21); o = []
    def hgt(x, z): # flat at the edge of the world, hills behind it, down to the sea in the south
        d = max(abs(x) - X, N - z, 0) / 34; return -0.05 + d * (5 + 5 * noise2(x / 32, z / 32, 3) * 2 + 7 * max(0, (N - z) / 60)) * min(1, max(0, (4 - z) / 46)) - (1.5 * max(0, (z + 30) / 50) if abs(x) > X else 0)
    o.append(meadow(-X - 150, X + 150, N - 120, 18, 12, ("moss3", "moss", "moss2", "oakl3"), 0, 30, hole=lambda x, z: abs(x) < X - 7 and z > N + 7 or x > X - 6 and z > -56, high=hgt))
    def quad(a, b, c, d, h, col): o.append(up(raw([(a, -c, h), (b, -c, h), (b, -d, h), (a, -d, h)], [(0, 1, 2, 3)], col, smooth_normals=False)))
    quad(X, X + 260, -58, 260, 0.02, "lake1"); quad(-X - 260, -X, 10, 260, -0.4, "lake1")
    vs, fs, cs, ns = [], [], [], []
    for k in range(900): # woods on the hills, one cone with six sides each
        side = k % 3; x, z = (g.uniform(-X - 110, X + 110), N - 4 - g.random() ** 1.6 * 90) if side == 0 else ((-1 if side == 1 else 1) * (X + 4 + g.random() ** 1.6 * 100), g.uniform(N - 60, -2 if side == 1 else -66))
        y = hgt(x, z); q = g.uniform(2.0, 3.8); b = len(vs); c = PAL[("fir1", "fir2", "lf1", "lg2", "lf2")[k % 5]] if k % 11 else PAL["la2"]; a0 = g.random()
        for lay, (r0, h0, h1) in enumerate(((0.75, 0.25, 1.5), (0.55, 1.1, 2.3))):
            i = len(vs); vs.append(Vector((x, -z, y + q * h1))); cs.append(mixc(c, PAL["fir3"], 0.5)); ns.append(Vector((0, 0, 1)))
            for j in range(6): t = a0 + TAU * j / 6; vs.append(Vector((x + math.cos(t) * q * r0, -z + math.sin(t) * q * r0, y + q * h0))); cs.append(mixc(c, PAL["fir1"], 0.3)); ns.append(Vector((math.cos(t), math.sin(t), 0.5)).normalized())
            fs.extend([(i, i + 1 + j, i + 1 + (j + 1) % 6) for j in range(6)])
    return o + [leafmesh(vs, fs, cs, ns)]

BIG[0] = 34
only = os.environ.get("ONLY_MODEL")
for name, fn in P.items():
    if only and name not in only.split(","): continue
    _t = time.time(); join(name, fn()); print("TIME", name, round(time.time() - _t, 1), flush=True)
print("LANDS COUNT", len(P))
if only:
    for ob in list(bpy.context.scene.collection.objects): shade(ob)
    preview("park.png", preview_dir())
else: done("lands", {"*": 26000, "l_west": 90000, "l_castle": 100000, "l_hall": 90000, "l_beach": 40000, "l_farm": 110000, "l_lake": 140000, "l_barn": 50000, "l_corn": 60000})
