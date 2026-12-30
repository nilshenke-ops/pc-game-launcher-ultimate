"""Animals for the landscapes, grown out of soft blobs (distance fields), with fur pattern per corner and a movement map in the UVs:
u = which part moves (0 still, .1 .3 .5 .7 legs, .9 head/neck, 1.1 tail, 1.3 1.5 wings), v = how much. Look along +x, feet on z = 0. usage: python animals.py <out.glb>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from skimage.measure import marching_cubes
def cap(p, a, b, ra, rb, sq=(1, 1, 1)):
    a, b, q = np.array(a, float), np.array(b, float), np.array(sq, float); P, A, B = p / q, a / q, b / q; ab = B - A; t = np.clip(((P - A) @ ab) / (ab @ ab + 1e-9), 0, 1); return (np.linalg.norm(P - A - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)) * q.min()
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def grow(name, parts, k, step, tris_n, color, mirror=True, eyes=None, er=.03, nose=None):
    """parts: (from, to, r0, r1, move, [squash]); everything with y ≠ 0 is mirrored"""
    L = []
    for q in parts:
        a, b, ra, rb, mvk = q[:5]; sq = q[5] if len(q) > 5 else (1, 1, 1); L.append((a, b, ra, rb, mvk, sq, 0))
        if mirror and (abs(a[1]) > 1e-6 or abs(b[1]) > 1e-6): m = lambda c: (c[0], -c[1], c[2]); L.append((m(a), m(b), ra, rb, {.1: .5, .3: .7, 1.3: 1.5}.get(mvk, mvk), sq, 1))
    P = np.array([c for q in L for c in (np.array(q[0]) - max(q[2], q[3]) * 1.3, np.array(q[0]) + max(q[2], q[3]) * 1.3, np.array(q[1]) - max(q[2], q[3]) * 1.3, np.array(q[1]) + max(q[2], q[3]) * 1.3)]); lo, hi = P.min(0) - step * 3, P.max(0) + step * 3
    ax = [np.arange(lo[i], hi[i], step) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing="ij"), -1).reshape(-1, 3); d = np.full(len(G), 9e3)
    for q in L: d = smin(d, cap(G, *q[:4], q[5]), k * min(1, max(q[2], q[3]) * 4 / k * .5))
    v, f, _, _ = marching_cubes(d.reshape([len(a) for a in ax]), 0); v = v * step + lo; ob = obj(name, (v, [tuple(t[::-1]) for t in f]), "ANIMAL"); outward(ob); decimate(ob, tris_n); p = co(ob)
    D = np.stack([cap(p, *q[:4], q[5]) for q in L]); w = D.argmin(0); u = np.array([L[i][4] for i in w]); amt = np.zeros(len(p))
    for i, q in enumerate(L):
        m = w == i
        if q[4]: a, b = np.array(q[0]), np.array(q[1]); amt[m] = np.clip(((p[m] - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
        if q[4] == 1.1: tl = [j for j, x in enumerate(L) if x[4] == 1.1]; amt[m] = (amt[m] + tl.index(i)) / len(tl)  # one smooth swing along the whole tail
        if q[4] == .9 and i > min(j for j, x in enumerate(L) if x[4] == .9): amt[m] = 1  # the head goes with the end of the neck
        if q[4] in (.1, .3, .5, .7): top = max(x[0][2] for x in L if x[4] == q[4]); amt[m] = np.clip(1 - p[m, 2] / top, 0, 1)  # one swing from hip to foot, no kink at the knee
    c = np.clip(color(p, w, L), 0, 1); at = ob.data.color_attributes.new("Color", "FLOAT_COLOR", "POINT"); at.data.foreach_set("color", np.c_[c, np.ones(len(p))].ravel()); ob.data.color_attributes.active_color = at
    uv = ob.data.uv_layers.new(name="UVMap"); vi = np.empty(len(ob.data.loops), int); ob.data.loops.foreach_get("vertex_index", vi); uv.data.foreach_set("uv", np.c_[u[vi], amt[vi]].ravel()); ob.data.shade_smooth(); ob = face(ob, p, eyes, er, nose); OUT.append(ob); print(name, tris(ob), np.round(np.ptp(p, 0), 1)); return ob
def face(ob, p, eyes, er, nose):
    """shiny eyes with a light rim and a dark nose, set on the surface next to the given spots"""
    B = []
    def ball(c, r, col, sq=(1, 1, 1)):
        th, ph = np.linspace(0, np.pi, 8), np.linspace(0, 2 * np.pi, 13)[:-1]; v = [(c[0] + r * np.sin(a) * np.cos(b) * sq[0], c[1] + r * np.sin(a) * np.sin(b) * sq[1], c[2] + r * np.cos(a) * sq[2]) for a in th for b in ph]; f = [(i * 12 + j, (i + 1) * 12 + j, (i + 1) * 12 + (j + 1) % 12, i * 12 + (j + 1) % 12) for i in range(7) for j in range(12)]
        o = obj("e", (v, f), "ANIMAL"); at = o.data.color_attributes.new("Color", "FLOAT_COLOR", "POINT"); at.data.foreach_set("color", np.tile(np.r_[C3(col), 1], (len(v), 1)).ravel()); uv = o.data.uv_layers.new(name="UVMap"); uv.data.foreach_set("uv", np.tile([.9, 1.], (len(o.data.loops), 1)).ravel()); o.data.shade_smooth(); B.append(o)
    on = lambda c: p[np.linalg.norm(p - np.array(c), axis=1).argmin()]
    if eyes:
        for s in (1, -1): q = on((eyes[0], eyes[1] * s, eyes[2])); ball(q, er, eyes[3] if len(eyes) > 3 else "1a120c"); ball(q + np.array([er * .55, s * er * .55, er * .1]), er * .62, "050505"); ball(q + np.array([er * .8, s * er * .9, er * .55]), er * .17, "ffffff")
    if nose: ball(on(nose[:3]), nose[3], "1c1210", (.7, 1.25, .8))
    return join(ob.name, [ob] + B) if B else ob
def cells(p, n, seed):
    r = Rng(seed); lo, hi = p.min(0), p.max(0); c = lo + r.random((n, 3)) * (hi - lo); d = np.sort(np.linalg.norm(p[:, None] - c[None], axis=2), 1); return d[:, 1] - d[:, 0]
C3 = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]) ** 2.2
mix = lambda a, b, t: a * (1 - t[:, None]) + b * t[:, None]
st = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
def leg4(xf, xb, y, zt, r, foot=.0, knee=.5, hoof=True):
    """front: shoulder, elbow, wrist, fetlock, hoof · back: hip, knee forward, hock backward, fetlock, hoof"""
    k = zt; F = [((xf - .02, y, k), (xf - .1 * k * .5, y, k * .66), r * 1.7, r * 1.15, .1), ((xf - .1 * k * .5, y, k * .66), (xf + .02, y, k * .36), r * 1.05, r * .72, .1), ((xf + .02, y, k * .37), (xf + .02, y, k * .33), r * .8, r * .78, .1), ((xf + .02, y, k * .34), (xf, y, .1), r * .6, r * .5, .1), ((xf, y, .1), (xf + .02 + foot * .3, y, .045), r * .62, r * .7, .1)]
    B = [((xb, y, k), (xb + .13 * k * .6, y, k * .64), r * 2.2, r * 1.35, .3), ((xb + .13 * k * .6, y, k * .64), (xb - .14 * k * .6, y, k * .37), r * 1.2, r * .74, .3), ((xb - .14 * k * .6, y, k * .37), (xb - .05 * k, y, .11), r * .64, r * .52, .3), ((xb - .05 * k, y, .11), (xb - .03 * k + foot * .3, y, .045), r * .62, r * .7, .3)]
    return F + B + ([((xf, y, .05), (xf + foot, y, .045), r * .85, r * .75, .1), ((xb - .05 * k, y, .05), (xb - .05 * k + foot, y, .045), r * .85, r * .75, .3)] if foot > .08 else [])
def hoofs(c, p, col="1d1712", z=.075): c[p[:, 2] < z] = C3(col); return c
def tufts(ob, where, n, ln, wd, way, col, seed=5):
    """hair as thin bent blades on the surface; they move with the part they grow on"""
    p = co(ob); nr = np.empty(len(p) * 3); ob.data.vertices.foreach_get("normal", nr); nr = nr.reshape(-1, 3); uv = np.zeros((len(p), 2)); vi = np.empty(len(ob.data.loops), int); ob.data.loops.foreach_get("vertex_index", vi); q = np.empty(len(vi) * 2); ob.data.uv_layers[0].data.foreach_get("uv", q); uv[vi] = q.reshape(-1, 2)
    I = np.flatnonzero(where(p)); r = Rng(seed); V = []; F = []; C = []; U = []
    if not len(I): print("no hair on", ob.name); return ob
    for i in r.choice(I, n):
        d = np.array(way(p[i], nr[i]), float) + r.normal(size=3) * .22; d /= np.linalg.norm(d); s = np.cross(d, nr[i] + r.normal(size=3) * .3); s /= np.linalg.norm(s) + 1e-9; L = ln * (.65 + r.random() * .7); w = wd * (.7 + r.random() * .6); o = p[i] - nr[i] * .012 + r.normal(size=3) * wd * .5; k = len(V); m = o + d * L * .55 + nr[i] * L * .1; e = o + d * L + np.array([0, 0, -L * .12]); V += [o - s * w, o + s * w, m - s * w * .8, m + s * w * .8, e]; F += [(k, k + 1, k + 3, k + 2), (k + 2, k + 3, k + 4), (k + 7, k + 8, k + 6, k + 5), (k + 9, k + 8, k + 7)]; V += V[-5:]; h = np.array(col(p[i], r.random())); C += [h * .55, h * .55, h, h, h * 1.15] * 2; U += [uv[i]] * 10
    o = obj("h", (np.array(V), F), "ANIMAL"); at = o.data.color_attributes.new("Color", "FLOAT_COLOR", "POINT"); at.data.foreach_set("color", np.c_[np.clip(np.array(C), 0, 1), np.ones(len(C))].ravel()); l = o.data.uv_layers.new(name="UVMap"); vi = np.empty(len(o.data.loops), int); o.data.loops.foreach_get("vertex_index", vi); l.data.foreach_set("uv", np.array(U)[vi].ravel()); o.data.shade_smooth(); n0 = ob.name; OUT.remove(ob); ob = join(n0, [ob, o]); OUT.append(ob); return ob
def sheet(ob, pts, at, mirror, col, seed=1):
    """a thin two-sided flap (ears of the elephant): outline points with depth, moves with the head"""
    V = []; F = []
    for s in (1, -1):
        for back in (0, 1):
            k = len(V); P = np.array(pts, float); c = P.mean(0); rings = 4; m = len(P)
            for a in range(rings + 1):
                for q in P: z = c + (q - c) * a / rings; V.append((z[0] + at[0] - back * .035, s * (z[1] + at[1]), z[2] + at[2] + .02 * np.sin(z[1] * 14 + z[2] * 9)))
            for a in range(rings):
                for j in range(m): f = (k + a * m + j, k + a * m + (j + 1) % m, k + (a + 1) * m + (j + 1) % m, k + (a + 1) * m + j); F.append(f if (s > 0) == (back == 0) else f[::-1])
    o = obj("s", (np.array(V), F), "ANIMAL"); n = len(V); v = np.array(V); at_ = o.data.color_attributes.new("Color", "FLOAT_COLOR", "POINT"); at_.data.foreach_set("color", np.c_[col(v), np.ones(n)].ravel()); l = o.data.uv_layers.new(name="UVMap"); l.data.foreach_set("uv", np.tile([.9, 1.], (len(o.data.loops), 1)).ravel()); o.data.shade_smooth(); n0 = ob.name; OUT.remove(ob); ob = join(n0, [ob, o]); OUT.append(ob); return ob
def giraffe():
    P = [((-.9, 0, 2.5), (.75, 0, 2.95), .52, .56, 0), ((.7, 0, 3.0), (1.35, 0, 4.0), .42, .26, .9), ((1.35, 0, 4.0), (1.95, 0, 5.35), .25, .17, .9), ((1.95, 0, 5.4), (2.5, 0, 5.2), .19, .11, .9), ((1.86, .1, 5.5), (1.82, .12, 5.78), .035, .05, .9), ((1.86, .16, 5.45), (1.74, .4, 5.52), .05, .03, .9), ((-1.35, 0, 2.6), (-1.5, 0, 1.6), .05, .06, 1.1)] + leg4(.62, -.85, .27, 2.5, .125, .06) + [((-.75, 0, 2.62), (.5, 0, 2.98), .5, .52, 0)]
    def col(p, w, L): e = cells(p * [1, 1.3, 1], 260, 4); t = st(e, .03, .07); c = mix(C3("e8cf9c"), C3("9a5a24"), t); return hoofs(mix(c, C3("e9d8b4"), st(-p[:, 2], -1.1, -.5)), p, z=.13)
    ob = grow("giraffe", P, .3, .046, 9000, col, eyes=(2.08, .2, 5.48), er=.045, nose=(2.62, 0, 5.2, .05))
    tufts(ob, lambda p: (abs(p[:, 1]) < .1) * (p[:, 2] > 3.3) * (p[:, 0] < .75 + (p[:, 2] - 3.2) * .47), 260, .17, .022, lambda q, n: n + [-.5, 0, .4], lambda q, r: C3("5a2e14") * (.8 + r * .5)); tufts(OUT[-1], lambda p: (p[:, 0] < -1.4) * (p[:, 2] < 1.75) * (p[:, 2] > 1.4), 90, .34, .02, lambda q, n: [0, 0, -1], lambda q, r: C3("2a1a10"))
def elephant():
    P = [((-1.0, 0, 2.08), (.9, 0, 2.2), .95, .92, 0, (1, .9, 1)), ((-.2, 0, 2.5), (.3, 0, 2.5), .62, .6, 0, (1, .8, 1)), ((1.45, 0, 2.62), (1.85, 0, 2.72), .58, .5, .9, (1, .92, 1)), ((2.05, 0, 2.5), (2.42, 0, 1.75), .33, .22, .9), ((2.42, 0, 1.75), (2.46, 0, .95), .21, .15, .9), ((2.46, 0, .95), (2.58, 0, .42), .15, .115, .9), ((2.58, 0, .42), (2.84, 0, .34), .11, .085, .9), ((1.7, 0, 2.2), (1.98, 0, 2.02), .3, .14, .9), ((2.08, .28, 2.16), (2.7, .36, 1.78), .075, .06, .9), ((2.7, .36, 1.78), (3.14, .32, 2.0), .06, .018, .9), ((-1.92, 0, 2.35), (-2.08, 0, 1.25), .075, .04, 1.1), ((-1.05, .35, 2.0), (-1.0, .45, 1.5), .5, .4, .3), ((.85, .38, 2.0), (.86, .45, 1.5), .44, .34, .1)]
    for x, m in ((.86, .1), (-.98, .3)): P += [((x, .47, 1.55), (x - .02, .47, .75), .35, .27, m), ((x - .02, .47, .75), (x, .47, .1), .27, .29, m), ((x, .47, .1), (x + .07, .47, .06), .3, .3, m)]
    def col(p, w, L):
        n = fbm(p * 3, 4) * .5 + .5; c = mix(C3("5f5a57"), C3("8a817a"), n); t = np.isin(w, [i for i, q in enumerate(L) if q[2] < .08 and q[4] == .9]); c[t] = C3("efe6d0"); c = mix(c, C3("9a7452"), st(-p[:, 2], -.7, 0) * .55); toe = (p[:, 2] < .13) * (np.sin(np.arctan2(p[:, 1] - .47 * np.sign(p[:, 1]), p[:, 0] - np.where(p[:, 0] > 0, .9, -.95)) * 7) > .45) * (p[:, 2] > .03); return mix(c, C3("d8c8ac"), toe.astype(float) * .8)
    ob = grow("elephant", P, .17, .055, 9500, col, eyes=(2.02, .47, 2.66, "6a3c18"), er=.045)
    E = [(x * 2.3, y, z) for x, y, z in [(.05, 0, .55), (-.02, .3, .78), (-.12, .68, .8), (-.24, .98, .55), (-.32, 1.08, .12), (-.3, .96, -.32), (-.22, .7, -.68), (-.12, .45, -.9), (-.04, .24, -.62), (.02, .06, -.25)]]
    ob = sheet(ob, E, (1.45, .46, 2.36), True, lambda v: mix(C3("625b57"), C3("877a72"), (fbm(v * 5, 3) * .5 + .5)) * (.8 + .2 * np.sin(v[:, 1:2] * 30 + v[:, 2:3] * 8))); tufts(ob, lambda p: (p[:, 0] < -2.0) * (p[:, 2] < 1.35), 60, .26, .014, lambda q, n: [0, 0, -1], lambda q, r: C3("1a1614"))
def lion(name, mane):
    P = [((-.7, 0, .98), (-.1, 0, .93), .25, .23, 0, (1, .82, 1)), ((-.1, 0, .93), (.5, 0, .95), .23, .3, 0, (1, .84, 1)), ((.55, 0, 1.05), (.95, 0, 1.33), .25, .2, .9), ((.98, 0, 1.4), (1.12, 0, 1.4), .185, .165, .9), ((1.12, 0, 1.345), (1.36, 0, 1.315), .115, .088, .9, (1, 1.12, .92)), ((1.14, 0, 1.25), (1.31, 0, 1.235), .07, .052, .9), ((.97, .13, 1.545), (.95, .165, 1.6), .055, .045, .9, (.6, 1, 1)), ((1.1, .1, 1.33), (1.14, .12, 1.32), .08, .06, .9), ((-.92, 0, 1.02), (-1.32, 0, .58), .042, .032, 1.1), ((-1.32, 0, .58), (-1.62, 0, .52), .032, .03, 1.1), ((-1.62, 0, .52), (-1.76, 0, .56), .03, .07, 1.1), ((.42, .17, .98), (.5, .19, .72), .17, .12, .1), ((-.68, .15, .98), (-.6, .19, .66), .2, .14, .3)] + leg4(.5, -.7, .19, .8, .072, .13)
    if mane: P += [((.66, 0, 1.12), (.92, 0, 1.36), .36, .33, .9, (1, .9, 1.08)), ((.6, 0, .86), (.74, 0, .98), .2, .24, .9), ((.86, 0, 1.56), (.98, 0, 1.6), .15, .1, .9)]
    def col(p, w, L):
        c = mix(C3("a8743c"), C3("cf9f60"), fbm(p * 6, 4) * .5 + .5); c = mix(c, C3("8f5f30"), st(p[:, 2], 1.05, 1.24) * (p[:, 0] < .6) * .7); c = mix(c, C3("ead4ac"), st(-p[:, 2], -.8, -.62) * (abs(p[:, 0]) < .62) * (p[:, 2] > .56) * .75)
        c = mix(c, C3("f0e0c0"), ((p[:, 0] > 1.2) * (p[:, 2] < 1.31)).astype(float) * .85); m0 = (p[:, 0] > 1.24) * (abs(p[:, 2] - 1.268 - .012 * np.cos(p[:, 1] * 40)) < .012); c = mix(c, C3("3a2018"), m0 * .85); e = (abs(p[:, 0] - 1.2) < .05) * (abs(p[:, 1]) > .07) * (abs(p[:, 2] - 1.43) < .05); c = mix(c, C3("4a3020"), e * .6); c = mix(c, C3("8a5a30"), (p[:, 0] > 1.14) * (abs(p[:, 1]) < .03) * (p[:, 2] > 1.42) * .4)
        if mane: i = [j for j, q in enumerate(L) if q[2] in (.36, .2, .15) and q[4] == .9]; D = np.stack([cap(p, *L[j][:4], L[j][5]) for j in i]).min(0); m = st(-D, -.13, -.04) * st(-p[:, 0], -1.1, -1.03); n = ridge(np.c_[p[:, 0] * 5, p[:, 1] * 16, p[:, 2] * 5], 3) * .5 + .5; c = mix(c, mix(C3("3a1e0e"), C3("9a5c26"), n), m); c = mix(c, C3("c48a48"), m * st(p[:, 0], .9, 1.08) * .55)
        t = np.isin(w, [j for j, q in enumerate(L) if q[3] == .07 and q[4] == 1.1]); c[t] = C3("3a2010"); return c
    ob = grow(name, P, .11, .025, 8000 if mane else 7000, col, eyes=(1.215, .1, 1.45, "d89a30"), er=.026, nose=(1.45, 0, 1.36, .042))
    if mane: ob = tufts(ob, lambda p: (p[:, 0] > .42) * (p[:, 0] < 1.09) * (p[:, 2] > .78 + .25 * (p[:, 0] > .9)) * (np.linalg.norm((p - [1.0, 0, 1.4]) * [.8, 1, 1], axis=1) > .185), 1400, .21, .016, lambda q, n: n * .7 + [-.55, 0, -.55 if q[2] < 1.4 else .1], lambda q, r: C3("3a1d0c") * (1 - st(np.array([q[0]]), .85, 1.08)[0]) * (.8 + r * .8) + C3("b87a38") * st(np.array([q[0]]), .85, 1.08)[0] * (.7 + r * .5))
    ob = tufts(ob, lambda p: p[:, 0] < -1.62, 70, .15, .016, lambda q, n: n * .5 + [-1, 0, -.4], lambda q, r: C3("2a160a"))
    tufts(ob, lambda p: (p[:, 0] > 1.27) * (p[:, 0] < 1.36) * (abs(p[:, 1]) > .06) * (abs(p[:, 2] - 1.31) < .03), 26, .17, .0035, lambda q, n: [.1, np.sign(q[1]), -.15], lambda q, r: C3("f4efe6"))
def zebra():
    P = [((-.7, 0, 1.25), (.55, 0, 1.3), .36, .36, 0, (1, .85, 1)), ((.6, 0, 1.4), (1.05, 0, 1.95), .25, .16, .9), ((1.05, 0, 2.0), (1.5, 0, 1.72), .17, .1, .9), ((.98, .07, 2.12), (.95, .09, 2.3), .05, .03, .9), ((.55, 0, 1.62), (.98, 0, 2.18), .06, .06, .9), ((-1.02, 0, 1.4), (-1.15, 0, .7), .05, .07, 1.1)] + leg4(.5, -.68, .19, 1.15, .078, .03) + [((.4, .12, 1.25), (.48, .17, 1.0), .2, .14, .1), ((-.68, .1, 1.3), (-.62, .17, 1.02), .24, .17, .3)]
    def col(p, w, L): s = p[:, 0] * 15 + p[:, 2] * 4 * np.sign(.2 - p[:, 0]) + fbm(p * 2.5, 2) * 2; leg = p[:, 2] < .95; s = np.where(leg, p[:, 2] * 26, s); t = st(np.sin(s), -.12, .12); c = mix(C3("14110f"), C3("f1ece2"), t); c[p[:, 0] > 1.42] = C3("1c1614"); return c
    ob = grow("zebra", P, .14, .03, 8000, col, eyes=(1.2, .15, 1.98), er=.032); ob = tufts(ob, lambda p: (abs(p[:, 1]) < .05) * (p[:, 0] > .5) * (p[:, 0] < 1.02) * (p[:, 2] > 1.5 + (p[:, 0] - .5) * 1.1), 300, .15, .014, lambda q, n: n * [1, .2, 1] + [-.3, 0, .8], lambda q, r: C3("2a2420")); tufts(ob, lambda p: (p[:, 0] < -1.05) * (p[:, 2] < .95), 90, .25, .014, lambda q, n: [0, 0, -1], lambda q, r: C3("14110f"))
def deer():
    P = [((-.6, 0, 1.1), (.5, 0, 1.15), .28, .29, 0, (1, .85, 1)), ((.52, 0, 1.25), (.85, 0, 1.75), .2, .12, .9), ((.85, 0, 1.8), (1.2, 0, 1.68), .12, .07, .9), ((.8, .1, 1.9), (.74, .22, 1.96), .045, .025, .9), ((.82, .06, 1.92), (.66, .28, 2.35), .028, .022, .9), ((.66, .28, 2.35), (.84, .42, 2.72), .022, .014, .9), ((.72, .2, 2.18), (.95, .26, 2.4), .02, .012, .9), ((.68, .3, 2.42), (.5, .42, 2.66), .02, .012, .9), ((-.86, 0, 1.2), (-.98, 0, 1.05), .07, .05, 1.1)] + leg4(.45, -.58, .16, 1.0, .056, .02) + [((.36, .1, 1.1), (.44, .14, .9), .16, .11, .1), ((-.58, .08, 1.12), (-.52, .14, .9), .2, .13, .3)]
    ob = grow("deer", P, .13, .028, 4500, eyes=(.95, .12, 1.84), er=.026, nose=(1.27, 0, 1.68, .035), color=lambda p, w, L: mix(mix(C3("7a4a28"), C3("a06a3c"), fbm(p * 5, 3) * .5 + .5), C3("e6d6bc"), st(-p[:, 2], -1.0, -.86) * (abs(p[:, 0]) < .55) * (p[:, 2] > .8)) * np.where(p[:, 2:3] < .07, .12, 1) * np.where((p[:, 2:3] > 1.95) * (abs(p[:, 1:2]) > .05), .62, 1)); ob = tufts(ob, lambda p: (p[:, 0] > .45) * (p[:, 0] < .85) * (p[:, 2] > 1.05) * (p[:, 2] < 1.6), 380, .1, .012, lambda q, n: n * .5 + [-.1, 0, -1], lambda q, r: C3("5a3820") * (.8 + r * .6)); tufts(ob, lambda p: (p[:, 0] < -.88) * (p[:, 2] > .95), 80, .1, .012, lambda q, n: n + [0, 0, -.6], lambda q, r: C3("f0e8dc"))
def camel():
    P = [((-.8, 0, 1.6), (.7, 0, 1.6), .44, .44, 0, (1, .8, 1)), ((-.05, 0, 1.95), (-.05, 0, 2.35), .42, .16, 0, (1, .7, 1)), ((.85, 0, 1.6), (1.4, 0, 1.55), .27, .19, .9), ((1.4, 0, 1.55), (1.75, 0, 2.35), .18, .14, .9), ((1.75, 0, 2.4), (2.2, 0, 2.28), .15, .1, .9), ((1.7, .08, 2.52), (1.66, .1, 2.62), .04, .03, .9), ((-1.2, 0, 1.7), (-1.32, 0, 1.0), .05, .05, 1.1)] + leg4(.62, -.78, .24, 1.45, .092, .1)
    ob = grow("camel", P, .2, .038, 4500, eyes=(1.88, .16, 2.46), er=.034, nose=(2.3, 0, 2.3, .04), color=lambda p, w, L: mix(C3("b58a5a"), C3("d6b07c"), fbm(p * 4, 4) * .5 + .5)); ob = tufts(ob, lambda p: (p[:, 2] > 2.3) * (abs(p[:, 0] + .05) < .35), 520, .11, .011, lambda q, n: n * .25 + [-.3, 0, -.6], lambda q, r: C3("8a5c30") * (.8 + r * .5)); ob = tufts(ob, lambda p: (p[:, 0] > .95) * (p[:, 0] < 1.55) * (p[:, 2] < 1.62) * (p[:, 2] > 1.2), 320, .2, .014, lambda q, n: [0, 0, -1], lambda q, r: C3("8a5c30") * (.8 + r * .5)); tufts(ob, lambda p: (p[:, 0] < -1.25) * (p[:, 2] < 1.15), 60, .2, .014, lambda q, n: [0, 0, -1], lambda q, r: C3("4a2e18"))
def bear():
    P = [((-.7, 0, .95), (.5, 0, 1.0), .48, .42, 0, (1, .9, 1)), ((.65, 0, 1.1), (1.05, 0, 1.25), .3, .25, .9), ((1.1, 0, 1.28), (1.45, 0, 1.18), .2, .11, .9), ((1.0, .17, 1.46), (.98, .2, 1.53), .07, .06, .9), ((-1.15, 0, 1.0), (-1.25, 0, .92), .08, .06, 0)] + leg4(.48, -.68, .28, .78, .135, .15) + [((.35, .18, .95), (.46, .27, .7), .26, .19, .1), ((-.6, .16, .95), (-.6, .27, .68), .3, .21, .3)]
    def col(p, w, L): c = mix(C3("d9d2c0"), C3("f6f2e8"), fbm(p * 4, 3) * .5 + .5); c[p[:, 0] > 1.5] = C3("1a1614"); return c
    ob = grow("bear", P, .17, .034, 6000, col, eyes=(1.27, .13, 1.36), er=.028, nose=(1.56, 0, 1.2, .055)); ob = tufts(ob, lambda p: (p[:, 2] < .62) * (p[:, 2] > .42) * (abs(p[:, 0]) < .8), 420, .1, .009, lambda q, n: n * .2 + [-.15, 0, -1], lambda q, r: C3("e6dfcc") * (.85 + r * .2)); tufts(ob, lambda p: (p[:, 2] < .06) * (p[:, 0] % 1 > .0), 40, .07, .011, lambda q, n: [1, 0, -.1], lambda q, r: C3("1c1816"))
def penguin():
    P = [((0, 0, .28), (0, 0, .75), .2, .17, 0), ((.02, 0, .82), (.03, 0, .98), .13, .115, .9), ((.12, 0, .98), (.27, 0, .95), .045, .015, .9), ((-.02, .17, .74), (-.06, .28, .36), .06, .035, 1.3, (1, .5, 1)), ((.02, .08, .06), (.14, .1, .03), .06, .05, .1)]
    def col(p, w, L): c = np.tile(C3("15181e"), (len(p), 1)); b = (p[:, 0] > .05) * (p[:, 2] < .8) * (abs(p[:, 1]) < .15); c = mix(c, C3("f6f4ee"), b.astype(float)); y = (p[:, 2] > .76) * (p[:, 2] < .92) * (abs(p[:, 1]) > .06) * (p[:, 0] > -.05); c = mix(c, C3("f0b840"), y * .8); c[(p[:, 2] < .09) | (p[:, 0] > .17)] = C3("d8783a"); return c
    grow("penguin", P, .07, .016, 2200, col, eyes=(.1, .1, 1.01), er=.015)
def bird():
    P = [((-.3, 0, 0), (.2, 0, .02), .09, .11, 0), ((.22, 0, .04), (.36, 0, .06), .075, .06, 0), ((.36, 0, .05), (.48, 0, .03), .03, .008, 0), ((-.32, 0, 0), (-.56, 0, 0), .07, .05, 0, (1, 1.4, .3)), ((.08, .06, .03), (.02, .55, .06), .15, .12, 1.3, (1, 1, .14)), ((.02, .55, .06), (-.14, 1.15, .02), .12, .03, 1.3, (1, 1, .14))]
    def col(p, w, L): t = st(abs(p[:, 1]), .75, .95); return mix(mix(C3("b9c0c6"), C3("f4f4f0"), st(-p[:, 2], -.03, .0)), C3("202428"), t)
    grow("bird", P, .06, .02, 900, col)
def dolphin():
    P = [((-.9, 0, 0), (.6, 0, .05), .16, .3, 0), ((.6, 0, .05), (1.05, 0, .02), .29, .16, 0), ((1.05, 0, 0), (1.4, 0, -.04), .1, .045, 0), ((-.05, 0, .28), (-.28, 0, .58), .13, .03, 0, (1, .35, 1)), ((.45, .2, -.1), (.2, .55, -.3), .11, .03, 0, (1, 1, .35)), ((-.9, 0, 0), (-1.35, 0, .02), .15, .06, 1.1), ((-1.35, .02, .02), (-1.6, .36, .04), .09, .03, 1.1, (1, 1, .3))]
    grow("dolphin", P, .14, .035, 1500, lambda p, w, L: mix(C3("4d6272"), C3("dfe6e8"), st(-p[:, 2], .02, .14)))
reset(); giraffe(); elephant(); lion("lion", True); lion("lioness", False); zebra(); deer(); camel(); bear(); penguin(); bird(); dolphin()
bpy.ops.object.select_all(action="DESELECT")
for o in OUT: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=sys.argv[1], use_selection=True, export_format="GLB", export_yup=True, export_texcoords=True, export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_animations=False)
