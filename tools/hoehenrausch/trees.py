"""Pictures of real scanned trees for the far landscapes: side view with transparent ground. usage: python trees.py <cache> <out dir> <name>…"""
import sys, bpy, numpy as np, math, os
C, O = sys.argv[1], sys.argv[2]; os.makedirs(O, exist_ok=True)
T = dict(jaca=("jacaranda_tree", None), kiefer=("pine_tree_01", "_b_LOD0"), tanne=("fir_tree_01", "_c_LOD0"), insel=("island_tree_01", None), schirm=("island_tree_02", None), koecher=("quiver_tree_01", None), klein=("tree_small_02", None), busch=("searsia_burchellii", "large"), strauch=("searsia_lucida", "_c_LOD0"))
import re
for n in sys.argv[3:]:
    d, rx = T[n]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f"{C}/mod/{d}/{d}.gltf"); ms = [o for o in bpy.data.objects if o.type == "MESH"]
    for o in list(ms):
        if rx and not re.search(rx, o.name): bpy.data.objects.remove(o); ms.remove(o)
    bpy.context.view_layer.update(); P = np.concatenate([np.array([tuple(o.matrix_world @ __import__("mathutils").Vector(c)) for c in o.bound_box]) for o in ms]); lo, hi = P.min(0), P.max(0); w = max(hi[0] - lo[0], hi[1] - lo[1]); h = hi[2] - lo[2]; s = max(w, h) * 1.03
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = 40; sc.cycles.use_denoising = False; sc.cycles.transparent_max_bounces = 24; sc.cycles.max_bounces = 5; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 768; sc.view_settings.view_transform = "Standard"; sc.render.image_settings.color_mode = "RGBA"
    W = bpy.data.worlds.new("w"); sc.world = W; W.use_nodes = True; W.node_tree.nodes["Background"].inputs[0].default_value = (.85, .92, 1, 1); W.node_tree.nodes["Background"].inputs[1].default_value = 1.0
    L = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); L.data.energy = 2.6; L.data.angle = .1; L.rotation_euler = (math.radians(42), 0, math.radians(-28)); sc.collection.objects.link(L)
    cd = bpy.data.cameras.new("c"); cd.type = "ORTHO"; cd.ortho_scale = s; cd.clip_end = 1000; c = bpy.data.objects.new("c", cd); c.location = ((lo[0] + hi[0]) / 2, lo[1] - 60, lo[2] + s / 2); c.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(c); sc.camera = c; sc.render.filepath = f"{O}/{n}.png"; bpy.ops.render.render(write_still=True); print(n, "w", round(float(w), 1), "h", round(float(h), 1))
