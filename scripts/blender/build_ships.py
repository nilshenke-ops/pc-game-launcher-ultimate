# Renders the Battleship sprites in web/public/minigames/ships (top view, transparent, soft shadow) with Blender.
# Usage: python build_ships.py web/public/minigames/ships 96   (needs Blender's Python module: pip install bpy)
import math, sys, os
import bpy, bmesh
from mathutils import Vector

OUT = sys.argv[1]
CELL = int(sys.argv[2]) if len(sys.argv) > 2 else 96
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = 96
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.compression = 100
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (0.55, 0.65, 0.8, 1); bg.inputs[1].default_value = 0.55
    return sc


def mat(name, rgb, rough=0.55, metal=0.25, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = 2.0
    return m


def bevel(obj, w=0.02, seg=3):
    m = obj.modifiers.new("b", "BEVEL"); m.width = w; m.segments = seg; m.limit_method = "ANGLE"
    obj.modifiers.new("n", "WEIGHTED_NORMAL")


def prism(name, outline, z0, z1, material, bev=0.025):
    """Extrudes a 2D outline (list of (x, y)) from z0 to z1."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bot = [bm.verts.new((x, y, z0)) for x, y in outline]
    top = [bm.verts.new((x, y, z1)) for x, y in outline]
    bm.faces.new(list(reversed(bot))); bm.faces.new(top)
    n = len(outline)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    bm.normal_update(); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    ob.data.materials.append(material)
    if bev: bevel(ob, bev)
    return ob


def box(name, cx, cy, sx, sy, z0, z1, material, bev=0.02):
    return prism(name, [(cx - sx / 2, cy - sy / 2), (cx + sx / 2, cy - sy / 2), (cx + sx / 2, cy + sy / 2), (cx - sx / 2, cy + sy / 2)], z0, z1, material, bev)


def cyl(name, cx, cy, r, z0, z1, material, verts=32, bev=0.01):
    pts = [(cx + r * math.cos(a), cy + r * math.sin(a)) for a in (2 * math.pi * k / verts for k in range(verts))]
    return prism(name, pts, z0, z1, material, bev)


def hull_outline(L, W, bow=0.9, stern=0.18, steps=14):
    """Ship outline along x (stern at x=0, bow at x=L): a pointed, curved bow and a slightly rounded stern."""
    half = W / 2; pts = []
    for k in range(steps + 1):  # starboard side, stern → bow
        t = k / steps; x = stern + (L - bow - stern) * t
        pts.append((x, -half))
    for k in range(1, steps + 1):  # curved bow, starboard → tip
        t = k / steps; x = L - bow + bow * t
        pts.append((x, -half * math.cos(t * math.pi / 2) ** 0.8))
    for k in range(steps - 1, 0, -1):  # tip → port
        t = k / steps; x = L - bow + bow * t
        pts.append((x, half * math.cos(t * math.pi / 2) ** 0.8))
    for k in range(steps, -1, -1):
        t = k / steps; x = stern + (L - bow - stern) * t
        pts.append((x, half))
    for k in range(1, 8):  # rounded stern
        a = math.pi / 2 + math.pi * k / 8
        pts.append((stern + stern * 0.9 * math.cos(a), half * math.sin(a)))
    return pts


def scaled(outline, f, dx=0.0):
    cx = sum(p[0] for p in outline) / len(outline)
    return [((x - cx) * f + cx + dx, y * f) for x, y in outline]


M = {}


def materials():
    M["hull"] = mat("hull", (0.30, 0.34, 0.40), 0.5, 0.35)
    M["hull_dark"] = mat("hull_dark", (0.16, 0.18, 0.22), 0.55, 0.3)
    M["deck"] = mat("deck", (0.44, 0.48, 0.53), 0.65, 0.15)
    M["wood"] = mat("wood", (0.52, 0.40, 0.27), 0.7, 0.0)
    M["super"] = mat("super", (0.66, 0.70, 0.75), 0.45, 0.2)
    M["gun"] = mat("gun", (0.36, 0.40, 0.46), 0.4, 0.5)
    M["black"] = mat("black", (0.05, 0.055, 0.06), 0.5, 0.2)
    M["runway"] = mat("runway", (0.22, 0.24, 0.27), 0.8, 0.05)
    M["paint"] = mat("paint", (0.92, 0.92, 0.88), 0.6, 0.0)
    M["yellow"] = mat("yellow", (0.95, 0.75, 0.15), 0.6, 0.0)
    M["glass"] = mat("glass", (0.15, 0.35, 0.5), 0.15, 0.6)
    M["red"] = mat("red", (0.75, 0.1, 0.08), 0.5, 0.0, emit=(1.0, 0.15, 0.1))
    M["green"] = mat("green", (0.1, 0.7, 0.2), 0.5, 0.0, emit=(0.15, 1.0, 0.3))
    M["shadow"] = None


def turret(name, x, y, r, facing, barrels=2, z=0.42):
    cyl(name, x, y, r, z, z + 0.11, M["gun"], 28, 0.015)
    sgn = 1 if facing > 0 else -1
    for b in range(barrels):
        off = (b - (barrels - 1) / 2) * r * 0.42
        box(f"{name}_b{b}", x + sgn * (r + 0.2), y + off, 0.46, 0.045, z + 0.04, z + 0.09, M["gun"], 0.008)


def hull(L, W, z_top=0.32, bow=0.9):
    o = hull_outline(L, W, bow)
    prism("hull", o, 0.0, z_top, M["hull"], 0.03)
    prism("deck", scaled(o, 0.9), z_top, z_top + 0.035, M["deck"], 0.01)
    return o


def carrier(L):
    W = 0.74
    o = hull_outline(L, W * 0.8, 0.7)
    prism("hull", o, 0.0, 0.3, M["hull"], 0.03)
    # angled flight deck, wider than the hull
    fd = [(0.12, -W / 2), (L - 0.55, -W / 2), (L - 0.15, -W * 0.18), (L - 0.15, W * 0.28), (L * 0.55, W / 2 + 0.02), (0.12, W / 2)]
    prism("flight", fd, 0.3, 0.37, M["runway"], 0.015)
    # markings: centre line dashes, edge lines, landing zone
    for k in range(int((L - 0.9) / 0.32)):
        box(f"dash{k}", 0.35 + k * 0.32, 0.0, 0.16, 0.022, 0.37, 0.376, M["paint"], 0)
    box("edgeA", L / 2 - 0.1, -W / 2 + 0.05, L - 0.7, 0.012, 0.37, 0.376, M["paint"], 0)
    box("edgeB", L / 2 - 0.1, W / 2 - 0.05, L - 0.7, 0.012, 0.37, 0.376, M["paint"], 0)
    for k in range(4):
        box(f"stop{k}", 0.45 + k * 0.06, 0.0, 0.025, 0.36, 0.37, 0.376, M["yellow"], 0)
    # island on the starboard side
    box("island", L * 0.62, -W / 2 + 0.12, 0.7, 0.2, 0.37, 0.62, M["super"], 0.02)
    box("bridge", L * 0.66, -W / 2 + 0.11, 0.2, 0.17, 0.62, 0.7, M["glass"], 0.01)
    cyl("radar", L * 0.56, -W / 2 + 0.11, 0.05, 0.62, 0.75, M["gun"], 16)
    box("ant", L * 0.56, -W / 2 + 0.11, 0.24, 0.02, 0.75, 0.77, M["gun"], 0.004)
    # parked jets (simple delta shapes)
    half = [(1.0, 0.0), (0.55, 0.07), (0.1, 0.1), (-0.15, 0.62), (-0.38, 0.62), (-0.28, 0.1), (-0.62, 0.09), (-0.8, 0.34), (-0.95, 0.34), (-0.92, 0.0)]
    shape = half + [(x, -y) for x, y in reversed(half[1:-1])]
    for k, (x, y, a) in enumerate([(1.0, 0.2, 2.4), (1.45, 0.22, 2.4), (1.9, 0.21, 2.4), (2.55, -0.12, 0.0), (3.45, 0.24, 2.5)]):
        sz = 0.15
        pts = [(x + sz * (px * math.cos(a) - py * math.sin(a)), y + sz * (px * math.sin(a) + py * math.cos(a))) for px, py in shape]
        prism(f"jet{k}", pts, 0.376, 0.405, M["super"], 0.004)
        box(f"canopy{k}", x + sz * 0.45 * math.cos(a), y + sz * 0.45 * math.sin(a), 0.035, 0.022, 0.405, 0.415, M["glass"], 0.004)
    return o


def battleship(L):
    hull(L, 0.66)
    box("plank", L * 0.48, 0, L * 0.62, 0.3, 0.35, 0.36, M["wood"], 0)
    turret("t1", L - 1.05, 0, 0.17, 1, 3)
    turret("t2", L - 1.55, 0, 0.16, 1, 3, 0.5)
    turret("t3", 0.75, 0, 0.17, -1, 3)
    box("super1", L * 0.5, 0, 0.95, 0.36, 0.35, 0.58, M["super"])
    box("super2", L * 0.55, 0, 0.45, 0.26, 0.58, 0.74, M["super"])
    box("bridge", L * 0.6, 0, 0.12, 0.27, 0.74, 0.8, M["glass"], 0.006)
    cyl("funnel", L * 0.42, 0, 0.09, 0.58, 0.82, M["hull_dark"], 24)
    cyl("funnel_top", L * 0.42, 0, 0.07, 0.82, 0.84, M["black"], 24, 0.004)
    cyl("mast", L * 0.52, 0, 0.03, 0.74, 0.95, M["gun"], 12, 0.004)
    box("yard", L * 0.52, 0, 0.03, 0.34, 0.93, 0.95, M["gun"], 0.004)
    for k in range(3):
        cyl(f"aa{k}", L * 0.36 + k * 0.32, 0.25, 0.045, 0.35, 0.43, M["gun"], 12)
        cyl(f"ab{k}", L * 0.36 + k * 0.32, -0.25, 0.045, 0.35, 0.43, M["gun"], 12)


def cruiser(L):
    hull(L, 0.56, 0.3, 0.75)
    turret("t1", L - 0.85, 0, 0.13, 1, 2)
    turret("t2", 0.62, 0, 0.13, -1, 2)
    box("super1", L * 0.5, 0, 0.8, 0.3, 0.33, 0.52, M["super"])
    box("bridge", L * 0.62, 0, 0.1, 0.24, 0.52, 0.58, M["glass"], 0.006)
    box("super2", L * 0.5, 0, 0.36, 0.22, 0.52, 0.64, M["super"])
    cyl("funnel", L * 0.4, 0, 0.075, 0.52, 0.72, M["hull_dark"], 24)
    cyl("funnel_top", L * 0.4, 0, 0.055, 0.72, 0.74, M["black"], 24, 0.004)
    cyl("radar", L * 0.55, 0, 0.06, 0.64, 0.7, M["gun"], 20)
    box("heli", 0.38, 0, 0.32, 0.34, 0.33, 0.335, M["runway"], 0)
    box("hmark", 0.38, 0, 0.16, 0.02, 0.335, 0.34, M["paint"], 0)


def submarine(L):
    # a long cigar shape that only just breaks the surface
    pts = []
    for k in range(48):
        a = 2 * math.pi * k / 48; x = L / 2 + (L / 2 - 0.12) * math.cos(a); y = 0.24 * math.sin(a)
        if x > L / 2: y *= (1 - ((x - L / 2) / (L / 2)) ** 3) ** 0.6 + 0.0001
        pts.append((x, y))
    prism("hull", pts, 0.0, 0.2, M["hull_dark"], 0.07)
    prism("deck", scaled(pts, 0.78), 0.2, 0.23, M["hull_dark"], 0.03)
    box("sail", L * 0.58, 0, 0.5, 0.15, 0.23, 0.52, M["hull_dark"], 0.05)
    box("planes", L * 0.6, 0, 0.1, 0.5, 0.42, 0.45, M["hull_dark"], 0.02)
    box("rudder", 0.18, 0, 0.05, 0.42, 0.1, 0.24, M["hull_dark"], 0.01)
    for k in range(6):
        cyl(f"hatch{k}", L * 0.25 + k * 0.12, 0, 0.035, 0.23, 0.24, M["black"], 12, 0.003)
    cyl("periscope", L * 0.62, 0, 0.018, 0.52, 0.62, M["gun"], 10, 0.003)


def patrol(L):
    hull(L, 0.46, 0.26, 0.6)
    box("cabin", L * 0.48, 0, 0.5, 0.3, 0.29, 0.48, M["super"], 0.03)
    box("window", L * 0.62, 0, 0.08, 0.26, 0.4, 0.47, M["glass"], 0.006)
    cyl("gun", L - 0.45, 0, 0.07, 0.29, 0.36, M["gun"], 20)
    box("barrel", L - 0.25, 0, 0.3, 0.03, 0.31, 0.34, M["gun"], 0.005)
    cyl("mast", L * 0.45, 0, 0.025, 0.48, 0.62, M["gun"], 10, 0.003)
    cyl("red", L * 0.5, 0.17, 0.025, 0.29, 0.33, M["red"], 10, 0.003)
    cyl("green", L * 0.5, -0.17, 0.025, 0.29, 0.33, M["green"], 10, 0.003)
    box("aft", 0.3, 0, 0.25, 0.28, 0.29, 0.3, M["wood"], 0)


def render(name, build, L):
    sc = reset(); materials()
    build(L)
    # shadow catcher under the ship
    bpy.ops.mesh.primitive_plane_add(size=1, location=(L / 2, 0, 0.02)); pl = bpy.context.active_object
    pl.scale = (L * 3, 3, 1); pl.is_shadow_catcher = True
    # light: warm key from the upper left, cool fill
    sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 3.2; sun.angle = math.radians(6); sun.color = (1.0, 0.96, 0.9)
    so = bpy.data.objects.new("sun", sun); bpy.context.collection.objects.link(so)
    so.rotation_euler = (math.radians(38), math.radians(-22), math.radians(-35))
    for vert in (False, True):
        cam = bpy.data.cameras.new("cam"); cam.type = "ORTHO"
        co = bpy.data.objects.new("cam", cam); bpy.context.collection.objects.link(co); sc.camera = co
        co.location = (L / 2, 0, 10)
        co.rotation_euler = (0, 0, math.radians(90) if vert else 0)
        cam.ortho_scale = L * 1.05
        sc.render.resolution_x = CELL if vert else CELL * L
        sc.render.resolution_y = CELL * L if vert else CELL
        sc.render.filepath = os.path.join(OUT, f"{name}-{'v' if vert else 'h'}.png")
        bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(co)


if __name__ == "__main__":
    only = sys.argv[3] if len(sys.argv) > 3 else None
    for name, fn, L in [("carrier", carrier, 5), ("battleship", battleship, 4), ("cruiser", cruiser, 3), ("submarine", submarine, 3), ("patrol", patrol, 2)]:
        if only and only != name: continue
        render(name, fn, L)
        print("rendered", name)
