import bpy, math, sys, os, random
OUT = sys.argv[sys.argv.index("--")+1]
COL = {"blue":(0.12,0.62,0.98),"red":(0.93,0.2,0.22),"green":(0.2,0.78,0.3),"yellow":(0.98,0.78,0.1)}
ORDER = ["blue","red","green","yellow"]
def mat(name, rgb, rough=0.35, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb,1); b.inputs["Roughness"].default_value = rough
    if emit: b.inputs["Emission Color"].default_value = (*rgb,1); b.inputs["Emission Strength"].default_value = emit
    return m
def link(o, parent=None):
    if o.name not in bpy.context.collection.objects: bpy.context.collection.objects.link(o)
    if parent: o.parent = parent
    return o
def sph(loc, sc, m, parent):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, location=loc); o = bpy.context.object; o.scale = sc; bpy.ops.object.shade_smooth(); o.data.materials.append(m); o.parent = parent; return o
def ninja(loc, color, yaw=-30, scale=1.0, flip=False, a=0.8, roll=0.0):
    root = bpy.data.objects.new("n", None); bpy.context.collection.objects.link(root)
    dark, col, white, black, gold = mat("d",(0.09,0.11,0.17),0.45), mat("c",COL[color],0.3), mat("w",(1,1,1),0.2), mat("k",(0.01,0.01,0.01),0.2), mat("g",(1,0.75,0.1),0.3)
    sph((0,0,0),(1,1,1),dark,root)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.98, minor_radius=0.2, location=(0,0,0.32), major_segments=64, minor_segments=24); b = bpy.context.object; b.data.materials.append(col); bpy.ops.object.shade_smooth(); b.parent = root
    for ang,ln in [(0.35,1.5),(-0.25,1.25)]:
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.26, radius2=0.05, depth=ln, location=(-1.0-ln*0.35*math.cos(ang), 0.0, 0.32+math.sin(ang)*ln*0.2)); t = bpy.context.object; t.rotation_euler=(0,math.radians(90)+ang,0); t.scale=(0.6,1,1); t.data.materials.append(col); t.parent = root
    for sy in (-0.34,0.34):
        sph((0.8,sy*1.05,-0.12),(0.27,0.24,0.38),white,root); sph((1.07,sy*1.05+0.02,-0.1),(0.17,0.16,0.24),black,root)
    for x,y,h in [(-0.15,-0.3,0.55),(-0.3,0.0,0.7),(-0.15,0.3,0.55)]:
        bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.2, radius2=0.0, depth=h, location=(x,y,0.95+h*0.35)); c = bpy.context.object; c.rotation_euler=(0,math.radians(-18),0); c.data.materials.append(gold); c.parent = root
    lift = lambda ph: max(0, math.sin(a+ph))*0.38
    sph((0.4+math.cos(a)*0.55,-0.35,-1.0+lift(0)),(0.5,0.36,0.3),col,root); sph((-0.4-math.cos(a)*0.55,0.35,-1.0+lift(math.pi)),(0.5,0.36,0.3),col,root)
    sph((0.0-math.cos(a)*0.5,-0.95,-0.62),(0.3,0.3,0.3),col,root); sph((0.0+math.cos(a)*0.5,0.95,-0.62),(0.3,0.3,0.3),col,root)
    root.location = loc; root.scale = (scale,scale,scale); root.rotation_euler = (math.radians(180) if flip else 0, 0, math.radians(yaw)); 
    if roll: root.rotation_euler[1] = math.radians(roll)
    return root
def base(w, h, ortho=None, transparent=True, samples=64):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.device = "CPU"
    sc.view_settings.view_transform = "Standard"; sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.film_transparent = transparent
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    sc.render.use_freestyle = True; vl = sc.view_layers[0]; vl.use_freestyle = True
    ls = vl.freestyle_settings.linesets[0] if vl.freestyle_settings.linesets else vl.freestyle_settings.linesets.new("o")
    if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new("ol")
    ls.linestyle.color = (0.02,0.02,0.05); ls.linestyle.thickness = 2.6; sc.render.line_thickness = 2.0
    cam = bpy.data.cameras.new("cam"); 
    if ortho: cam.type = "ORTHO"; cam.ortho_scale = ortho
    co = bpy.data.objects.new("cam", cam); bpy.context.collection.objects.link(co); sc.camera = co
    sun = bpy.data.lights.new("sun","SUN"); sun.energy = 2.6; so = bpy.data.objects.new("sun", sun); so.rotation_euler = (math.radians(50),math.radians(10),math.radians(-30)); bpy.context.collection.objects.link(so)
    fill = bpy.data.lights.new("fill","AREA"); fill.energy = 120; fill.size = 8; fo = bpy.data.objects.new("fill", fill); fo.location = (-4,-8,2); fo.rotation_euler = (math.radians(80),0,math.radians(-35)); bpy.context.collection.objects.link(fo)
    w = bpy.data.worlds.new("w"); w.use_nodes = True; w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.8,0.82,0.9,1); w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.45; sc.world = w
    return sc, co
def look(co, loc, target):
    co.location = loc; d = (__import__("mathutils").Vector(target) - co.location); co.rotation_euler = d.to_track_quat("-Z","Y").to_euler()
def box(loc, size, m, bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.scale = (size[0]/2,size[1]/2,size[2]/2); o.data.materials.append(m)
    bpy.ops.object.transform_apply(scale=True); bv = o.modifiers.new("b","BEVEL"); bv.width = bevel; bv.segments = 3; bpy.ops.object.shade_smooth(); return o
def spikes(x0, n, z, m, flip=False, y=0):
    for i in range(n):
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.5, radius2=0.0, depth=1.2, location=(x0+i*0.95, y, z)); c = bpy.context.object; c.rotation_euler=(math.radians(180) if flip else 0, 0, math.radians(45)); c.data.materials.append(m); bpy.ops.object.shade_smooth()

COLS = ["#fb923c","#22c55e","#f43f5e","#38bdf8","#fbbf24","#a78bfa","#14b8a6","#ec4899","#6366f1","#94a3b8","#eab308","#84cc16"]
def hexrgb(h): h=h.lstrip("#"); return tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))
def nut(col, idx):
    sc, co = base(260, 190, ortho=4.6, samples=64)
    look(co,(0,-12,3.4),(0,0,0.1))
    m=mat("n",hexrgb(col),0.22)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=1.75, depth=1.5, location=(0,0,0)); o=bpy.context.object; o.rotation_euler=(0,0,math.radians(30)); o.data.materials.append(m)
    bv=o.modifiers.new("b","BEVEL"); bv.width=0.22; bv.segments=4; bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.62, depth=0.1, location=(0,0,0.78)); h=bpy.context.object; h.data.materials.append(mat("hole",(0.02,0.02,0.04),0.6))
    bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.12, location=(0,0,0.76), major_segments=48, minor_segments=12); r=bpy.context.object; r.data.materials.append(mat("rim",tuple(min(1,c*1.6+0.08) for c in hexrgb(col)),0.15)); bpy.ops.object.shade_smooth()
    sc.render.filepath=os.path.join(OUT,f"nut{idx}.png"); bpy.ops.render.render(write_still=True)
for i,c in enumerate(COLS): nut(c,i)
# bolt: base plate, threaded rod, rounded cap
sc, co = base(160, 520, ortho=13.0, samples=64); look(co,(0,-20,1.8),(0,0,0))
steel=mat("s",(0.55,0.58,0.66),0.25); dk=mat("dk",(0.18,0.2,0.3),0.4)
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=3.0, depth=0.7, location=(0,0,-5.8)); b=bpy.context.object; b.data.materials.append(dk); bv=b.modifiers.new("b","BEVEL"); bv.width=0.2; bv.segments=3; bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.8, depth=11.6, location=(0,0,0)); r=bpy.context.object; r.data.materials.append(steel); bpy.ops.object.shade_smooth()
for k in range(26):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.82, minor_radius=0.16, location=(0,0,-5.2+k*0.42), major_segments=40, minor_segments=10); t=bpy.context.object; t.data.materials.append(steel); bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=(0,0,5.8)); c=bpy.context.object; c.scale=(0.9,0.9,0.7); c.data.materials.append(steel); bpy.ops.object.shade_smooth()
sc.render.filepath=os.path.join(OUT,"bolt.png"); bpy.ops.render.render(write_still=True)
