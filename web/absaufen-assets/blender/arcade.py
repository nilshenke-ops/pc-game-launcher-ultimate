"""The two shops for friends (bets and duels), the cards of the crazy rules, the wheel of the last chance and the cups of the last evening.
Everything stands on the origin and looks to the front (-y); the places are in src/absaufen/shared/spice.ts."""
import os, re, sys
_here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, _here)
exec(open(os.path.join(_here, "park.py")).read().split("# ───────── big wheel")[0])
PAL.update({c: hex_rgb(c) for c in re.findall(r"#[0-9A-Fa-f]{6}", open(os.path.join(_here, "arcade.py")).read())})
R = random.Random(5)
def put(objs, p=(0, 0, 0), turn=0, s=1.0, tilt=0.0, roll=0.0):
    objs = list(flat(objs)); bpy.context.view_layer.update(); m = Matrix.Translation(p) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Rotation(tilt, 4, "X") @ Matrix.Rotation(roll, 4, "Y") @ Matrix.Scale(s, 4)
    for o in objs: o.matrix_world = m @ o.matrix_world
    return objs
def plate(pts, c, y=0.0, t=0.05, mat="matte"):
    """A flat shape in the picture plane (x, z), t thick, its front at y."""
    n = len(pts); return raw([(x, y, z) for x, z in pts] + [(x, y + t, z) for x, z in pts], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], c, mat, smooth_normals=True)
def star(r, q=0.45, n=5, cx=0, cz=0, turn=0.0): return [(cx + math.sin(turn + math.pi * i / n) * (r if i % 2 == 0 else r * q), cz + math.cos(turn + math.pi * i / n) * (r if i % 2 == 0 else r * q)) for i in range(2 * n)]
def disc(r, c, y=0.0, t=0.04, mat="matte", cx=0, cz=0, n=32): return cyl(r, t, (cx, y + t / 2, cz), c, mat, sides=n, rot=(P2, 0, 0), bevel=min(0.01, t / 4))
def ring(r, t, c, y=0.0, cx=0, cz=0, mat="brass", seg=36): return torus(r, t, (cx, y, cz), c, mat, seg=seg, sides=8, rot=(P2, 0, 0))

# ───────── a crab's claw ─────────
def claw(c="red", c2="coral2", open_=0.34, s=1.0):
    """Palm at the origin, fingers up (+z): a round palm, the big finger and the thumb, both with teeth."""
    o = [ball(0.3, (0, 0, 0.2), c, scale=(1.0, 0.62, 1.15), sub=3), ball(0.12, (0, 0, -0.12), c2, sub=2)]
    for side, l, r0 in ((1, 0.62, 0.2), (-1, 0.5, 0.15)):
        pts = [(side * 0.14, 0, 0.34), (side * (0.24 + open_ * 0.3), 0, 0.34 + l * 0.38), (side * (0.2 + open_ * 0.3), 0, 0.34 + l * 0.78), (side * (0.05 + open_ * 0.14), 0, 0.34 + l)]
        o += [pipe(pts, r0, c, sides=12, r2=0.045), ball(0.052, pts[-1], "#FFF2DC", sub=2)] + [ball(0.034, (side * (0.08 + open_ * 0.3 - 0.02 * k), -0.02, 0.44 + l * 0.16 * k), "#FFF2DC", sub=1) for k in range(1, 4)]
    o += [ball(0.05, (x, -0.175, z), c2, sub=2, scale=(1, 0.5, 1)) for x, z in ((-0.1, 0.12), (0.08, 0.06), (0.02, 0.3))]
    return put(o, s=s)
def shell(r, c, c2, n=9):
    """A scallop standing upright, opened to the front."""
    o = []
    for i in range(n): a = (i / (n - 1) - 0.5) * 2.3; o.append(pipe([(0, 0.02, 0), (math.sin(a) * r * 0.55, 0.1 * r, math.cos(a) * r * 0.55), (math.sin(a) * r, 0.0, math.cos(a) * r)], 0.05 * r, c if i % 2 else c2, sides=10, r2=0.17 * r))
    return o + [ball(0.16 * r, (0, 0, 0.02 * r), c, scale=(1.9, 0.9, 0.7), sub=2)]
def pearl(r=0.1, p=(0, 0, 0)): return [ball(r, p, "#F6F0FA", "brass", sub=3), ball(r * 0.28, (p[0] - r * 0.4, p[1] - r * 0.72, p[2] + r * 0.42), "#FFFFFF", "glow", sub=1)]
def dice(s=0.3, c="#FFF7E6", dots="#17303C"):
    """Six on top (+z), three to the front (-y), five to the right (+x); opposite sides make seven."""
    h = s / 2; q = s * 0.26; o = [box((s, s, s), (0, 0, 0), c, bevel=s * 0.14, seg=3)]
    spots = {1: [(0, 0)], 2: [(-q, q), (q, -q)], 3: [(-q, q), (0, 0), (q, -q)], 4: [(-q, q), (q, -q), (q, q), (-q, -q)], 5: [(-q, q), (q, -q), (q, q), (-q, -q), (0, 0)], 6: [(-q, q), (q, -q), (q, q), (-q, -q), (-q, 0), (q, 0)]}
    for n, f in ((6, lambda u, v: (u, v, h)), (1, lambda u, v: (u, v, -h)), (3, lambda u, v: (u, -h, v)), (4, lambda u, v: (u, h, v)), (5, lambda u, v: (h, u, v)), (2, lambda u, v: (-h, u, v))):
        for u, v in spots[n]: p = f(u, v); o.append(ball(s * 0.085, p, "red" if n == 1 else dots, sub=2, scale=tuple(0.35 if abs(abs(x) - h) < 1e-6 else 1 for x in p)))
    return o
def anchor(s=1.0, c="steelb"): return put([pipe([(0, 0, 0.0), (0, 0, 0.62)], 0.045, c, "brass", sides=8), torus(0.075, 0.025, (0, 0, 0.7), c, "brass", seg=16, sides=6, rot=(P2, 0, 0)), pipe([(-0.17, 0, 0.5), (0.17, 0, 0.5)], 0.032, c, "brass", sides=7), pipe(arc(0, 0.28, 0.28, math.pi * 1.08, math.pi * 1.92, 10), 0.042, c, "brass", sides=7)] + [raw([(g * 0.36, -0.03, 0.17), (g * 0.2, -0.03, 0.2), (g * 0.31, -0.03, 0.36), (g * 0.36, 0.03, 0.17), (g * 0.2, 0.03, 0.2), (g * 0.31, 0.03, 0.36)], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], c, "brass") for g in (-1, 1)], s=s)

# ───────── over the doors ─────────
@prop
def d_front_duel(): # two claws in a lock over the door, a star behind them, bulbs all around
    o = [plate(star(1.25, 0.72, 12), "sun", 0.1, 0.06, "brass"), plate(star(1.1, 0.74, 12), "#7E2F3E", 0.06, 0.06), ring(0.86, 0.045, "sun", 0.06)] + [ball(0.055, (math.sin(a) * 0.98, 0.04, math.cos(a) * 0.98), BULB[i % 4], "glow", sub=1) for i, a in enumerate(TAU * k / 20 for k in range(20))]
    for g, c, c2 in ((-1, "#C9362B", "#FF8A6B"), (1, "#2C6FB0", "#8FC4F0")): o += put([pipe([(0, 0, -1.25), (0, 0, -0.16)], 0.16, c, sides=12, r2=0.13), torus(0.17, 0.045, (0, 0, -0.28), "sun", "brass", seg=18, sides=7), torus(0.18, 0.045, (0, 0, -1.1), "sun", "brass", seg=18, sides=7)] + claw(c, c2, 0.3), (g * 0.4, -0.16 - 0.05 * g, 0.05), roll=-g * 0.62, s=0.92)
    return put(o, (0, -0.2, 0)) + [box((2.9, 0.22, 0.16), (0, -0.06, -1.06), "plank2", bevel=0.04), box((3.0, 0.26, 0.06), (0, -0.06, -0.96), "sun", "brass", bevel=0.02)]
@prop
def d_front_bets(): # a shell as tall as a man with the biggest pearl of the town, and a slate with the odds on either side
    o = put(shell(1.15, "#FF9EB0", "#FFD0D8", 11), (0, 0, -0.75)) + pearl(0.36, (0, -0.34, -0.36)) + [torus(0.37, 0.05, (0, -0.3, -0.66), "sun", "brass", seg=24, sides=7)]
    for g in (-1, 1):
        o += put([box((0.72, 0.06, 0.92), (0, 0, 0), "plank2", bevel=0.03), box((0.6, 0.03, 0.8), (0, -0.035, 0), "#24404A", bevel=0.01)] + [box((w_, 0.012, 0.045), (-0.24 + w_ / 2, -0.055, 0.24 - k * 0.15), "#FFF2DC", bevel=0) for k, w_ in enumerate((0.34, 0.2, 0.4, 0.28))] + [ball(0.05, (0.2, -0.07, 0.24 - k * 0.15), "#F6F0FA", "brass", sub=2) for k in range(4)], (g * 1.42, -0.1, -0.4), g * -0.14)
    return o + [box((3.7, 0.22, 0.16), (0, -0.06, -1.0), "plank2", bevel=0.04), box((3.8, 0.26, 0.06), (0, -0.06, -0.9), "sun", "brass", bevel=0.02)]

# ───────── the duel table ─────────
@prop
def d_table(): # a barrel, an eight-sided top with leather, elbow cushions in both colours and a lamp post behind it
    o = [lathe([(0.36, 0), (0.46, 0.12), (0.5, 0.42), (0.45, 0.72), (0.38, 0.84)], color="plank", sides=20)] + [torus(r, 0.022, (0, 0, z), "inky", "brass", seg=28, sides=6) for r, z in ((0.43, 0.1), (0.5, 0.34), (0.495, 0.52), (0.42, 0.78))]
    o += [lathe([(0.3, 0.82), (0.74, 0.86), (0.78, 0.9), (0.78, 0.95), (0.72, 0.97), (0.0, 0.97)], color="plank2", sides=8), lathe([(0.7, 0.965), (0.69, 0.982), (0.0, 0.982)], color="#2F6F5E", sides=8), torus(0.745, 0.028, (0, 0, 0.955), "sun", "brass", seg=8, sides=7)]
    for g, c in ((-1, "#C9362B"), (1, "#2C6FB0")): o += [box((0.24, 0.3, 0.07), (g * 0.5, 0, 1.01), c, bevel=0.03), cyl(0.035, 0.24, (g * 0.5, 0.34, 1.1), "sun", "brass", sides=10), ball(0.05, (g * 0.5, 0.34, 1.23), c, sub=2)] + [ball(0.014, (g * 0.5 + x, y, 1.045), "sun", "brass", sub=1) for x in (-0.09, 0.09) for y in (-0.12, 0.12)]
    o += [pipe([(0, 0.52, 0.0), (0, 0.56, 0.9), (0, 0.5, 1.72), (0, 0.3, 1.86)], 0.035, "sun", "brass", sides=9), lathe([(0.2, 0), (0.17, 0.05), (0.06, 0.09)], (0, 0.52, 0.02), "inky", sides=16), cyl(0.17, 0.06, (0, 0.24, 1.9), "inky", sides=20), torus(0.17, 0.022, (0, 0.24, 1.875), "sun", "brass", seg=22, sides=6)]
    return o
def lamp(c, mat): return [ball(0.145, (0, 0.24, 1.8), c, mat, sub=3)]
@prop
def d_lamp_off(): return lamp("#5A2A2E", "matte")
@prop
def d_lamp_wait(): return lamp("#FF5A3C", "glow")
@prop
def d_lamp_go(): return lamp("#7CFF6B", "glow") + [torus(0.24, 0.018, (0, 0.24, 1.8), "#C8FFB8", "glow", seg=24, sides=5, rot=(P2, 0, 0))]
@prop
def d_arms(): # both claws in each other, standing on the elbows; turns around the y axis at the origin
    o = []
    for g, c, c2 in ((-1, "#C9362B", "#FF8A6B"), (1, "#2C6FB0", "#8FC4F0")): o += put([pipe([(g * 0.4, 0, 0.0), (g * 0.22, 0, 0.2), (g * 0.06, 0, 0.42)], 0.075, c, sides=10, r2=0.06), torus(0.078, 0.022, (g * 0.16, 0, 0.28), "sun", "brass", seg=16, sides=6, rot=(0, -g * 0.7, 0))]) + put(claw(c, c2, 0.16), (g * 0.045, -g * 0.04, 0.46), 0, 0.42, roll=-g * 0.5)
    return o
@prop
def d_cup(): return [lathe([(0.1, 0.0), (0.115, 0.01), (0.135, 0.24), (0.145, 0.25), (0.13, 0.25), (0.1, 0.03)], color="#8A4A2C", sides=18), torus(0.14, 0.012, (0, 0, 0.24), "sun", "brass", seg=20, sides=6), torus(0.118, 0.012, (0, 0, 0.05), "sun", "brass", seg=20, sides=6)]
@prop
def d_die(): return dice(0.13)

# ───────── who keeps the shops ─────────
def eyes(x, z, y, s=1.0, lid="#8E2A22"): return [q for g in (-1, 1) for q in (pipe([(g * x * 0.7, y + 0.06, z - 0.22 * s), (g * x, y, z)], 0.035 * s, lid, sides=8), ball(0.095 * s, (g * x, y, z), "#FFFFFF", sub=3), ball(0.045 * s, (g * x, y - 0.075 * s, z), "inky", sub=2), ball(0.016 * s, (g * x - 0.02 * s, y - 0.115 * s, z + 0.025 * s), "#FFFFFF", "glow", sub=1))]
@prop
def d_keeper_duel(): # Kuno, a crab with the belt of the harbour champion and a patch of sticking plaster
    c, c2 = "#D9402F", "#FF8A6B"; o = [ball(0.44, (0, 0, 0.66), c, scale=(1.3, 0.85, 0.82), sub=4), ball(0.36, (0, -0.1, 0.56), "#FFD9B8", scale=(1.15, 0.86, 0.6), sub=3)] + eyes(0.2, 1.16, -0.12)
    o += [pipe([(g * 0.34, 0.02 + y, 0.5), (g * (0.62 + k * 0.05), 0.02 + y * 1.6, 0.42), (g * (0.66 + k * 0.05), 0.02 + y * 1.9, 0.02)], 0.06, c, sides=8, r2=0.03) for g in (-1, 1) for k, y in enumerate((-0.16, 0.04, 0.24))]
    for g, t in ((-1, 0.35), (1, 0.1)): o += [pipe([(g * 0.5, -0.06, 0.74), (g * 0.82, -0.14, 0.8), (g * 0.86, -0.2, 1.02)], 0.1, c, sides=10, r2=0.09), torus(0.11, 0.035, (g * 0.85, -0.18, 0.95), "sun", "brass", seg=18, sides=6)] + put(claw(c, c2, 0.34), (g * 0.86, -0.22, 1.12), 0, 0.72, roll=-g * t)
    o += [pipe([(math.sin(a) * 0.56, -math.cos(a) * 0.375, 0.46) for a in (TAU * i / 28 for i in range(28))], 0.055, "inky", sides=6, closed=True), disc(0.16, "sun", -0.46, 0.06, "brass", 0, 0.46), plate(star(0.1, 0.45, 5, 0, 0.46), "red", -0.48, 0.03)]
    return o + [pipe([(-0.13, -0.405, 0.74), (0, -0.43, 0.7), (0.13, -0.405, 0.74)], 0.02, "#7A2018", sides=6), box((0.17, 0.03, 0.055), (0.26, -0.315, 0.88), "#F3D9B0", bevel=0.012, rot=(-0.5, 0.5, 0.3)), box((0.17, 0.03, 0.055), (0.26, -0.318, 0.88), "#F3D9B0", bevel=0.012, rot=(-0.5, -0.9, 0.3))]
@prop
def d_keeper_bets(): # Perla, an old turtle with a green eyeshade, sleeve garters and a pencil
    s, s2 = "#7FB069", "#A9D18E"; o = [ball(0.42, (0, 0.14, 0.72), "#5E7F3A", scale=(1.0, 0.7, 1.2), sub=4), ball(0.36, (0, -0.06, 0.7), "#F3E3B4", scale=(0.9, 0.62, 1.15), sub=3), torus(0.4, 0.05, (0, 0.06, 0.72), "#8A6A35", seg=30, sides=7, rot=(P2, 0, 0))]
    for o_ in o[2:3]: o_.scale = (0.98, 1.22, 1)
    o += [ball(0.07, (x, 0.42 - abs(x) * 0.25, z), "#8A6A35", sub=2, scale=(1.2, 0.5, 1.2)) for x, z in ((0, 0.72), (-0.2, 0.9), (0.2, 0.9), (-0.2, 0.5), (0.2, 0.5))]
    o += [pipe([(0, -0.04, 1.08), (0, -0.1, 1.3)], 0.13, s, sides=12, r2=0.12), ball(0.25, (0, -0.14, 1.46), s, scale=(1, 1.0, 0.9), sub=3), ball(0.13, (0, -0.34, 1.4), s2, scale=(1.1, 0.8, 0.75), sub=2)] + [q for g in (-1, 1) for q in (ball(0.07, (g * 0.1, -0.33, 1.54), "#FFFFFF", sub=2), ball(0.032, (g * 0.1, -0.39, 1.54), "inky", sub=2), torus(0.083, 0.012, (g * 0.1, -0.385, 1.54), "sun", "brass", seg=18, sides=5, rot=(P2, 0, 0)), pipe([(g * 0.34, -0.06, 0.96), (g * 0.52, -0.22, 0.86), (g * 0.34, -0.46, 0.98)], 0.085, s, sides=9, r2=0.07), torus(0.088, 0.024, (g * 0.5, -0.2, 0.87), "coral2", seg=14, sides=6, rot=(0.6, g * 0.9, 0)), ball(0.1, (g * 0.3, -0.48, 1.0), s2, sub=2), ball(0.16, (g * 0.2, -0.06, 0.1), s, scale=(1, 1.3, 0.7), sub=2))]
    o += [pipe([(-0.24, -0.25, 1.64), (0, -0.38, 1.68), (0.24, -0.25, 1.64)], 0.028, "#2F8F5E", sides=7), raw([(-0.25, -0.22, 1.66), (-0.13, -0.34, 1.68), (0.13, -0.34, 1.68), (0.25, -0.22, 1.66), (0.2, -0.56, 1.63), (-0.2, -0.56, 1.63), (-0.25, -0.22, 1.645), (-0.13, -0.34, 1.665), (0.13, -0.34, 1.665), (0.25, -0.22, 1.645), (0.2, -0.56, 1.615), (-0.2, -0.56, 1.615)], [(0, 1, 2, 3, 4, 5), (11, 10, 9, 8, 7, 6), (0, 5, 11, 6), (5, 4, 10, 11), (4, 3, 9, 10)], "#3FB57A"), pipe([(0.3, -0.52, 0.98), (0.36, -0.62, 1.2)], 0.016, "sun", sides=6), ball(0.02, (0.36, -0.62, 1.21), "coral2", sub=1), pipe([(-0.08, -0.43, 1.36), (0, -0.45, 1.34), (0.08, -0.43, 1.36)], 0.012, "#3F6B3A", sides=5)]
    return o

# ───────── the cards on the quay ─────────
@prop
def d_cards(): # a little stage with a striped roof; three cards hang in it
    o = [box((3.5, 0.9, 0.16), (0, 0.1, 0.08), "plank2", bevel=0.03), box((3.3, 0.1, 1.72), (0, 0.42, 1.2), "#5A2F6E", bevel=0.02), box((3.5, 0.16, 0.14), (0, 0.38, 0.34), "sun", "brass", bevel=0.03)]
    o += [q for g in (-1, 1) for q in (lathe([(0.11, 0), (0.07, 0.1), (0.06, 2.1), (0.1, 2.2)], (g * 1.66, 0.3, 0.14), "sun", "brass", sides=14), ball(0.13, (g * 1.66, 0.3, 2.62), "coral2", sub=3), ball(0.05, (g * 1.66, 0.3, 2.78), "sun", "brass", sub=2))]
    for i in range(14): a, b = -1.75 + i * 0.25, -1.5 + i * 0.25; c = "#FFF2DC" if i % 2 else "#8C5BB5"; m = (a + b) / 2; o.append(raw([(a, 0.55, 2.5), (b, 0.55, 2.5), (b, -0.5, 2.18), (a, -0.5, 2.18), (b, -0.52, 2.06), (m, -0.52, 1.98), (a, -0.52, 2.06), (a, 0.55, 2.46), (b, 0.55, 2.46), (b, -0.48, 2.14), (a, -0.48, 2.14)], [(0, 3, 2, 1), (3, 6, 5, 4, 2), (7, 8, 9, 10)], c, smooth_normals=False))
    return o + bulbs((-1.6, -0.48, 2.24), (1.6, -0.48, 2.24), 0.4, 0.05) + [plate(star(0.3, 0.45, 5, 0, 2.62), "sun", 0.1, 0.08, "brass")]
@prop
def d_card(): # the blank card: cream with a golden edge, 0.8 wide
    w_, h_, r = 0.42, 0.58, 0.09; pts = [(sx * (w_ - r) + math.cos(a) * r, sz * (h_ - r) + math.sin(a) * r) for sx, sz, a0 in ((1, 1, 0), (-1, 1, P2), (-1, -1, math.pi), (1, -1, math.pi * 1.5)) for a in (a0 + P2 * k / 4 for k in range(5))]
    return [plate(pts, "sun", 0.0, 0.05, "brass"), plate([(x * 0.92, z * 0.94) for x, z in pts], "#FFF6E0", -0.012, 0.05), plate([(x * 0.78, z * 0.66 + 0.1) for x, z in pts], "#F1DDF6", -0.02, 0.04)] + [plate(star(0.045, 0.45, 5, g * 0.31, z), "#8C5BB5", -0.025, 0.02) for g in (-1, 1) for z in (-0.47, 0.49)]
def icon(fn): # a picture for a card, about 0.5 high, its back at y = 0
    P["d_c_" + fn.__name__[2:]] = fn; return fn
@icon
def c_turbo(): return [disc(0.23, "sun", -0.05, 0.05, "brass"), disc(0.19, "#FFFFFF", -0.07, 0.04), box((0.1, 0.05, 0.06), (0, -0.03, 0.26), "sun", "brass", bevel=0.01), plate([(0.05, 0.2), (-0.11, -0.02), (-0.01, -0.02), (-0.06, -0.2), (0.12, 0.05), (0.02, 0.05)], "coral2", -0.1, 0.04)]
@icon
def c_lazy(): return [pipe([(-0.27, -0.06, 0.12), (-0.14, -0.08, -0.08), (0.14, -0.08, -0.08), (0.27, -0.06, 0.12)], 0.06, "teal", sides=9), ball(0.1, (-0.1, -0.1, 0.04), "#E9A57E", sub=2), ball(0.11, (0.06, -0.1, 0.0), "coral2", scale=(1.6, 0.8, 0.7), sub=2)] + [pipe([(g * 0.29, -0.03, -0.24), (g * 0.27, -0.03, 0.24)], 0.025, "plank2", sides=7) for g in (-1, 1)] + [box((s, 0.02, 0.02), (x, -0.06, z + q * s * 0.5), "#5A2F6E", bevel=0) for x, z, s in ((0.06, 0.2, 0.08), (0.15, 0.27, 0.06)) for q in (-1, 1)]
@icon
def c_workday(): return [lathe([(0.1, 0), (0.14, 0.2), (0.15, 0.21), (0.13, 0.21), (0.1, 0.02)], (0.1, -0.08, -0.22), "#3D6FB5", sides=16), torus(0.14, 0.01, (0.1, -0.08, 0.0), "steelb", "brass", seg=18, sides=5), pipe([(-0.2, -0.05, 0.28), (0.02, -0.08, -0.1)], 0.018, "plank2", sides=6)] + [pipe([(0.0, -0.08, -0.08), (-0.05 + k * 0.035, -0.1, -0.22)], 0.016, "#FFF2DC", sides=5) for k in range(5)] + [ball(0.03 + 0.01 * k, (0.05 + k * 0.05, -0.1, 0.02 + (k % 2) * 0.05), "foam", sub=2) for k in range(3)]
@icon
def c_bigfish(): return [ball(0.19, (-0.02, -0.07, 0), "#3D8FC9", scale=(1.3, 0.5, 0.9), sub=3), raw([(0.18, -0.07, 0), (0.33, -0.07, 0.16), (0.27, -0.07, 0), (0.33, -0.07, -0.16), (0.2, -0.03, 0)], [(0, 1, 2), (0, 2, 3), (4, 2, 1), (4, 3, 2), (0, 4, 1), (0, 3, 4)], "#2C6FB0"), ball(0.035, (-0.13, -0.15, 0.06), "#FFFFFF", sub=2), ball(0.018, (-0.135, -0.18, 0.06), "inky", sub=1), plate([(-0.06, 0.15), (0.08, 0.15), (0.12, 0.27)], "#2C6FB0", -0.08, 0.03)] + [ball(0.045, (-0.3, -0.06, -0.02 + k * 0.1), "sun", "brass", sub=2, scale=(1, 0.4, 1)) for k in range(2)]
@icon
def c_pillow(): return [ball(0.22, (0, -0.07, -0.02), "#F4A0C0", scale=(1.25, 0.45, 0.85), sub=3)] + [ball(0.05, (gx * 0.24, -0.06, -0.02 + gz * 0.15), "#FFF2DC", sub=2) for gx in (-1, 1) for gz in (-1, 1)] + [disc(0.09, "sun", -0.2, 0.03, "brass", 0, 0.0)] + [pipe([(x, -0.06, 0.18), (x + 0.02, -0.06, 0.28)], 0.012, "#8C5BB5", sides=5) for x in (-0.12, 0, 0.12)]
@icon
def c_moon(): return [plate([(math.cos(a) * 0.24, math.sin(a) * 0.24) for a in (P2 + math.pi * k / 14 for k in range(15))] + [(math.cos(a) * 0.19 - 0.0 + 0.0, math.sin(a) * 0.24) if False else (-0.02 - math.cos(a) * 0.0 + 0.11 * math.sin(math.pi * k / 14) * -1, -0.24 + 0.48 * k / 14) for k, a in enumerate([0] * 15)][1:-1], "sun", -0.07, 0.07, "brass")] + [plate(star(0.05, 0.4, 5, x, z), "#8C5BB5", -0.06, 0.03) for x, z in ((0.16, 0.18), (0.22, -0.02), (0.08, 0.02))] + [pipe([(0.02, -0.06, -0.24), (0.14, -0.06, -0.1), (0.25, -0.06, -0.24)], 0.014, "coral2", sides=5)]
@icon
def c_storm(): return [ball(r, (x, -0.07, z), "#6E7F9A", scale=(1, 0.5, 1), sub=2) for x, z, r in ((-0.14, 0.1, 0.12), (0.02, 0.16, 0.15), (0.16, 0.09, 0.11), (0.02, 0.06, 0.12))] + [plate([(0.03, 0.02), (-0.08, -0.12), (0.0, -0.12), (-0.05, -0.28), (0.1, -0.07), (0.02, -0.07)], "sun", -0.15, 0.04, "brass")] + [pipe([(x, -0.07, -0.05), (x - 0.03, -0.07, -0.15)], 0.014, "#3D8FC9", sides=5) for x in (-0.17, 0.18)]
@icon
def c_together(): return [q for g, c in ((-1, "coral2"), (1, "teal")) for q in (ball(0.09, (g * 0.13, -0.08, 0.14), c, sub=3), ball(0.1, (g * 0.13, -0.08, -0.08), c, scale=(1, 0.7, 1.35), sub=2), pipe([(g * 0.2, -0.1, 0.0), (g * 0.27, -0.12, -0.1)], 0.03, c, sides=7), pipe([(g * 0.07, -0.13, -0.02), (0, -0.15, -0.07)], 0.032, c, sides=7))] + [plate([(0, 0.2), (-0.07, 0.28), (-0.035, 0.32), (0, 0.28), (0.035, 0.32), (0.07, 0.28)], "red", -0.08, 0.04)]
@icon
def c_party(): return [lathe([(0.15, 0), (0.0, 0.34)], (0.0, -0.1, -0.06), "#8C5BB5", sides=16), torus(0.15, 0.03, (0, -0.1, -0.05), "sun", "brass", seg=18, sides=6), ball(0.045, (0, -0.1, 0.29), "coral2", sub=2)] + [ball(0.022, (x, -0.1 - 0.02 * k, z), c, sub=1) for k, (x, z, c) in enumerate(((-0.25, 0.1, "coral2"), (0.24, 0.16, "teal"), (-0.18, 0.25, "sun"), (0.2, -0.04, "blue"), (-0.24, -0.1, "teal"), (0.14, 0.28, "coral2")))] + [pipe([(-0.2 + k * 0.05, -0.08, -0.2 + 0.03 * math.sin(k * 1.9)) for k in range(9)], 0.016, "teal", sides=5)]
@icon
def c_favourite(): return [plate([(0, -0.24), (-0.24, 0.02), (-0.24, 0.14), (-0.14, 0.23), (-0.04, 0.21), (0, 0.13), (0.04, 0.21), (0.14, 0.23), (0.24, 0.14), (0.24, 0.02)], "coral2", -0.08, 0.08)] + put(dice(0.16), (0, -0.14, 0.02), 0.5, tilt=0.4)

# ───────── the wheel of the last chance ─────────
@prop
def d_wheel_stand(): # the wheel turns at the origin, in front of this post; the pointer is above it
    o = [q for g in (-1, 1) for q in (beam((g * 1.0, 0.35, -2.35), (g * 0.2, 0.3, 0.05), 0.2, "plank2"), box((0.7, 0.9, 0.14), (g * 1.0, 0.3, -2.28), "plank2", bevel=0.04), torus(0.16, 0.03, (g * 0.62, 0.33, -1.2), "sun", "brass", seg=16, sides=6, rot=(0, 0.35 * g, 0)))]
    o += [cyl(0.16, 0.5, (0, 0.24, 0), "sun", "brass", sides=18, rot=(P2, 0, 0)), beam((-0.92, 0.35, -1.9), (0.92, 0.35, -1.9), 0.14, "plank2"), beam((0, 0.42, 0), (0, 0.42, 1.86), 0.16, "plank2"), pipe([(0, 0.42, 1.8), (0, 0.1, 1.95), (0, -0.16, 1.86)], 0.06, "sun", "brass", sides=8)]
    o += [plate([(-0.17, 1.9), (0.17, 1.9), (0.0, 1.42)], "red", -0.24, 0.1), ring(0.1, 0.03, "sun", -0.22, 0, 1.82)]
    return o + put(claw("#C9362B", "#FF8A6B", 0.3), (-1.18, 0.1, -1.0), 0, 0.7, roll=-0.5) + put(claw("#C9362B", "#FF8A6B", 0.3), (1.18, 0.1, -1.0), 0, 0.7, roll=0.5)
@prop
def d_wheel(): # rim, spokes of brass and a hub; the fields are laid in by the game because the green part is as big as the chance
    o = [torus(1.5, 0.11, (0, 0, 0), "plank2", seg=56, sides=10, rot=(P2, 0, 0)), ring(1.5, 0.05, "sun", -0.1, seg=56), disc(0.26, "sun", -0.16, 0.18, "brass"), disc(0.18, "#7E2F3E", -0.2, 0.06), plate(star(0.14, 0.45), "sun", -0.23, 0.04, "brass"), disc(1.5, "#2A1E30", 0.02, 0.05, n=56)]
    return o + [ball(0.055, (math.sin(a) * 1.5, -0.13, math.cos(a) * 1.5), BULB[i % 4], "glow", sub=1) for i, a in enumerate(TAU * k / 24 for k in range(24))] + [pipe([(math.sin(a + TAU / 48) * 1.47, -0.08, math.cos(a + TAU / 48) * 1.47), (math.sin(a + TAU / 48) * 1.47, -0.2, math.cos(a + TAU / 48) * 1.47)], 0.022, "sun", "brass", sides=6) for a in (TAU * k / 24 for k in range(24))]

# ───────── a cup for everybody ─────────
def cup(top, c="sun", band="#7E2F3E"): # stands on a head: 0.52 high with what it is for on top
    return [lathe([(0.13, 0), (0.135, 0.02), (0.11, 0.07), (0.1, 0.07)], color=band, sides=18), lathe([(0.06, 0.07), (0.028, 0.1), (0.024, 0.14), (0.05, 0.17), (0.115, 0.24), (0.13, 0.34), (0.12, 0.345), (0.1, 0.25), (0.0, 0.24)], color=c, mat="brass", sides=22)] + [pipe([(g * 0.115, 0, 0.32), (g * 0.2, 0, 0.31), (g * 0.19, 0, 0.23), (g * 0.095, 0, 0.215)], 0.014, c, "brass", sides=7) for g in (-1, 1)] + [box((0.11, 0.02, 0.035), (0, -0.125, 0.037), "sun", "brass", bevel=0.005)] + put(top, (0, 0, 0.3))
T = dict(gold=lambda: [cyl(0.085, 0.03, (0, 0, 0.13), "sun", "brass", sides=24, rot=(P2, 0, 0)), torus(0.085, 0.012, (0, 0, 0.13), "#FFE9A0", "brass", seg=22, sides=5, rot=(P2, 0, 0)), plate(star(0.055, 0.45, 5, 0, 0.13), "#FFF6CF", -0.03, 0.06, "glow")],
    jackpot=lambda: [plate(star(0.14, 0.45, 5, 0, 0.14), "coral2", -0.03, 0.06), plate(star(0.085, 0.45, 5, 0, 0.14), "sun", -0.045, 0.09, "glow")],
    busy=lambda: [pipe([(0.06, 0, 0.0), (-0.05, 0, 0.3)], 0.012, "plank2", sides=6), box((0.13, 0.05, 0.03), (-0.05, 0, 0.3), "coral2", bevel=0.01, rot=(0, -0.35, 0))] + [pipe([(-0.1 + k * 0.025, 0, 0.3 + k * 0.007), (-0.13 + k * 0.03, 0, 0.38)], 0.012, "#FFF2DC", sides=5) for k in range(5)],
    duel=lambda: put(claw("#C9362B", "#FF8A6B", 0.3), (-0.05, 0, 0.05), 0, 0.2, roll=0.45) + put(claw("#2C6FB0", "#8FC4F0", 0.3), (0.05, 0.01, 0.05), 0, 0.2, roll=-0.45),
    spy=lambda: [torus(0.075, 0.016, (0, 0, 0.17), "sun", "brass", seg=24, sides=7, rot=(P2, 0, 0)), disc(0.07, "#BFE6F0", -0.008, 0.016, cx=0, cz=0.17), pipe([(0.05, 0, 0.11), (0.1, 0, 0.02)], 0.017, "plank2", sides=7), ball(0.022, (0, -0.02, 0.17), "inky", sub=2)],
    pearls=lambda: put(shell(0.16, "#FF9EB0", "#FFD0D8", 7), (0, 0.02, 0.02)) + pearl(0.055, (0, -0.045, 0.09)),
    sinker=lambda: anchor(0.36, "steelb"),
    unlucky=lambda: [pipe([(-0.12, 0, 0.1), (0.1, 0, 0.14)], 0.012, "#FFF2DC", sides=6), ball(0.045, (0.13, 0, 0.145), "#FFF2DC", scale=(1.2, 0.5, 1), sub=2), ball(0.013, (0.14, -0.022, 0.16), "inky", sub=1)] + [pipe([(-0.07 + k * 0.045, 0, 0.055 + k * 0.008), (-0.06 + k * 0.045, 0, 0.165 + k * 0.008)], 0.009, "#FFF2DC", sides=5) for k in range(4)] + [pipe([(-0.12, 0, 0.1), (-0.17, 0, 0.1 + g * 0.06)], 0.011, "#FFF2DC", sides=5) for g in (-1, 1)],
    gambler=lambda: put(dice(0.13), (-0.045, 0, 0.1), 0.5) + put(dice(0.11, "#E0492F", "#FFFFFF"), (0.06, 0.02, 0.2), 0.9, tilt=0.5),
    tumble=lambda: [ball(0.035, (0, 0, 0.17), "#F2D24B", sub=2)] + [pipe([(0, 0, 0.17), (math.sin(a) * 0.09, math.cos(a) * 0.09, 0.15), (math.sin(a) * 0.15, math.cos(a) * 0.15, 0.03)], 0.028, "#F2D24B", sides=7, r2=0.012) for a in (0.4, 1.97, 3.54, 5.11)] + [pipe([(0, 0, 0.18), (0.01, 0, 0.23)], 0.014, "#6B4A2A", sides=5)],
    soul=lambda: [plate([(0, 0.02), (-0.12, 0.14), (-0.12, 0.2), (-0.07, 0.245), (-0.02, 0.235), (0, 0.2), (0.02, 0.235), (0.07, 0.245), (0.12, 0.2), (0.12, 0.14)], "red", -0.03, 0.06)])
C = dict(sinker=("steelb", "navy"), unlucky=("#B8793F", "inky"), tumble=("#B8793F", "leaf2"), busy=("steelb", "teal"), soul=("sun", "#F4A0C0"), spy=("sun", "#5A2F6E"), duel=("sun", "red"))
for _k, _f in T.items(): P["d_t_" + _k] = (lambda k, f: lambda: cup(f(), *C.get(k, ("sun", "#7E2F3E"))))(_k, _f)
@prop
def d_champ(): # the ring of the reigning duel champion: a band with two small claws
    return [pipe([(math.cos(a) * 0.2, math.sin(a) * 0.2, 0.03) for a in (TAU * i / 24 for i in range(24))], 0.032, "sun", "brass", sides=8, closed=True), ball(0.045, (0, -0.215, 0.05), "red", "glow", sub=2)] + [q for g in (-1, 1) for q in put(claw("#C9362B", "#FF8A6B", 0.3), (g * 0.16, 0, 0.06), 0, 0.22, roll=g * 0.25)] + [raw([(math.cos(a - 0.16) * 0.21, math.sin(a - 0.16) * 0.21, 0.05), (math.cos(a + 0.16) * 0.21, math.sin(a + 0.16) * 0.21, 0.05), (math.cos(a) * 0.215, math.sin(a) * 0.215, 0.15), (math.cos(a) * 0.18, math.sin(a) * 0.18, 0.05)], [(0, 1, 2), (1, 3, 2), (3, 0, 2), (0, 3, 1)], "sun", "brass") for a in (P2, P2 - 0.6, P2 + 0.6, -P2 - 0.55, -P2 + 0.55)]

only = os.environ.get("ONLY_MODEL")
for name, fn in P.items():
    if name.startswith("d_") and (not only or name in only.split(",")): join(name, fn())
for ob in list(bpy.context.scene.collection.objects):
    if not ob.name.startswith("d_"): bpy.data.objects.remove(ob)
done("arcade", {"*": 9000}, {"ground": False})
