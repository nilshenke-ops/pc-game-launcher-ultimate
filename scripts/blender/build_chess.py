# Renders the chess pieces in web/public/minigames/chess (front view from slightly above, transparent background,
# soft contact shadow) with Blender. Turned pieces are lathed from a profile, the knight is an extruded head.
# Usage: python build_chess.py web/public/minigames/chess 200   (needs Blender's Python module: pip install bpy)
import math, os, sys
import bpy, bmesh

OUT = sys.argv[1]
SIZE = int(sys.argv[2]) if len(sys.argv) > 2 else 200
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 80; sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"; sc.render.image_settings.compression = 100
    sc.view_settings.view_transform = "Standard"
    sc.render.resolution_x = SIZE; sc.render.resolution_y = SIZE
    w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (0.7, 0.75, 0.85, 1); bg.inputs[1].default_value = 0.6
    return sc


def material(dark):
    m = bpy.data.materials.new("piece"); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    if dark:
        b.inputs["Base Color"].default_value = (0.045, 0.045, 0.055, 1); b.inputs["Roughness"].default_value = 0.22
        b.inputs["Coat Weight"].default_value = 0.6; b.inputs["Coat Roughness"].default_value = 0.08
    else:
        b.inputs["Base Color"].default_value = (0.93, 0.88, 0.78, 1); b.inputs["Roughness"].default_value = 0.32
        b.inputs["Subsurface Weight"].default_value = 0.15; b.inputs["Coat Weight"].default_value = 0.35
    return m


def link(me, name, mat):
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); ob.data.materials.append(mat)
    for p in ob.data.polygons: p.use_smooth = True
    return ob


def lathe(profile, mat, segs=72, name="lathe"):
    """profile: list of (radius, height) from the bottom centre to the top centre."""
    bm = bmesh.new(); rings = []
    for r, z in profile:
        if r < 1e-4: rings.append([bm.verts.new((0, 0, z))]); continue
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * k / segs), r * math.sin(2 * math.pi * k / segs), z)) for k in range(segs)])
    for a, b in zip(rings, rings[1:]):
        if len(a) == 1 and len(b) == 1: continue
        if len(a) == 1:
            for k in range(segs): bm.faces.new((a[0], b[k], b[(k + 1) % segs]))
        elif len(b) == 1:
            for k in range(segs): bm.faces.new((a[k], a[(k + 1) % segs], b[0]))
        else:
            for k in range(segs): bm.faces.new((a[k], a[(k + 1) % segs], b[(k + 1) % segs], b[k]))
    bm.normal_update(); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = link(me, name, mat)
    ob.modifiers.new("n", "WEIGHTED_NORMAL")
    return ob


def arc(cx, cz, r, a0, a1, n=12):
    """Points of a circle arc in the (radius, height) plane, angles in degrees (0 = outwards, 90 = up)."""
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * k / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]


BASE = [(0, 0), (0.40, 0), (0.41, 0.03), (0.40, 0.06), (0.36, 0.08), (0.36, 0.11), (0.31, 0.13), (0.29, 0.16)]


def sphere(x, y, z, r, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=(x, y, z))
    ob = bpy.context.active_object; ob.data.materials.append(mat); bpy.ops.object.shade_smooth(); return ob


def box(x, y, z, sx, sy, sz, mat, bev=0.015):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); ob = bpy.context.active_object
    ob.scale = (sx, sy, sz); bpy.ops.object.transform_apply(scale=True)
    ob.data.materials.append(mat)
    m = ob.modifiers.new("b", "BEVEL"); m.width = bev; m.segments = 3
    return ob


def cut(target, cutter):
    m = target.modifiers.new("cut", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = cutter; m.solver = "EXACT"
    cutter.hide_render = True


def pawn(mat):
    lathe(BASE + [(0.24, 0.2), (0.17, 0.3), (0.12, 0.43), (0.19, 0.46), (0.19, 0.49), (0.11, 0.52)] + arc(0, 0.64, 0.15, -60, 90, 16), mat)


def rook(mat):
    body = lathe(BASE + [(0.26, 0.2), (0.24, 0.3), (0.21, 0.62), (0.27, 0.66), (0.29, 0.7), (0.29, 0.95), (0.21, 0.95), (0.21, 0.86), (0, 0.86)], mat)
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        c = box(0.3 * math.cos(a), 0.3 * math.sin(a), 0.95, 0.24, 0.07, 0.18, mat, 0)
        c.rotation_euler = (0, 0, a + math.pi / 2); cut(body, c)


def bishop(mat):
    mitre = [(0.13, 0.70), (0.165, 0.76), (0.175, 0.83), (0.16, 0.9), (0.12, 0.97), (0.065, 1.03), (0.03, 1.06), (0.02, 1.07)]
    body = lathe(BASE + [(0.25, 0.2), (0.16, 0.34), (0.11, 0.58), (0.19, 0.62), (0.19, 0.66), (0.11, 0.69)] + mitre + [(0, 1.07)], mat)
    sphere(0, 0, 1.11, 0.045, mat)
    c = box(0.08, 0, 0.92, 0.03, 0.5, 0.16, mat, 0); c.rotation_euler = (0, math.radians(-35), 0); cut(body, c)


def queen(mat):
    lathe(BASE + [(0.28, 0.2), (0.17, 0.42), (0.12, 0.74), (0.2, 0.79), (0.2, 0.83), (0.12, 0.86), (0.17, 0.98), (0.23, 1.07), (0.2, 1.08), (0.1, 1.07), (0, 1.1)], mat)
    for k in range(9):
        a = 2 * math.pi * k / 9
        sphere(0.215 * math.cos(a), 0.215 * math.sin(a), 1.09, 0.042, mat)
    sphere(0, 0, 1.15, 0.065, mat)


def king(mat):
    lathe(BASE + [(0.28, 0.2), (0.18, 0.42), (0.13, 0.78), (0.21, 0.83), (0.21, 0.87), (0.13, 0.9), (0.2, 1.06), (0.21, 1.1), (0.15, 1.13), (0, 1.13)], mat)
    box(0, 0, 1.25, 0.07, 0.07, 0.26, mat, 0.012)
    box(0, 0, 1.27, 0.2, 0.07, 0.07, mat, 0.012)


def knight(mat, dark):
    lathe(BASE + [(0.27, 0.2), (0.24, 0.24), (0, 0.24)], mat)
    # side silhouette of the head (x, z), facing left
    sil = [(0.24, 0.22), (0.26, 0.42), (0.22, 0.62), (0.15, 0.82), (0.07, 0.98), (0.07, 1.1), (0.0, 1.02), (-0.06, 1.08), (-0.1, 0.98),
           (-0.2, 0.9), (-0.3, 0.78), (-0.36, 0.68), (-0.35, 0.61), (-0.29, 0.58), (-0.16, 0.61), (-0.08, 0.55), (-0.13, 0.45), (-0.2, 0.34), (-0.22, 0.22)]
    bm = bmesh.new(); th = 0.13
    front = [bm.verts.new((x, -th, z)) for x, z in sil]; back = [bm.verts.new((x, th, z)) for x, z in sil]
    bm.faces.new(front); bm.faces.new(list(reversed(back)))
    n = len(sil)
    for i in range(n): j = (i + 1) % n; bm.faces.new((front[i], back[i], back[j], front[j]))
    bm.normal_update(); me = bpy.data.meshes.new("head"); bm.to_mesh(me); bm.free()
    head = link(me, "head", mat)
    bv = head.modifiers.new("b", "BEVEL"); bv.width = 0.06; bv.segments = 5; bv.limit_method = "NONE"
    head.modifiers.new("s", "SUBSURF").levels = 2
    eye_mat = material(not dark)
    for side in (-1, 1): sphere(-0.13, side * (th + 0.02), 0.84, 0.03, eye_mat)
    # mane ridge
    for k in range(5):
        t = k / 4
        sphere(0.2 - 0.14 * t, 0, 0.5 + 0.45 * t, 0.07, mat)


def render(name, build, dark):
    sc = reset(); mat = material(dark)
    if build is knight: knight(mat, dark)
    else: build(mat)
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, 0)); pl = bpy.context.active_object; pl.is_shadow_catcher = True
    key = bpy.data.lights.new("key", "AREA"); key.energy = 260; key.size = 2.5
    ko = bpy.data.objects.new("key", key); bpy.context.collection.objects.link(ko); ko.location = (-2.2, -2.6, 3.2); ko.rotation_euler = (math.radians(50), 0, math.radians(-40))
    rim = bpy.data.lights.new("rim", "AREA"); rim.energy = 180 if dark else 90; rim.size = 2
    ro = bpy.data.objects.new("rim", rim); bpy.context.collection.objects.link(ro); ro.location = (2.0, 2.5, 2.2); ro.rotation_euler = (math.radians(-55), 0, math.radians(140))
    cam = bpy.data.cameras.new("cam"); cam.type = "ORTHO"; cam.ortho_scale = 1.62
    co = bpy.data.objects.new("cam", cam); bpy.context.collection.objects.link(co); sc.camera = co
    tilt = math.radians(72)
    co.rotation_euler = (tilt, 0, 0); co.location = (0, -6 * math.sin(tilt), 0.66 + 6 * math.cos(tilt))
    sc.render.filepath = os.path.join(OUT, f"{'b' if dark else 'w'}{name}.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    only = sys.argv[3] if len(sys.argv) > 3 else None
    for name, fn in [("p", pawn), ("r", rook), ("n", knight), ("b", bishop), ("q", queen), ("k", king)]:
        for dark in (False, True):
            if only and only != name: continue
            render(name, fn, dark)
            print("rendered", name, dark)
