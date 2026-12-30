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
def leg4(xf, xb, y, zt, r, foot=.0, knee=.5): return [((xf, y, zt), (xf + .03, y, zt * knee), r * 1.25, r * .72, .1), ((xf + .03, y, zt * knee), (xf, y, .06), r * .68, r * .55, .1), ((xb, y, zt), (xb - .1, y, zt * knee), r * 1.6, r * .75, .3), ((xb - .1, y, zt * knee), (xb, y, .06), r * .68, r * .55, .3)] + ([((xf, y, .06), (xf + foot, y, .05), r * .6, r * .5, .1), ((xb, y, .06), (xb + foot, y, .05), r * .6, r * .5, .3)] if foot else [])
def giraffe():
    P = [((-.9, 0, 2.5), (.75, 0, 2.95), .52, .56, 0), ((.7, 0, 3.0), (1.35, 0, 4.0), .42, .26, .9), ((1.35, 0, 4.0), (1.95, 0, 5.35), .25, .17, .9), ((1.95, 0, 5.4), (2.5, 0, 5.2), .19, .11, .9), ((1.86, .1, 5.5), (1.82, .12, 5.78), .035, .05, .9), ((1.86, .16, 5.45), (1.74, .4, 5.52), .05, .03, .9), ((-1.35, 0, 2.6), (-1.5, 0, 1.6), .05, .06, 1.1)] + leg4(.62, -.85, .27, 2.5, .17, .06)
    def col(p, w, L): e = cells(p * [1, 1.3, 1], 260, 4); t = st(e, .03, .07); c = mix(C3("e8cf9c"), C3("9a5a24"), t); return mix(c, C3("e9d8b4"), st(-p[:, 2], -1.1, -.5))
    grow("giraffe", P, .3, .046, 9000, col, eyes=(2.08, .2, 5.48), er=.045)
def elephant():
    P = [((-1.0, 0, 2.05), (.9, 0, 2.2), .98, .95, 0, (1, .92, 1)), ((1.5, 0, 2.55), (1.9, 0, 2.55), .62, .5, .9), ((2.2, 0, 2.3), (2.55, 0, 1.5), .3, .19, .9), ((2.55, 0, 1.5), (2.5, 0, .7), .19, .12, .9), ((2.5, 0, .7), (2.72, 0, .45), .12, .09, .9), ((1.42, .62, 2.75), (1.12, 1.32, 2.15), .62, .42, .9, (1, .16, 1)), ((2.15, .28, 2.1), (2.75, .34, 1.75), .07, .055, .9), ((2.75, .34, 1.75), (3.1, .32, 1.95), .055, .02, .9), ((-1.95, 0, 2.3), (-2.1, 0, 1.2), .07, .05, 1.1)] + leg4(.85, -.95, .5, 1.6, .3)
    def col(p, w, L): n = fbm(p * 3, 4) * .5 + .5; c = mix(C3("6a6460"), C3("8f867e"), n); t = np.isin(w, [i for i, q in enumerate(L) if q[2] < .08 and q[4] == .9]); c[t] = C3("efe6d0"); return mix(c, C3("a07a58"), st(-p[:, 2], -.7, 0) * .6)
    grow("elephant", P, .2, .06, 8000, col, eyes=(2.05, .5, 2.68), er=.05)
def lion(name, mane):
    P = [((-.7, 0, .98), (-.1, 0, .93), .25, .23, 0, (1, .82, 1)), ((-.1, 0, .93), (.5, 0, .95), .23, .3, 0, (1, .84, 1)), ((.55, 0, 1.05), (.95, 0, 1.33), .25, .2, .9), ((.98, 0, 1.4), (1.12, 0, 1.4), .185, .165, .9), ((1.12, 0, 1.345), (1.36, 0, 1.315), .115, .088, .9, (1, 1.12, .92)), ((1.14, 0, 1.25), (1.31, 0, 1.235), .07, .052, .9), ((.97, .13, 1.545), (.95, .165, 1.6), .055, .045, .9, (.6, 1, 1)), ((1.1, .1, 1.33), (1.14, .12, 1.32), .08, .06, .9), ((-.92, 0, 1.02), (-1.32, 0, .58), .042, .032, 1.1), ((-1.32, 0, .58), (-1.62, 0, .52), .032, .03, 1.1), ((-1.62, 0, .52), (-1.76, 0, .56), .03, .07, 1.1), ((.42, .17, .98), (.5, .19, .72), .17, .12, .1), ((-.68, .15, .98), (-.6, .19, .66), .2, .14, .3)] + leg4(.5, -.7, .19, .8, .088, .13)
    if mane: P += [((.66, 0, 1.12), (.92, 0, 1.36), .36, .33, .9, (1, .9, 1.08)), ((.6, 0, .86), (.74, 0, .98), .2, .24, .9), ((.86, 0, 1.56), (.98, 0, 1.6), .15, .1, .9)]
    def col(p, w, L):
        c = mix(C3("a8743c"), C3("cf9f60"), fbm(p * 6, 4) * .5 + .5); c = mix(c, C3("8f5f30"), st(p[:, 2], 1.05, 1.24) * (p[:, 0] < .6) * .7); c = mix(c, C3("ead4ac"), st(-p[:, 2], -.8, -.62) * (abs(p[:, 0]) < .62) * .8)
        c = mix(c, C3("f0e0c0"), ((p[:, 0] > 1.2) * (p[:, 2] < 1.31)).astype(float) * .85); m0 = (p[:, 0] > 1.24) * (abs(p[:, 2] - 1.268 - .012 * np.cos(p[:, 1] * 40)) < .012); c = mix(c, C3("3a2018"), m0 * .85); e = (abs(p[:, 0] - 1.2) < .05) * (abs(p[:, 1]) > .07) * (abs(p[:, 2] - 1.43) < .05); c = mix(c, C3("4a3020"), e * .6); c = mix(c, C3("8a5a30"), (p[:, 0] > 1.14) * (abs(p[:, 1]) < .03) * (p[:, 2] > 1.42) * .4)
        if mane: i = [j for j, q in enumerate(L) if q[2] in (.36, .2, .15) and q[4] == .9]; D = np.stack([cap(p, *L[j][:4], L[j][5]) for j in i]).min(0); m = st(-D, -.13, -.04) * st(-p[:, 0], -1.1, -1.03); n = ridge(np.c_[p[:, 0] * 5, p[:, 1] * 16, p[:, 2] * 5], 3) * .5 + .5; c = mix(c, mix(C3("3a1e0e"), C3("9a5c26"), n), m); c = mix(c, C3("c48a48"), m * st(p[:, 0], .9, 1.08) * .55)
        t = np.isin(w, [j for j, q in enumerate(L) if q[3] == .07 and q[4] == 1.1]); c[t] = C3("3a2010"); return c
    grow(name, P, .13, .026, 8000 if mane else 6500, col, eyes=(1.215, .1, 1.45, "d89a30"), er=.026, nose=(1.45, 0, 1.36, .042))
def zebra():
    P = [((-.7, 0, 1.25), (.55, 0, 1.3), .36, .36, 0, (1, .85, 1)), ((.6, 0, 1.4), (1.05, 0, 1.95), .25, .16, .9), ((1.05, 0, 2.0), (1.5, 0, 1.72), .17, .1, .9), ((.98, .07, 2.12), (.95, .09, 2.3), .05, .03, .9), ((.55, 0, 1.62), (.98, 0, 2.18), .06, .06, .9), ((-1.02, 0, 1.4), (-1.15, 0, .7), .05, .07, 1.1)] + leg4(.5, -.68, .19, 1.15, .1, .03)
    def col(p, w, L): s = p[:, 0] * 15 + p[:, 2] * 4 * np.sign(.2 - p[:, 0]) + fbm(p * 2.5, 2) * 2; leg = p[:, 2] < .95; s = np.where(leg, p[:, 2] * 26, s); t = st(np.sin(s), -.12, .12); c = mix(C3("14110f"), C3("f1ece2"), t); c[p[:, 0] > 1.42] = C3("1c1614"); return c
    grow("zebra", P, .16, .032, 7500, col, eyes=(1.2, .15, 1.98), er=.032)
def deer():
    P = [((-.6, 0, 1.1), (.5, 0, 1.15), .28, .29, 0, (1, .85, 1)), ((.52, 0, 1.25), (.85, 0, 1.75), .2, .12, .9), ((.85, 0, 1.8), (1.2, 0, 1.68), .12, .07, .9), ((.8, .1, 1.9), (.74, .22, 1.96), .045, .025, .9), ((.82, .06, 1.92), (.66, .28, 2.35), .028, .022, .9), ((.66, .28, 2.35), (.84, .42, 2.72), .022, .014, .9), ((.72, .2, 2.18), (.95, .26, 2.4), .02, .012, .9), ((.68, .3, 2.42), (.5, .42, 2.66), .02, .012, .9), ((-.86, 0, 1.2), (-.98, 0, 1.05), .07, .05, 1.1)] + leg4(.45, -.58, .16, 1.0, .075, .02)
    grow("deer", P, .13, .028, 4500, eyes=(.95, .12, 1.84), er=.026, nose=(1.27, 0, 1.68, .035), color=lambda p, w, L: mix(mix(C3("7a4a28"), C3("a06a3c"), fbm(p * 5, 3) * .5 + .5), C3("e6d6bc"), st(-p[:, 2], -1.0, -.86) * (abs(p[:, 0]) < .55)))
def camel():
    P = [((-.8, 0, 1.6), (.7, 0, 1.6), .44, .44, 0, (1, .8, 1)), ((-.05, 0, 1.95), (-.05, 0, 2.35), .42, .16, 0, (1, .7, 1)), ((.85, 0, 1.6), (1.4, 0, 1.55), .27, .19, .9), ((1.4, 0, 1.55), (1.75, 0, 2.35), .18, .14, .9), ((1.75, 0, 2.4), (2.2, 0, 2.28), .15, .1, .9), ((1.7, .08, 2.52), (1.66, .1, 2.62), .04, .03, .9), ((-1.2, 0, 1.7), (-1.32, 0, 1.0), .05, .05, 1.1)] + leg4(.62, -.78, .24, 1.45, .12, .06)
    grow("camel", P, .2, .038, 4500, eyes=(1.88, .16, 2.46), er=.034, nose=(2.3, 0, 2.3, .04), color=lambda p, w, L: mix(C3("b58a5a"), C3("d6b07c"), fbm(p * 4, 4) * .5 + .5))
def bear():
    P = [((-.7, 0, .95), (.5, 0, 1.0), .48, .42, 0, (1, .9, 1)), ((.65, 0, 1.1), (1.05, 0, 1.25), .3, .25, .9), ((1.1, 0, 1.28), (1.45, 0, 1.18), .2, .11, .9), ((1.0, .17, 1.46), (.98, .2, 1.53), .07, .06, .9), ((-1.15, 0, 1.0), (-1.25, 0, .92), .08, .06, 0)] + leg4(.48, -.68, .28, .78, .17, .13)
    def col(p, w, L): c = mix(C3("d9d2c0"), C3("f6f2e8"), fbm(p * 4, 3) * .5 + .5); c[p[:, 0] > 1.5] = C3("1a1614"); return c
    grow("bear", P, .2, .036, 4500, col, eyes=(1.27, .13, 1.36), er=.028, nose=(1.56, 0, 1.2, .055))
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
