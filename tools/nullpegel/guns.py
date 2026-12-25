"""Weapons, buoys and the resonator: own designs, modelled here and baked to one atlas each (Cycles: worn edges, dirt, rounded normals).
python3 guns.py <Poly Haven cache> <out> [name …]   — needs bpy, numpy, Pillow. Units metres, f = forward, y = up, origin = middle of the closed right hand."""
import os, sys, math, time
import numpy as np, bpy, bmesh
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb import Glb, weld
import more, knives
C, OUT, WHAT = sys.argv[1], sys.argv[2], sys.argv[3:]; S = 1024
# name: colour (linear), roughness, metal, colour of worn edges, how worn, takes paint, noise kind
MATS = {
    "steel": ((.030, .031, .034), .36, 1, (.30, .29, .28), .9, 0, "scratch"), "gun": ((.050, .052, .056), .48, .75, (.36, .35, .33), .8, 1, "scratch"), "bright": ((.36, .35, .33), .30, 1, (.6, .59, .56), .5, 0, "scratch"),
    "poly": ((.022, .023, .025), .62, 0, (.075, .075, .075), .5, 0, "grain"), "body": ((.030, .032, .035), .58, 0, (.09, .09, .09), .6, 1, "grain"), "petrol": ((.014, .046, .053), .55, .1, (.20, .20, .19), .8, 1, "grain"), "olive": ((.070, .072, .040), .60, .1, (.22, .21, .18), .8, 1, "grain"), "sand": ((.26, .19, .11), .62, .05, (.30, .28, .24), .8, 1, "grain"),
    "rust": ((.24, .035, .018), .50, .2, (.30, .28, .26), .9, 1, "scratch"), "wood": ((.19, .068, .022), .42, 0, (.34, .17, .075), .7, 1, "wood"), "pale": ((.36, .20, .09), .55, 0, (.45, .30, .17), .6, 1, "wood"), "rubber": ((.013, .013, .013), .85, 0, (.03, .03, .03), .3, 0, "grain"),
    "brass": ((.55, .32, .10), .30, 1, (.8, .6, .3), .5, 0, "scratch"), "copper": ((.50, .19, .09), .32, 1, (.75, .4, .25), .5, 0, "scratch"), "hole": ((.004, .004, .004), .9, 0, (.004, .004, .004), 0, 0, "grain"), "lens": ((.012, .020, .045), .06, .3, (.02, .03, .06), 0, 0, "flat"), "red": ((.42, .02, .012), .4, 0, (.5, .2, .15), .4, 0, "grain"), "yellow": ((.62, .36, .03), .5, .1, (.45, .40, .30), .8, 0, "grain"), "white": ((.55, .54, .50), .5, .1, (.40, .38, .34), .8, 0, "grain"), "glass": ((.10, .16, .05), .08, .1, (.2, .3, .1), 0, 0, "flat"), "glow": ((.25, .9, 1.0), .3, 0, (.3, 1, 1), 0, 0, "flat"), "cloth": ((.20, .15, .085), .95, 0, (.3, .25, .18), .3, 0, "grain"),
}
def rounded(pts, n=4):
    """[(f, y[, corner radius]) …] → outline with round corners"""
    out = []; k = len(pts)
    for i, p in enumerate(pts):
        r = p[2] if len(p) > 2 else 0; P = np.array(p[:2], float)
        if r <= 0: out.append(tuple(P)); continue
        a, b = np.array(pts[i - 1][:2], float) - P, np.array(pts[(i + 1) % k][:2], float) - P; la, lb = np.linalg.norm(a), np.linalg.norm(b); r = min(r, la * .49, lb * .49); A, B = P + a / la * r, P + b / lb * r
        for t in np.linspace(0, 1, n + 1): out.append(tuple((1 - t) ** 2 * A + 2 * t * (1 - t) * P + t * t * B))
    return out
def box(f0, f1, y0, y1, r=0.): return [(f0, y0, r), (f1, y0, r), (f1, y1, r), (f0, y1, r)]
class Gun:
    def __init__(s): bpy.ops.wm.read_factory_settings(use_empty=True); s.parts = []; s.nodes = {}
    def _add(s, bm, mat, part, bev, seg):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new("m"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("o", me); bpy.context.collection.objects.link(o); o["mat"], o["part"] = mat, part
        if bev: m = o.modifiers.new("b", "BEVEL"); m.width = bev; m.segments = seg; m.limit_method = "ANGLE"; m.angle_limit = .7
        s.parts.append(o); return o
    def ext(s, mat, pts, w, x=0., bev=.0014, seg=1, part="body", taper=None):
        """side outline pulled to width w; taper(f, y) → width factor"""
        bm = bmesh.new(); q = rounded(pts); L, R = ([bm.verts.new((x + k * w / 2 * (taper(f, y) if taper else 1), y, -f)) for f, y in q] for k in (-1, 1)); bm.faces.new(L); bm.faces.new(R[::-1])
        for i in range(len(q)): j = (i + 1) % len(q); bm.faces.new((L[j], L[i], R[i], R[j]))
        return s._add(bm, mat, part, bev, seg)
    def cyl(s, mat, f0, f1, y, r, x=0., n=20, r1=None, part="body", bev=.0008, axis="f"):
        """round bar along f (or x / y: then f0,f1 are the ends on that axis and y the other two coordinates (f, y) / (f, x))"""
        return s.turn(mat, [(f0, r), (f1, r if r1 is None else r1)], y, x, n, part, bev, axis)
    def turn(s, mat, prof, y, x=0., n=20, part="body", bev=.0008, axis="f"):
        bm = bmesh.new(); rings = []
        for a, r in prof:
            ring = []
            for i in range(n):
                c, k = math.cos(i / n * 2 * math.pi) * r, math.sin(i / n * 2 * math.pi) * r
                ring.append(bm.verts.new((x + c, y + k, -a) if axis == "f" else (a, y[1] + k, -y[0] - c) if axis == "x" else (y[1] + c, a, -y[0] - k)))
            rings.append(ring)
        for A, B in zip(rings, rings[1:]):
            for i in range(n): j = (i + 1) % n; bm.faces.new((A[i], A[j], B[j], B[i]))
        bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); return s._add(bm, mat, part, bev, 1)
    def cut(s, target, tool):
        s.parts.remove(tool); m = target.modifiers.new("c", "BOOLEAN"); m.operation = "DIFFERENCE"; m.solver = "EXACT"; m.object = tool; tool["cut"] = 1
        if "b" in [q.name for q in target.modifiers]: # bevel last, so that the cut edges are broken too
            with bpy.context.temp_override(object=target): bpy.ops.object.modifier_move_to_index(modifier="c", index=max(0, len(target.modifiers) - 2))
        return target
    def slots(s, target, side, fs, y, l, h, depth, w):
        for f in fs:
            for k in ((-1, 1) if side == "x" else (0,)):
                if side == "x": s.cut(target, s.ext("hole", box(f - l / 2, f + l / 2, y - h / 2, y + h / 2, h * .45), depth * 2, k * w / 2, 0))
                else: s.cut(target, s.ext("hole", box(f - l / 2, f + l / 2, y - depth, y + depth), h, 0, 0))
    def rail(s, f0, f1, y, w=.0212, part="body", mat="gun"):
        s.ext(mat, box(f0, f1, y - .003, y + .003), w * .74, part=part, bev=0); f = f0
        while f < f1 - .005: s.ext(mat, [(f, y + .002), (f + .0056, y + .002), (f + .0056, y + .0085), (f, y + .0085)], w, part=part, bev=.0009, taper=lambda a, b, y=y: 1 if b > y + .005 else .86); f += .010
    def grip(s, mat="poly", a=.0, w=.031, l=1.):
        s.ext(mat, [(-.018, .046, .01), (.026, .046, .004), (.018, .012, .012), (.012, -.03, .01), (.004 - a, -.068 * l, .005), (-.046 - a, -.068 * l, .006), (-.034, -.012, .02)], w, bev=.0075, seg=3)
        for i in range(7): f = -.004 - i * .0021; s.ext(mat, [(f - .017, .012 - i * .0105), (f + .013, .012 - i * .0105), (f + .012, .0055 - i * .0105), (f - .018, .0055 - i * .0105)], w + .0016, bev=.0006)
    def guard(s, f0=.022, f1=.090, y0=.006, y1=.050, mat="gun", w=.011):
        g = s.ext(mat, [(f0, y1), (f0, y0 + .004, .006), (f1 - .012, y0, .012), (f1, y0 + .016, .012), (f1, y1)], w, bev=.0012); s.cut(g, s.ext("hole", [(f0 + .004, y1 + .001), (f0 + .004, y0 + .0075, .006), (f1 - .014, y0 + .0036, .01), (f1 - .0035, y0 + .018, .01), (f1 - .0035, y1 + .001)], .03, bev=0))
        s.ext("steel", [(.050, .052), (.057, .052), (.0565, .036, .01), (.063, .018, .003), (.0595, .016), (.050, .034, .012)], .0065)
    def pins(s, l, w, mat="steel", r=.0032):
        for f, y in l: s.cyl(mat, -w / 2 - .0009, w / 2 + .0009, (f, y), r, axis="x", n=12, bev=.0004); s.cyl("hole", -w / 2 - .0012, w / 2 + .0012, (f, y), r * .45, axis="x", n=6, bev=0)
    def scope(s, f0, f1, y, r=.0152, o=.0245, e=.0205, mat="gun"):
        s.turn(mat, [(f0, e), (f0 + .055, e), (f0 + .075, r), (f1 - .105, r), (f1 - .07, o), (f1, o)], y, n=28); s.cyl("hole", f1 - .001, f1 + .0004, y, o * .92, n=28, bev=0); s.cyl("lens", f1, f1 + .0007, y, o * .88, n=28, bev=0); s.cyl("lens", f0 - .0007, f0, y, e * .86, n=28, bev=0); m = (f0 + f1) / 2 - .008
        s.cyl(mat, y + r, y + r + .017, (m, 0), .0105, axis="y"); s.cyl(mat, r, r + .015, (m, y), .0105, axis="x"); s.cyl("poly", f0 + .012, f0 + .032, y, e + .0022, n=28)
        for f in (f0 + .092, f1 - .125): s.ext(mat, box(f - .009, f + .009, y - r - .016, y + r + .003, .004), .037, bev=.002); s.pins([(f, y - .001)], .037, r=.0028)
    def red_dot(s, f, y, mat="gun"):
        b = s.ext(mat, [(f - .026, y, .002), (f + .026, y, .002), (f + .026, y + .042, .006), (f - .012, y + .042, .012), (f - .026, y + .018, .004)], .034, bev=.002, seg=2); s.cut(b, s.ext("hole", box(f - .04, f + .04, y + .012, y + .038, .006), .027, bev=0)); s.ext("glass", box(f + .018, f + .0195, y + .011, y + .039), .028, bev=0); s.cyl("steel", .014, .021, (f - .002, y + .008), .006, axis="x"); s.pins([(f + .012, y + .007)], .034)
    def mag(s, pts, w, mat="poly", ribs=(), foot=None):
        s.ext(mat, pts, w, part="mag", bev=.0022, seg=2)
        for r in ribs: s.ext(mat, r, w + .0022, part="mag", bev=.0007)
        if foot: s.ext(mat, foot, w + .005, part="mag", bev=.002)
def arc(f, y, r0, r1, a0, a1, n=8): t = np.radians(np.linspace(a0, a1, n)); return [(f + math.cos(a) * r1, y + math.sin(a) * r1) for a in t] + [(f + math.cos(a) * r0, y + math.sin(a) * r0) for a in t[::-1]]

# ---------- designs ----------
def lotse(g): # Deichwacht: modern carbine in petrol polymer
    g.grip(); g.guard(); lo = g.ext("body", [(-.066, .046, .004), (.150, .046), (.150, .066), (-.082, .066), (-.082, .054, .006)], .029, bev=.002, seg=2); g.ext("body", [(.072, .050), (.153, .050), (.148, .012, .003), (.078, .008, .003)], .031, bev=.0022, seg=2)
    up = g.ext("gun", [(-.088, .066, .004), (.188, .064), (.188, .114, .004), (-.075, .114, .006), (-.088, .100, .006)], .034, bev=.004, seg=2); g.cut(up, g.ext("hole", box(.055, .125, .079, .098, .004), .012, .017, bev=0)); g.ext("steel", box(.056, .124, .080, .097), .024, .003, bev=0); g.ext("gun", box(.050, .130, .070, .077, .003), .004, .0185); g.rail(-.07, .188, .1165)
    h = g.ext("petrol", box(.190, .455, .060, .114, .004), .046, bev=.010, seg=3); g.slots(h, "x", [.235, .285, .335, .385, .43], .087, .034, .009, .006, .046); g.rail(.192, .452, .1165)
    for f in (.235, .285, .335, .385): g.cut(h, g.ext("hole", box(f - .015, f + .015, .055, .064), .009, bev=0))
    g.cyl("steel", .10, .565, .087, .0088); b = g.turn("steel", [(.555, .0105), (.562, .0128), (.615, .0128), (.622, .0112)], .087, n=24); [g.cut(b, g.ext("hole", box(f, f + .009, .083, .092, .002), .04, bev=0)) for f in (.572, .587, .602)]; g.cyl("hole", .6215, .6224, .087, .0045, bev=0)
    g.cyl("gun", -.215, -.085, .088, .0165, n=24); st = g.ext("petrol", [(-.150, .112, .008), (-.300, .114, .004), (-.312, -.018, .006), (-.290, -.026, .006), (-.215, .050, .02), (-.150, .060, .006)], .036, bev=.006, seg=3); g.cut(st, g.ext("hole", [(-.232, .058, .006), (-.292, .058, .004), (-.296, -.002, .004)], .06, bev=0)); g.ext("rubber", [(-.297, .1125, .003), (-.314, .108, .006), (-.326, -.020, .006), (-.309, -.026, .003)], .037, bev=.004, seg=2)
    g.ext("gun", box(-.092, -.070, .103, .113, .003), .052); g.pins([(-.055, .056), (.135, .056), (.012, .053), (.036, .053)], .029); g.cyl("steel", -.0185, .0185, (.012, .060), .0055, axis="x"); g.ext("steel", box(.012, .034, .0575, .0625, .002), .036); g.ext("steel", box(.088, .104, .040, .050, .003), .035)
    g.mag([(.083, .055), (.143, .055), (.143, -.02), (.151, -.118, .003), (.094, -.128, .003), (.083, -.02)], .023, "poly", [[(.0835 + i * .0014, -.028 - i * .017), (.1445 + i * .0014, -.021 - i * .017), (.145 + i * .0014, -.027 - i * .017), (.084 + i * .0014, -.034 - i * .017)] for i in range(5)], [(.090, -.121, .002), (.154, -.110, .002), (.155, -.121, .003), (.092, -.133, .003)]); g.red_dot(.045, .124)
    fs = g.ext("gun", [(.425, .124), (.447, .124), (.440, .150, .003), (.430, .150, .003)], .016); g.nodes = dict(muzzle=(0, .087, -.63), eject=(.02, .09, -.09), hold=(0, .046, -.315)); g.ext("steel", box(.085, .115, .083, .092), .010, .017, part="bolt")
def brecher(g): # Brandung: old stamped rifle, wood, rust-red patches
    g.grip("wood", .004); g.guard(mat="steel"); r = g.ext("gun", [(-.092, .050, .004), (.175, .046), (.190, .060, .004), (.190, .092), (-.092, .092)], .033, bev=.0022, seg=2); g.ext("gun", [(-.090, .090), (.120, .090), (.120, .112, .014), (-.076, .112, .016)], .0325, bev=.009, seg=3)
    for f in (-.045, -.015, .015, .045, .075): g.ext("gun", box(f - .003, f + .003, .088, .1135), .034, bev=.004, seg=2)
    g.cut(r, g.ext("hole", box(.045, .130, .083, .096), .014, .0165, bev=0)); g.ext("steel", box(.046, .129, .081, .098, .003), .025, .003); g.ext("steel", [(.090, .087), (.104, .087), (.104, .096), (.090, .096)], .022, .022, bev=.003, seg=2, part="bolt"); g.ext("rust", box(-.05, .035, .056, .080, .004), .0345, bev=.0008); g.pins([(.012, .055), (.035, .055), (-.078, .062), (-.078, .080), (.165, .056)], .0335)
    g.ext("gun", [(.120, .092), (.195, .092), (.195, .112, .004), (.135, .118, .004), (.120, .112)], .028, bev=.002); g.ext("steel", [(.125, .1155), (.185, .110), (.185, .1135), (.125, .121)], .012); g.ext("steel", [(.121, .114), (.128, .114), (.127, .127), (.122, .127)], .018)
    w = g.ext("wood", [(.192, .050, .006), (.355, .058, .006), (.355, .088), (.192, .088)], .041, bev=.009, seg=3); g.ext("wood", [(.196, .094), (.335, .094), (.330, .117, .008), (.200, .119, .008)], .032, bev=.009, seg=3)
    for q in (.235, .275, .315): g.cut(w, g.ext("hole", box(q - .013, q + .013, .0905, .0945), .06, bev=0))
    for f in (.190, .350): g.ext("steel", box(f, f + .009, .052 if f < .3 else .058, .118 if f < .3 else .096, .004), .043 if f < .3 else .034, bev=.006, seg=2)
    g.cyl("steel", .15, .565, .077, .0082); g.cyl("steel", .33, .435, .106, .0085); g.ext("steel", [(.408, .068, .004), (.440, .068, .004), (.436, .116, .006), (.418, .116, .006)], .021, bev=.004, seg=2); g.cyl("steel", .36, .545, .062, .0028)
    g.ext("steel", [(.515, .066, .004), (.545, .066, .004), (.541, .100), (.519, .100)], .021, bev=.004, seg=2); fs = g.ext("steel", [(.519, .098), (.541, .098), (.539, .131, .003), (.521, .131, .003)], .020, bev=.002); g.cut(fs, g.ext("hole", box(.50, .56, .106, .14), .013, bev=0)); g.cyl("steel", .10, .126, (.530, 0), .0016, axis="y", n=8, bev=0)
    b = g.turn("steel", [(.560, .0115), (.612, .0115), (.622, .0095)], .077, n=22); g.cut(b, g.ext("hole", [(.602, .083), (.63, .066), (.63, .10)], .05, bev=0)); g.cyl("hole", .618, .6224, .077, .0045, bev=0)
    st = g.ext("wood", [(-.090, .092, .004), (-.300, .082, .006), (-.318, -.040, .006), (-.292, -.046, .006), (-.150, .034, .06), (-.090, .046, .004)], .037, bev=.009, seg=3); g.ext("steel", [(-.301, .083, .004), (-.306, .083, .003), (-.324, -.042, .004), (-.317, -.045, .003)], .0375, bev=.0015); g.pins([(-.105, .078)], .034)
    for f in (-.150, -.163, -.176, -.189, -.202): g.ext("cloth", [(f - .0065, .0905), (f + .0065, .0915), (f + .0095, .024 - (f + .15) * -.36), (f - .0035, .020 - (f + .15) * -.36)], .0405, bev=.004, seg=2)
    A = lambda r0, r1, a0, a1: arc(.372, .058, r0, r1, a0, a1); g.mag(A(.232, .297, 178, 219), .025, "gun", [A(.231, .298, a, a + 1.4) for a in (190, 197, 204, 211)] + [A(.262, .267, 186, 217)], A(.229, .300, 218, 221)); g.ext("steel", [(.066, .046), (.076, .046), (.072, .022, .003), (.066, .022)], .014); g.nodes = dict(muzzle=(0, .077, -.63), eject=(.02, .09, -.09), hold=(0, .040, -.275))
def stint(g): # compact submachine gun
    g.grip(l=.94); g.guard(); u = g.ext("gun", [(-.085, .048, .006), (.190, .048), (.190, .104, .006), (-.085, .104, .010)], .036, bev=.008, seg=3); g.rail(-.075, .180, .1065); g.cut(u, g.ext("hole", box(.062, .112, .074, .092, .004), .012, .018, bev=0)); g.ext("steel", box(.063, .111, .075, .091), .026, .003, bev=0)
    g.ext("body", [(-.07, .05), (.075, .05), (.075, .040, .003), (-.060, .036, .006)], .032, bev=.003, seg=2); g.ext("body", [(.092, .052), (.150, .052), (.150, .004, .004), (.096, .000, .004)], .034, bev=.003, seg=2); h = g.ext("body", [(.188, .052, .003), (.305, .054, .008), (.305, .098, .006), (.188, .102, .003)], .042, bev=.010, seg=3); g.slots(h, "x", [.212, .238, .264, .288], .080, .013, .022, .006, .042)
    g.ext("poly", [(.196, .056), (.292, .056), (.284, .040, .006), (.206, .038, .006)], .034, bev=.005, seg=2); g.cyl("steel", .29, .345, .078, .0085); b = g.turn("steel", [(.335, .0125), (.380, .0125), (.384, .011)], .078, n=22); [g.cut(b, g.ext("hole", box(f, f + .007, .0, .2), .0045, bev=0)) for f in (.347, .360, .372)]; g.cyl("hole", .3835, .3843, .078, .0045, bev=0)
    for x in (-.0145, .0145): g.cyl("steel", -.270, -.075, .088, .0042, x=x, n=12)
    g.ext("poly", [(-.262, .104, .008), (-.284, .104, .006), (-.290, -.006, .006), (-.272, -.010, .006)], .036, bev=.006, seg=3); g.ext("steel", box(-.092, -.080, .066, .104, .004), .040, bev=.003); g.ext("steel", [(.140, .092), (.152, .092), (.152, .099), (.140, .099)], .022, -.024, bev=.0025, seg=2, part="bolt")
    g.pins([(-.055, .045), (.012, .045), (.105, .030), (.140, .062), (.175, .058)], .036); g.ext("yellow", box(-.02, .040, .066, .071), .0367, bev=0); g.red_dot(.010, .114); g.mag([(.098, .052), (.143, .052), (.150, -.135, .003), (.106, -.140, .003)], .021, "gun", [[(.112, .0), (.116, .0), (.124, -.128), (.120, -.128)], [(.126, .0), (.130, .0), (.137, -.128), (.133, -.128)]], [(.103, -.132, .002), (.153, -.128, .002), (.154, -.142, .003), (.104, -.146, .003)]); g.nodes = dict(muzzle=(0, .078, -.392), eject=(.02, .085, -.09), hold=(0, .036, -.243))
def kescher(g): # pump shotgun
    g.grip("poly", .006); g.guard(f1=.094); r = g.ext("gun", [(-.080, .046, .008), (.150, .046, .003), (.158, .104, .004), (-.052, .104, .02), (-.080, .082, .014)], .036, bev=.006, seg=3); g.cut(r, g.ext("hole", box(.040, .112, .072, .092, .006), .012, .018, bev=0)); g.ext("bright", box(.041, .111, .073, .091), .026, .003, bev=0); g.cyl("steel", .155, .600, .090, .0118, n=24); g.cyl("hole", .5996, .6004, .090, .0092, bev=0); g.cyl("steel", .150, .535, .062, .0125, n=24); g.turn("steel", [(.530, .0138), (.552, .0138), (.560, .010)], .062, n=24); g.ext("steel", [(.505, .055, .004), (.520, .055, .004), (.520, .102, .006), (.505, .102, .006)], .029, bev=.006, seg=2); g.cyl("brass", .1005, .1062, (.588, 0), .0026, axis="y", n=10, bev=.0004); vr = g.ext("steel", box(.158, .598, .1035, .1065), .0068, bev=0)
    for f in np.arange(.165, .59, .022): g.ext("steel", box(f, f + .006, .099, .104), .005, bev=0)
    p = g.ext("body", [(.262, .040, .010), (.405, .044, .010), (.405, .080, .006), (.262, .080, .006)], .046, bev=.011, seg=3, part="bolt")
    for i in range(9): f = .277 + i * .0135; g.ext("body", box(f, f + .006, .039, .078, .004), .0484, bev=.011, seg=2, part="bolt")
    g.cyl("steel", .15, .27, .060, .0024, x=.013, n=8, part="bolt"); g.cyl("steel", .15, .27, .060, .0024, x=-.013, n=8, part="bolt")
    st = g.ext("wood", [(-.074, .098, .008), (-.290, .080, .006), (-.308, -.046, .006), (-.284, -.052, .008), (-.110, .030, .05), (-.074, .046, .004)], .039, bev=.010, seg=3); g.ext("rubber", [(-.290, .081, .004), (-.306, .080, .006), (-.326, -.048, .006), (-.308, -.050, .004)], .040, bev=.005, seg=2)
    g.ext("poly", box(.012, .118, .050, .068, .002), .004, -.0195)
    for i in range(5): f = .022 + i * .0205; g.cyl("red", .034, .079, (f, -.0275), .0088, axis="y", n=14); g.cyl("brass", .079, .087, (f, -.0275), .0092, axis="y", n=14)
    g.pins([(-.03, .055), (.02, .055), (.13, .055)], .036); g.nodes = dict(muzzle=(0, .090, -.61), eject=(.02, .083, -.08), hold=(0, .036, -.335))
def leuchtturm(g): # heavy long-range rifle
    g.grip("poly", .0); g.guard(f1=.094); c = g.ext("olive", [(-.100, .040, .006), (.250, .040, .004), (.300, .054, .006), (.300, .084), (-.100, .084)], .042, bev=.006, seg=3); g.slots(c, "x", [.195, .235, .272], .064, .026, .010, .006, .042); g.ext("gun", [(-.100, .080), (.210, .080), (.210, .112, .008), (-.085, .112, .010)], .040, bev=.009, seg=3); g.rail(-.075, .200, .1145); g.cyl("steel", .20, .690, .096, .0125, n=24, r1=.0105)
    for k in range(6): a = k * math.pi / 3; g.cyl("hole", .36, .60, .096 + math.sin(a) * .0115, .0022, x=math.cos(a) * .0115, n=6, bev=0)
    b = g.ext("steel", [(.680, .078, .004), (.768, .078, .004), (.768, .114, .004), (.680, .114, .004)], .036, bev=.007, seg=2); [g.cut(b, g.ext("hole", [(f, .083, .003), (f + .012, .083, .003), (f + .007, .109, .003), (f - .005, .109, .003)], .06, bev=0)) for f in (.700, .722, .744)]; g.cyl("hole", .7676, .7685, .096, .0062, bev=0)
    st = g.ext("olive", [(-.098, .082), (-.325, .098, .006), (-.335, -.030, .008), (-.300, -.036, .010), (-.255, .026, .03), (-.098, .042)], .042, bev=.008, seg=3); g.cut(st, g.ext("hole", [(-.135, .070, .008), (-.225, .072, .008), (-.235, .044, .008), (-.140, .054, .006)], .08, bev=0)); g.ext("rubber", [(-.324, .098, .005), (-.344, .096, .006), (-.354, -.030, .006), (-.334, -.032, .004)], .043, bev=.005, seg=2); g.ext("poly", [(-.165, .094, .006), (-.300, .103, .006), (-.300, .122, .010), (-.170, .114, .010)], .036, bev=.009, seg=3); g.cyl("steel", .088, .100, (-.20, 0), .005, axis="y"); g.cyl("steel", .088, .104, (-.27, 0), .005, axis="y")
    g.scope(-.075, .275, .158, .017, .030, .0225); g.ext("steel", box(.004, .020, .082, .096, .003), .022, .020, bev=.002, part="bolt"); g.cyl("steel", .018, .052, (.006, .080), .0045, axis="x", part="bolt", n=12); g.turn("steel", [(.050, .006), (.056, .0098), (.068, .0098), (.074, .005)], (.004, .078), axis="x", part="bolt", n=16); g.cyl("bright", -.125, -.02, .098, .0088, part="bolt")
    g.mag([(.100, .050), (.180, .050), (.180, -.030, .004), (.104, -.036, .004)], .030, "gun", [box(.112, .116, -.024, .034), box(.126, .130, -.024, .034), box(.140, .144, -.024, .034)], [(.098, -.030, .002), (.184, -.024, .002), (.184, -.037, .003), (.100, -.043, .003)])
    g.ext("steel", box(.262, .292, .030, .045, .003), .030, bev=.003)
    for x in (-.017, .017): g.cyl("steel", .275, .455, .036, .0058, x=x, n=12); g.cyl("poly", .440, .470, .036, .0088, x=x, n=12); g.cyl("gun", .300, .335, .036, .0078, x=x, n=12)
    g.pins([(-.075, .060), (.012, .052), (.05, .070), (.165, .066)], .042); g.ext("yellow", box(-.05, .02, .0885, .0935), .0407, bev=0); g.nodes = dict(muzzle=(0, .096, -.78), eject=(.02, .10, -.06), hold=(0, .026, -.225))
def walross(g): # belt-fed machine gun
    g.grip("poly", .0); g.guard(f1=.090); r = g.ext("gun", [(-.110, .046, .006), (.235, .046), (.235, .094), (-.110, .094)], .044, bev=.003, seg=2); g.ext("gun", [(-.060, .094), (.190, .094), (.190, .122, .008), (-.040, .122, .014)], .042, bev=.006, seg=3); g.rail(-.03, .180, .1245)
    for f in (.020, .060, .100, .140): g.ext("gun", box(f, f + .012, .099, .115, .003), .0445, bev=.001)
    h = g.ext("gun", box(.235, .430, .062, .112, .006), .046, bev=.012, seg=3); g.slots(h, "x", [.262, .294, .326, .358, .390], .087, .020, .013, .006, .046); [g.cut(h, g.ext("hole", box(f - .010, f + .010, .10, .13), .010, bev=0)) for f in (.262, .294, .326, .358, .390)]; g.ext("body", [(.238, .062), (.420, .062), (.408, .040, .010), (.250, .038, .010)], .044, bev=.009, seg=3)
    g.cyl("steel", .23, .600, .088, .0105, n=24); g.turn("steel", [(.590, .0125), (.600, .0150), (.640, .0135), (.655, .0165)], .088, n=20); g.cyl("hole", .6546, .6554, .088, .010, bev=0); g.cyl("steel", .42, .50, .066, .0080); g.ext("steel", [(.480, .058, .004), (.502, .058, .004), (.500, .104, .004), (.484, .104, .004)], .022, bev=.003); g.ext("steel", [(.486, .100), (.498, .100), (.495, .136, .002), (.489, .136, .002)], .006)
    ch = g.ext("steel", [(.200, .090), (.216, .090), (.226, .166, .008), (.330, .166, .008), (.330, .178, .006), (.214, .178, .010)], .012, bev=.002); g.cyl("poly", .236, .326, .172, .0125, n=18)
    st = g.ext("body", [(-.108, .092), (-.300, .096, .006), (-.312, -.028, .008), (-.280, -.034, .010), (-.215, .030, .03), (-.108, .048)], .042, bev=.009, seg=3); g.ext("rubber", [(-.300, .096, .005), (-.316, .094, .006), (-.328, -.028, .006), (-.310, -.030, .004)], .043, bev=.005, seg=2); g.ext("steel", box(.120, .136, .074, .088, .003), .024, .026, bev=.003, part="bolt")
    g.mag([(.080, .040, .004), (.196, .040, .004), (.196, -.075, .008), (.080, -.075, .008)], .082, "olive", [box(.076, .200, .018, .024), box(.076, .200, -.052, -.046)], None); g.ext("cloth", box(.100, .176, -.040, .010, .004), .085, part="mag", bev=.002); g.ext("steel", box(.130, .146, .010, .046, .003), .088, part="mag", bev=.001)
    for i in range(7): y = .047 + i * .0075; x = -.030 - .012 * math.sin(i / 6 * math.pi); g.cyl("brass", .100, .142, y, .0043, x=x, n=10, part="mag"); g.turn("copper", [(.142, .0036), (.150, .0030), (.158, .0008)], y, x=x, n=10, part="mag", bev=0)
    for x in (-.015, .015): g.cyl("steel", .425, .590, .050, .0055, x=x, n=12); g.cyl("poly", .578, .605, .050, .0085, x=x, n=12)
    g.pins([(-.09, .06), (-.09, .080), (.012, .055), (.05, .055), (.225, .055), (.225, .085)], .044); g.nodes = dict(muzzle=(0, .088, -.665), eject=(.03, .08, -.13), hold=(0, .036, -.325))
def pistol_frame(g, L, mat, slide, sl):
    g.ext(mat, [(-.026, .044, .006), (.030, .044), (.024, .008, .014), (.014, -.052, .004), (-.034, -.052, .004), (-.030, -.012, .02), (-.034, .030, .01)], .029, bev=.0065, seg=3); f = g.ext(mat, [(-.046, .056, .003), (L, .056, .002), (L, .038, .004), (.090, .036), (.0, .036), (-.040, .046, .006)], .0245, bev=.002, seg=2); g.guard(f1=.084, y0=.004, mat=mat)
    for i in range(6): y = .004 - i * .0085; g.ext(mat, [(-.030 - i * .0002, y), (.018 - i * .0014, y), (.017 - i * .0014, y - .005), (-.030 - i * .0002, y - .005)], .0306, bev=.0006)
    s = g.ext(slide, [(-.052, .056, .002), (sl, .056, .002), (sl, .080, .006), (-.044, .082, .004), (-.052, .072, .004)], .0255, bev=.0035, seg=2, part="bolt"); return s
def moewe(g): # silenced sidearm of the Deichwacht
    s = pistol_frame(g, .118, "petrol", "gun", .125); g.cut(s, g.ext("hole", box(.028, .066, .068, .09), .02, .006, bev=0)); g.ext("bright", box(.030, .064, .060, .0795), .019, part="bolt", bev=.001); g.rail(.088, .112, .033, .017, mat="petrol")
    for i in range(7): f = -.044 + i * .0052; g.ext("gun", [(f, .058), (f + .0024, .058), (f + .0036, .079), (f + .0012, .079)], .0266, part="bolt", bev=.0004)
    g.cyl("steel", .10, .135, .0705, .0095, n=24); g.turn("gun", [(.128, .012), (.134, .0165), (.262, .0165), (.268, .013)], .0705, n=30); [g.cyl("steel", f, f + .003, .0705, .0170, n=30) for f in (.150, .246)]; g.cyl("hole", .2676, .2684, .0705, .0055, bev=0); g.ext("steel", box(.112, .117, .080, .0875), .0045, part="bolt"); rs = g.ext("steel", box(-.044, -.035, .081, .0885), .018, part="bolt"); g.cut(rs, g.ext("hole", box(-.06, 0, .084, .1), .004, bev=0)); g.pins([(.036, .045), (.066, .047), (-.018, .040)], .0245); g.ext("steel", box(.004, .036, .049, .054, .002), .029)
    g.mag([(-.030, .030), (.012, .030), (.012, -.056), (-.032, -.056)], .020, "steel", [], [(-.038, -.052, .003), (.018, -.052, .003), (.020, -.063, .003), (-.038, -.063, .004)]); g.nodes = dict(muzzle=(0, .0705, -.275), eject=(.012, .08, -.045), hold=(-.004, -.012, .0))
def anker(g): # heavy hand cannon
    s = pistol_frame(g, .145, "gun", "gun", .165); g.ext("gun", [(.060, .056), (.165, .056), (.165, .087, .004), (-.035, .087, .006), (-.035, .078)], .021, part="bolt", bev=.003, seg=2); g.cut(s, g.ext("hole", box(.030, .076, .070, .1), .02, .007, bev=0)); g.ext("brass", box(.032, .074, .060, .0835), .021, part="bolt", bev=.001)
    for q in range(3): f = .112 + q * .015; g.ext("hole", [(f, .064), (f + .007, .064), (f + .010, .077), (f + .003, .077)], .0258, part="bolt", bev=0)
    for i in range(6): f = -.044 + i * .006; g.ext("gun", [(f, .058), (f + .003, .058), (f + .0045, .077), (f + .0015, .077)], .0268, part="bolt", bev=.0005)
    for x in (-.0152, .0152): g.ext("wood", [(-.027, .036, .006), (.022, .036, .006), (.014, -.008, .012), (.008, -.047, .004), (-.030, -.047, .004), (-.026, -.010, .02)], .006, x, bev=.0024, seg=2); g.cyl("brass", x - .0036, x + .0036, (-.006, -.004), .0070, axis="x", n=16)
    g.cyl("steel", .150, .180, .071, .0095, n=22); g.cyl("hole", .1796, .1804, .071, .0062, bev=0); g.ext("steel", [(-.052, .058), (-.066, .072, .003), (-.060, .078, .003), (-.048, .068)], .008); g.ext("rust", box(.150, .156, .086, .095), .005, part="bolt"); rs = g.ext("steel", box(-.036, -.024, .086, .0945), .020, part="bolt"); g.cut(rs, g.ext("hole", box(-.06, 0, .0895, .11), .004, bev=0)); g.pins([(.036, .046), (.066, .047), (.120, .047)], .0245)
    g.mag([(-.030, .030), (.010, .030), (.010, -.056), (-.032, -.056)], .020, "steel", [], [(-.037, -.052, .003), (.016, -.052, .003), (.018, -.066, .003), (-.037, -.066, .004)]); g.nodes = dict(muzzle=(0, .071, -.188), eject=(.012, .085, -.05), hold=(-.004, -.012, .0))
def messer(g): # oyster knife: short stiff blade; here the handle stands upright in the fist
    G = lambda pts: [(b, a, *r) for a, b, *r in pts]
    g.ext("pale", G([(-.062, -.010, .010), (-.062, .012, .010), (-.02, .016, .02), (.022, .012, .02), (.046, .011), (.046, -.011), (.010, -.014, .02), (-.03, -.013, .02)]), .024, bev=.009, seg=4); g.turn("brass", [(.044, .0135), (.052, .0145), (.058, .013)], (0, 0), axis="y", n=20); g.turn("brass", [(-.068, .008), (-.066, .0125), (-.058, .0135)], (0, 0), axis="y", n=20)
    for y in (-.03, .015): g.cyl("brass", -.0128, .0128, (.001, y), .0034, axis="x", n=14)
    g.ext("steel", G([(.055, -.016, .003), (.055, .018, .003), (.063, .018, .003), (.063, -.016, .003)]), .020, bev=.002, seg=2); bl = [(.060, -.011), (.060, .013), (.105, .0155, .03), (.168, .010, .03), (.198, -.006), (.150, -.0115, .03)]
    g.ext("bright", G(bl), .0044, bev=0, taper=lambda f, y: max(.10, min(1., (.0135 - f) / .012)) * (1 if y < .16 else max(.15, (.205 - y) / .045))); g.ext("hole", G([(.072, -.004, .002), (.072, .001, .002), (.135, .001, .002), (.135, -.004, .002)]), .0047, bev=0); g.nodes = dict(muzzle=(0, .19, 0), hold=(0, 0, 0))
def nades(g):
    def can(part, col, band, h=.112, r=.0285, x=0): g.turn(col, [(-h / 2, r * .86), (-h / 2 + .006, r), (h / 2 - .010, r), (h / 2, r * .74)], (0, x), axis="y", n=26, part=part); [g.turn(band, [(y, r + .0006), (y + w, r + .0006)], (0, x), axis="y", n=26, part=part, bev=.0003) for y, w in ((-h * .16, .012), (h * .22, .004))]; g.turn("steel", [(h / 2 - .001, .012), (h / 2 + .012, .012), (h / 2 + .016, .009)], (0, x), axis="y", n=18, part=part); g.ext("steel", [(-.008, h / 2 + .010), (.012, h / 2 + .012, .003), (r + .006, h / 2 - .004, .006), (r + .008, -h * .12, .003), (r + .0045, -h * .12), (r + .0025, h / 2 - .010, .005), (.008, h / 2 + .006), (-.008, h / 2 + .005)], .013, x, part=part); ring(part, -.021, h / 2 + .006, x)
    def ring(part, f, y, x):
        bm = bmesh.new(); n, m = 18, 6; V = [[bm.verts.new((x + math.cos(b) * .0012, y + (.0105 + math.sin(b) * .0012) * math.sin(a), -(f + (.0105 + math.sin(b) * .0012) * math.cos(a)))) for b in np.arange(m) / m * 6.2832] for a in np.arange(n) / n * 6.2832]; [bm.faces.new((V[i][j], V[(i + 1) % n][j], V[(i + 1) % n][(j + 1) % m], V[i][(j + 1) % m])) for i in range(n) for j in range(m)]; g._add(bm, "bright", part, 0, 1)
    can("nebel", "white", "petrol", .120, .029); can("blitz", "bright", "yellow", .104, .0245)
    for k in range(6): a = k * math.pi / 3; [g.cyl("hole", y - .004, y + .004, (math.cos(a) * .0236, math.sin(a) * .0236), .0042, axis="y", part="blitz", n=8, bev=0) for y in (-.036, .030)]
    g.turn("olive", [(-.036, .018), (-.030, .027), (-.012, .0335), (.010, .0335), (.028, .026), (.036, .014)], (0, 0), axis="y", n=26, part="spreng"); [g.turn("olive", [(y - .0024, .0345), (y + .0024, .0345)], (0, 0), axis="y", n=26, part="spreng") for y in (-.012, -.001, .010)]; g.turn("steel", [(.034, .0125), (.048, .0125), (.052, .009)], (0, 0), axis="y", n=18, part="spreng"); g.ext("rust", [(-.008, .046), (.012, .048, .003), (.036, .030, .006), (.043, -.020, .003), (.0395, -.020), (.032, .026, .005), (.008, .042), (-.008, .041)], .013, part="spreng"); ring("spreng", -.021, .042, 0)
    g.turn("glass", [(-.075, .028), (-.070, .031), (.012, .031), (.034, .014), (.066, .0125), (.068, .0145), (.074, .0145)], (0, 0), axis="y", n=26, part="brand"); g.turn("cloth", [(.070, .0095), (.080, .012), (.092, .0135), (.108, .006)], (0, 0), axis="y", n=12, part="brand"); g.turn("cloth", [(-.040, .0316), (.000, .0316)], (0, 0), axis="y", n=26, part="brand"); g.turn("red", [(-.030, .0320), (-.010, .0320)], (0, 0), axis="y", n=26, part="brand")
    g.ext("poly", box(-.032, .032, -.040, .036, .008), .044, part="koeder", bev=.005, seg=2); g.turn("gun", [(.021, .020), (.030, .0225), (.030, .0175)], (0, -.004), axis="x", n=26, part="koeder"); g.cyl("hole", .0225, .0232, (0, -.004), .018, axis="x", n=26, part="koeder", bev=0); [g.cyl("bright", .0232, .0240, (0, -.004), r, axis="x", n=20, part="koeder", bev=0) for r in (.012,)]; g.ext("yellow", box(-.026, .026, .020, .028, .002), .0452, part="koeder", bev=0); g.cyl("steel", .034, .105, (-.022, .012), .0018, axis="y", n=8, part="koeder"); g.cyl("red", .036, .042, (.014, 0), .007, axis="y", n=14, part="koeder")
    # resonator: a tuned brass bell body in a steel cage, coils, gauge and keypad; stands on the ground
    P = "res"; g.ext("gun", box(-.17, .17, .0, .035, .008), .26, part=P, bev=.006, seg=2); [g.cyl("rubber", -.004, .004, (f, x), .018, axis="y", n=16, part=P) for f in (-.14, .14) for x in (-.10, .10)]; g.turn("brass", [(.035, .102), (.050, .096), (.10, .078), (.17, .066), (.225, .058), (.245, .040), (.252, .012)], (0, 0), axis="y", n=36, part=P)
    for i in range(9): y = .066 + i * .0135; r = .0925 - i * .0036 if i < 3 else .0815 - (i - 3) * .0026; g.turn("copper", [(y - .0052, r), (y - .003, r + .0042), (y + .003, r + .0042), (y + .0052, r)], (0, 0), axis="y", n=32, part=P, bev=0)
    for f, x in ((-.13, -.09), (.13, -.09), (-.13, .09), (.13, .09)): g.cyl("steel", .03, .285, (f, x), .009, axis="y", n=14, part=P); g.turn("yellow", [(.10, .0095), (.18, .0095)], (f, x), axis="y", n=14, part=P, bev=0)
    for x in (-.09, .09): g.ext("steel", box(-.145, .145, .278, .294, .004), .020, x, part=P, bev=.003, seg=2)
    for f in (-.13, .13): g.cyl("steel", -.09, .09, (f, .286), .007, axis="x", n=14, part=P)
    g.cyl("poly", -.075, .075, (0, .300), .013, axis="x", n=18, part=P); [g.ext("steel", box(-.008, .008, .288, .312, .004), .010, x, part=P) for x in (-.078, .078)]; g.ext("petrol", box(-.055, .075, .045, .150, .006), .030, .118, part=P, bev=.005, seg=2); g.ext("lens", box(-.045, .035, .108, .138, .003), .003, .1335, part=P, bev=0)
    for i in range(3): [g.ext("white", box(-.043 + j * .023, -.026 + j * .023, .056 + i * .016, .067 + i * .016, .002), .004, .134, part=P, bev=.0008) for j in range(3)]
    g.turn("bright", [(.130, .017), (.139, .017), (.139, .0145)], (.055, .120), axis="x", n=22, part=P); g.cyl("white", .1365, .1372, (.055, .120), .0145, axis="x", n=22, part=P, bev=0); g.ext("red", [(.054, .118), (.056, .118), (.064, .130), (.063, .131)], .0012, .1378, part=P, bev=0)
    for q in range(3): g.cyl("steel", .05, .13, (-.075 - q * .006, .10 - q * .012), .003, axis="y", n=8, part=P)
    g.cyl("glow", .250, .272, (0, 0), .030, axis="y", n=26, part="core", bev=.003); g.turn("glow", [(.036, .1035), (.044, .1035)], (0, 0), axis="y", n=36, part="core", bev=0)

# ---------- baking ----------
def material(name, img):
    col, ro, me, ec, wear, paint, kind = MATS[name]; m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); n = lambda t, **k: [N.new(t), [setattr(N[-1], a, b) for a, b in k.items()]][0]
    def math_(op, a, b=None, c=None, clamp=False):
        q = n("ShaderNodeMath", operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L.new(v, q.inputs[i])
        return q.outputs[0]
    tc = n("ShaderNodeTexCoord").outputs["Object"]
    def noise(scale, stretch=(1, 1, 1), detail=4): mp = n("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch; L.new(tc, mp.inputs[0]); q = n("ShaderNodeTexNoise"); q.inputs["Scale"].default_value = scale; q.inputs["Detail"].default_value = detail; L.new(mp.outputs[0], q.inputs["Vector"]); return q.outputs[0]
    def mix(f, a, b): q = n("ShaderNodeMix", data_type="RGBA"); [L.new(v, q.inputs[i]) if hasattr(v, "node") else setattr(q.inputs[i], "default_value", v if i == 0 else (*v, 1)) for i, v in ((0, f), (6, a), (7, b))]; return q.outputs[2]
    big, fine = noise(26), noise(240)
    geo = n("ShaderNodeNewGeometry"); bev = n("ShaderNodeBevel", samples=6); bev.inputs["Radius"].default_value = .0022; dot = n("ShaderNodeVectorMath", operation="DOT_PRODUCT"); L.new(bev.outputs[0], dot.inputs[0]); L.new(geo.outputs["Normal"], dot.inputs[1]); edge = math_("SUBTRACT", 1., dot.outputs["Value"])
    ao = n("ShaderNodeAmbientOcclusion", samples=8); ao.inputs["Distance"].default_value = .035; ao = ao.outputs["AO"]
    w = math_("MULTIPLY", math_("SUBTRACT", math_("ADD", math_("MULTIPLY", edge, 7.), math_("MULTIPLY", big, .9)), .78), 2.6 * wear, clamp=True); w = math_("MULTIPLY", w, math_("SUBTRACT", math_("MULTIPLY", ao, 1.8), .65, clamp=True), clamp=True) if wear else math_("MULTIPLY", 0., 0.)
    if kind == "scratch": sc = math_("MULTIPLY", math_("SUBTRACT", noise(90, (1, 9, .5), 2), .66), 6., clamp=True); w = math_("MAXIMUM", w, math_("MULTIPLY", sc, .32 * wear))
    base = mix(big, [c * .72 for c in col], [min(1, c * 1.3) for c in col])
    if kind == "wood": g = noise(46, (3., 3., .13), 7); base = mix(math_("MULTIPLY", math_("SUBTRACT", g, .36), 3.4, clamp=True), [c * .40 for c in col], [min(1, c * 1.25) for c in col]); pores = math_("MULTIPLY", math_("SUBTRACT", noise(260, (2., 2., .10), 2), .60), 5., clamp=True); base = mix(math_("MULTIPLY", pores, .5), base, [c * .2 for c in col])
    dirt = math_("SUBTRACT", 1., math_("MULTIPLY", ao, 1.15), clamp=True); c = mix(w, base, ec); c = mix(math_("MULTIPLY", dirt, .82), c, (.012, .010, .008) if name not in ("glow", "white") else [x * .3 for x in col])
    r = math_("ADD", math_("ADD", ro, math_("MULTIPLY", math_("SUBTRACT", fine, .5), .22 if kind != "flat" else 0.)), math_("ADD", math_("MULTIPLY", dirt, .3), math_("MULTIPLY", math_("SUBTRACT", big, .5), .25 if kind != "flat" else 0.)), clamp=True); r = math_("SUBTRACT", r, math_("MULTIPLY", w, .12), clamp=True); mt = math_("MAXIMUM", math_("MULTIPLY", w, .9 if ec[0] > .19 and kind != "wood" else 0.), me)
    data = n("ShaderNodeCombineColor"); L.new(math_("MULTIPLY", math_("SUBTRACT", 1., math_("MULTIPLY", w, 1.6), clamp=True), paint), data.inputs[0]); L.new(r, data.inputs[1]); L.new(mt, data.inputs[2]); a2 = math_("ADD", math_("MULTIPLY", ao, .85), .15)
    # surface grain for the normal picture
    bump = n("ShaderNodeBump"); bump.inputs["Strength"].default_value = {"grain": .30, "wood": .35, "scratch": .10, "flat": 0.}[kind]; bump.inputs["Distance"].default_value = .0004; L.new(noise(900, detail=2) if kind == "grain" else fine if kind == "scratch" else noise(260, (2., 2., .1), 2), bump.inputs["Height"]); L.new(bev.outputs[0], bump.inputs["Normal"])
    em = n("ShaderNodeEmission"); bs = n("ShaderNodeBsdfDiffuse"); L.new(bump.outputs[0], bs.inputs["Normal"]); out = n("ShaderNodeOutputMaterial"); ti = n("ShaderNodeTexImage"); ti.image = img; ti.select = True; N.active = ti
    aoc = n("ShaderNodeCombineColor"); [L.new(a2, aoc.inputs[i]) for i in range(3)]
    def use(k): L.new({"c": c, "d": data.outputs[0], "o": aoc.outputs[0]}[k], em.inputs[0]) if k != "n" else None; L.new((bs if k == "n" else em).outputs[0], out.inputs[0])
    return m, use
def build(name, fn):
    t0 = time.time(); g = Gun(); fn(g); dg = bpy.context.evaluated_depsgraph_get(); img = bpy.data.images.new("bake", S, S, float_buffer=True, is_data=True); names = sorted({o["mat"] for o in g.parts}); pn = sorted({o["part"] for o in g.parts}); mats = {k: material(k, img) for k in names}; bm = bmesh.new(); lay = bm.faces.layers.int.new("part")
    for o in g.parts:
        me = o.evaluated_get(dg).to_mesh(); n0 = len(bm.faces); bm.from_mesh(me); bm.faces.ensure_lookup_table()
        for f in bm.faces[n0:]: f.material_index = names.index(o["mat"]); f[lay] = pn.index(o["part"]); f.smooth = True
        o.to_mesh_clear()
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bmesh.ops.dissolve_degenerate(bm, dist=1e-6, edges=bm.edges); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for k in names: me.materials.append(mats[k][0])
    me.set_sharp_from_angle(angle=.62); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=1.05, island_margin=.0015, scale_to_bounds=False, margin_method="FRACTION"); bpy.ops.object.mode_set(mode="OBJECT")
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.use_denoising = False; sc.render.bake.margin = 6; sc.render.threads_mode = "FIXED"; sc.render.threads = int(os.environ.get("THREADS", "2")); res = {}
    for k, smp in (("c", 10), ("d", 10), ("o", 12), ("n", 10)):
        for m in mats.values(): m[1](k)
        sc.cycles.samples = smp; bpy.ops.object.bake(type="NORMAL" if k == "n" else "EMIT"); a = np.empty(S * S * 4, np.float32); img.pixels.foreach_get(a); res[k] = a.reshape(S, S, 4)[::-1, :, :3].copy()
    srgb = lambda v: np.where(v < .0031308, v * 12.92, 1.055 * np.clip(v, 0, None) ** (1 / 2.4) - .055); pic = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255).round().astype("u1")); col = pic(np.concatenate([srgb(res["c"]), res["d"][..., :1] * .75 + .25], -1)); orm = pic(np.stack([res["o"][..., 0], res["d"][..., 1], res["d"][..., 2]], -1)).resize((S // 2,) * 2, 3); nor = pic(res["n"])
    # colour alpha = 0.25 … 1: how much paint sticks (kept above zero so that the picture compresses with its colours)
    me.calc_loop_triangles(); nl, nt = len(me.loops), len(me.loop_triangles); G = lambda c, k, n, d=np.float32: (lambda a: (c.foreach_get(k, a), a)[1])(np.empty(n, d)); co = G(me.vertices, "co", len(me.vertices) * 3).reshape(-1, 3); lv = G(me.loops, "vertex_index", nl, np.int32); lt = G(me.loop_triangles, "loops", nt * 3, np.int32); nn = G(me.corner_normals, "vector", nl * 3).reshape(-1, 3); uv = G(me.uv_layers.active.data, "uv", nl * 2).reshape(-1, 2) * [1, -1] + [0, 1]; part = G(me.attributes["part"].data, "value", len(me.polygons), np.int32)[G(me.loop_triangles, "polygon_index", nt, np.int32)]
    out = Glb(); mat = out.mat("gun", col, nor, orm, metal=1.); glow = out.mat("glow", factor=(.3, .95, 1, 1), rough=.3, emissive=(.25, .85, 1.)) if "core" in pn else None
    for i, p in enumerate(pn): t = lt.reshape(-1, 3)[part == i].ravel(); P, N, U, I = weld(co[lv[t]], nn[t], uv[t]); out.node(p, None, mesh=out.mesh([out.prim(P, N, U, I, glow if p == "core" else mat)]))
    for k, v in g.nodes.items(): out.node(k, None, translation=[float(x) for x in v])
    out.save(f"{OUT}/{name}.glb"); print(name, nt, "tris", os.path.getsize(f"{OUT}/{name}.glb") // 1024, "KB", round(time.time() - t0), "s", flush=True)

# ---------- scans from Poly Haven (CC0) ----------
def scan(name, src, keep, rot, move, scale, paint, nodes, size=1024, budget=None, shift={}):
    """keep: {object: part}; rot = turn around y (deg); move = after scaling; paint(rgb, uv part) → mask"""
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f"{C}/mod/{src}/{src}.gltf"); G2 = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float); a = math.radians(rot); R = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]]); out = Glb(); parts, tot = {}, 0; obs = [(bpy.data.objects[k], p) for k, p in keep.items()]
    for o, p in obs:
        b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-6); b.to_mesh(o.data); b.free(); o.data.calc_loop_triangles(); tot += len(o.data.loop_triangles)
    for o, p in obs:
        if budget and budget < tot: m = o.modifiers.new("d", "DECIMATE"); m.ratio = budget / tot; m.use_collapse_triangulate = True
        bpy.context.view_layer.update(); me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); M = np.array(o.matrix_world); nl, nt = len(me.loops), len(me.loop_triangles); F = lambda c, k, n, d=np.float32: (lambda a: (c.foreach_get(k, a), a)[1])(np.empty(n, d)); co = F(me.vertices, "co", len(me.vertices) * 3).reshape(-1, 3); lv = F(me.loops, "vertex_index", nl, np.int32); lt = F(me.loop_triangles, "loops", nt * 3, np.int32).reshape(-1, 3); nn = F(me.corner_normals, "vector", nl * 3).reshape(-1, 3); uv = F(me.uv_layers.active.data, "uv", nl * 2).reshape(-1, 2) * [1, -1] + [0, 1]; mi = F(me.loop_triangles, "material_index", nt, np.int32)
        P = (((co @ M[:3, :3].T + M[:3, 3]) @ G2.T + shift.get(o.name, (0, 0, 0))) * scale) @ R.T + move; N = nn @ np.linalg.inv(M[:3, :3]) @ G2.T @ R.T; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
        for q, mt in enumerate(o.data.materials):
            t = lt[mi == q].ravel()
            if len(t): parts.setdefault((p, mt.name), []).append((P[lv[t]], N[t], uv[t]))
    d = f"{C}/mod/{src}/textures"; F = sorted(os.listdir(d)); mats = {}; n3 = 0; meshes = {}
    def im(mt, k, sz, mode="RGB"): b = [f for f in F if f.startswith(mt + "_" + k)]; return Image.open(f"{d}/{min(b, key=len)}").convert(mode).resize((sz, sz), 3) if b else None
    for (p, mt), l in parts.items():
        if mt not in mats:
            if mt.endswith("glass"): mats[mt] = out.mat(mt, factor=(.02, .03, .05, 1), rough=.05, metal=.3)
            else:
                size_ = size // 2 if mt.endswith("accesories") else size; c = im(mt, "diff", size_); k = paint(np.asarray(c).astype(np.float32) / 255); c.putalpha(Image.fromarray(((k * .75 + .25) * 255).astype("u1"))); arm = im(mt, "arm", size_ // 2); ro, me_ = im(mt, "rough", size_ // 2, "L"), im(mt, "metal", size_ // 2, "L"); arm = arm or Image.merge("RGB", [Image.new("L", ro.size, 255), ro, me_ or Image.new("L", ro.size, 0)]); mats[mt] = out.mat("gun", c, im(mt, "nor", size_), arm, metal=1.)
        P, N, U = (np.concatenate([q[i] for q in l]) for i in range(3)); P, N, U, I = weld(P, N, U); n3 += len(I); meshes.setdefault(p, []).append(out.prim(P, N, U, I, mats[mt]))
    A = np.concatenate([q[0] for l in parts.values() for q in l]); print("  box", np.round(A.min(0), 3), np.round(A.max(0), 3))
    for p, pr in meshes.items(): out.node(p, None, mesh=out.mesh(pr))
    for k, v in nodes.items(): out.node(k, None, translation=list(v))
    out.save(f"{OUT}/{name}.glb"); print(name, n3, "tris", os.path.getsize(f"{OUT}/{name}.glb") // 1024, "KB", flush=True)
more.box, more.arc, more.pistol_frame = box, arc, pistol_frame; knives.box, knives.arc = box, arc
OWN = dict(lotse=lotse, brecher=brecher, stint=stint, kescher=kescher, leuchtturm=leuchtturm, walross=walross, moewe=moewe, anker=anker, messer=messer, nades=nades, **more.ALL, **knives.ALL)
for k in WHAT or [*OWN, "krabbe", "dorn"]:
    if k in OWN: build(k, OWN[k])
    elif k == "krabbe": q = "service_pistol_"; scan(k, "service_pistol", {q + "pistol_a": "body", q + "hammer_a": "body", q + "trigger_a": "body", q + "slide_a": "bolt", q + "magazine_loaded": "mag"}, 90, (0, .005, .005), 1., lambda c: np.clip(1.3 - (c.max(-1) > .62) * 2., 0, 1), dict(muzzle=(0, .068, -.178), eject=(.012, .072, -.03), hold=(-.004, -.012, 0)), budget=9000, shift={q + "magazine_loaded": (.1, 0, 0)})
    elif k == "dorn": q = "bolt_action_rifle_7_62"; scan(k, q, {q: "body", q + "_scope": "body", q + "_wrap": "body", q + "_trigger": "body", q + "_bolt_a": "bolt"}, 90, (0, -.015, -.267), .80, lambda c: np.clip((c[..., 0] - c[..., 2] * 1.5) * 7, 0, 1), dict(muzzle=(0, .028, -.745), eject=(.02, .04, -.08), hold=(0, .004, -.36)), budget=14000)
