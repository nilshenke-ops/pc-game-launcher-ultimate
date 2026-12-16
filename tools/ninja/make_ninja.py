import bpy, math, sys, os
from mathutils import Vector
OUT = sys.argv[sys.argv.index("--")+1]
COLORS = {"blue":(0.12,0.62,0.98),"red":(0.93,0.2,0.22),"green":(0.2,0.78,0.3),"yellow":(0.98,0.78,0.1)}
FR, RES = 6, 192
def mat(name, rgb, rough=0.35):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough
    return m
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def sphere(loc, scale, m, name="s"):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=loc); o = bpy.context.object; o.scale = scale; o.name = name
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def build(color_rgb):
    clear()
    root = bpy.data.objects.new("root", None); bpy.context.collection.objects.link(root)
    dark, col, white, black, gold = mat("dark",(0.09,0.11,0.17),0.45), mat("col",color_rgb,0.3), mat("white",(1,1,1),0.2), mat("black",(0.01,0.01,0.01),0.2), mat("gold",(1,0.75,0.1),0.3)
    parts = {}
    parts["body"] = sphere((0,0,0),(1,1,1),dark,"body")
    # headband (torus) + tails
    bpy.ops.mesh.primitive_torus_add(major_radius=0.98, minor_radius=0.2, location=(0,0,0.32), major_segments=64, minor_segments=24); band = bpy.context.object; band.data.materials.append(col); bpy.ops.object.shade_smooth(); parts["band"] = band
    tails = []
    for k,(ang,ln) in enumerate([(0.35,1.5),(-0.25,1.25)]):
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.26, radius2=0.05, depth=ln, location=(-1.0-ln*0.35*math.cos(ang), 0.0, 0.32+math.sin(ang)*ln*0.2)); t = bpy.context.object
        t.rotation_euler = (0, math.radians(90)+ang, 0); t.scale = (0.6,1,1); t.data.materials.append(col); tails.append(t); parts["tail%d"%k]=t
    # eyes
    for sy in (-0.34, 0.34):
        parts["eye%d"%(sy>0)] = sphere((0.8,sy*1.05,-0.12),(0.27,0.24,0.38),white,"eye")
        parts["pup%d"%(sy>0)] = sphere((1.07,sy*1.05+0.02,-0.1),(0.17,0.16,0.24),black,"pupil")
    # crown spikes
    for k,(x,y,h) in enumerate([(-0.15,-0.3,0.55),(-0.3,0.0,0.7),(-0.15,0.3,0.55)]):
        bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.2, radius2=0.0, depth=h, location=(x,y,0.95+h*0.35)); c = bpy.context.object; c.rotation_euler=(0,math.radians(-18),0); c.data.materials.append(gold); parts["crown%d"%k]=c
    # feet & hands
    parts["footF"] = sphere((0.4,-0.35,-1.0),(0.5,0.36,0.3),col,"footF"); parts["footB"] = sphere((-0.4,0.35,-1.0),(0.5,0.36,0.3),col,"footB")
    parts["handF"] = sphere((0.0,-0.95,-0.62),(0.3,0.3,0.3),col,"handF"); parts["handB"] = sphere((0.0,0.95,-0.62),(0.3,0.3,0.3),col,"handB")
    for o in parts.values(): o.parent = root
    root.rotation_euler = (0,0,math.radians(-30))
    # camera (orthographic, side view) and lights
    cam = bpy.data.cameras.new("cam"); cam.type = "ORTHO"; cam.ortho_scale = 4.4; co = bpy.data.objects.new("cam", cam); bpy.context.collection.objects.link(co)
    co.location = (-0.35,-10,0.1); co.rotation_euler = (math.radians(90),0,0); bpy.context.scene.camera = co
    sun = bpy.data.lights.new("sun","SUN"); sun.energy = 2.6; so = bpy.data.objects.new("sun", sun); so.rotation_euler = (math.radians(50),math.radians(10),math.radians(-30)); bpy.context.collection.objects.link(so)
    fill = bpy.data.lights.new("fill","AREA"); fill.energy = 90; fill.size = 6; fo = bpy.data.objects.new("fill", fill); fo.location = (-4,-6,1); fo.rotation_euler = (math.radians(80),0,math.radians(-35)); bpy.context.collection.objects.link(fo)
    w = bpy.data.worlds.new("w"); w.use_nodes = True; w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.8,0.82,0.9,1); w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.35; bpy.context.scene.world = w
    return parts
def pose(parts, f):
    a = f/FR*2*math.pi
    bob = abs(math.sin(a))*0.12
    parts["body"].location.z = bob; parts["band"].location.z = 0.32+bob
    for k in ("tail0","tail1"): parts[k].location.z = parts[k].location.z  # static base
    lift = lambda ph: max(0, math.sin(a+ph))*0.38
    parts["footF"].location = (0.4+math.cos(a)*0.55, -0.35, -1.0+lift(0)); parts["footB"].location = (-0.4-math.cos(a)*0.55, 0.35, -1.0+lift(math.pi))
    parts["handF"].location = (0.0-math.cos(a)*0.5, -0.95, -0.62+bob); parts["handB"].location = (0.0+math.cos(a)*0.5, 0.95, -0.62+bob)
    for k in ("eye0","eye1","pup0","pup1","crown0","crown1","crown2"): pass
    for k,o in parts.items():
        if k.startswith(("eye","pup","crown")):
            if not hasattr(o,"_z0"): o["z0"] = o.get("z0", o.location.z)
            o.location.z = o["z0"] + bob
def setup_render():
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; sc.cycles.samples = 40; sc.cycles.use_denoising = True; sc.cycles.device = "CPU"
    sc.render.resolution_x = RES; sc.render.resolution_y = RES; sc.render.film_transparent = True; sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    sc.render.use_freestyle = True; sc.render.line_thickness_mode = "ABSOLUTE"; sc.render.line_thickness = 2.2
    vl = sc.view_layers[0]; vl.use_freestyle = True
    ls = vl.freestyle_settings.linesets.new("o") if not vl.freestyle_settings.linesets else vl.freestyle_settings.linesets[0]
    if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new('ol')
    ls.linestyle.color = (0.02,0.02,0.05); ls.linestyle.thickness = 2.6
for name,rgb in COLORS.items():
    parts = build(rgb)
    # record base z for static parts
    for k,o in parts.items(): o["z0"] = o.location.z
    setup_render()
    sc = bpy.context.scene
    for f in range(FR):
        pose(parts, f); sc.render.filepath = os.path.join(OUT, f"{name}_{f}.png"); bpy.ops.render.render(write_still=True)
    print("done", name, flush=True)
