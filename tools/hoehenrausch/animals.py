"""Animals for the landscapes, grown out of soft blobs (distance fields), with fur pattern per corner and a movement map in the UVs:
u = which part moves (0 still, .1 .3 .5 .7 legs, .9 head/neck, 1.1 tail, 1.3 1.5 wings), v = how much. Look along +x, feet on z = 0. usage: python animals.py <out.glb>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from skimage.measure import marching_cubes
def cap(p, a, b, ra, rb, sq=(1, 1, 1)):
    a, b, q = np.array(a, float), np.array(b, float), np.array(sq, float); P, A, B = p / q, a / q, b / q; ab = B - A; t = np.clip(((P - A) @ ab) / (ab @ ab + 1e-9), 0, 1); return (np.linalg.norm(P - A - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)) * q.min()
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def grow(name, parts, k, step, tris_n, color, mirror=True):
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
    c = np.clip(color(p, w, L), 0, 1); at = ob.data.color_attributes.new("Color", "FLOAT_COLOR", "POINT"); at.data.foreach_set("color", np.c_[c, np.ones(len(p))].ravel()); ob.data.color_attributes.active_color = at
    uv = ob.data.uv_layers.new(name="UVMap"); vi = np.empty(len(ob.data.loops), int); ob.data.loops.foreach_get("vertex_index", vi); uv.data.foreach_set("uv", np.c_[u[vi], amt[vi]].ravel()); ob.data.shade_smooth(); OUT.append(ob); print(name, tris(ob), np.round(np.ptp(p, 0), 1)); return ob
def cells(p, n, seed):
    r = Rng(seed); lo, hi = p.min(0), p.max(0); c = lo + r.random((n, 3)) * (hi - lo); d = np.sort(np.linalg.norm(p[:, None] - c[None], axis=2), 1); return d[:, 1] - d[:, 0]
C3 = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]) ** 2.2
mix = lambda a, b, t: a * (1 - t[:, None]) + b * t[:, None]
st = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
def leg4(xf, xb, y, zt, r, foot=.0, knee=.5): return [((xf, y, zt), (xf + .03, y, zt * knee), r * 1.25, r * .72, .1), ((xf + .03, y, zt * knee), (xf, y, .06), r * .68, r * .55, .1), ((xb, y, zt), (xb - .1, y, zt * knee), r * 1.6, r * .75, .3), ((xb - .1, y, zt * knee), (xb, y, .06), r * .68, r * .55, .3)] + ([((xf, y, .06), (xf + foot, y, .05), r * .6, r * .5, .1), ((xb, y, .06), (xb + foot, y, .05), r * .6, r * .5, .3)] if foot else [])
def giraffe():
    P = [((-.9, 0, 2.5), (.75, 0, 2.95), .52, .56, 0), ((.7, 0, 3.0), (1.35, 0, 4.0), .42, .26, .9), ((1.35, 0, 4.0), (1.95, 0, 5.35), .25, .17, .9), ((1.95, 0, 5.4), (2.5, 0, 5.2), .19, .11, .9), ((1.86, .1, 5.5), (1.82, .12, 5.78), .035, .05, .9), ((1.86, .16, 5.45), (1.74, .4, 5.52), .05, .03, .9), ((-1.35, 0, 2.6), (-1.5, 0, 1.6), .05, .06, 1.1)] + leg4(.62, -.85, .27, 2.5, .17, .06)
    def col(p, w, L): e = cells(p * [1, 1.3, 1], 260, 4); t = st(e, .03, .07); c = mix(C3("e8cf9c"), C3("9a5a24"), t); return mix(c, C3("e9d8b4"), st(-p[:, 2], -1.1, -.5))
    grow("giraffe", P, .3, .052, 7000, col)
def elephant():
    P = [((-1.0, 0, 2.05), (.9, 0, 2.2), .98, .95, 0, (1, .92, 1)), ((1.5, 0, 2.55), (1.9, 0, 2.55), .62, .5, .9), ((2.2, 0, 2.3), (2.55, 0, 1.5), .3, .19, .9), ((2.55, 0, 1.5), (2.5, 0, .7), .19, .12, .9), ((2.5, 0, .7), (2.72, 0, .45), .12, .09, .9), ((1.42, .62, 2.75), (1.12, 1.32, 2.15), .62, .42, .9, (1, .16, 1)), ((2.15, .28, 2.1), (2.75, .34, 1.75), .07, .055, .9), ((2.75, .34, 1.75), (3.1, .32, 1.95), .055, .02, .9), ((-1.95, 0, 2.3), (-2.1, 0, 1.2), .07, .05, 1.1)] + leg4(.85, -.95, .5, 1.6, .3)
    def col(p, w, L): n = fbm(p * 3, 4) * .5 + .5; c = mix(C3("6a6460"), C3("8f867e"), n); t = np.isin(w, [i for i, q in enumerate(L) if q[2] < .08 and q[4] == .9]); c[t] = C3("efe6d0"); return mix(c, C3("a07a58"), st(-p[:, 2], -.7, 0) * .6)
    grow("elephant", P, .2, .075, 5200, col)
def lion(name, mane):
    P = [((-.75, 0, .92), (.55, 0, .98), .29, .33, 0, (1, .85, 1)), ((.6, 0, 1.05), (.98, 0, 1.3), .27, .24, .9), ((1.0, 0, 1.36), (1.2, 0, 1.36), .22, .19, .9), ((1.2, 0, 1.32), (1.46, 0, 1.27), .13, .1, .9), ((1.0, .15, 1.52), (.98, .19, 1.6), .06, .045, .9), ((-1.0, 0, .98), (-1.5, 0, .62), .045, .035, 1.1), ((-1.5, 0, .62), (-1.72, 0, .7), .035, .075, 1.1)] + leg4(.5, -.72, .2, .82, .1, .12)
    if mane: P += [((.72, 0, 1.12), (.95, 0, 1.38), .42, .39, .9)]
    def col(p, w, L):
        c = mix(C3("b98246"), C3("d9ab6c"), fbm(p * 5, 3) * .5 + .5); c = mix(c, C3("ecd5ac"), st(-p[:, 2], -.75, -.5) * (abs(p[:, 0]) < .8) * .7)
        if mane: d = np.linalg.norm((p - [.84, 0, 1.22]) * [1, 1, 1], axis=1); m = (d < .56) * (p[:, 0] < 1.14); c = mix(c, mix(C3("5a3216"), C3("8a5222"), ridge(p * 9, 2) * .5 + .5), m.astype(float))
        t = np.isin(w, [i for i, q in enumerate(L) if q[3] == .075]); c[t] = C3("4a2c16"); return c
    ob = grow(name, P, .14, .035, 3000, col)
def zebra():
    P = [((-.7, 0, 1.25), (.55, 0, 1.3), .36, .36, 0, (1, .85, 1)), ((.6, 0, 1.4), (1.05, 0, 1.95), .25, .16, .9), ((1.05, 0, 2.0), (1.5, 0, 1.72), .17, .1, .9), ((.98, .07, 2.12), (.95, .09, 2.3), .05, .03, .9), ((.55, 0, 1.62), (.98, 0, 2.18), .06, .06, .9), ((-1.02, 0, 1.4), (-1.15, 0, .7), .05, .07, 1.1)] + leg4(.5, -.68, .19, 1.15, .1, .03)
    def col(p, w, L): s = p[:, 0] * 15 + p[:, 2] * 4 * np.sign(.2 - p[:, 0]) + fbm(p * 2.5, 2) * 2; leg = p[:, 2] < .95; s = np.where(leg, p[:, 2] * 26, s); t = st(np.sin(s), -.12, .12); c = mix(C3("14110f"), C3("f1ece2"), t); c[p[:, 0] > 1.42] = C3("1c1614"); return c
    grow("zebra", P, .16, .032, 7500, col)
def deer():
    P = [((-.6, 0, 1.1), (.5, 0, 1.15), .28, .29, 0, (1, .85, 1)), ((.52, 0, 1.25), (.85, 0, 1.75), .2, .12, .9), ((.85, 0, 1.8), (1.2, 0, 1.68), .12, .07, .9), ((.8, .1, 1.9), (.74, .22, 1.96), .045, .025, .9), ((.82, .06, 1.92), (.66, .28, 2.35), .028, .022, .9), ((.66, .28, 2.35), (.84, .42, 2.72), .022, .014, .9), ((.72, .2, 2.18), (.95, .26, 2.4), .02, .012, .9), ((.68, .3, 2.42), (.5, .42, 2.66), .02, .012, .9), ((-.86, 0, 1.2), (-.98, 0, 1.05), .07, .05, 1.1)] + leg4(.45, -.58, .16, 1.0, .075, .02)
    grow("deer", P, .13, .03, 3000, lambda p, w, L: mix(mix(C3("7a4a28"), C3("a06a3c"), fbm(p * 5, 3) * .5 + .5), C3("e6d6bc"), st(-p[:, 2], -1.0, -.86) * (abs(p[:, 0]) < .55)))
def camel():
    P = [((-.8, 0, 1.6), (.7, 0, 1.6), .44, .44, 0, (1, .8, 1)), ((-.05, 0, 1.95), (-.05, 0, 2.35), .42, .16, 0, (1, .7, 1)), ((.85, 0, 1.6), (1.4, 0, 1.55), .27, .19, .9), ((1.4, 0, 1.55), (1.75, 0, 2.35), .18, .14, .9), ((1.75, 0, 2.4), (2.2, 0, 2.28), .15, .1, .9), ((1.7, .08, 2.52), (1.66, .1, 2.62), .04, .03, .9), ((-1.2, 0, 1.7), (-1.32, 0, 1.0), .05, .05, 1.1)] + leg4(.62, -.78, .24, 1.45, .12, .06)
    grow("camel", P, .2, .042, 3000, lambda p, w, L: mix(C3("b58a5a"), C3("d6b07c"), fbm(p * 4, 4) * .5 + .5))
def bear():
    P = [((-.7, 0, .95), (.5, 0, 1.0), .48, .42, 0, (1, .9, 1)), ((.65, 0, 1.1), (1.05, 0, 1.25), .3, .25, .9), ((1.1, 0, 1.28), (1.45, 0, 1.18), .2, .11, .9), ((1.0, .17, 1.46), (.98, .2, 1.53), .07, .06, .9), ((-1.15, 0, 1.0), (-1.25, 0, .92), .08, .06, 0)] + leg4(.48, -.68, .28, .78, .17, .13)
    def col(p, w, L): c = mix(C3("d9d2c0"), C3("f6f2e8"), fbm(p * 4, 3) * .5 + .5); c[p[:, 0] > 1.5] = C3("1a1614"); return c
    grow("bear", P, .2, .04, 2800, col)
def penguin():
    P = [((0, 0, .28), (0, 0, .75), .2, .17, 0), ((.02, 0, .82), (.03, 0, .98), .13, .115, .9), ((.12, 0, .98), (.27, 0, .95), .045, .015, .9), ((-.02, .17, .74), (-.06, .28, .36), .06, .035, 1.3, (1, .5, 1)), ((.02, .08, .06), (.14, .1, .03), .06, .05, .1)]
    def col(p, w, L): c = np.tile(C3("15181e"), (len(p), 1)); b = (p[:, 0] > .05) * (p[:, 2] < .8) * (abs(p[:, 1]) < .15); c = mix(c, C3("f6f4ee"), b.astype(float)); y = (p[:, 2] > .76) * (p[:, 2] < .92) * (abs(p[:, 1]) > .06) * (p[:, 0] > -.05); c = mix(c, C3("f0b840"), y * .8); c[(p[:, 2] < .09) | (p[:, 0] > .17)] = C3("d8783a"); return c
    grow("penguin", P, .07, .018, 1500, col)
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
