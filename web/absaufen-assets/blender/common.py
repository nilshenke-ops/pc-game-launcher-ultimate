"""Shared helpers for all ABSAUFEN! model scripts: palette, materials, chunky bevelled shapes,
vertex-colour shading (baked ambient occlusion) and GLB export. Units are metres, +Z is up,
models stand with their origin on the floor. Run e.g.  blender -b -P props.py"""
import bpy, bmesh, math, os, random, sys
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "models")

def hex_rgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

PAL = {k: hex_rgb(v) for k, v in dict(
    night="#0E3B43", sea="#2F7F79", coral="#F2694B", brass="#D9A441", cream="#F6E7C8", ink="#10202B",
    wood="#8A5A36", wood2="#6E442A", wood3="#A8744A", velvet="#8E2F35", green="#4F8A4C", steel="#7C8F93",
    rust="#9A5B3C", white="#F4F1E8", black="#1A1A1E", rope="#C9A56B", glass="#9FD8DA", glow="#FFD98A",
    redglow="#FF6A4A", gold="#F1C155", pink="#D9708C", sand="#D7BC86").items()}

MATS = {}
def material(kind):
    """matte | brass | glass | glow | tint : every model shares these five materials."""
    if kind in MATS: return MATS[kind]
    m = bpy.data.materials.new(kind)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    attr = nt.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "Col"
    nt.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = {"brass": 0.28, "glass": 0.08}.get(kind, 0.85)
    bsdf.inputs["Metallic"].default_value = 0.85 if kind == "brass" else 0.0
    if kind == "glass":
        bsdf.inputs["Alpha"].default_value = 0.35
        m.blend_method = "BLEND"
    if kind == "glow":
        nt.links.new(attr.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 1.0
    MATS[kind] = m
    return m

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()

_count = [0]
def mesh_obj(name, bm, color, mat="matte", jitter=0.0, seed=1):
    _count[0] += 1; name = f"{name}_{_count[0]}" # Blender takes long to find a free name among thousands of equal ones
    me = bpy.data.meshes.new(name)
    if jitter:  # slightly crooked: the toy look
        r = random.Random(seed)
        for v in bm.verts:
            v.co += Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))) * jitter
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(material(mat))
    rgb = PAL[color] if isinstance(color, str) else color
    attr = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    for d in attr.data:
        d.color = (*rgb, 1)
    return ob

def bevel_bm(bm, width, segments=2):
    if width > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=width, segments=segments, affect="EDGES", profile=0.6, clamp_overlap=True)

def place(ob, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    ob.location, ob.rotation_euler, ob.scale = loc, rot, scale
    return ob

def box(size, loc=(0, 0, 0), color="wood", mat="matte", bevel=None, rot=(0, 0, 0), jitter=0.0, cuts=0, seg=2):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if cuts:
        bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=cuts, use_grid_fill=True)
    b = min(size) * 0.18 if bevel is None else bevel
    if b > 0:
        sharp = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > 0.6]
        bmesh.ops.bevel(bm, geom=sharp, offset=b, segments=seg if b > 0.03 else 1, affect="EDGES", profile=0.6, clamp_overlap=True)
    return place(mesh_obj("box", bm, color, mat, jitter), loc, rot)

def cyl(r, h, loc=(0, 0, 0), color="wood", mat="matte", sides=14, r2=None, bevel=None, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=sides, radius1=r, radius2=r if r2 is None else r2, depth=h)
    b = min(r, h) * 0.18 if bevel is None else bevel
    if b > 0:
        sharp = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > 0.9]
        bmesh.ops.bevel(bm, geom=sharp, offset=b, segments=2, affect="EDGES", profile=0.6, clamp_overlap=True)
    return place(mesh_obj("cyl", bm, color, mat), loc, rot)

def ball(r, loc=(0, 0, 0), color="coral", mat="matte", sub=2, scale=(1, 1, 1), rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    return place(mesh_obj("ball", bm, color, mat), loc, rot, scale)

def lathe(profile, loc=(0, 0, 0), color="brass", mat="matte", sides=16, rot=(0, 0, 0)):
    """profile: list of (radius, height) from bottom to top."""
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for a in (2 * math.pi * i / sides for i in range(sides))])
    for a, b in zip(rings, rings[1:]):
        for i in range(sides):
            bm.faces.new((a[i], a[(i + 1) % sides], b[(i + 1) % sides], b[i]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return place(mesh_obj("lathe", bm, color, mat), loc, rot)

def torus(R, r, loc=(0, 0, 0), color="brass", mat="matte", seg=20, sides=8, rot=(0, 0, 0), arc=2 * math.pi):
    bm = bmesh.new()
    full = arc >= 2 * math.pi - 1e-3
    n = seg if full else seg + 1
    rings = []
    for i in range(n):
        a = arc * i / seg
        rings.append([bm.verts.new(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
                      for b in (2 * math.pi * j / sides for j in range(sides))])
    for i in range(seg):
        a, b = rings[i], rings[(i + 1) % n]
        for j in range(sides):
            bm.faces.new((a[j], b[j], b[(j + 1) % sides], a[(j + 1) % sides]))
    if not full:
        bm.faces.new(rings[0]); bm.faces.new(list(reversed(rings[-1])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return place(mesh_obj("torus", bm, color, mat), loc, rot)

def tube(points, r, color="brass", mat="matte", sides=8):
    """A thick pipe through the given points."""
    parts = []
    for a, b in zip(points, points[1:]):
        a, b = Vector(a), Vector(b)
        d = b - a
        ob = cyl(r, d.length, (a + b) / 2, color, mat, sides=sides, bevel=0)
        ob.rotation_mode = "QUATERNION"
        ob.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
        parts.append(ob)
    for p in points[1:-1]:
        parts.append(ball(r * 1.15, p, color, mat, sub=1))
    return parts

def flat(objs):
    for o in objs:
        if isinstance(o, (list, tuple)): yield from flat(o)
        else: yield o

BIG = [0]
def unfight(objs):
    """Two faces of different colour in the same plane flicker. The later part grows by a hair (1.2 mm a step) so that it lies on top."""
    import numpy as np
    if BIG[0]: # whole landscapes: their layers lie at heights of their own, and comparing every face with every other would take for ever
        v = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
        if max(max(p[k] for p in v) - min(p[k] for p in v) for k in range(2)) > BIG[0]: return
    parts = []
    for o in objs:
        me = o.data; faces = []
        for p in me.polygons:
            if p.area < 1e-6: continue
            c = [me.vertices[i].co for i in p.vertices]
            faces.append((*p.normal, p.normal.dot(p.center), *(min(v[k] for v in c) for k in range(3)), *(max(v[k] for v in c) for k in range(3))))
        parts.append((np.array(faces).reshape(-1, 10), tuple(round(x, 3) for x in me.color_attributes["Col"].data[0].color[:3]) if len(me.loops) else None))
    full = [f for f, _ in parts if len(f)]
    if len(full) < 2: return
    size = float(np.linalg.norm(np.max([f[:, 7:].max(0) for f in full], 0) - np.min([f[:, 4:7].min(0) for f in full], 0)))
    step, rank = max(0.0012, size * 0.0004), []
    for i, (a, ca) in enumerate(parts):
        level = 0
        for j in range(i):
            b, cb = parts[j]
            if ca == cb or not len(a) or not len(b) or rank[j] < level: continue
            if (a[:, 4:7].min(0) > b[:, 7:].max(0)).any() or (b[:, 4:7].min(0) > a[:, 7:].max(0)).any(): continue
            same = (a[:, None, :3] * b[None, :, :3]).sum(2) > 0.995
            near = np.abs(a[:, None, 3] - b[None, :, 3]) < step * 0.9
            lap = np.minimum(a[:, None, 7:], b[None, :, 7:]) - np.maximum(a[:, None, 4:7], b[None, :, 4:7])
            if (same & near & (np.sort(lap, axis=2)[:, :, 1] > 0.004) & (lap.min(2) > -0.003)).any(): level = rank[j] + 1
        rank.append(level)
        if level:
            bm = bmesh.new(); bm.from_mesh(objs[i].data); bm.normal_update()
            move = [v.normal * (step * level * min(2.0, v.calc_shell_factor())) for v in bm.verts]
            for v, m in zip(bm.verts, move): v.co += m
            bm.to_mesh(objs[i].data); bm.free()

def join(name, *objs, origin=(0, 0, 0)):
    """Applies all transforms and merges into one object with its origin at `origin`."""
    objs = list(flat(objs))
    bpy.context.view_layer.update()
    verts_offset = Matrix.Translation(-Vector(origin))
    for o in objs:
        o.data.transform(verts_offset @ o.matrix_world)
        o.matrix_world = Matrix.Identity(4)
    unfight(objs)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = name
    ob.data.name = name
    ob.location = origin
    return ob

def shade(ob, strength=0.55, ground=True):
    """Bakes soft ambient occlusion plus a gentle top light into the vertex colours."""
    me = ob.data
    bm = bmesh.new(); bm.from_mesh(me)
    bm.verts.ensure_lookup_table(); bm.normal_update()
    tree = BVHTree.FromBMesh(bm)
    r = random.Random(3)
    dirs = []
    while len(dirs) < 24:
        v = Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1)))
        if 0.1 < v.length <= 1: dirs.append(v.normalized())
    base_z = ob.location.z
    for poly in me.polygons: poly.use_smooth = True
    me.use_auto_smooth = True
    me.auto_smooth_angle = 0.65
    me.calc_normals_split()
    cache = {}
    col = me.color_attributes["Col"].data
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            v = me.vertices[vi]
            n = me.loops[li].normal.copy()
            key = (vi, round(n.x, 2), round(n.y, 2), round(n.z, 2))
            if key in cache: hit, total = cache[key]
            else:
                p = v.co + n * 0.02
                hit = total = 0
                for d in dirs:
                    if d.dot(n) <= 0.15: continue
                    total += 1
                    if tree.ray_cast(p, d, 0.6)[0] is not None: hit += 1
                cache[key] = (hit, total)
            ao = 1 - strength * (hit / total if total else 0)
            top = 0.88 + 0.16 * max(0, n.z)
            if ground:
                top *= 0.82 + 0.18 * min(1, max(0, (v.co.z + base_z) / 0.7))
            c = col[li].color
            col[li].color = (c[0] * ao * top, c[1] * ao * top, c[2] * ao * top, 1)
    bm.free()

def tris(ob):
    ob.data.calc_loop_triangles()
    return len(ob.data.loop_triangles)

def export(filename, budget=None, shade_kw=None):
    os.makedirs(OUT, exist_ok=True)
    total = 0
    for ob in [o for o in bpy.context.scene.collection.objects if o.type == "MESH"]:
        shade(ob, **(shade_kw or {}))
        t = tris(ob); total += t
        if budget and t > budget.get(ob.name.split(".")[0], budget.get("*", 10 ** 9)):
            print("OVER BUDGET", ob.name, t)
    path = os.path.abspath(os.path.join(OUT, filename))
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=True,
                              export_texcoords=False, export_animations=False, export_colors=True)
    names = sorted(o.name for o in bpy.context.scene.collection.objects)
    print(f"EXPORT {filename}: {len(names)} objects, {total} triangles, {os.path.getsize(path) // 1024} KB")

def preview(filename, out_dir):
    """Renders every top level object from three angles into one contact sheet per file (Workbench)."""
    scene = bpy.context.scene
    tops = [o for o in scene.collection.objects if o.parent is None and o.type in ("MESH", "EMPTY")]
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 12
    scene.cycles.use_denoising = False
    scene.view_settings.view_transform = "Standard"
    sun = bpy.data.lights.new("s", "SUN"); sun.energy = 2.6; sun.color = (1, 0.93, 0.82)
    so = bpy.data.objects.new("s", sun); scene.collection.objects.link(so); so.rotation_euler = (0.75, 0.35, 0.3)
    # lay the objects out in a grid, three turned copies each
    cols = min(5, max(1, len(tops)))
    cell = 1.0
    keep = []
    for o in tops:
        fam = [o] + list(o.children_recursive)
        pts = [f.matrix_world @ Vector(c) for f in fam if f.type == "MESH" for c in f.bound_box]
        size = max(max(p[i] for p in pts) - min(p[i] for p in pts) for i in range(3))
        keep.append((o, fam, size))
    for i, (o, fam, size) in enumerate(keep):
        s = 1.0 / max(size, 0.01)
        for k, ang in enumerate((0.5, 2.6, -1.3)):
            holder = bpy.data.objects.new("h", None)
            scene.collection.objects.link(holder)
            holder.location = ((i % cols) * 3.6 + k * 1.12 * cell, 0, -(i // cols) * 1.35)
            holder.rotation_euler = (0, 0, ang)
            holder.scale = (s, s, s)
            for f in fam:
                if f.type != "MESH": continue
                d = f.copy(); scene.collection.objects.link(d)
                d.parent = holder
                d.matrix_parent_inverse = Matrix.Identity(4)
                d.matrix_basis = f.matrix_world.copy()
        for f in fam: f.hide_render = True
    rows = (len(keep) + cols - 1) // cols
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"
    w, h = cols * 3.6, rows * 1.35 + 0.2
    cam.ortho_scale = max(w, h)
    co = bpy.data.objects.new("c", cam); scene.collection.objects.link(co); scene.camera = co
    centre = Vector((w / 2 - 0.6, 0, -(rows - 1) * 1.35 / 2 + 0.45))
    direction = Vector((0, -1, 0.42)).normalized()
    co.location = centre + direction * 30
    co.rotation_euler = (-direction).to_track_quat("-Z", "Y").to_euler()
    world = bpy.data.worlds.new("w"); scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.09, 0.2, 0.23, 1)
    scene.render.resolution_x = 1600
    scene.render.resolution_y = int(1600 * h / w)
    scene.render.filepath = os.path.join(out_dir, filename)
    bpy.ops.render.render(write_still=True)

def preview_dir():
    if "--" in sys.argv and sys.argv.index("--") + 1 < len(sys.argv):
        return sys.argv[sys.argv.index("--") + 1]
    return None

def done(name, budget=None, shade_kw=None):
    export(name + ".glb", budget, shade_kw)
    d = preview_dir()
    if d: preview(name + ".png", d)
