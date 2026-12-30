"""All models. usage: python models.py <out dir> <group>…"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
pi = np.pi; sin, cos = np.sin, np.cos
def common():
    for i, s in enumerate([(3.2, 2.8, 1.9), (3.8, 3.1, 2.4), (2.9, 3.3, 1.6), (4.4, 3.6, 2.6), (3.4, 2.4, 1.4)]): put(carve(f"rock{i}", s, 11 + i))
    for i, s in enumerate([(1.7, 1.6, 1.3), (1.5, 1.9, 1.1), (1.9, 1.5, 1.6)]): put(carve(f"stone{i}", s, 31 + i, n=1400), 90)
    for i, s in enumerate([(2.4, 2.2, 7), (2.7, 2.5, 10), (2.2, 2.6, 5)]): put(carve(f"pillar{i}", s, 41 + i, taper=-.35, cuts=22, n=3000), 140)
    for i, s in enumerate([(9, 8, 6.5), (12, 10.5, 9), (15, 13, 11)]): put(carve(f"isle{i}", s, 51 + i, isle=True, cuts=10, rough=.09, top=.12, sub=6, n=6500, tight=.86), 260, aod=4)
    for i, s in enumerate([(3.6, 1.5, .7), (4.6, 1.3, .8)]): put(carve(f"slab{i}", s, 61 + i, n=1500, cuts=9, rough=.08, top=.03), 90)
    put(carve("crag0", (16, 14, 42), 71, cuts=34, sub=6, n=9000, rough=.16, taper=-.5, tight=.66), 420, aod=6); put(carve("crag1", (22, 18, 30), 72, cuts=30, sub=6, n=9000, rough=.17, taper=-.7, tight=.62), 420, aod=6)
    # rest fire: ring of stones, crossed logs
    a = [mv(box(.34, .26, .24), (cos(t) * .62, sin(t) * .62, .08), rz=t + .3 * sin(5 * t), rx=.2 * cos(3 * t)) for t in np.arange(9) * 2 * pi / 9]
    o = [obj("s", x, "rock|9a938c", .06) for x in a] + [obj("l", mv(tube([(-.5, 0, 0), (0, .02, .1), (.5, 0, 0)], .07, 8), (0, 0, .12), rz=t, ry=.25), "bark|6b5a4a") for t in (0, 1.05, 2.1)]; put(join("fire", o), None, aod=.6)
    c = lathe([(0, -.03), (.2, -.03), (.23, -.045), (.25, -.03), (.25, .03), (.23, .045), (.2, .03), (0, .03)], 32); st = [obj("c", mv(c, rx=pi / 2), "steel|ffc53d|1")]
    st.append(obj("t", mv(lathe([(0, -.045), (.11, -.045), (.11, .045), (0, .045)], 3), rx=pi / 2), "steel|fff0b0|1", .01)); put(join("coin", st), None, aod=.2)
    p = [obj("p", box(.12, .12, 1.7, (0, 0, .85)), "planks|b08d63", .015), obj("b", box(1.25, .07, .62, (0, -.08, 1.35)), "planks|d8b486", .02), obj("r", box(1.3, .09, .06, (0, -.09, 1.68)), "wood|c9a070", .01)]; put(join("sign", p), None, aod=.5)
    # the trader's balloon: envelope with ribs, basket, counter
    env = lathe([(.55, 3.3), (1.1, 4.0), (2.2, 5.2), (2.9, 6.8), (2.95, 7.9), (2.4, 9.2), (1.3, 10.1), (0, 10.35)], 48, True, lambda a: .035 * abs(sin(a * 8)))
    o = [obj("e", env, "fabric|e0672b")] + [obj("q", tube([(cos(t) * x, sin(t) * x, z) for x, z in [(.9, 1.1), (.75, 2.2), (.57, 3.3)]], .02, 6), "wood|7a5a38") for t in np.arange(8) * pi / 4 + pi / 8]
    o += [obj("k", lathe([(.9, 0), (1.02, .1), (1.05, 1.0), (1.12, 1.08), (1.02, 1.12), (.95, 1.0), (.92, .12), (0, .1)], 32), "planks|a87642"), obj("c", box(1.5, .5, .08, (0, -1.35, 1.0)), "wood|c08a55", .02), obj("c2", box(1.3, .4, .06, (0, -1.35, .3)), "wood|9a6a3f", .02)]
    o += [obj("j", mv(torus(.95 + .55 * k, .05, 48, 8), (0, 0, z)), "fabric|ffe2a8") for k, z in ((.2, 3.9), (3.55, 7.35))] + [obj("b", lathe([(0, 2.2), (.18, 2.2), (.2, 2.5), (.1, 2.7), (0, 2.7)], 16), "steel|d8d8d8|1")]
    put(join("balloon", o), 160, aod=1.2)
    # star whale: rings along the body, fins, fluke
    n, m = 60, 28; v = []; f = []
    for i in range(n):
        t = i / (n - 1); r = (np.interp(t, [0, .04, .14, .3, .5, .7, .85, .95, 1], [.15, 1.15, 2.2, 2.75, 2.55, 1.65, .85, .42, .25])); x = 11 - 24 * t; zc = -.35 * sin(t * pi) + (t - .5) ** 2 * 1.6 * (t > .5)
        for k in range(m):
            a = 2 * pi * k / m; y = cos(a) * r * 1.08; z = sin(a) * r * (.86 if sin(a) > 0 else .95)
            if sin(a) > .35: z = z * .55 + r * .86 * .43 # broad flat back to stand on
            if sin(a) < -.2 and t < .55: z += .06 * sin(a * 26) * min(1, 5 * (.55 - t)) # throat grooves
            v.append((x, y, z + zc))
    for i in range(n - 1):
        for k in range(m): f.append((i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k))
    f += [tuple(range(m))[::-1], tuple((n - 1) * m + k for k in range(m))]; o = [obj("b", (np.array(v), f), "WHALE")]
    def fin(P, th): # flat outline with thickness that thins at the rim
        P = np.array(P, float); k = len(P); c = P.mean(0); a = np.concatenate([P, P, [c + [0, 0, th], c - [0, 0, th]]]); a[:k, 2] += .03; a[k:2 * k, 2] -= .03
        return a, [(i, (i + 1) % k, 2 * k) for i in range(k)] + [((i + 1) % k + k, i + k, 2 * k + 1) for i in range(k)] + [((i + 1) % k, i, i + k, (i + 1) % k + k) for i in range(k)]
    for s in (1, -1): o.append(obj("f", fin([(5.6, 2.2 * s, -1.2), (4.6, 4.2 * s, -1.7), (2.6, 6.8 * s, -2.0), (1.2, 7.6 * s, -2.0), (1.8, 5.6 * s, -1.8), (3.0, 3.4 * s, -1.4), (3.4, 2.1 * s, -1.2)][::s], .22), "WHALE", sub=2)); o.append(obj("t", fin([(-12.2, .1 * s, .5), (-13.6, 1.9 * s, .7), (-15.6, 3.9 * s, 1.0), (-15.4, 2.2 * s, .85), (-14.3, .1 * s, .6)][::s], .16), "WHALE", sub=2)); o.append(obj("e", mv(lathe([(0, -.14), (.1, -.1), (.14, 0), (.1, .1), (0, .14)], 12), (8.1, 2.32 * s, -.55)), "steel|101418|0"))
    w = join("whale", o); outward(w); q = co(w); top = 1.55; q[:, 2] -= top; setco(w, q); put(w, 420, aod=2)
def b1():
    o = [obj("p", box(.36, 2.3, .07, (x, r, -.035)), "planks|b9aa94", .012) for x, r in zip(np.arange(-1.6, 1.7, .4), [.03, -.04, .02, .05, -.03, .04, -.02, .03, -.05])]
    o += [obj("b", box(3.7, .16, .2, (0, y, -.18)), "planks|7d6f5c", .015) for y in (-.85, .85)] + [obj("q", tube([(x, y, -3.4), (x, y, .35)], .13, 12), "bark|8d8071") for x in (-1.6, 1.6) for y in (-1.05, 1.05)]
    c = obj("dk", box(3.6, 2.3, .22, (0, 0, -.11)), "x"); put(join("dock", o), 12, c)
    e = 1.3; o = [obj("c", box(e - .1, e - .1, e - .1, (0, 0, -e / 2)), "planks|a08258", .01)] + [obj("r", box(*(e if k == a else .13 for k in range(3)), tuple((0 if k == a else (u if k == (a + 1) % 3 else w) * (e / 2 - .06)) + (-e / 2 if k == 2 else 0) for k in range(3))), "planks|7a5f3c", .012) for a in range(3) for u in (-1, 1) for w in (-1, 1)]
    put(join("crate", o), 12, obj("ck", box(e, e, e, (0, 0, -e / 2)), "x"))
    o = [obj("b", lathe([(0, -1.2), (.42, -1.2), (.5, -.95), (.56, -.6), (.5, -.25), (.42, 0), (0, 0)], 28), "planks|8f6b45")] + [obj("h", lathe([(r, z - .05), (r + .03, z - .05), (r + .03, z + .05), (r, z + .05)], 28, False), "rust|c0b0a0|.8") for z, r in ((-1.05, .47), (-.75, .545), (-.45, .545), (-.15, .47))]; put(join("barrel", o), 80)
    # rowing boat: lofted hull
    n, m = 20, 13; v = []
    for s in (0, .07):
        for i in range(n):
            t = i / (n - 1) * 2 - 1; w = (1 - abs(t) ** 2.6) * .85 * (1 - s) + .05; d = .75 * (1 - abs(t) ** 4 * .35) - s; sh = .28 * t * t
            for k in range(m): a = pi * k / (m - 1); v.append((t * (2.35 - s * 2), cos(a) * w, -sin(a) ** .8 * d + sh))
    q = n * m; f = [(i * m + k, i * m + k + 1, (i + 1) * m + k + 1, (i + 1) * m + k) for i in range(n - 1) for k in range(m - 1)]; f += [tuple(x + q for x in y[::-1]) for y in f] + [(i * m + k, (i + 1) * m + k, (i + 1) * m + k + q, i * m + k + q) for i in range(n - 1) for k in (0, m - 1)]
    o = [obj("h", (np.array(v), f), "planks|6f9aa5")] + [obj("s", box(.34, 1.5, .06, (x, 0, -.02)), "planks|c7b08c", .015) for x in (-1.2, -.4, .4, 1.2)]
    cb = mv(box(4.0, 1.5, .5), (0, 0, -.24)); put(join("boat", o), 12, obj("bk", cb, "x"))
    o = [obj("m", tube([(-3.2, 0, -.2), (0, 0, -.2), (3.2, 0, -.2)], [.18, .21, .16], 16), "wood|b58a5c")] + [obj("r", mv(torus(.23, .035, 20, 8), (x, 0, -.2), ry=pi / 2), "fabric|b9a27c") for x in (-2.6, -2.5, -1, 1.1, 1.2, 2.4)]; put(join("mast", o), 60)
    # lighthouse, 46 m, the landmark of the coast
    pr = [(5.6, 0), (5.4, 1), (4.6, 4), (3.7, 18), (3.2, 33), (3.15, 34), (4.4, 34.6), (4.5, 35.2)]; o = [obj("t", lathe(pr, 64), "paint|e9e4da")] + [obj("s", lathe([(np.interp(z, [4, 18, 33], [4.6, 3.7, 3.2]) + .05, z), (np.interp(z + 4.2, [4, 18, 33], [4.6, 3.7, 3.2]) + .05, z + 4.2)], 64, False), "paint|b3322a") for z in (6, 15, 24)]
    o += [obj("g", lathe([(2.2, 35.2), (2.2, 38.8)], 16, False), "LIGHTGLASS"), obj("l", lathe([(0, 36.2), (.7, 36.4), (.9, 37), (.7, 37.6), (0, 37.8)], 24), "steel|fff0c0|0|ffdf90"), obj("d", lathe([(2.7, 38.8), (2.5, 39.2), (1.5, 40.8), (.3, 41.8), (.12, 43.5), (0, 43.5)], 32), "paint|8f2a24")]
    o += [obj("r", mv(torus(4.35, .05, 64, 6), (0, 0, z)), "metal|333333|1") for z in (35.8, 36.4)] + [obj("p", tube([(cos(a) * 4.35, sin(a) * 4.35, 35.2), (cos(a) * 4.35, sin(a) * 4.35, 36.4)], .04, 6), "metal|333333|1") for a in np.arange(24) * pi / 12] + [obj("w", mv(box(.3, .9, 1.4), (cos(a) * r, sin(a) * r, z), rz=a), "steel|1c2a33|0") for a, r, z in ((.3, 4.35, 9), (2.2, 3.95, 14), (4.1, 3.6, 21), (5.6, 3.35, 29))]
    put(join("lighthouse", o), 260, aod=2.5)
    r = Rng(5); o = [obj("k", lathe([(0, -.9), (.5, -.8), (.75, -.35), (.7, 0), (0, 0)], 24), "paint|c23a2c")] + [obj("p", tube([(cos(a) * .55, sin(a) * .55, 0), (cos(a) * .15, sin(a) * .15, 1.9)], .035, 6), "rust|ffffff|.6") for a in np.arange(4) * pi / 2] + [obj("l", lathe([(0, 1.85), (.16, 1.9), (.16, 2.15), (0, 2.25)], 12), "steel|ffd9a0|0|ffb040")]; put(join("buoy", o), 60)
def crown(c, k, seed):
    """foliage: billowing cores with hundreds of leaf cards on them"""
    r = Rng(int(seed * 10) + 3); a = np.arange(26) / 25 * pi; core = lathe([(max(0, sin(t)) * 2.3 + 1e-4 * (t > 0), -cos(t) * 1.25) for t in a], 30); d = core[0]; p = d * (1 + .34 * fbm(d * .9 + seed, 4) + .1 * ridge(d * 2.3 + seed, 3))[:, None]
    V = []; F = []; N = 230
    for i in r.integers(0, len(p), N):
        n = p[i] / (np.linalg.norm(p[i]) + 1e-6); t = np.cross(n, r.normal(size=3)); t /= np.linalg.norm(t); u = np.cross(n, t); s = .26 + .3 * r.random(); q = p[i] + n * .02; j = len(V); V += [q - t * s * .5, q + n * s * .5 + u * s * .3, q + t * s * .9 + n * s * .35, q + n * s * .22 - u * s * .3]; F += [(j, j + 1, j + 2, j + 3), (j + 3, j + 2, j + 1, j)]
    return [obj("f", (p * k + c, core[1]), "moss|8fb84c"), obj("g", (np.array(V) * k + c, F), "moss|c4e070", smooth=False)]
def b2():
    r = Rng(2)
    def bark(p): a = np.arctan2(p[:, 1], p[:, 2]); return a
    o = [obj("l", tube([(x, .08 * sin(x), -.45 + .05 * cos(2 * x)) for x in np.linspace(-2.7, 2.7, 22)], .45 + .03 * r.normal(size=22), 26), "bark|ffffff")] + [obj("e", mv(lathe([(0, -.012), (.38, -.012), (.38, .012), (0, .012)], 26), (s * 2.72, .08 * sin(s * 2.72), -.42), ry=pi / 2), "wood|e8c79a") for s in (-1, 1)] + [obj("b", tube([(1.2, .3, -.3), (1.4, .75, -.1), (1.45, 1.05, .15)], [.12, .08, .04], 8), "bark|ffffff")]; put(join("log", o), 110)
    o = [obj("s", lathe([(.26, -2.6), (.2, -1.8), (.17, -1.0), (.22, -.45)], 20), "cream|efe2c8"), obj("c", lathe([(.2, -.5), (.9, -.52), (1.22, -.5), (1.28, -.4), (1.12, -.16), (.75, -.02), (.4, 0), (0, 0)], 40), "cream|c9402c|0|2a0502")] + [obj("d", mv(lathe([(0, .02), (q, .012), (q * 1.1, -.03)], 12), (cos(a) * d, sin(a) * d, -.0 - .22 * max(0, d - .45) ** 1.3), ry=d * .25 * cos(a), rx=-d * .25 * sin(a)), "cream|fff4e2") for a, d, q in ((.2, .3, .13), (1.4, .72, .16), (2.4, .4, .1), (3.1, .85, .14), (4.2, .6, .17), (5.2, .9, .12), (5.9, .55, .09))]; put(join("mush", o), 120)
    o = [obj("c", mv(lathe([(0, -.42), (.7, -.36), (1.15, -.16), (1.2, -.06), (1.0, 0), (0, .02)], 36, True, lambda a: .05 * sin(a * 5)), k=1.25), "cream|b97a3c"), obj("g", mv(lathe([(0, -.5), (.6, -.44), (1.05, -.2)], 36), k=1.25), "cream|e9d3a4")]; put(join("shelf", o), 90)
    # giant leaf, bowed, with ribs
    n, m = 26, 13; v = []
    for s in (0, -.05):
        for i in range(n):
            t = i / (n - 1); w = sin(pi * t ** .8) ** .75 * 1.15
            for k in range(m): u = k / (m - 1) * 2 - 1; v.append(((t - .5) * 4.4, u * w, .1 * abs(u) + -.25 * (2 * t - 1) ** 2 + .03 * sin(t * 40) * abs(u) + s))
    q = n * m; f = [(i * m + k, (i + 1) * m + k, (i + 1) * m + k + 1, i * m + k + 1) for i in range(n - 1) for k in range(m - 1)]; f += [tuple(x + q for x in y[::-1]) for y in f]
    o = [obj("l", (np.array(v), f), "moss|b9e06a"), obj("r", tube([((t - .5) * 4.4, 0, -.25 * (2 * t - 1) ** 2 - .02) for t in np.linspace(-.12, .98, 16)], np.linspace(.09, .02, 16), 8), "moss|e0f0a0")]; put(join("leaf", o), 120)
    g = lathe([(1.15, 0), (1.2, -.35), (1.35, -.9), (1.75, -1.5), (.4, -2.4)][::-1], 40, True, lambda a: .05 * sin(a * 9) + .04 * sin(a * 4)); o = [obj("s", g, "bark|ffffff"), obj("t", lathe([(0, .02), (1.06, .02), (1.1, -.05)], 40, True, lambda a: .05 * sin(a * 9) + .04 * sin(a * 4)), "wood|e2c096")]; put(join("stump", o), 100)
    # world tree, 130 m, with roots and boughs
    n, m = 90, 72; v = []; Z = np.linspace(-8, 128, n)
    for z in Z:
        R = 5.2 * (1 - .0042 * z) + 5.5 * np.exp(-(z + 8) / 7)
        for k in range(m): a = 2 * pi * k / m + z * .012; v.append((cos(a) * R * (1 + .1 * sin(a * 6 + z * .05) * (1 + 2 * np.exp(-(z + 8) / 9)) + .035 * sin(a * 17 + .6 * sin(z * .2))) + 1.4 * sin(z * .035), sin(a) * R * (1 + .1 * sin(a * 6 + z * .05) + .035 * sin(a * 17)) + 1.2 * cos(z * .03), z))
    f = [(i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k) for i in range(n - 1) for k in range(m)]; o = [obj("t", (np.array(v), f), "bark|ffffff")]
    for q in range(16):
        a = q * 2.4; z = 22 + q * 6.4; L = 9 + 5 * r.random(); P = [(cos(a) * (3 + L * t), sin(a) * (3 + L * t), z + 3.2 * t * t + .5 * sin(6 * t)) for t in np.linspace(0, 1, 12)]; o.append(obj("b", tube(P, np.linspace(1.1, .18, 12), 12), "bark|ffffff"))
        for w in (.55, .8, 1): c = P[int(w * 11)]; o += crown(c, .8 + .5 * r.random(), q * 7 + w)
    put(join("worldtree", o), 900, aod=4)
def b3():
    fl = lambda a: -.05 * max(0, cos(a * 20)) ** 2
    def shaft(h, r=.78): return [obj("s", lathe([(r, -h), (r * .93, -.55)], 80, True, fl), "sandrock|f0dcc0"), obj("c", lathe([(r * .93, -.55), (r * 1.05, -.45), (r * 1.3, -.3), (r * 1.3, -.22)], 32), "sandrock|e8d2b2"), obj("a", box(r * 3, r * 3, .24, (0, 0, -.12)), "sandrock|f2e0c6", .03)]
    put(join("column", shaft(5.5)), 90); put(join("columnS", shaft(2.6, .6)), 90)
    o = [obj("b", lathe([(.8, -2.7), (.8, 2.7)], 80, True, fl), "sandrock|f0dcc0")]; b = join("fallen", o); q = co(b); q = q[:, [2, 1, 0]] * [1, 1, -1] - [0, 0, .8]; setco(b, q); put(b, 80)
    def stone(n, s, seed, nn=1200): b = carve(n, s, seed, "sandrock|ecd3ac", cuts=0, rough=.035, top=.02, sub=5, n=nn); return b
    r = Rng(9)
    for i, s in enumerate([(2.6, 2.6, 1.6), (3.4, 2.2, 1.1), (1.8, 1.8, 2.4)]):
        o = [obj("b", box(*s, (0, 0, -s[2] / 2)), "sandrock|ecd3ac", .07, 3), obj("t", box(s[0] + .16, s[1] + .16, .22, (0, 0, -.3)), "sandrock|dcbf95", .04)] + [obj("g", mv(box(.5, .05, .5), (x, s[1] / 2 * w, -s[2] * .62)), "sandrock|a8885e", .03) for x in np.arange(-s[0] / 2 + .5, s[0] / 2 - .3, .7) for w in (1, -1)]; put(join(f"block{i}", o), 60, obj("k", box(*s, (0, 0, -s[2] / 2)), "x"))
    # arch as a bridge
    v = []; W = 1.5
    for t in np.linspace(0, 1, 18):
        x = -3.6 + 7.2 * t; lo = -3.2 + 2.5 * sin(pi * t) ** .6
        for y in (-W / 2, W / 2): v += [(x, y, .0 - .02 * sin(9 * t)), (x, y, lo)]
    f = [];
    for i in range(17): a = i * 4; f += [(a, a + 4, a + 6, a + 2), (a + 1, a + 3, a + 7, a + 5), (a, a + 1, a + 5, a + 4), (a + 2, a + 6, a + 7, a + 3)]
    f += [(0, 2, 3, 1), (68, 69, 71, 70)]; o = [obj("a", (np.array(v), f), "sandrock|ecd3ac", .05)] + [obj("s", mv(box(.42, W + .14, .5), (-3.3 + 6.6 * t, 0, -.36), ry=(t - .5) * .6), "sandrock|dbbd92", .04) for t in np.linspace(0, 1, 13)]; put(join("arch", o), 100, obj("k", (np.array(v), f), "x"))
    n, m = 30, 12; v = []
    for s in (0, -.045):
        for i in range(n):
            for k in range(m): x, y = i / (n - 1) - .5, k / (m - 1) - .5; v.append((x * 3.2, y * 2.0, .05 * sin(x * 14) * (.4 + abs(y)) + s))
    q = n * m; f = [(i * m + k, (i + 1) * m + k, (i + 1) * m + k + 1, i * m + k + 1) for i in range(n - 1) for k in range(m - 1)]; f += [tuple(x + q for x in y[::-1]) for y in f]
    o = [obj("c", (np.array(v), f), "fabric|d85a4a")] + [obj("b", box(3.0, .09, .02, (0, y, .055)), "fabric|ffd27a") for y in (-.82, .82)] + [obj("t", tube([(s * 1.6, y, 0), (s * 1.82, y, -.06)], .018, 5), "fabric|ffd27a") for s in (-1, 1) for y in np.linspace(-.95, .95, 17)]; put(join("carpet", o), 12, obj("k", box(3.2, 2, .1, (0, 0, -.03)), "x"))
    put(join("pot", [obj("p", lathe([(0, -1.5), (.36, -1.5), (.62, -1.1), (.7, -.75), (.5, -.3), (.34, -.16), (.36, -.08), (.5, 0), (.4, 0), (0, -.02)], 36), "sandrock|c9764a")]), 60)
    # ruined tower, 120 m: rings of masonry with windows and breaks
    o = []; n = 0
    for i in range(24):
        z = i * 5; R = 6.4 - i * .1; o.append(obj("r", lathe([(R + .5, z), (R + .5, z + .5), (R, z + .7), (R - .1, z + 4.6), (R + .25, z + 5)], 24), "sandrock|e6cda8", smooth=False))
        for k in range(8):
            a = k * pi / 4 + i * .2
            if (i * 5 + k * 3) % 7 < 5: o.append(obj("w", mv(box(.5, 1.1, 2.4), (cos(a) * (R - .05), sin(a) * (R - .05), z + 2.6), rz=a), "sandrock|3a2c20", .3)); o.append(obj("s", mv(box(.7, 1.6, .22), (cos(a) * (R + .1), sin(a) * (R + .1), z + 1.25), rz=a), "sandrock|f2e0c6", .04))
    put(join("ruin", o), 500, obj("k", lathe([(6.7, 0), (4.4, 120)], 20), "x"), aod=2)
def b4():
    L, B, H = 6.06, 2.44, 2.6; c = lambda x: .035 * np.sign(sin(x * 22))
    def cont(name, tint):
        o = [obj("i", box(L - .1, B - .1, H - .1, (0, 0, -H / 2)), f"rust|{tint}")]
        for s in (-1, 1): # corrugated sides
            X = np.linspace(-L / 2 + .1, L / 2 - .1, 150); v = [(x, s * (B / 2 - .03) + s * c(x), z) for x in X for z in (-H + .12, -.12)]; o.append(obj("w", (np.array(v), [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1)[::-s] for i in range(149)]), f"paint|{tint}", smooth=False))
        o += [obj("e", box(L if a == 0 else .14, B if a == 1 else .14, H if a == 2 else .14, tuple(np.array([(0, y, z) if a == 0 else (y, 0, z) if a == 1 else (y, z, 0)][0]) - [0, 0, H / 2])), f"paint|{tint}", .015) for a, y1, z1 in ((0, B, H), (1, L, H), (2, L, B)) for y in (-y1 / 2 + .07, y1 / 2 - .07) for z in (-z1 / 2 + .07, z1 / 2 - .07)]
        o += [obj("d", tube([(L / 2 + .03, y, -H + .15), (L / 2 + .03, y, -.15)], .025, 6), "steel|bbbbbb|1") for y in (-.8, -.35, .35, .8)] + [obj("t", box(L - .2, B - .2, .04, (0, 0, -.02)), f"corrugated|{tint}")]
        put(join(name, o), 12, obj("k", box(L, B, H, (0, 0, -H / 2)), "x"), aod=.8)
    cont("contR", "b5402c"); cont("contB", "2f6f9a"); cont("contY", "d9a52a")
    o = [obj("a", box(5.6, .42, .05, (0, 0, -.025)), "rust|ffffff|.4", .01), obj("b", box(5.6, .42, .05, (0, 0, -.415)), "rust|ffffff|.4", .01), obj("w", box(5.6, .05, .36, (0, 0, -.22)), "rust|d0c0b8|.4")]; put(join("ibeam", o), 12, obj("k", box(5.6, .42, .44, (0, 0, -.22)), "x"))
    o = [obj("p", tube([(-2.6, 0, -.55), (2.6, 0, -.55)], .55, 32), "paint|8fa39a")] + [obj("f", mv(lathe([(0, -.07), (.68, -.07), (.68, .07), (0, .07)], 32), (x, 0, -.55), ry=pi / 2), "metal|8a8a86|.8", .01) for x in (-2.6, -.8, .8, 2.6)] ; put(join("pipe", o), 90)
    o = [obj("p", box(.29, 2.4, .05, (x, 0, -.025)), "planks|c9a878", .008) for x in np.arange(-1.35, 1.4, .3)] + [obj("t", tube(q, .035, 10), "steel|c8a020|.8") for q in [[(x, y, -3), (x, y, -.05)] for x in (-1.45, 1.45) for y in (-1.15, 1.15)] + [[(-1.45, y, z), (1.45, y, z)] for y in (-1.15, 1.15) for z in (-.1, -2.8)] + [[(-1.45, y, -2.8), (1.45, y, -.1)] for y in (-1.15, 1.15)] + [[(x, -1.15, -.1), (x, 1.15, -.1)] for x in (-1.45, 1.45)]]; put(join("scaffold", o), 12, obj("k", box(3, 2.4, .12, (0, 0, -.06)), "x"))
    # scrap car: lofted body
    def loft(sec): v = [(x, y * w, z) for x, w, prof in sec for y, z in prof]; k = len(sec[0][2]); f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(len(sec) - 1) for j in range(k)]; return np.array(v), f + [tuple(range(k))[::-1], tuple((len(sec) - 1) * k + j for j in range(k))]
    P = lambda h, sill=.3: [(-.8, sill), (-.86, sill + .16), (-.875, .6), (-.85, .7), (-.8, h - .05), (-.7, h), (.7, h), (.8, h - .05), (.85, .7), (.875, .6), (.86, sill + .16), (.8, sill)]
    body = [(-2.12, .84, P(.7, .42)), (-2.06, .94, P(.8, .34)), (-1.8, .985, P(.85)), (-1.0, 1.0, P(.88)), (0, 1.01, P(.89)), (.85, 1.0, P(.88)), (1.35, .985, P(.84)), (1.9, .95, P(.77, .32)), (2.08, .88, P(.68, .38)), (2.14, .78, P(.62, .44))]; paint = "paint|d6d2c6"; dark = "metal|1c1e20|.3"
    g = lambda w0, z0, w1, z1: [(-w0, z0), (w0, z0), (w1, z1), (-w1, z1)]
    o = [obj("b", loft(body), paint, .025, 3), obj("g", loft([(-1.52, .93, g(.74, .84, .73, .88)), (-1.02, .9, g(.74, .84, .66, 1.36)), (.22, .9, g(.74, .84, .66, 1.38)), (.92, .93, g(.74, .84, .72, .88))]), "steel|121a20|.4", .015), obj("t", loft([(-1.06, .9, g(.66, 1.36, .62, 1.41)), (-.8, .9, g(.69, 1.38, .64, 1.45)), (.05, .9, g(.69, 1.39, .64, 1.46)), (.27, .9, g(.66, 1.37, .62, 1.41))]), paint, .02, 3)]
    for y in (-1, 1):
        o += [obj("p", tube([(-1.5, y * .675, .87), (-1.03, y * .605, 1.37), (.23, y * .605, 1.39), (.9, y * .67, .87)], .035, 7), paint), obj("p", tube([(-.38, y * .69, .87), (-.38, y * .61, 1.38)], .04, 7), paint), obj("s", box(2.1, .05, .1, (-.1, y * .87, .34)), dark, .015)] # pillars and sill
        o += [obj("l", box(.012, .02, .46, (x, y * .868, .62)), dark) for x in (-.98, -.36, .62)] + [obj("h", box(.16, .035, .03, (x, y * .885, .74)), "steel|c8c8c4|1", .008) for x in (-.5, .42)] + [obj("m", box(.12, .16, .1, (.62, y * .93, .95)), paint, .03, 3), obj("c", box(4.0, .012, .025, (-.05, y * .885, .55)), "steel|b8b8b4|1")]
        for x in (-1.32, 1.36):
            o += [obj("a", mv(lathe([(0, -.05), (.4, -.05), (.4, .05), (0, .05)], 26), (x, y * .84, .34), rx=pi / 2), "metal|0c0d0e"), obj("w", mv(lathe([(.2, -.11), (.3, -.115), (.335, -.08), (.345, 0), (.335, .08), (.3, .115), (.2, .11)], 28, False), (x, y * .815, .335), rx=pi / 2), "choco|242424"), obj("r", mv(lathe([(0, -.03), (.06, -.05), (.09, -.015), (.18, .0), (.21, -.09), (.21, .09), (0, .09)], 24), (x, y * .8, .335), rx=pi / 2 * y), "steel|9a9890|.9")]
        o += [obj("f", mv(lathe([(0, -.05), (.105, -.05), (.115, .02), (.09, .05), (0, .065)], 20), (2.09, y * .56, .58), ry=pi / 2), "steel|fff6de|.3"), obj("f", box(.06, .26, .13, (-2.1, y * .6, .62)), "paint|a01c14", .015), obj("i", box(.05, .14, .06, (2.1, y * .74, .46)), "paint|e08a20", .01)]
    o += [obj("u", box(.13, 1.62, .13, (x, 0, .4)), "steel|b8b6b0|1", .04, 3) for x in (-2.14, 2.15)] + [obj("q", box(.03, .8, .035, (2.13, 0, z)), "steel|888680|1", .006) for z in (.52, .58, .64)] + [obj("n", box(.02, .42, .1, (x, 0, .52)), "paint|e8e4d4") for x in (-2.16,)] + [obj("l", box(1.0, 1.25, .008, (1.42, 0, .853)), paint, .003)] + [obj("v", mv(box(.02, .5, .02), (.78, y, .97), ry=-.9, rz=.25), dark) for y in (-.25, .25)]
    k = [obj("k", box(4.2, 1.7, .62, (0, 0, .56)), "x"), obj("k", box(1.35, 1.2, .6, (-.35, 0, 1.15)), "x")]; [outward(q) for q in o]; b = join("car", o); kk = join("kk", k)
    for q in (b, kk): a = co(q); a[:, 2] -= 1.46; setco(q, a)
    put(b, 24, kk)
    o = [obj("m", box(2.1, 1.7, .34, (0, 0, -.17)), "fabric|e8e2f0", .09, 4)] + [obj("b", mv(lathe([(0, .0), (.05, .004), (.06, -.02)], 8), (x, y, .0)), "steel|8080a0") for x in np.linspace(-.8, .8, 5) for y in np.linspace(-.6, .6, 4)] + [obj("f", box(2.2, .08, .2, (0, y, -.44)), "rust|ffffff|.6", .01) for y in (-.8, .8)] + [obj("s", mv(tube([(cos(a) * .12, sin(a) * .12, -.55 + a * .008) for a in np.linspace(0, 25, 60)], .016, 5), (x, y, 0)), "steel|bbbbbb|1") for x in (-.8, 0, .8) for y in (-.5, .5)]; put(join("bed", o), 12, obj("k", box(2.1, 1.7, .5, (0, 0, -.25)), "x"))
    g = lathe([(.5, -.3), (2.1, -.3), (2.1, 0), (.5, 0)], 64, False); o = [obj("g", lathe([(0, -.22), (2.0, -.22), (2.0, 0), (0, 0)], 64), "metal|a08a70|.7", .02), obj("h", lathe([(0, -.4), (.45, -.4), (.45, .06), (0, .06)], 24), "steel|909090|1", .02)] + [obj("t", mv(box(.46, .3, .22), (cos(a) * 2.15, sin(a) * 2.15, -.11), rz=a), "metal|a08a70|.7", .03) for a in np.arange(20) * pi / 10]; put(join("gear", o), 90, obj("k", lathe([(0, -.22), (2.3, -.22), (2.3, 0), (0, 0)], 20), "x"))
    # tower crane, 125 m
    o = []; w = 1.7; h = 118
    for x in (-w, w):
        for y in (-w, w): o.append(obj("m", box(.28, .28, h, (x, y, h / 2)), "paint|e0a51c", 0))
    for i in range(40):
        z = i * 2.95
        for s in (-1, 1): o.append(obj("d", tube([(-w * s, w * s, z), (w * s, w * s, z + 2.95)], .07, 5), "paint|e0a51c")); o.append(obj("d", tube([(w * s, -w * s, z), (w * s, w * s, z + 2.95)], .07, 5), "paint|e0a51c")); o.append(obj("h", box(2 * w, .1, .1, (0, w * s, z)), "paint|c98f14")); o.append(obj("h", box(.1, 2 * w, .1, (w * s, 0, z)), "paint|c98f14"))
    for y in (-.9, .9): o.append(obj("j", box(48, .2, .2, (13, y, h)), "paint|e0a51c"))
    o.append(obj("j", box(48, .2, .2, (13, 0, h + 1.9)), "paint|e0a51c"))
    for i in range(24): x = -11 + i * 2; o += [obj("k", tube([(x, s * .9, h), (x + 1, 0, h + 1.9), (x + 2, s * .9, h)], .05, 5), "paint|e0a51c") for s in (-1, 1)]
    o += [obj("c", box(2.2, 2, 2.2, (0, -2.4, h - 1.6)), "paint|dddddd", .05), obj("b", box(3.6, 2.2, 2.4, (-9, 0, h - 1.2)), "concrete|ffffff", .05), obj("a", tube([(0, 0, h + 2), (0, 0, h + 9)], .2, 8), "paint|e0a51c"), obj("r", tube([(0, 0, h + 9), (32, 0, h + 1.9)], .04, 5), "steel|444444|1"), obj("r", tube([(0, 0, h + 9), (-10, 0, h + 1.9)], .04, 5), "steel|444444|1")]
    put(join("crane", o), 12, obj("k", box(3.8, 3.8, 118, (0, 0, 59)), "x"), aod=1.2)
def b5():
    for i, s in enumerate([(3.2, 2.8, 2.2), (3.8, 2.6, 1.6)]): put(carve(f"icerock{i}", s, 81 + i, "ICE", cuts=26, rough=.03, top=.02, tight=.6), 140)
    put(carve("iceslab", (2.8, 2.5, .5), 85, "ICE", cuts=12, rough=.03, top=.015, n=1100), 70)
    for i, s in enumerate([(1.9, 1.8, 8), (2.4, 2.2, 5)]): put(carve(f"icepillar{i}", s, 87 + i, "ICE", cuts=30, rough=.03, top=.02, taper=.9, tight=.6), 120)
    def cluster(name, n, R, H, seed, mat, lean=.35, six=6):
        r = Rng(seed); o = []
        for k in range(n): a = r.random() * 2 * pi; d = R * r.random() ** .6; h = H * (1 - .6 * d / R) * (.6 + .5 * r.random()); w = h * (.11 + .05 * r.random()); o.append(obj("c", mv(lathe([(w * .8, -h * .3), (w, 0), (w * .9, h * .72), (0, h)], six), (cos(a) * d, sin(a) * d, 0), ry=lean * d / R * cos(a), rx=-lean * d / R * sin(a)), mat, smooth=False))
        return join(name, o)
    put(cluster("icecluster", 9, 1.1, 2.6, 3, "ICE"), None); put(cluster("icespire", 26, 9, 112, 4, "ICE", .16), 500, aod=6)
    o = [obj("p", box(2.4, .2, .05, (0, y, 0)), "planks|c98a50", .01) for y in np.arange(-.4, .45, .22)] + [obj("r", tube([(-1.1, y, -.4), (1.0, y, -.4), (1.45, y, -.25), (1.6, y, .05), (1.45, y, .2)], .04, 8), "steel|c04030|.4") for y in (-.42, .42)] + [obj("l", tube([(x, y, -.4), (x, y, 0)], .03, 6), "steel|c04030|.4") for x in (-.8, 0, .8) for y in (-.42, .42)]; put(join("sled", o), 12, obj("k", box(2.5, 1.1, .4, (0, 0, -.2)), "x"))
    kit.cluster = cluster
def b6():
    def hexes(name, cells, seed, mat="basalt|ffffff"):
        r = Rng(seed); o = []; R = .52
        for q, s in cells: x = R * 1.73 * (q + s / 2); y = R * 1.5 * s; z = -.04 * r.random() - (.0 if abs(q) + abs(s) < 2 else .1 * r.random()); o.append(obj("h", mv(lathe([(R * .97, -(2 + 2.6 * r.random())), (R * .97, -.05), (R * .9, 0), (0, .0)], 6), (x, y, z), rz=pi / 6), mat, smooth=False))
        return join(name, o)
    H = [(q, s) for q in range(-2, 3) for s in range(-2, 3) if abs(q + s) <= 2]; put(hexes("basalt0", H, 1), 200); put(hexes("basalt1", [h for h in H if abs(h[0]) + abs(h[1]) + abs(sum(h)) <= 2], 2), 120); put(hexes("basalt2", H + [(3, -1), (3, -2), (-3, 1), (-3, 2)], 3), 260)
    put(carve("lavaslab", (2.9, 2.6, .8), 91, "lava|ffffff|0|1", cuts=14, rough=.05, top=.02, n=1300), 80); put(carve("lavarock", (3.4, 3.0, 2.4), 92, "ASHLAVA", cuts=20), 150)
    o = [obj("c", (lambda s: (s[0] + (fbm(s[0] * 1.5, 3) * .12)[:, None] * [1, 1, .1], s[1]))(lathe([(1.9, -1.5), (1.5, -.7), (1.15, -.12), (.95, 0), (.75, -.05), (.65, -.35), (0, -.4)], 40)), "basalt|ffffff"), obj("l", lathe([(0, -.3), (.7, -.3)], 24, False), "lava|ffffff|0|3")]; put(join("vent", o), 100, obj("k", lathe([(0, -1.5), (1.7, -1.5), (1.05, -.03), (0, -.03)], 20), "x"))
    o = [obj("p", box(2.7, 2.7, .16, (0, 0, -.08)), "metal|9a8a80|.7", .03), obj("q", box(2.4, 2.4, .04, (0, 0, .0)), "rust|b0a090|.6", .01)] + [obj("c", mv(torus(.13, .035, 12, 6), (x, y, .1 + k * .2), rx=pi / 2, rz=(k % 2) * pi / 2), "steel|707070|1") for x in (-1.2, 1.2) for y in (-1.2, 1.2) for k in range(22)]; put(join("chainplate", o), 12, obj("k", box(2.7, 2.7, .18, (0, 0, -.07)), "x"), aod=.6)
    b = carve("volcano", (17, 16, 118), 95, "ASHLAVA", cuts=30, sub=6, n=12000, rough=.17, taper=-.45, tight=.66, flat=False); q = co(b); q[:, 2] += 59; setco(b, q); put(b, 420, aod=6)
def b7():
    def pc(z, R, s): return mv(lathe([(0, 0), (R * .93, 0), (R, .07), (R, .17), (R * .93, .24), (0, .24)], 44, True, lambda a: .025 * sin(a * 3 + s) + .012 * sin(a * 7 + s)), (.06 * sin(s * 2), .06 * cos(s * 3), z))
    o = [obj("p", pc(-.24 - i * .25, 1.7 + .06 * sin(i * 4), i), "pancake|ffffff") for i in range(5)] + [obj("s", lathe([(0, .035), (1.1, .03), (1.3, .0)], 40, True, lambda a: .16 * sin(a * 5) + .08 * sin(a * 9)), "cream|a8540f|0|1a0800"), obj("b", mv(box(.5, .5, .16), (.2, -.3, .1), rz=.5), "cream|ffe27a", .04)] + [obj("d", tube([(cos(a) * 1.5, sin(a) * 1.5, .02), (cos(a) * 1.76, sin(a) * 1.76, -.08), (cos(a) * 1.8, sin(a) * 1.8, -.3 - .5 * abs(sin(a * 3)))], [.1, .09, .1], 8), "cream|a8540f|0|1a0800") for a in (.4, 1.7, 2.9, 4.0, 5.3)]; put(join("pancakes", o), 90, obj("k", lathe([(0, -1.25), (1.68, -1.25), (1.72, -.06), (1.6, 0), (0, 0)], 22), "x"))
    r = Rng(4); C = ["ff5a7a", "ffe04a", "5ad0ff", "8aff7a", "ffffff"]
    def donut(n, ice): 
        d = torus(1.25, .62, 56, 20, .8); t = mv(torus(1.25, .635, 56, 20, .8), (0, 0, .015)); keep = t[0][:, 2] > .05 + .1 * sin(np.arctan2(t[0][:, 1], t[0][:, 0]) * 9); F = [f for f in t[1] if all(keep[i] for i in f)]
        o = [obj("d", d, "pancake|f0c890"), obj("i", (t[0], F), ice)]
        for k in range(110): a = r.random() * 2 * pi; b = pi / 2 + (r.random() - .5) * 1.9; q = 1.25 + cos(b) * .65; o.append(obj("s", mv(tube([(-.07, 0, 0), (.07, 0, 0)], .022, 6), (cos(a) * q, sin(a) * q, sin(b) * .53 + .02), rz=r.random() * 6, ry=.3), "cream|" + C[k % 5]))
        b = join(n, o); q = co(b); q[:, 2] -= .51; setco(b, q); c = obj("k", mv(torus(1.25, .62, 22, 10, .8), (0, 0, -.5)), "x"); put(b, 440, c, aod=.8)
    donut("donutP", "cream|f58ab5"); donut("donutC", "choco|ffffff")
    o = [obj("c", (lambda s: (s[0] + (fbm(s[0] * 3, 3) * .05)[:, None], s[1]))(lathe([(0, -.3), (1.3, -.3), (1.42, -.16), (1.25, -.03), (.6, .02), (0, .03)], 48)), "cake|e8b878")] + [obj("h", mv(lathe([(0, -.05), (.13, -.03), (.14, .02), (0, .09)], 10), (cos(a) * d, sin(a) * d, .01)), "choco|ffffff") for a, d in zip(np.arange(17) * 2.4, np.sqrt(np.arange(17) / 17) * 1.15)]; put(join("cookie", o), 80, obj("k", lathe([(0, -.3), (1.35, -.3), (1.35, 0), (0, .02)], 20), "x"))
    def wedge(z0, z1, R=2.9, a=.62): v = [(0, 0, z0), (0, 0, z1)] + [(cos(t) * R, sin(t) * R, z) for t in np.linspace(-a, a, 12) for z in (z0, z1)]; f = [(1, *[3 + 2 * i for i in range(12)]), (0, *[2 + 2 * i for i in range(12)][::-1]), (0, 2, 3, 1), (0, 1, 25, 24)] + [(2 + 2 * i, 4 + 2 * i, 5 + 2 * i, 3 + 2 * i) for i in range(11)]; return mv((np.array(v), f), (-1.6, 0, 0))
    o = [obj("l", wedge(z, z + h), m, .03) for z, h, m in ((-1.7, .45, "cake|ffffff"), (-1.25, .14, "cream|ff9ab8"), (-1.11, .42, "cake|ffffff"), (-.69, .14, "cream|ffffff"), (-.55, .4, "cake|ffffff"), (-.16, .16, "cream|fff2f6"))] + [obj("s", (lambda s: s)(mv(lathe([(0, -.05), (.3, .02), (.38, .22), (.28, .5), (0, .68)], 20), (.75, 0, .05))), "cream|d81f35")]; put(join("cakeslice", o), 44, obj("k", wedge(-1.7, 0), "x"))
    fl = lambda a: .07 * cos(a * 10); o = [obj("j", lathe([(1.35, -1.1), (1.38, -.95), (1.2, -.35), (1.0, -.06), (.8, 0), (0, 0)], 80, True, fl), "JELLY"), obj("p", lathe([(0, -1.2), (1.9, -1.2), (2.0, -1.1), (1.5, -1.1)], 48), "paint|ffffff")]; put(join("jelly", o), 90, obj("k", lathe([(0, -1.2), (1.4, -1.1), (.95, 0), (0, 0)], 20), "x"))
    def cut(n, head): b = join(n, [obj("h", mv((lambda s: (s[0] * [1, 1, .28], s[1]))(tube([(-3.2, 0, 0), (-2.6, 0, 0), (-.5, 0, 0), (1.0, 0, 0)], [.2, .36, .26, .24], 16)), (0, 0, -.1)), "steel|e8e8ee|1")] + head); put(b, 130)
    cut("fork", [obj("n", box(.9, 1.0, .12, (1.35, 0, -.1)), "steel|e8e8ee|1", .05, 3)] + [obj("t", box(1.5, .16, .11, (2.45, y, -.09)), "steel|e8e8ee|1", .04) for y in (-.42, -.14, .14, .42)]); cut("knife", [obj("b", (np.array([(.9, -.35, -.15), (3.6, -.35, -.15), (3.4, .1, -.15), (.9, .3, -.15), (.9, -.35, 0), (3.6, -.35, 0), (3.4, .1, 0), (.9, .3, 0)]), [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]), "steel|e8e8ee|1", .03)])
    o = [obj("c", lathe([(0, -2.2), (1.0, -2.2), (1.05, -2.1), (1.5, -1.3), (1.65, 0), (1.56, .02), (1.5, -.12), (1.45, -.25)], 48, False), "paint|f4f0ea"), obj("k", lathe([(0, -.12), (1.52, -.12)], 48, False), "choco|a06a40"), obj("h", tube([(1.55, 0, -.4), (2.2, 0, -.35), (2.4, 0, -.9), (2.0, 0, -1.4), (1.45, 0, -1.4)], .14, 12), "paint|f4f0ea")]; put(join("cup", o), 80, obj("k", lathe([(0, -2.2), (1.0, -2.2), (1.62, 0), (1.5, 0), (1.5, -.1), (0, -.1)], 20), "x"))
    put(join("sugar", [obj("s", box(1.4, 1.4, 1.2, (0, 0, -.6)), "snow|ffffff", .08, 3)]), 12, obj("k", box(1.4, 1.4, 1.2, (0, 0, -.6)), "x"))
    o = [obj("w", box(2.8, 2.8, .16, (0, 0, -.22)), "pancake|ffffff", .05)] + [obj("r", box(*((2.8, .2, .3) if a else (.2, 2.8, .3)), ((0, t, -.18) if a else (t, 0, -.18))), "pancake|f0c890", .04) for a in (0, 1) for t in np.linspace(-1.25, 1.25, 6)]; put(join("waffle", o), 12, obj("k", box(2.8, 2.8, .32, (0, 0, -.17)), "x"))
    for n, c in (("macaronG", "9ad07a"), ("macaronV", "b48ad8")): o = [obj("t", lathe([(0, -.42), (.9, -.42), (1.08, -.36), (1.05, -.16), (.8, -.02), (0, 0)], 44), "cream|" + c), obj("m", lathe([(0, -.62), (.95, -.62), (1.0, -.5), (.95, -.4), (0, -.4)], 44), "cream|fff0dd"), obj("b", lathe([(0, -1.0), (.8, -.98), (1.05, -.84), (1.08, -.66), (.9, -.6), (0, -.6)], 44), "cream|" + c)] + [obj("f", mv(torus(1.03, .06, 60, 6), (0, 0, z)), "cake|" + c) for z in (-.42, -.6)]; put(join(n, o), 80, obj("k", lathe([(0, -1), (1.05, -1), (1.05, -.15), (.8, -.01), (0, 0)], 20), "x"))
    o = [obj("a", tube([(0, 0, z) for z in np.linspace(-5, 0, 8)], .28, 28), "CANDY"), obj("t", lathe([(0, -.1), (.8, -.1), (.86, 0), (.78, .06), (0, .06)], 32), "cream|e02838")]; b = join("candy", o); q = co(b); q[:, 2] -= .06; setco(b, q); put(b, 80)
    # layered cake tower, 115 m
    o = []; z = 0; R = 9
    for i in range(11):
        h = 10.5; m = ["cake|ffffff", "choco|ffffff", "cake|ffc8b8"][i % 3]; o += [obj("c", lathe([(R, z), (R + .1, z + .4), (R, z + h - 1.2)], 72), m), obj("f", lathe([(R + .15, z + h - 2.6), (R + .55, z + h - 1.6), (R + .5, z + h - .4), (R, z + h), (0, z + h + .1)], 144, True, lambda a: .012 * sin(a * 24)), "cream|" + ["fff0f4", "ffd0e0", "e8fff0"][i % 3])]
        o += [obj("d", tube([(cos(a) * (R + .3), sin(a) * (R + .3), z + h - 1.4), (cos(a) * (R + .32), sin(a) * (R + .32), z + h - 3 - 1.8 * abs(sin(a * 5 + i)))], [.5, .38], 10), "cream|" + ["fff0f4", "ffd0e0", "e8fff0"][i % 3]) for a in np.arange(26) * 2 * pi / 26] + [obj("b", mv(lathe([(0, -.6), (.5, -.3), (.6, .1), (.4, .5), (0, .7)], 14), (cos(a) * (R - .6), sin(a) * (R - .6), z + h + .4)), "cream|d81f35") for a in np.arange(9) * 2 * pi / 9 + i]; z += h; R -= .42
    put(join("caketower", o), 200, obj("k", lathe([(9.6, 0), (5.2, 115), (0, 115)], 24), "x"), aod=2.5)
def b8():
    def plate(n, R, seed, tilt=0):
        r = Rng(seed); o = [obj("p", mv((lambda s: (s[0] * [1.15, 1, 1], s[1]))(lathe([(0, -1.5), (R * .5, -.8), (R, -.22), (R * .96, 0), (0, 0)], 7)), rz=seed), "CRYSTAL", .04, 1, False)]
        for k in range(8): a = 2 * pi * k / 8 + r.random() * .5; h = .7 + 1.1 * r.random(); w = .13 + .1 * r.random(); o.append(obj("c", mv(lathe([(w * .7, -.5), (w, 0), (w * .85, h * .7), (0, h)], 6), (cos(a) * R * .95, sin(a) * R * .85, -.45), ry=.6 * cos(a), rx=-.6 * sin(a)), "CRYSTAL", smooth=False))
        return join(n, o), obj("k", mv((lambda s: (s[0] * [1.15, 1, 1], s[1]))(lathe([(0, -1.5), (R, -.22), (R * .96, 0), (0, 0)], 7)), rz=seed), "x")
    for i, R in enumerate((1.5, 1.15, 2.1)): a, k = plate(f"crystal{i}", R, i + 1); put(a, 90, k)
    for i, s in enumerate([(3.0, 2.8, 2.4), (4.2, 3.6, 3.0)]): put(carve(f"meteor{i}", s, 101 + i, "moon|b8a8a0", cuts=10, rough=.14, tight=.85), 140)
    o = [obj("b", lathe([(0, -1.6), (.9, -1.6), (1.0, -1.5), (1.0, -.06), (.92, 0), (0, 0)], 32), "steel|e8dcc0|.8", .02), obj("f", lathe([(1.02, -1.1), (1.02, -.7)], 32, False), "fabric|d8a020")] + [obj("p", box(3.0, 1.5, .05, (s * 2.75, 0, -.75)), "SOLAR", .01) for s in (-1, 1)] + [obj("a", tube([(s * 1, 0, -.75), (s * 1.3, 0, -.75)], .08, 8), "steel|cccccc|1") for s in (-1, 1)] + [obj("d", mv(lathe([(0, -.1), (.35, -.04), (.6, .14), (.62, .16), (.34, 0), (0, -.06)], 28), (0, -1.15, -.7), rx=pi / 2), "paint|f0f0f0")]; put(join("satellite", o), 60, join("kk", [obj("k", box(1.75, 1.75, 1.6, (0, 0, -.8)), "x"), obj("k", box(8.4, 1.5, .08, (0, 0, -.75)), "x")]))
    o = [obj("p", box(3.4, 2.0, .08, (0, 0, -.04)), "SOLAR", .01), obj("f", box(3.5, .08, .14, (0, 1.02, -.05)), "steel|d0d0d0|1", .01), obj("f", box(3.5, .08, .14, (0, -1.02, -.05)), "steel|d0d0d0|1", .01), obj("t", tube([(0, 0, -.1), (0, 0, -1.2)], .09, 10), "steel|d0d0d0|1")]; put(join("solar", o), 12, obj("k", box(3.5, 2.1, .12, (0, 0, -.05)), "x"))
    h = lathe([(1.3, -.3), (1.45, -.2), (1.45, -.06), (1.36, 0), (0, 0)], 6); o = [obj("h", h, "metal|3a3f4a|.8", .01, 1, False), obj("g", mv((torus(1.3, .035, 6, 8)), (0, 0, .015)), "steel|60e0ff|0|40c8ff", smooth=False), obj("j", lathe([(0, -.55), (.5, -.55), (.8, -.3)], 16), "steel|60e0ff|0|2080ff")]; put(join("hexpad", o), 24, obj("k", lathe([(0, -.3), (1.45, -.3), (1.42, 0), (0, 0)], 6), "x"))
    # space station: spine, ring, modules
    o = [obj("s", lathe([(2.2, 0), (2.4, 2), (2.4, 104), (1.2, 110), (0, 110)], 32), "paint|e8e8ec")] + [obj("m", lathe([(2.4, z), (3.6, z + .8), (3.6, z + 6), (2.4, z + 6.8)], 32), "steel|c8ccd4|.6") for z in range(8, 100, 18)] + [obj("r", mv(torus(15, 1.3, 96, 16), (0, 0, z)), "paint|dfe2e8") for z in (40,)] + [obj("w", mv(torus(16.25, .22, 96, 6, 2), (0, 0, 40)), "steel|a0e0ff|0|60b0ff")] + [obj("k", tube([(cos(a) * 3, sin(a) * 3, 40), (cos(a) * 14, sin(a) * 14, 40)], .6, 12), "steel|c8ccd4|.6") for a in np.arange(4) * pi / 2] + [obj("p", mv(box(18, 4, .12), (s * 13, 0, z), rx=.4), "SOLAR") for s in (-1, 1) for z in (70, 86)] + [obj("l", mv(torus(3.62, .06, 48, 6), (0, 0, z + 3)), "steel|a0e0ff|0|80c8ff") for z in range(8, 100, 18)]
    put(join("station", o), 60, obj("k", lathe([(3.4, 0), (3.4, 108)], 14), "x"), aod=3)
    # rocket (goal) on the moon
    o = [obj("b", lathe([(.7, .8), (1.1, 1.2), (1.35, 3.5), (1.25, 6), (.8, 8), (.25, 9.2), (0, 9.5)], 40), "paint|f4f0ea"), obj("n", lathe([(.82, 7.95), (.27, 9.2), (0, 9.6)], 40), "paint|d8402c"), obj("e", lathe([(.75, .1), (.5, .5), (.6, .85)], 28, False), "metal|555555|1")] + [obj("f", mv((np.array([(1.1, -.06, 2.8), (2.2, -.06, 1), (2.3, -.06, 0), (1.9, -.06, .2), (1, -.06, 1.2)] + [(1.1, .06, 2.8), (2.2, .06, 1), (2.3, .06, 0), (1.9, .06, .2), (1, .06, 1.2)]), [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(i, i + 5, (i + 1) % 5 + 5, (i + 1) % 5) for i in range(5)]), rz=a), "paint|d8402c", .02) for a in np.arange(4) * pi / 2] + [obj("w", mv(torus(.42, .07, 28, 8), (0, -1.28, 5), rx=pi / 2), "steel|c8a050|1"), obj("g", mv(lathe([(0, -.05), (.4, -.05), (.4, .05), (0, .08)], 28), (0, -1.27, 5), rx=pi / 2), "steel|80d0ff|0|3080c0")]; put(join("rocket", o), 80, aod=1.5)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1); m = bpy.context.object; m.name = "moonball"; m.data.materials.append(bpy.data.materials.new("moon|ffffff")); p = co(m); d = p.copy(); r = Rng(8); h = fbm(d * 3, 5) * .02
    for _ in range(90):
        c = r.normal(size=3); c /= np.linalg.norm(c); w = .03 + .16 * r.random() ** 3
        if c[2] > .93: continue
        q = np.arccos(np.clip(d @ c, -1, 1)) / w; h += w * .16 * (np.where(q < 1, q * q - 1, 0) + .35 * np.exp(-((q - 1) / .18) ** 2))
    h *= 1 - np.clip((d[:, 2] - .93) / .05, 0, 1) * .92; p = d * (1 + h)[:, None] * 34; p[:, 2] -= 34; setco(m, p); m.data.shade_smooth(); put(decimate(m, 26000), 2600, aod=5)
def plank(x, y, z, l, w, tint="b08d63", rz=0): return obj("p", mv(box(l, w, .07), (x, y, z), rz=rz), "planks|" + tint, .012)
def b9(): # savanna
    # umbrella thorn: forked trunk, flat crown to stand on
    def acacia(name, R, H, seed):
        r = Rng(seed); o = [obj("t", tube([(0, 0, -H), (.12, .05, -H * .72), (-.05, .1, -H * .45)], [.3, .22, .19], 12), "bark|c8a888")]
        for q in range(6): a = q * 1.05 + r.random() * .4; o.append(obj("b", tube([(-.05, .1, -H * .47), (cos(a) * R * .35, sin(a) * R * .35, -H * .25), (cos(a) * R * .78, sin(a) * R * .78, -.3)], [.15, .09, .04], 8), "bark|c8a888"))
        a = np.linspace(0, pi, 18); c = lathe([(max(1e-4, sin(t)) * R, -.3 - cos(t) * .3) for t in a], 34); p = c[0]; w = p * [1, 1, 1]; e = 1 + .16 * fbm(w * 1.1 + seed, 3); p = p * np.stack([e, e, np.ones_like(e)], 1); p[:, 2] = np.where(p[:, 2] > -.12, -.03 + .03 * fbm(w * 2, 2), p[:, 2] + .2 * fbm(w * 1.7 + seed, 3)); o.append(obj("c", (p, c[1]), "moss|7f9a3c")); V = []; F = []
        for i in range(520): u = r.random() * 2 * pi; d = R * (.35 + .75 * r.random() ** .6); q = np.array([cos(u) * d, sin(u) * d, -.42 * r.random()]); t = np.array([cos(u + r.random() * 2), sin(u + r.random() * 2), .25 * (r.random() - .5)]); n = np.array([-t[1], t[0], .3 * r.random()]); k = .14 + .13 * r.random(); j = len(V); V += [q - t * k, q + n * k * .45, q + t * k * 1.3, q - n * k * .45]; F += [(j, j + 1, j + 2, j + 3), (j + 3, j + 2, j + 1, j)]
        o.append(obj("l", (np.array(V), F), "moss|b4cc58", smooth=False)); put(join(name, o), 120, obj("k", lathe([(0, -.55), (R * .8, -.42), (R, -.2), (R * .95, -.02), (0, -.02)], 18), "x"))
    acacia("akazie0", 2.1, 4.2, 3); acacia("akazie1", 2.7, 5.4, 5)
    b = carve("termite", (1.9, 1.7, 3.6), 131, "forest|d8a070", cuts=5, rough=.2, top=.04, taper=-.5, sub=5, n=1800, tight=.9); put(b, 110)
    # baobab, 104 m: bottle trunk with folds, stubby crown on top
    n, m = 70, 72; v = []; Z = np.linspace(-7, 96, n)
    for z in Z:
        R = np.interp(z, [-7, 0, 14, 55, 80, 96], [12, 9.4, 8.2, 7.6, 6.2, 3.6])
        for k in range(m): a = 2 * pi * k / m; q = R * (1 + .07 * sin(a * 7 + z * .03) + .03 * sin(a * 19 + sin(z * .1) * 2) + .02 * sin(z * .7 + a * 2)); v.append((cos(a) * q, sin(a) * q, z))
    f = [(i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k) for i in range(n - 1) for k in range(m)] + [tuple((n - 1) * m + k for k in range(m))]; o = [obj("t", (np.array(v), f), "bark|e8c8b0")]; r = Rng(21)
    for q in range(26):
        a = q * 2.4; z = 58 + q * 1.5; L = 7 + 5 * r.random(); P = [(cos(a + .25 * t) * (5 + L * t), sin(a + .25 * t) * (5 + L * t), z + 5 * t ** 1.6) for t in np.linspace(0, 1, 9)]; o.append(obj("b", tube(P, np.linspace(1.3, .16, 9), 10), "bark|e8c8b0")); o += crown(P[-1], .55 + .35 * r.random(), q * 3 + 1)
    put(join("baobab", o), 700, aod=4)
    # round hut for the plains, watering trough
    o = [obj("w", lathe([(2.2, 0), (2.25, 1.9)], 28, False), "sand|b98a5c"), obj("r", lathe([(3.0, 1.55), (2.95, 1.7), (1.4, 3.1), (0, 4.1)], 30, True, lambda a: .015 * sin(a * 30)), "sand|c9a55c"), obj("d", mv(box(.12, 1.0, 1.5), (2.2, 0, .75)), "wood|3a2616")]; put(join("rundhuette", o), None)
def x(): # parts for the moving things, and what stands in the distance
    o = [plank(0, y, -.04, 2.7, .3) for y in (-.48, -.16, .16, .48)] + [obj("b", box(.12, 1.5, .1, (x, 0, -.12)), "wood|8a5c36") for x in (-1.1, 1.1)] + [obj("k", mv(torus(.07, .025, 10, 6), (x, y, .02), rx=pi / 2), "steel|888888|1") for x in (-1.1, 1.1) for y in (-.68, .68)]; put(join("schaukel", o), 12, obj("k", box(2.7, 1.3, .12, (0, 0, -.06)), "x"))
    o = [obj("p", box(2.8, 2.8, .14, (0, 0, -.07)), "metal|b0a080|.7", .02), obj("t", box(2.5, 2.5, .03, (0, 0, .0)), "rust|d0c8c0|.6")] + [obj("r", box(*((2.8, .08, .5) if a else (.08, 2.8, .5)), ((0, s * 1.38, -.35) if a else (s * 1.38, 0, -.35))), "paint|e0a51c", .01) for a in (0, 1) for s in (-1, 1)] + [obj("l", lathe([(0, -.9), (.35, -.9), (.45, -.6)], 14), "steel|808080|1")]; put(join("hebebuehne", o), 12, obj("k", box(2.8, 2.8, .5, (0, 0, -.25)), "x"))
    o = [obj("b", box(5.2, 1.5, .06, (0, 0, -.03)), "BELT"), obj("f", box(5.4, .12, .34, (0, .8, -.14)), "paint|e0a51c", .02), obj("f", box(5.4, .12, .34, (0, -.8, -.14)), "paint|e0a51c", .02)] + [obj("r", mv(lathe([(0, -.74), (.16, -.74), (.16, .74), (0, .74)], 14), (x, 0, -.2), rx=pi / 2), "steel|707070|1") for x in np.linspace(-2.5, 2.5, 7)]; put(join("band", o), 12, obj("k", box(5.3, 1.7, .32, (0, 0, -.16)), "x"))
    o = [plank(x, 0, -.04, .34, 1.7, "a08a68", rz=.03 * sin(x * 9)) for x in np.arange(-1.6, 1.7, .4)] + [obj("r", tube([(-1.8, y, 0), (0, y, -.06), (1.8, y, 0)], .035, 6), "fabric|c0a070") for y in (-.78, .78)]; put(join("steg", o), 12, obj("k", box(3.5, 1.6, .1, (0, 0, -.05)), "x"))
    # tree house platform with half a hut
    o = [plank(0, y, -.04, 3.8, .3, "b08a5c") for y in np.arange(-1.5, 1.6, .33)] + [obj("w", box(.12, 1.7, 1.9, (-1.75, .8, .95)), "planks|8a6a44", .01), obj("w", box(1.8, .12, 1.9, (-.9, 1.62, .95)), "planks|8a6a44", .01), obj("d", mv(box(2.4, 2.4, .1), (-.95, .75, 2.05), ry=.22), "bark|a08058", .02), obj("s", tube([(1.6, -1.4, -2.6), (1.5, -1.3, 0)], .1, 8), "bark|a08058"), obj("s", tube([(-1.6, 1.4, -2.6), (-1.6, 1.4, 2.1)], .1, 8), "bark|a08058"), obj("s", tube([(1.6, 1.4, -2.6), (1.6, 1.4, .9)], .1, 8), "bark|a08058"), obj("g", tube([(1.6, 1.4, .85), (0, 1.55, .8)], .05, 6), "wood|8a5c36"), obj("l", lathe([(0, -.16), (.1, -.14), (.12, .1), (0, .16)], 10) if 0 else mv(lathe([(0, -.16), (.1, -.14), (.12, .1), (0, .16)], 10), (-.2, .9, 1.7)), "steel|ffd080|0|ffb040")]
    k = [obj("k", box(3.8, 3.4, .12, (0, .1, -.06)), "x"), obj("k", box(.12, 1.7, 1.9, (-1.75, .8, .95)), "x"), obj("k", box(1.8, .12, 1.9, (-.9, 1.62, .95)), "x")]; put(join("baumhaus", o), 40, join("kk", k))
    o = [obj("b", box(1.9, 1.3, .8, (0, 0, -.4)), "cream|ffe27a", .1, 4), obj("d", lathe([(0, -.86), (1.7, -.86), (1.8, -.78), (0, -.78)], 40), "paint|f4f4f0")]; put(join("butter", o), 12, obj("k", box(1.9, 1.3, .8, (0, 0, -.4)), "x"))
    pr = lathe([(0, -.3), (1.75, -.3), (1.85, -.15), (1.78, .0), (0, .0)], 40, True, lambda a: .05 * sin(a * 5) + .03 * sin(a * 9)); o = [obj("s", pr, "pancake|ffffff"), obj("y", lathe([(0, .012), (1.4, .012), (1.62, -.02)], 40, True, lambda a: .14 * sin(a * 5 + 1) + .06 * sin(a * 11)), "SIRUP")]; put(join("siruppfanne", o), 60, obj("k", lathe([(0, -.3), (1.78, -.3), (1.78, 0), (0, 0)], 20), "x"))
    o = [obj("b", box(2.6, 1.6, 1.6, (0, 0, -.85)), "steel|e8e8ee|1", .22, 5), obj("f", box(2.4, .2, .1, (0, .3, -.06)), "metal|202020", .01), obj("f", box(2.4, .2, .1, (0, -.3, -.06)), "metal|202020", .01), obj("t", box(1.5, .22, .9, (0, .3, .0)), "cake|e0b070", .08, 3), obj("t", box(1.5, .22, .9, (0, -.3, -.05)), "cake|e0b070", .08, 3), obj("k", box(.3, .2, .3, (1.42, 0, -.5)), "paint|d03030", .04)]; put(join("toaster", o), 12, obj("k", box(2.6, 1.6, 2.0, (0, 0, -.62)), "x"))
    o = [obj("w", (lambda s: (s[0] * (1 + .1 * fbm(s[0] * 1.2, 3))[:, None], s[1]))(lathe([(0, -.16), (1.9, -.16), (2.1, -.08), (1.8, -.01), (0, 0)], 44)), "cream|ffffff"), obj("y", lathe([(.78, -.02), (.72, .16), (.45, .3), (0, .36)], 30), "cream|ffb01e")]; put(join("spiegelei", o), 90)
    # skyline and set pieces (never touched)
    r = Rng(77)
    for i, (w, d, h) in enumerate(((7, 6, 34), (9, 7, 24), (6, 6, 44))):
        F = "FACADE"; C = "concrete|a89c90"; H = h * .72 if i != 1 else h * .8
        o = [obj("b", box(w, d, H, (0, 0, H / 2)), F, smooth=False), obj("b", box(w * .62, d * .7, h - H, (-w * .19, d * .15, (h + H) / 2)), F, smooth=False), obj("p", box(w + .5, d + .5, .5, (0, 0, .25)), C, .06)]
        for z, a, q, cx, cy in ((H, w, d, 0, 0), (h, w * .62, d * .7, -w * .19, d * .15)): o += [obj("r", box(a + .3, .22, .7, (cx, cy + s * q / 2, z + .1)), C, .04) for s in (-1, 1)] + [obj("r", box(.22, q + .3, .7, (cx + s * a / 2, cy, z + .1)), C, .04) for s in (-1, 1)]
        for z in np.arange(3.1, H - 2, 3.1): # balconies with railings on one side, some fallen off
            if r.random() < .78: x = (r.integers(0, 2) * 2 - 1) * w * .22; o += [obj("k", box(2.2, 1.1, .16, (x, -d / 2 - .5, z)), C, .03), obj("k", box(2.2, .05, .06, (x, -d / 2 - 1.0, z + 1.0)), "rust|b0a8a0|.5")] + [obj("k", box(.04, .04, .95, (x + t, -d / 2 - 1.0, z + .52)), "rust|b0a8a0|.5") for t in (-1.05, -.35, .35, 1.05)]
        o += [obj("e", tube([(w * .2 + r.random() * w * .25, (r.random() - .5) * d * .8, H - .2), (w * .22 + r.random() * w * .3, (r.random() - .5) * d * .9, H + 1.4 + r.random())], .035, 5), "rust|c0a090|.4") for _ in range(9)] + [obj("a", tube([(-w * .3, 0, h), (-w * .3, 0, h + 5)], .07, 6), "steel|888888|1"), obj("t", mv(lathe([(0, 0), (1.1, 0), (1.15, .1), (1.1, 1.7), (.5, 2.1), (0, 2.2)], 20), (-w * .1, d * .15, h + .5)), "rust|ffffff"), obj("u", box(1.4, 1.1, .9, (w * .32, d * .2, H + .5)), "metal|a0a098|.6", .05)] + [obj("n", tube([(w / 2 + .12, d * .3, .3), (w / 2 + .12, d * .3, H)], .09, 7), "rust|a89c94|.4")]
        put(join(f"hochhaus{i}", o), None, aod=2.5)
    v = [];
    o = []
    for i in range(16): q = 15 - i * .92; o.append(obj("s", box(q * 2, q * 2, 1.05, (0, 0, i * 1.0 + .5)), "sandrock|ecd3ac", .05, 1))
    put(join("pyramide", o), None, aod=2)
    o = [obj("f", box(16, 10, 1, (0, 0, .5)), "sandrock|e0c69c", .08), obj("d", box(16.4, 10.4, .9, (0, 0, 7.4)), "sandrock|f0dcc0", .06), obj("g", (np.array([(-8.4, -5.3, 7.85), (8.4, -5.3, 7.85), (8.4, 5.3, 7.85), (-8.4, 5.3, 7.85), (-8.4, 0, 10.6), (8.4, 0, 10.6)]), [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)]), "sandrock|f0dcc0", smooth=False)] + [obj("c", mv(lathe([(.62, 0), (.52, 6)], 40, True, lambda a: -.05 * max(0, cos(a * 14)) ** 2), (x, y, 1)), "sandrock|f0dcc0") for x in np.linspace(-7, 7, 6) for y in (-4, 4) if not (x > 5 and y > 0)]; put(join("tempel", o), None, aod=2)
    for i, s in enumerate([(34, 30, 34), (26, 30, 24)]): b = carve(f"berg{i}", s, 141 + i, cuts=24, rough=.2, taper=-1.75, tight=.62, flat=False, sub=6, n=5200); q = co(b); q[:, 2] -= q[:, 2].min() + 1.5; setco(b, q); put(b, None, aod=6)
    n, m = 34, 48; v = []
    for i in range(n):
        t = i / (n - 1); R = np.interp(t, [0, .5, .82, .86, 1], [17, 8.4, 4, 3.2, 1.5]); z = np.interp(t, [0, .5, .82, .86, 1], [0, 8, 15.5, 15.4, 12.4])
        for k in range(m): a = 2 * pi * k / m; q = R * (1 + .1 * sin(a * 5) * (1 - t) + .06 * fbm(np.array([[cos(a) * 2, sin(a) * 2, z * .3]]), 3)[0]); v.append((cos(a) * q, sin(a) * q, z))
    f = [(i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k) for i in range(n - 1) for k in range(m)]; o = [obj("v", (np.array(v), f), "ASHLAVA"), obj("l", lathe([(0, 13.4), (2.3, 13.4)], 24, False), "lava|ffffff|0|3")]; put(join("kegel", o), None, aod=4)
    o = [obj("i", (lambda s: (s[0] * np.where(s[0][:, 2:3] < 0, 0, 1), s[1]))(lathe([(3, 0), (2.9, .8), (2.4, 1.8), (1.4, 2.6), (0, 2.95)], 30)), "snow|f0f6ff"), obj("e", mv(lathe([(0, -1.2), (1.05, -1.2), (1.05, 1.2), (0, 1.2)], 20), (3.2, 0, .35), ry=pi / 2), "snow|e4eefc"), obj("d", mv(lathe([(0, 1.22), (.72, 1.22)], 16, False), (3.2, 0, .35), ry=pi / 2), "metal|10161e")]; put(join("iglu", o), None)
    o = [obj("k", lathe([(0, 0), (3.4, 0), (4.2, 2), (4.3, 6), (3, 10), (2.9, 12), (3.6, 13.4), (3.4, 13.4), (2.7, 12), (2.7, 10.4), (0, 10.4)], 48), "paint|f4f0ea"), obj("m", lathe([(0, 10.9), (2.7, 10.9)], 40, False), "cream|ffffff"), obj("h", tube([(4, 0, 9), (6.6, 0, 8.6), (7, 0, 5.4), (4.2, 0, 3.4)], .5, 14), "paint|f4f0ea"), obj("b", mv(torus(4.32, .25, 60, 8), (0, 0, 4)), "paint|3a78c0"), obj("b", mv(torus(4.2, .16, 60, 8), (0, 0, 5)), "paint|3a78c0")]; put(join("krug", o), None)
    o = [obj("g", lathe([(0, 0), (2.4, 0), (2.9, 8.6), (2.7, 8.6), (2.3, .4)], 40), "ICE"), obj("j", lathe([(0, .4), (2.32, .4), (2.68, 7), (0, 7)], 40), "cream|ff9a1e|0|401a00"), obj("s", mv(tube([(0, 0, 0), (0, 0, 9.5), (1.8, 0, 11.5)], .22, 12), (.8, .4, .6)), "cream|e02838"), obj("o", mv(lathe([(0, -.3), (1.9, -.3), (2, 0), (1.9, .3), (0, .3)], 36), (2.7, 0, 8.9), rx=pi / 2), "cream|ffa830")]; put(join("saftglas", o), None)
    o = [obj("p", tube([(x, 0, 0), (x, 0, 2.1)], .07, 8), "bark|b08a60") for x in (-.62, .62)] + [obj("q", tube([(-.8, 0, 2.1), (.8, 0, 2.1)], .08, 8), "bark|b08a60"), obj("b", lathe([(0, 1.1), (.4, 1.1), (.42, 1.16), (.3, 1.4), (.24, 1.75), (.1, 1.9), (0, 1.92)], 28), "steel|ffc24a|1"), obj("k", lathe([(0, .98), (.07, 1.0), (.07, 1.12), (0, 1.14)], 10), "steel|a07a30|1")]; put(join("glocke", o), None, aod=.6)
    o = [obj("p", lathe([(0, -10), *[(cos(a) * 10, sin(a) * 10) for a in np.linspace(-pi / 2 + .05, pi / 2 - .05, 40)], (0, 10)], 72), "PLANET")]; put(join("planet", o), None, aod=1)
    o = [obj("r", lathe([(12.5, 0), (19, .02)], 120, False), "RING")]; put(join("ring", o), None, aod=1)
def z():
    """the finish: a small base on the moon"""
    W = "paint|d8dade"; G_ = "steel|b8c0c8|1"; D = "metal|2a2e34|.6"; glow = "steel|9fe8ff|0|2.4"; warm = "steel|ffd890|0|2.2"
    # landing stage with steps, ring of light and star
    o = [obj("a", lathe([(0, -.35), (4.3, -.35), (4.2, -.1), (4.0, 0), (0, 0)], 48), D, .02), obj("b", lathe([(3.55, .0), (3.75, .035), (3.95, .0)], 64, False), glow), obj("c", lathe([(0, .0), (2.2, .0), (2.1, .28), (0, .28)], 48), W, .02), obj("d", lathe([(1.75, .285), (1.85, .31), (1.95, .285)], 64, False), warm)] + [obj("s", mv(box(.5, .1, .03, (1.1, 0, 0)), (0, 0, .29), rz=i * pi * 2 / 5 + .3), "steel|ffc24a|1") for i in range(5)] + [obj("p", mv(box(.9, .06, .02, (3.0, 0, .005)), rz=i * pi / 6), "paint|e8b030") for i in range(12)]; put(join("mondpodest", o), None, aod=1)
    # flag, cloth in a frozen wave with a rail on top like the real one
    X = np.linspace(0, 1.9, 26); Z = np.linspace(0, 1.15, 14); v = [(x, .07 * sin(x * 5.2 + z * 1.3) * (x / 1.9) ** .6 + .03 * sin(z * 7), 3.55 - z + .02 * sin(x * 6)) for x in X for z in Z]; n = len(Z); f = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(25) for j in range(n - 1)]; m = lambda i: (i * (n)) ; isY = lambda q: (np.array(v)[list(q)].mean(0)[0] - .95) ** 2 + ((np.array(v)[list(q)].mean(0)[2] - 2.98) * 1.0) ** 2 < .13
    A = [q for q in f if not isY(q)]; B = [q for q in f if isY(q)]; o = [obj("f", (np.array(v), A), "fabric|e84a2c|0|.5"), obj("f", (np.array(v) + [0, .004, 0], [q[::-1] for q in A]), "fabric|e84a2c|0|.5"), obj("g", (np.array(v), B), "fabric|ffd24a|0|.6"), obj("g", (np.array(v) + [0, .004, 0], [q[::-1] for q in B]), "fabric|ffd24a|0|.6"), obj("p", tube([(0, 0, 0), (0, 0, 3.7)], .035, 12), G_), obj("r", tube([(0, 0, 3.58), (1.92, 0, 3.58)], .016, 8), G_), obj("k", lathe([(0, 3.68), (.06, 3.72), (0, 3.8)], 12), "steel|ffc24a|1"), obj("b", lathe([(0, 0), (.3, 0), (.22, .12), (0, .14)], 20), D, .01)]; put(join("mondflagge", o), None, aod=.6)
    # gate
    R = 2.7; arc = lambda r, y=0: [(cos(a) * r, y, sin(a) * r * 1.12) for a in np.linspace(0, pi, 40)]; o = [obj("a", tube(arc(R), .24, 14), W), obj("l", tube(arc(R - .23), .05, 8), glow), obj("b", box(3.5, .22, .85, (0, 0, R * 1.12 + .12)), D, .06)] + [obj("f", lathe([(0, 0), (.62, 0), (.55, .25), (.3, .42), (0, .42)], 26), D, .02) if k == 0 else obj("f", mv(lathe([(0, 0), (.62, 0), (.55, .25), (.3, .42), (0, .42)], 26), (k * R, 0, 0)), D, .02) for k in (-1, 1)] + [obj("s", mv(lathe([(.25, -.05), (.3, 0), (.25, .05)], 16, False), (cos(a) * R, 0, sin(a) * R * 1.12), ry=pi / 2 - a), G_) for a in np.linspace(.35, pi - .35, 7)]; put(join("mondtor", o), None, aod=.8)
    # lander
    O = lambda r, z0, z1, k=.8: lathe([(0, z0), (r * k, z0), (r, z0 + (z1 - z0) * .3), (r, z0 + (z1 - z0) * .7), (r * k, z1), (0, z1)], 8)
    o = [obj("b", O(1.55, 1.0, 2.1), "steel|e0a840|.9", .02, smooth=False), obj("t", O(1.25, 2.12, 3.6, .7), W, .04, 3), obj("n", lathe([(.2, 1.05), (.35, .8), (.62, .42), (.58, .42), (.3, .8)], 24, False), D), obj("w", mv(lathe([(0, 0), (.3, 0), (.34, .05), (.3, .08), (0, .08)], 20), (1.12, 0, 3.0), ry=pi / 2 - .15), "steel|1a2c3a|.2"), obj("h", box(.06, .7, 1.0, (1.22, 0, 2.45)), G_, .03), obj("d", mv(lathe([(0, 0), (.25, .03), (.5, .14), (.52, .16), (.25, .06), (0, .03)], 26), (-.3, .3, 4.15), ry=-.6), W), obj("m", tube([(-.3, .3, 3.5), (-.3, .3, 4.15)], .035, 8), G_), obj("a", tube([(.5, -.4, 3.5), (.5, -.4, 4.9)], .015, 6), G_)]
    for i in range(4):
        a = pi / 4 + i * pi / 2; c, s = cos(a), sin(a); o += [obj("l", tube([(c * 1.4, s * 1.4, 1.9), (c * 2.5, s * 2.5, .1)], .07, 9), G_), obj("l", tube([(c * 1.3, s * 1.3, 1.1), (c * 2.25, s * 2.25, .5)], .04, 8), G_), obj("f", mv(lathe([(0, 0), (.42, 0), (.45, .05), (.12, .12), (0, .13)], 22), (c * 2.52, s * 2.52, 0)), "steel|e0a840|.9")]
    for i in range(7): o.append(obj("s", tube([(1.55 + i * .13, -.22, 1.7 - i * .24), (1.55 + i * .13, .22, 1.7 - i * .24)], .025, 6), G_))
    put(join("mondlander", o), None, aod=1.2)
    # dome with lit rooms, solar wings, rover, lamps
    o = [obj("a", lathe([(3.25, 0), (3.2, .5), (3.0, .62)], 40, False), W, .02), obj("g", lathe([(3.0 * cos(a), .6 + 2.6 * sin(a)) for a in np.linspace(0, pi / 2, 14)], 32, False), "ICE"), obj("l", lathe([(0, .3), (2.8, .3), (2.8, .35), (0, .35)], 30), warm)] + [obj("r", tube([(cos(b) * 3.03 * cos(a), sin(b) * 3.03 * cos(a), .6 + 2.64 * sin(a)) for a in np.linspace(0, pi, 24)], .045, 7), G_) for b in (0, pi / 3, 2 * pi / 3)] + [obj("e", mv(lathe([(0, 0), (.9, 0), (.9, 1.5), (0, 1.5)], 20), (3.0, 0, .85), ry=pi / 2), W, .04), obj("d", box(.08, 1.0, 1.35, (4.5, 0, .75)), D, .04)]
    for s in (-1, 1): o += [obj("v", box(1.6, 3.6, .05, (-.4, s * 5.6, 1.5)), "SOLAR", .01), obj("m", tube([(-.4, s * 5.6, 0), (-.4, s * 5.6, 1.5)], .06, 8), G_)]
    put(join("mondkuppel", o), None, aod=1.2)
    o = [obj("b", box(1.9, 1.0, .18, (0, 0, .62)), G_, .04), obj("s", box(.5, .45, .1, (-.15, .24, .82)), D, .04), obj("s", box(.5, .45, .1, (-.15, -.24, .82)), D, .04), obj("s", box(.1, .45, .5, (-.42, .24, 1.05)), D, .04), obj("s", box(.1, .45, .5, (-.42, -.24, 1.05)), D, .04), obj("d", mv(lathe([(0, 0), (.22, .03), (.42, .13), (.22, .05), (0, .03)], 24), (.8, 0, 1.6), ry=.5), "steel|e0a840|.9"), obj("m", tube([(.8, 0, .7), (.8, 0, 1.6)], .025, 7), G_), obj("c", box(.7, .8, .4, (-.75, 0, .9)), "steel|e0a840|.9", .05)] + [obj("w", mv(lathe([(.12, -.13), (.36, -.14), (.4, -.08), (.4, .08), (.36, .14), (.12, .13)], 24, False), (x, y * .72, .4), rx=pi / 2), D) for x in (-.75, .75) for y in (-1, 1)] + [obj("h", mv(lathe([(0, -.05), (.13, -.05), (.13, .05), (0, .05)], 14), (x, y * .72, .4), rx=pi / 2), G_) for x in (-.75, .75) for y in (-1, 1)] + [obj("l", box(.05, .16, .09, (.97, y, .66)), warm) for y in (-.35, .35)]; put(join("mondrover", o), None, aod=.8)
    o = [obj("p", tube([(0, 0, 0), (0, 0, .9)], .035, 9), D), obj("l", lathe([(0, .88), (.13, .9), (.15, 1.0), (.1, 1.14), (0, 1.17)], 18), glow), obj("b", lathe([(0, 0), (.16, 0), (.1, .08), (0, .09)], 14), D)]; put(join("mondlampe", o), None, aod=.5)
G = dict(z=z, b9=b9, x=x, common=common, b1=b1, b2=b2, b3=b3, b4=b4, b5=b5, b6=b6, b7=b7, b8=b8); os.makedirs(sys.argv[1], exist_ok=True)
for g in sys.argv[2:]: reset(); COL.clear(); G[g](); save(f"{sys.argv[1]}/{g}.glb")
