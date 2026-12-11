# Renders the effect sprites for "Schiffe versenken" into web/public/minigames/fx with Blender (Cycles, transparent):
#   bomb.png       one falling bomb
#   explosion.png  8 frames side by side (fire ball that turns into smoke)
#   splash.png     8 frames side by side (water column that rises and falls back)
#   fire.png       6 frames side by side (a small fire that keeps burning on a hit)
# Usage: python build_fx.py web/public/minigames/fx 128   (needs Blender's Python module: pip install bpy)
import math, os, sys, tempfile
import bpy

OUT = sys.argv[1]
SIZE = int(sys.argv[2]) if len(sys.argv) > 2 else 128
os.makedirs(OUT, exist_ok=True)
TMP = tempfile.mkdtemp()


def reset(samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    sc.cycles.volume_bounces = 1; sc.cycles.volume_step_rate = 2.0
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"; sc.render.image_settings.compression = 100
    sc.view_settings.view_transform = "Standard"
    sc.render.resolution_x = SIZE; sc.render.resolution_y = SIZE
    w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (0.6, 0.7, 0.85, 1); bg.inputs[1].default_value = 0.5
    sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 3.0; sun.angle = math.radians(20)
    so = bpy.data.objects.new("sun", sun); bpy.context.collection.objects.link(so); so.rotation_euler = (math.radians(35), math.radians(15), math.radians(-30))
    cam = bpy.data.cameras.new("cam"); cam.type = "ORTHO"; cam.ortho_scale = 2.4
    co = bpy.data.objects.new("cam", cam); bpy.context.collection.objects.link(co); sc.camera = co
    tilt = math.radians(40)
    co.rotation_euler = (tilt, 0, 0); co.location = (0, -8 * math.sin(tilt), 0.55 + 8 * math.cos(tilt))
    return sc


def nodes(mat):
    mat.use_nodes = True; nt = mat.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    return nt, nt.nodes.new("ShaderNodeOutputMaterial")


def volume_ball(name, density, emit, color, temp, noise_scale, seed):
    """A sphere filled with noisy smoke/fire. Returns the object and the nodes to animate."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); ob = bpy.context.active_object; ob.name = name
    mat = bpy.data.materials.new(name); ob.data.materials.append(mat)
    nt, out = nodes(mat)
    co = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise"); noise.noise_dimensions = "4D"; noise.inputs["Scale"].default_value = noise_scale
    noise.inputs["Detail"].default_value = 6; noise.inputs["Roughness"].default_value = 0.6; noise.inputs["W"].default_value = seed
    nt.links.new(co.outputs["Object"], noise.inputs["Vector"])
    # radial falloff: 1 in the middle, 0 at the surface
    length = nt.nodes.new("ShaderNodeVectorMath"); length.operation = "LENGTH"; nt.links.new(co.outputs["Object"], length.inputs[0])
    fall = nt.nodes.new("ShaderNodeMapRange"); fall.inputs["From Min"].default_value = 1.0; fall.inputs["From Max"].default_value = 0.2
    nt.links.new(length.outputs["Value"], fall.inputs["Value"])
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; nt.links.new(noise.outputs["Fac"], mul.inputs[0]); nt.links.new(fall.outputs["Result"], mul.inputs[1])
    ramp = nt.nodes.new("ShaderNodeMapRange"); ramp.inputs["From Min"].default_value = 0.18; ramp.inputs["From Max"].default_value = 0.45
    nt.links.new(mul.outputs["Value"], ramp.inputs["Value"])
    dens = nt.nodes.new("ShaderNodeMath"); dens.operation = "MULTIPLY"; dens.inputs[1].default_value = density
    nt.links.new(ramp.outputs["Result"], dens.inputs[0])
    vol = nt.nodes.new("ShaderNodeVolumePrincipled"); vol.inputs["Color"].default_value = color
    nt.links.new(dens.outputs["Value"], vol.inputs["Density"])
    # emission: hot yellow core, orange body, dark red edge – strength falls off towards the edge
    sq = nt.nodes.new("ShaderNodeMath"); sq.operation = "POWER"; sq.inputs[1].default_value = 2.0
    nt.links.new(ramp.outputs["Result"], sq.inputs[0])
    estr = nt.nodes.new("ShaderNodeMath"); estr.operation = "MULTIPLY"; estr.inputs[1].default_value = emit
    nt.links.new(sq.outputs["Value"], estr.inputs[0]); nt.links.new(estr.outputs["Value"], vol.inputs["Emission Strength"])
    cr = nt.nodes.new("ShaderNodeValToRGB"); el = cr.color_ramp.elements
    el[0].position = 0.0; el[0].color = (0.5, 0.04, 0.0, 1); el[1].position = 1.0; el[1].color = (1.0, 0.95, 0.6, 1)
    mid = el.new(0.45); mid.color = (1.0, 0.38, 0.02, 1)
    nt.links.new(ramp.outputs["Result"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], vol.inputs["Emission Color"])
    bb = cr  # kept under the old name for the callers
    nt.links.new(vol.outputs[0], out.inputs["Volume"])
    return ob, {"noise": noise, "dens": dens, "emit": estr, "bb": bb, "vol": vol}


def strip(frames, name):
    """Glues the single frame files into one horizontal sprite sheet."""
    imgs = [bpy.data.images.load(f) for f in frames]
    w, h = imgs[0].size; sheet = bpy.data.images.new(name, w * len(imgs), h, alpha=True)
    px = [0.0] * (w * len(imgs) * h * 4)
    for k, im in enumerate(imgs):
        src = list(im.pixels)
        for y in range(h):
            row = src[y * w * 4:(y + 1) * w * 4]
            start = (y * w * len(imgs) + k * w) * 4
            px[start:start + w * 4] = row
    sheet.pixels = px
    sheet.filepath_raw = os.path.join(OUT, name); sheet.file_format = "PNG"; sheet.save()


def render_to(path):
    sc = bpy.context.scene; sc.render.filepath = path; bpy.ops.render.render(write_still=True); return path


def explosion():
    reset(40)
    ball, n = volume_ball("boom", 30, 12, (0.12, 0.11, 0.1, 1), 1600, 1.6, 3.0)
    frames = []
    for k in range(8):
        t = k / 7
        s = 0.35 + 0.75 * (1 - (1 - t) ** 2)
        ball.scale = (s, s, s * 0.9); ball.location = (0, 0, 0.2 + 0.55 * t)
        n["noise"].inputs["W"].default_value = 3.0 + t * 1.2
        n["emit"].inputs[1].default_value = 140 * (1 - t) ** 1.8
        n["dens"].inputs[1].default_value = 6 + 34 * t * t
        frames.append(render_to(os.path.join(TMP, f"ex{k}.png")))
    strip(frames, "explosion.png")


def fire():
    reset(40)
    ball, n = volume_ball("fire", 8, 22, (0.08, 0.07, 0.07, 1), 1500, 3.0, 9.0)
    ball.scale = (0.38, 0.38, 0.75); ball.location = (0, 0, 0.55)
    frames = []
    for k in range(6):
        t = k / 6
        n["noise"].inputs["W"].default_value = 9.0 + 0.35 * math.sin(2 * math.pi * t)
        # the flames climb: move the noise down through the object
        n["noise"].inputs["Scale"].default_value = 3.0 + 0.3 * math.cos(2 * math.pi * t)
        frames.append(render_to(os.path.join(TMP, f"fi{k}.png")))
    strip(frames, "fire.png")


def splash():
    reset(32)
    # white, slightly blue spray column + a foam ring on the water
    col, n = volume_ball("spray", 60, 0.6, (1.0, 1.0, 1.0, 1), 9000, 3.5, 5.0)
    n["emit"].inputs[1].default_value = 7
    for e in n["bb"].color_ramp.elements: e.color = (0.85, 0.93, 1.0, 1)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.6, minor_radius=0.06); ring = bpy.context.active_object
    rm = bpy.data.materials.new("foam"); ring.data.materials.append(rm); nt, out = nodes(rm)
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value = (0.85, 0.95, 1, 1)
    mix = nt.nodes.new("ShaderNodeMixShader"); tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs["Surface"])
    frames = []
    for k in range(8):
        t = k / 7
        up = math.sin(min(1.0, t * 1.25) * math.pi)  # rises and falls back
        col.scale = (0.36 + 0.25 * t, 0.36 + 0.25 * t, 0.2 + 1.0 * up); col.location = (0, 0, col.scale[2] * 0.95)
        n["noise"].inputs["W"].default_value = 5.0 + t
        n["dens"].inputs[1].default_value = 60 * (1 - 0.6 * t)
        r = 0.25 + 0.75 * t; ring.scale = (r, r, 1); mix.inputs[0].default_value = 0.7 * (1 - t)
        frames.append(render_to(os.path.join(TMP, f"sp{k}.png")))
    strip(frames, "splash.png")


def bomb():
    reset(64)
    m = bpy.data.materials.new("steel"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.08, 0.09, 0.1, 1); b.inputs["Metallic"].default_value = 0.8; b.inputs["Roughness"].default_value = 0.35
    red = bpy.data.materials.new("band"); red.use_nodes = True; rb = red.node_tree.nodes["Principled BSDF"]
    rb.inputs["Base Color"].default_value = (0.7, 0.05, 0.04, 1); rb.inputs["Roughness"].default_value = 0.4
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=0.32); body = bpy.context.active_object
    body.scale = (1, 1, 1.7); body.data.materials.append(m); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.33, depth=0.07, location=(0, 0, 0.25)); band = bpy.context.active_object
    band.data.materials.append(red); bpy.ops.object.shade_smooth()
    for k in range(4):
        a = k * math.pi / 2
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0.17 * math.cos(a), 0.17 * math.sin(a), 0.62)); f = bpy.context.active_object
        f.scale = (0.26, 0.02, 0.3); f.rotation_euler = (0, 0, a); f.data.materials.append(m)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.2, depth=0.05, location=(0, 0, 0.78)); r = bpy.context.active_object; r.data.materials.append(m)
    for o in bpy.context.scene.objects:
        if o.type == "MESH": o.rotation_euler[1] += math.radians(18); o.location = (o.location.x * math.cos(math.radians(18)) + o.location.z * math.sin(math.radians(18)), o.location.y, o.location.z * math.cos(math.radians(18)) - o.location.x * math.sin(math.radians(18)))
    bpy.context.scene.camera.data.ortho_scale = 1.5; bpy.context.scene.camera.location.z -= 0.25
    render_to(os.path.join(OUT, "bomb.png"))


if __name__ == "__main__":
    only = sys.argv[3] if len(sys.argv) > 3 else None
    for name, fn in [("bomb", bomb), ("explosion", explosion), ("splash", splash), ("fire", fire)]:
        if only and only != name: continue
        fn(); print("rendered", name)
