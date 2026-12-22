# Blender cover renders for the mini-game tiles (3D scene per game on a lit floor in the game's colour).
# usage: python make_covers.py -- OUTDIR colors.json id1 id2 ...      (ids: all games; no ids = all)
import os, sys, math, json
_here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(_here, "make_hazards.py")).read().split("OUT2 = OUT")[0])   # mat(), ninja(), COL ...
import bpy, mathutils
args = sys.argv[sys.argv.index("--")+1:]
OUTD, COLORS = args[0], json.load(open(args[1])); IDS = args[2:] or list(COLORS)
def hexrgb(h): h = h.lstrip("#"); return tuple(pow(int(h[i:i+2], 16)/255, 2.2) for i in (0, 2, 4))
def M(rgb, rough=0.3, metal=0.0, coat=0.0, emit=0.0):
    if isinstance(rgb, str): rgb = hexrgb(rgb)
    m = bpy.data.materials.new("m"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    try: b.inputs["Coat Weight"].default_value = coat
    except Exception: pass
    if emit: b.inputs["Emission Color"].default_value = (*rgb, 1); b.inputs["Emission Strength"].default_value = emit
    return m
def fin(o, m, bevel=0.0):
    o.data.materials.append(m)
    if bevel:
        bv = o.modifiers.new("b", "BEVEL"); bv.width = bevel; bv.segments = 4
    try: bpy.ops.object.shade_smooth()
    except Exception: pass
    return o
def cube(loc, size, m, bevel=0.05, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.scale = (size[0]/2, size[1]/2, size[2]/2); bpy.ops.object.transform_apply(scale=True)
    o.rotation_euler = [math.radians(a) for a in rot]; return fin(o, m, bevel)
def sp(loc, r, m, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=loc, radius=r); o = bpy.context.object; o.scale = scale; return fin(o, m)
def cyl(loc, r, h, m, rot=(0, 0, 0), bevel=0.02, v=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc); o = bpy.context.object; o.rotation_euler = [math.radians(a) for a in rot]; return fin(o, m, bevel)
def cone(loc, r1, r2, h, m, rot=(0, 0, 0), v=32):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r1, radius2=r2, depth=h, location=loc); o = bpy.context.object; o.rotation_euler = [math.radians(a) for a in rot]; return fin(o, m)
def tor(loc, R, r, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(location=loc, major_radius=R, minor_radius=r, major_segments=64, minor_segments=24); o = bpy.context.object; o.rotation_euler = [math.radians(a) for a in rot]; return fin(o, m)
def txt(s, loc, size, m, rot=(0, 0, 0), ext=0.08, bold=True):
    bpy.ops.object.text_add(location=loc); o = bpy.context.object; o.data.body = s; o.data.size = size; o.data.extrude = ext; o.data.bevel_depth = 0.01
    o.data.align_x = "CENTER"; o.data.align_y = "CENTER"; o.rotation_euler = [math.radians(a) for a in rot]; o.data.materials.append(m); return o
def lathe(profile, loc, m, scale=1.0):
    me = bpy.data.meshes.new("l"); me.from_pydata([(r*scale, 0, z*scale) for r, z in profile], [(i, i+1) for i in range(len(profile)-1)], []); o = bpy.data.objects.new("l", me)
    bpy.context.collection.objects.link(o); o.location = loc; bpy.context.view_layer.objects.active = o
    s = o.modifiers.new("s", "SCREW"); s.angle = math.pi*2; s.steps = 48; s.render_steps = 48; s.axis = "Z"; s.use_merge_vertices = True; s.use_smooth_shade = True
    o.data.materials.append(m); return o
def sub(o, lv=2):
    md = o.modifiers.new("sd", "SUBSURF"); md.levels = lv; md.render_levels = lv; return o

PAWN = [(0.0, 0), (0.42, 0), (0.46, 0.08), (0.34, 0.14), (0.2, 0.5), (0.3, 0.55), (0.18, 0.62), (0.2, 0.9), (0.3, 1.0), (0.22, 1.15), (0.0, 1.2)]
KING = [(0.0, 0), (0.5, 0), (0.52, 0.1), (0.36, 0.2), (0.24, 0.9), (0.36, 1.0), (0.34, 1.1), (0.22, 1.2), (0.3, 1.4), (0.28, 1.6), (0.12, 1.75), (0.0, 1.78)]
BOTTLE = PAWN

def world_floor(sc, hexcol):
    c = hexrgb(hexcol)
    w = bpy.data.worlds.new("w"); w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (c[0]*.5+.1, c[1]*.5+.1, c[2]*.5+.12, 1); bg.inputs["Strength"].default_value = 0.9; sc.world = w
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); fl = bpy.context.object
    m = bpy.data.materials.new("fl"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); vm = nt.nodes.new("ShaderNodeVectorMath"); vm.operation = "LENGTH"; ramp = nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(tc.outputs["Object"], vm.inputs[0]); nt.links.new(vm.outputs["Value"], ramp.inputs["Fac"]); nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[1].position = 0.55
    ramp.color_ramp.elements[0].color = (min(1, c[0]*1.5+.05), min(1, c[1]*1.5+.05), min(1, c[2]*1.5+.05), 1); ramp.color_ramp.elements[1].color = (c[0]*.18, c[1]*.18, c[2]*.2, 1)
    vm.inputs[1].default_value = (0, 0, 0); ramp.color_ramp.elements[1].position = 12/60*1.0 if False else 0.2
    # vector length is in metres: scale so the falloff happens over ~14 m
    mp = nt.nodes.new("ShaderNodeMath"); mp.operation = "DIVIDE"; mp.inputs[1].default_value = 16
    nt.links.new(vm.outputs["Value"], mp.inputs[0]); nt.links.new(mp.outputs["Value"], ramp.inputs["Fac"]); ramp.color_ramp.elements[1].position = 0.9
    b.inputs["Roughness"].default_value = 0.22; fl.data.materials.append(m)
    return fl

ZOOM = {'typing': .82, 'words': .82, 'wortle': .86, 'dice': .88, 'ships': .92, 'c4': 1.12, 'bricks': 1.06, 'blocks': .9, 'tiles': .9, 'slide': .9, 'lights': .92, 'geo': 1.05, 'hockey': .95}
def stage(gid, hexcol):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = 56; sc.cycles.use_denoising = True; sc.cycles.device = "CPU"
    sc.view_settings.view_transform = "Filmic" if "Filmic" in [x.identifier for x in sc.view_settings.bl_rna.properties["view_transform"].enum_items] else "Standard"
    sc.render.resolution_x = 640; sc.render.resolution_y = 312; sc.render.film_transparent = False
    sc.render.image_settings.file_format = "PNG"
    cam = bpy.data.cameras.new("c"); cam.lens = 42; cam.dof.use_dof = True; cam.dof.aperture_fstop = 9.0
    co = bpy.data.objects.new("c", cam); bpy.context.collection.objects.link(co); sc.camera = co
    z = ZOOM.get(gid, 1.0); co.location = (0, -9.6*z, 6.3*z); d = mathutils.Vector((0, 0, 0.5)) - co.location; co.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); cam.dof.focus_distance = d.length
    key = bpy.data.lights.new("k", "AREA"); key.energy = 900; key.size = 6; key.color = (1, .95, .88); ko = bpy.data.objects.new("k", key); ko.location = (-4, -5, 9); ko.rotation_euler = (math.radians(30), 0, math.radians(-25)); bpy.context.collection.objects.link(ko)
    rim = bpy.data.lights.new("r", "AREA"); rim.energy = 700; rim.size = 5; c = hexrgb(hexcol); rim.color = (min(1, c[0]*2+.3), min(1, c[1]*2+.3), min(1, c[2]*2+.3)); ro = bpy.data.objects.new("r", rim); ro.location = (5, 4, 4); ro.rotation_euler = (math.radians(120), 0, math.radians(40)); bpy.context.collection.objects.link(ro)
    fl = world_floor(sc, hexcol); return sc

def card(loc, rz, rank, red=False, tilt=0, back=False, col=None, flat=False):
    wh = M((.96, .96, .97), .35, 0, .3); ink = M((.78, .08, .15) if red else (.05, .06, .1), .4)
    o = cube(loc, (1.3, 0.04, 1.85), M(col, .5, 0, 0) if back else wh, 0.06, (90, 0, rz) if flat else (0, rz, 0))
    if not back and not flat:
        for (dx, dz, sz) in ((-.38, .64, .5), (0, -.1, .95)):
            r = math.radians(rz); txt(rank, (loc[0] + dx*math.cos(r) + dz*math.sin(r), loc[1] - .04, loc[2] - dx*math.sin(r) + dz*math.cos(r)), sz, ink, (90, rz, 0))
    return o
def chip(loc, col, n=3):
    for i in range(n):
        cyl((loc[0], loc[1], loc[2] + i*0.17), 0.45, 0.15, M(col, .35, 0, .5), bevel=0.03); cyl((loc[0], loc[1], loc[2] + i*0.17 + 0.075), 0.3, 0.01, M((1, 1, 1), .4), bevel=0)
def board(n, c, loc, a=(.93, .9, .8), b=(.25, .3, .38), z=0.15):
    for i in range(n):
        for j in range(n):
            cube((loc[0] + (i-(n-1)/2)*c, loc[1] + (j-(n-1)/2)*c, z), (c, c, 0.2), M(a if (i+j) % 2 == 0 else b, .35, 0, .2), 0.01)
    cube((loc[0], loc[1], z-0.1), (n*c+0.35, n*c+0.35, 0.2), M((.28, .17, .08), .4, 0, .3), 0.06)
def die(loc, rz, pips, col=(.97, .97, .95)):
    o = cube(loc, (1.5, 1.5, 1.5), M(col, .25, 0, .5), 0.2, (0, 0, rz)); k = M((.04, .04, .06), .3)
    pos = {1: [(0, 0)], 2: [(-.35, -.35), (.35, .35)], 3: [(-.4, -.4), (0, 0), (.4, .4)], 4: [(-.38, -.38), (.38, -.38), (-.38, .38), (.38, .38)], 5: [(-.4, -.4), (.4, -.4), (0, 0), (-.4, .4), (.4, .4)], 6: [(-.38, -.42), (.38, -.42), (-.38, 0), (.38, 0), (-.38, .42), (.38, .42)]}[pips]
    r = math.radians(rz); ca, sa = math.cos(r), math.sin(r)
    for a, b in pos:
        sp((loc[0] + a*ca - b*sa, loc[1] + a*sa + b*ca, loc[2] + .745), .13, k, (1, 1, .15))                     # top face
        for sgn in (-1, 1): sp((loc[0] + a*ca - sgn*.76*sa, loc[1] + a*sa + sgn*.745*ca, loc[2] + b), .13, k, (1, .15, 1)).rotation_euler = (0, 0, r)   # front/back
        for sgn in (-1, 1): sp((loc[0] + sgn*.76*ca - a*sa, loc[1] + sgn*.76*sa + a*ca, loc[2] + b), .13, k, (.15, 1, 1)).rotation_euler = (0, 0, r)   # sides

def S_ttt(c):
    cube((0, 0, .1), (4.6, 4.6, .2), M(c, .3, 0, .5), .08)
    for k in (-.75, .75): cube((k, 0, .3), (.18, 4.2, .2), M((1, 1, 1), .3, 0, .5), .05); cube((0, k, .3), (4.2, .18, .2), M((1, 1, 1), .3, 0, .5), .05)
    for (x, y) in [(-1.5, 1.5), (1.5, -1.5), (0, 0), (-1.5, -1.5)]:
        cube((x, y, .7), (1.5, .32, .45), M((1, .95, .9), .25, 0, .5), .06, (0, 0, 45)); cube((x, y, .7), (1.5, .32, .45), M((1, .95, .9), .25, 0, .5), .06, (0, 0, -45))
    for (x, y) in [(0, 1.5), (-1.5, -1.5), (1.5, 0)]: tor((x, y, .6), .5, .17, M((1, .82, .3), .2, .8))
def S_flags(c):
    cyl((-.4, 0, 1.3), .08, 2.6, M((.9, .9, .95), .2, 1), bevel=0)
    for i, f in enumerate([(.1, .25, .8), (1, 1, 1), (.85, .12, .15)]): cube((-.05 + i*.62, 0, 2.1), (.62, .05, 1.0), M(f, .6), .02)
    sp((-.4, 0, 2.65), .13, M((1, .8, .2), .2, 1))
    sp((2.4, 0.2, 1.0), 1.0, M((.1, .35, .85), .3, 0, .6)); cyl((2.4, .2, .1), .5, .2, M((.8, .8, .85), .3, 1))
def S_c4(c):
    cube((0, .3, 1.6), (5.2, .5, 3.4), M((.1, .3, .85), .25, 0, .7), .15)
    cols = [(.95, .15, .25), (1, .8, .15)]
    for i in range(6):
        for j in range(5):
            f = ((i*3+j*2) % 5)
            cyl((-2.1 + i*.84, -.15, 2.9 - j*.68 - 0.25 + (.0)), .31, .2, M(cols[f % 2], .25, 0, .6) if f < 4 else M((.03, .05, .15), .5), (90, 0, 0), .04)
def S_pairs(c):
    for i, (x, r) in enumerate([(-1.8, 8), (0, 0), (1.8, -8)]):
        o = cube((x, 0, 1.05), (1.5, .1, 2.0), M((.95, .95, .98) if i == 1 else c, .3, 0, .6), .1, (0, r, 0))
        if i != 1: txt("?", (x, -.08, 1.05), 1.3, M((1, 1, 1), .3), (90, r, 0))
    sp((-.22, -.08, 1.15), .3, M((.9, .1, .2), .25, 0, .6)); sp((.22, -.08, 1.15), .3, M((.9, .1, .2), .25, 0, .6)); cone((0, -.08, .78), .5, .02, .9, M((.9, .1, .2), .25, 0, .6), (180, 0, 0))
def S_snake(c):
    g = M((.3, .85, .35), .25, 0, .6); n = 22
    for i in range(n):
        t = i/(n-1); x = -3 + t*6; y = math.sin(t*math.pi*2.2)*1.3; sp((x, y, .45 + .0), .55 - .12*(1-t) - (0 if i else -.1), g if i % 2 == 0 else M((.2, .7, .3), .25, 0, .6))
    sp((3.15, 1.0, .6), .7, g);
    for s in (-.28, .28): sp((3.35, 1.0 + s, 1.05), .15, M((1, 1, 1), .2)); sp((3.45, 1.0 + s, 1.08), .07, M((0, 0, 0), .1))
    sp((-.9, -1.5, .45), .5, M((.95, .1, .15), .2, 0, .8)); cone((-.9, -1.5, 1.0), .1, .01, .4, M((.4, .25, .1)), (0, 0, 0))
def S_tiles(c):
    cols = {2: (.93, .89, .82), 4: (.95, .85, .6), 8: (1, .6, .3), 16: (1, .45, .25), 2048: (1, .8, .2)}
    for (x, y, v) in [(-1.7, 0, 2), (0, 0, 8), (1.7, 0, 2048), (-.85, -1.7, 4), (.85, -1.7, 16)]:
        cube((x, y, .5), (1.55, 1.55, .9), M(cols[v], .3, 0, .6), .25); txt(str(v), (x, y - .0, 1.0), .75 if v < 100 else .45, M((.2, .15, .1) if v < 8 else (1, 1, 1), .4), (0, 0, 0), .05)
def S_mines(c):
    for i in range(5):
        for j in range(3): cube((-2.4 + i*1.2, -1 + j*1.2, .3), (1.1, 1.1, .5), M((.62, .66, .72) if (i + j) % 2 else (.7, .74, .8), .3, 0, .4), .12)
    cx, cy = .0, .2; sp((cx, cy, 1.1), .75, M((.05, .05, .07), .25, .6))
    for k in range(8): a = k*math.pi/4; cone((cx + math.cos(a)*.85, cy + math.sin(a)*.0 + 0, 1.1 + math.sin(a)*.85), .14, .02, .45, M((.05, .05, .07), .3, .6), (0, 90 - math.degrees(a) if False else 0, 0))
    cyl((2.2, -.2, 1.1), .05, 1.5, M((.9, .9, .9), .3, 1)); cone((2.45, -.2, 1.55), .35, .01, .8, M((.95, .15, .2), .3), (0, 90, 0))
def S_rps(c):
    sub(sp((-2.2, 0, .85), .85, M((.5, .5, .54), .75), (1.15, .95, .8)), 2)                               # rock
    cube((0, .2, .9), (1.6, .04, 2.1), M((.98, .98, 1), .45), .02, (-12, 0, 6))                           # paper standing
    px, pz = 2.2, 1.05
    for k in (-1, 1):
        th = math.radians(22*k); dx, dz = math.sin(th), math.cos(th)
        cyl((px + dx*.45, 0, pz + dz*.45), .07, 1.5, M((.5, .53, .6), .25, .5), (0, 22*k, 0))      # blade
        cyl((px - dx*.35, 0, pz - dz*.35), .05, .4, M((.5, .53, .6), .25, .5), (0, 22*k, 0))
        tor((px - dx*.8, 0, pz - dz*.8), .26, .08, M((.9, .2, .25), .3), (90, 0, 0))             # handle
    cyl((px, -.08, pz), .08, .06, M((.25, .25, .28), .3, 1), (90, 0, 0))
def S_reversi(c):
    cube((0, 0, .2), (5, 4.3, .4), M((.1, .45, .25), .4, 0, .3), .12)
    for i in range(5):
        for j in range(4):
            if (i*2 + j*3) % 4 == 0 or (i + j) == 4: cyl((-2 + i, -1.5 + j, .6), .42, .22, M((.04, .04, .06) if (i + j) % 2 else (.97, .97, .97), .2, 0, .8), bevel=.06)
def S_ships(c):
    cube((0, 0, .15), (6.2, 4, .3), M((.05, .3, .6), .1, 0, 1), .05)
    cube((-.3, 0, .8), (3.8, 1.3, .8), M((.88, .9, .94), .3, 0, .5), .25); cone((1.9, 0, .8), .65, .1, 1.2, M((.88, .9, .94), .3), (0, 90, 0))
    cube((-.4, 0, 1.5), (1.5, .9, .8), M((.95, .3, .25), .3), .12); cyl((-.8, 0, 2.2), .22, 1.0, M((1, .8, .2), .3)); cube((.4, 0, 1.55), (.5, .6, .6), M((.4, .55, .8), .2), .1)
    tor((2.4, -1.3, .35), .6, .09, M((1, .8, .2), .2, 1), (0, 0, 0)); cyl((2.4, -1.3, .36), .05, 1.5, M((1, .8, .2), .2, 1), (90, 0, 0)); cyl((2.4, -1.3, .36), .05, 1.5, M((1, .8, .2), .2, 1), (0, 90, 0))
def S_sudoku(c):
    cube((0, 0, .15), (4.8, 4.8, .3), M((.97, .96, .92), .35, 0, .4), .1)
    for k in (-.8, .8): cube((k, 0, .32), (.1, 4.6, .08), M((.2, .25, .45)), .02); cube((0, k, .32), (4.6, .1, .08), M((.2, .25, .45)), .02)
    for (x, y, n, cc) in [(-1.6, 1.6, 5, 0), (0, 1.6, 3, 1), (1.6, 1.6, 7, 0), (-1.6, 0, 9, 1), (0, 0, 2, 0), (1.6, 0, 6, 1), (-1.6, -1.6, 1, 0), (0, -1.6, 8, 0), (1.6, -1.6, 4, 1)]:
        txt(str(n), (x, y, .45), 1.0, M((.15, .2, .55) if cc else (.08, .08, .1), .3), (0, 0, 0), .06)
def S_math(c):
    for x, s, col in [(-2.4, "+", (1, 1, 1)), (-.8, "×", (1, .85, .3)), (.8, "÷", (1, 1, 1)), (2.4, "=", (1, .85, .3))]: txt(s, (x, 0, 1.2), 2.8, M(col, .25, 0, .8), (65, 0, 0), .5)
    cube((0, .3, .1), (6.2, 2.5, .2), M((1, 1, 1), .4, 0, .6), .1)
def S_hockey(c):
    cube((0, 0, .25), (6.2, 3.6, .5), M((.08, .12, .22), .25, 0, .8), .15); cube((0, 0, .52), (5.6, 3.0, .06), M((.85, .92, 1), .08, 0, 1), .0)
    tor((0, 0, .58), .7, .04, M((.3, .6, 1), .3), (0, 0, 0)); cube((0, 0, .58), (.06, 3.0, .03), M((.3, .6, 1), .3), 0)
    for x, col in [(-1.8, (.1, .6, 1)), (1.8, (.95, .2, .3))]: cyl((x, 0, .8), .5, .32, M(col, .2, 0, .9), bevel=.08); cyl((x, 0, 1.15), .2, .35, M((.9, .9, .95), .2, 1), bevel=.05)
    cyl((.3, .1, .62), .3, .15, M((.05, .05, .07), .25, .5), bevel=.04)
def S_bricks(c):
    cols = [(1, .3, .35), (1, .6, .2), (1, .85, .25), (.3, .85, .5), (.3, .6, 1)]
    for r in range(5):
        for i in range(7): cube((-2.7 + i*.9, 1.4, 1.9 - r*.5 + .3), (.84, .55, .4), M(cols[r], .25, 0, .8), .06)
    sp((.6, -.6, .5), .35, M((1, 1, 1), .15, 0, 1)); cube((0, -1.6, .25), (1.9, .5, .4), M((.9, .92, .98), .2, 1), .12)
def S_chess(c):
    board(6, .95, (0, 0), z=.0)
    lathe(KING, (.7, .3, .1), M((.97, .95, .9), .2, 0, .8), 1.5); cube((.7, .3, 2.95), (.12, .12, .6), M((.97, .95, .9), .2, 0, .8), .02); cube((.7, .3, 2.95), (.5, .12, .12), M((.97, .95, .9), .2, 0, .8), .02)
    lathe(PAWN, (-1.4, -.5, .1), M((.12, .13, .18), .2, 0, .8), 1.4); lathe(PAWN, (-.4, .9, .1), M((.97, .95, .9), .2, 0, .8), 1.2)
def S_chess4(c):
    for i in range(7):
        for j in range(7):
            if (3 <= i <= 6 and 3 <= j <= 6) is False and not ((i < 2 or i > 4) and (j < 2 or j > 4)): cube((-2.4 + i*.8, -2.4 + j*.8 + .6, .1), (.8, .8, .2), M((.92, .88, .8) if (i+j) % 2 else (.3, .32, .4), .35), .01)
    for (x, y, col) in [(0, 2.4, (.1, .55, 1)), (-1.6, .6, (.95, .2, .3)), (0, -1.2, (1, .8, .2)), (1.6, .6, (.2, .8, .4))]: lathe(PAWN, (x, y, .2), M(col, .2, 0, .9), 1.3)
def S_dame(c):
    board(6, .95, (0, 0), a=(.95, .88, .75), b=(.5, .12, .15), z=0)
    for (x, y, h, col) in [(-1.4, -.5, 1, (.97, .95, .9)), (.5, .5, 2, (.1, .1, .12)), (1.4, -1.4, 1, (.97, .95, .9)), (-.5, 1.4, 1, (.1, .1, .12))]:
        for k in range(h): cyl((x, y, .25 + k*.3), .45, .28, M(col, .25, 0, .8), bevel=.05)
    cone((.5, .5, 1.0), .3, .05, .3, M((1, .8, .2), .2, 1), (0, 0, 0))
def S_muehle(c):
    cube((0, 0, .2), (5.6, 5.0, .4), M((.7, .45, .2), .4, 0, .5), .15)
    for s in (2.2, 1.4, .6):
        for (w, h, x, y) in [(s*2, .09, 0, s), (s*2, .09, 0, -s), (.09, s*2, s, 0), (.09, s*2, -s, 0)]: cube((x*1.0, y*1.0, .45), (w, h, .1), M((.2, .1, .05)), .0)
    for (x, y, col) in [(-2.2, 2.2, 1), (0, 2.2, 1), (2.2, 2.2, 1), (-1.4, -1.4, 0), (0, -2.2, 0), (-.6, .6, 0)]: cyl((x, y, .65), .38, .3, M((.97, .95, .9) if col else (.1, .1, .12), .25, 0, .8), bevel=.06)
def S_solitaire(c):
    for i, (x, r, rk, red) in enumerate([(-2, 10, "A", 0), (-.9, 5, "K", 1), (.2, 0, "Q", 0), (1.3, -6, "J", 1), (2.4, -12, "10", 0)]): card((x, 0 - i*.05, 1.1 + .0), r, rk, red)
def S_dots(c):
    for i in range(5):
        for j in range(4): sp((-2.4 + i*1.2, -1.7 + j*1.15, .3), .22, M((1, 1, 1), .2, 0, .5))
    for (x1, y1, x2, y2) in [(0, 0, 1, 0), (1, 0, 1, 1), (0, 1, 1, 1), (0, 0, 0, 1), (2, 1, 3, 1), (2, 1, 2, 2)]:
        ax, ay = -2.4 + x1*1.2, -1.7 + y1*1.15 + 1.15; bx, by = -2.4 + x2*1.2, -1.7 + y2*1.15 + 1.15
        cyl(((ax+bx)/2, (ay+by)/2, .3), .1, math.hypot(bx-ax, by-ay), M((1, .8, .2), .2, .4, .6), (90 if ax != bx else 0, 0, 90 if ax != bx else 0) if False else ((0, 90, 0) if ay == by else (90, 0, 0)), .0)
    cube((-1.8, -.0, .2), (1.05, .95, .2), M((1, .8, .2, ), .4), .02)
def S_dice(c): die((-1.2, 0, .75), 15, 5); die((1.4, .3, .75), -20, 3)
def S_words(c):
    for i, (ch, x, y, rz) in enumerate([("W", -2.4, .3, 8), ("O", -1.2, -.1, -4), ("R", 0, .2, 5), ("T", 1.2, -.1, -6), ("!", 2.4, .3, 6)]):
        cube((x, y, .5), (1.05, 1.05, .35), M((.9, .75, .5), .35, 0, .6), .1, (0, 0, rz)); txt(ch, (x, y, .72), .85, M((.25, .12, .05), .4), (0, 0, rz), .03)
def S_poker(c):
    card((-.9, 0, 1.1), 14, "A", 1, 0); card((.2, -.1, 1.1), -6, "A", 0); chip((-2.5, -1.1, .15), (.9, .15, .2), 4); chip((2.3, -.9, .15), (.15, .15, .2), 3); chip((2.5, .6, .15), (1, .8, .2), 2)
def S_blackjack(c):
    card((-.8, 0, 1.1), 12, "A", 0); card((.3, -.1, 1.1), -8, "K", 1); chip((2.4, -.9, .15), (.15, .5, .25), 4); chip((-2.5, -1.2, .15), (.9, .15, .2), 3); txt("21", (2.3, 1.0, .9), 1.2, M((1, .85, .3), .25, 0, .9), (70, 0, 0), .2)
def S_geo(c):
    gm = bpy.data.materials.new("g"); gm.use_nodes = True; nt = gm.node_tree; b = nt.nodes["Principled BSDF"]; nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.2; nz.inputs["Detail"].default_value = 6
    r = nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .5; r.color_ramp.elements[0].color = (.04, .25, .7, 1); r.color_ramp.elements[1].position = .52; r.color_ramp.elements[1].color = (.2, .65, .25, 1)
    nt.links.new(nz.outputs["Fac"], r.inputs["Fac"]); nt.links.new(r.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .3
    sp((0, 0, 1.8), 1.4, gm); tor((0, 0, 1.8), 1.6, .06, M((1, .8, .25), .2, 1), (70, 0, 20)); cyl((0, 0, .15), .6, .3, M((.9, .9, .95), .2, 1)); cyl((0, 0, .5), .12, .6, M((.9, .9, .95), .2, 1))
    sp((.9, -1.2, 2.2), .26, M((.95, .15, .2), .2, 0, .8)); cone((.9, -1.2, 1.85), .26, .02, .6, M((.95, .15, .2), .2), (180, 0, 0))
def S_blocks(c):
    cols = [(.2, .8, 1), (.7, .4, 1), (1, .8, .2), (1, .4, .3)]
    shape = [([(0, 0), (1, 0), (2, 0), (1, 1)], -3.3), ([(0, 0), (1, 0), (0, 1), (0, 2)], -.5), ([(0, 0), (1, 0), (0, 1), (1, 1)], 1.8)]
    for k, (bl, ox) in enumerate(shape):
        for (i, j) in bl: cube((ox + i*.78, -.8 + j*.78, .4), (.74, .74, .74), M(cols[k], .2, 0, .9), .12)
def S_wortle(c):
    rows = [("RATEN", "gyyxx"), ("ROTEN", "ggyxg"), ("RADEN", "ggggg")]
    cc = {"g": (.2, .65, .3), "y": (.95, .75, .15), "x": (.35, .37, .42)}
    for r, (w, st) in enumerate(rows):
        for i, ch in enumerate(w): cube((-2.2 + i*1.1, 1.0 - r*1.15, .4), (1.0, 1.0, .5), M(cc[st[i]], .3, 0, .6), .12); txt(ch, (-2.2 + i*1.1, 1.0 - r*1.15, .7), .7, M((1, 1, 1), .4), (0, 0, 0), .04)
def S_gomoku(c):
    cube((0, 0, .2), (5.4, 4.6, .4), M((.85, .6, .3), .4, 0, .5), .1)
    for i in range(8): cube((-2.4 + i*.69, 0, .42), (.05, 4.2, .04), M((.15, .08, .03)), 0);
    for j in range(7): cube((0, -1.9 + j*.63, .42), (4.9, .05, .04), M((.15, .08, .03)), 0)
    for k, (x, y, w) in enumerate([(-1.4, -1.3, 1), (-.7, -.65, 1), (0, 0, 1), (.7, .65, 1), (1.4, 1.3, 1), (.7, -.65, 0), (-.7, .65, 0), (0, -1.3, 0), (2.1, .0, 0)]): cyl((x, y, .6), .3, .22, M((.97, .97, .97) if w else (.05, .05, .06), .15, 0, 1), bevel=.07)
def S_invaders(c):
    px = ["..#.....#..", "...#...#...", "..#######..", ".##.###.##.", "###########", "#.#######.#", "#.#.....#.#", "...##.##..."]
    g = M((.3, 1, .45), .2, 0, .5, emit=2.2)
    for r, row in enumerate(px):
        for i, ch in enumerate(row):
            if ch == "#": cube((-1.5 + i*.3, 0, 3.0 - r*.3), (.29, .29, .29), g, .03)
    cone((0, -.5, .5), .6, .05, 1.1, M((1, .8, .25), .2, 1), (0, 0, 0)); cube((0, -.5, .2), (1.8, .5, .4), M((.9, .92, .98), .2, 1), .1)
    for k in range(2): cyl((.0, -.5, 1.4 + k*.5), .06, .3, M((1, .5, .2), .2, 0, 0, 4), bevel=0)
def S_flutter(c):
    for x, h in [(2.2, 2.4), (2.2, 2.4)]: pass
    gm = M((.3, .75, .3), .3, 0, .6)
    cyl((2.4, 0, 1.0), .6, 2.0, gm, bevel=.05); cyl((2.4, 0, 2.05), .72, .35, gm, bevel=.05)
    cyl((-2.6, 0, 3.4), .6, 2.0, gm, bevel=.05); cyl((-2.6, 0, 2.35), .72, .35, gm, bevel=.05)
    sp((-.3, 0, 1.6), .9, M((1, .8, .15), .3, 0, .6), (1.1, .9, .95)); sp((-.4, -.5, 1.5), .5, M((1, 1, .9), .3), (.9, .3, .6)); sp((.25, -.6, 1.9), .25, M((1, 1, 1), .2)); sp((.3, -.82, 1.92), .1, M((0, 0, 0), .1))
    cone((.85, -.1, 1.6), .28, .02, .6, M((1, .5, .15), .3), (0, 90, 0)); cone((-1.2, 0, 1.4), .3, .02, .7, M((1, .5, .2), .3), (0, -90, 0))
def S_blockpuzzle(c):
    cube((0, 0, .15), (5, 4.4, .3), M((.12, .15, .3), .3, 0, .6), .1)
    pcs = [([(0, 0), (1, 0), (2, 0)], (-2, -1.4), (1, .75, .15)), ([(0, 0), (0, 1), (1, 1)], (-.4, -1), (.3, .85, .5)), ([(0, 0), (1, 0), (1, 1), (2, 1)], (.9, -.3), (.95, .35, .4)), ([(0, 0), (1, 0), (0, 1), (1, 1)], (-2, .7), (.4, .6, 1)), ([(0, 0), (0, 1), (0, 2)], (2.0, .9), (.75, .4, 1))]
    for sh, (ox, oy), col in pcs:
        for (i, j) in sh: cube((ox + i*.8, oy + j*.8, .6), (.76, .76, .6), M(col, .2, 0, .9), .1)
def S_nutsbolts(c):
    steel = M((.78, .8, .86), .25, 1); gold = M((1, .8, .3), .2, 1)
    cyl((-1.4, 0, .55), 1.3, 1.1, steel, bevel=.06, v=6); cyl((-1.4, 0, 1.12), .6, .05, M((.1, .1, .12), .4), bevel=0)
    cyl((1.6, 0, .2), 1.2, .4, gold, (0, 0, 0), .06, 6); cyl((1.6, 0, 1.9), .45, 3.2, steel, bevel=.03)
    for k in range(10): tor((1.6, 0, .55 + k*.28), .46, .06, M((.65, .67, .74), .3, 1))
def S_walljump(c):
    for x in (-2.0, 2.0): cube((x, 0, 1.4), (.7, 1.8, 2.8), M((.3, .35, .55), .3, 0, .6), .1)
    for z in (.9, 2.4):
        for x, d in ((-1.4, 1), (1.4, -1)): cone((x, 0, z), .3, .02, .7, M((.95, .2, .25), .25, 0, .6), (0, 90*d, 0))
    ninja((0, 0, 1.3), "yellow", yaw=-90, scale=.7, a=1.1)
def S_soccer(c):
    cube((0, 0, .05), (6.4, 4, .1), M((.1, .55, .25), .5), 0)
    for k in range(6): cube((-2.6 + k*1.04, 0, .11), (.5, 4, .02), M((.13, .62, .3), .5), 0)
    cube((0, 0, .12), (.1, 4, .02), M((1, 1, 1), .5), 0); tor((0, 0, .13), .9, .04, M((1, 1, 1), .5))
    for y in (-1, 1): cyl((-3.1, y, .9), .09, 1.8, M((.97, .97, .99), .2, 0, .6));
    cyl((-3.1, 0, 1.8), .09, 2.2, M((.97, .97, .99), .2, 0, .6), (90, 0, 0))
    sp((.8, -.6, .62), .6, M((.97, .97, .97), .2, 0, .8))
    for v in [(0, 0, 1), (.9, 0, .45), (-.9, 0, .45), (0, .9, .45), (0, -.9, .45)]: sp((.8 + v[0]*.5, -.6 + v[1]*.5 - .3, .62 + v[2]*.55), .24, M((.04, .04, .06), .3), (1, .4, 1))
    ninja((-1.4, .8, 1.0), "blue", yaw=-60, scale=.7, a=.8)
def S_tugofwar(c):
    cyl((0, 0, .9), .1, 7, M((.7, .45, .18), .7), (0, 90, 0), .0)
    cube((0, 0, 1.0), (.4, .5, .5), M((.95, .2, .25), .3), .1)
    for x in (-2.8, -1.6): ninja((x, 0, 1.4), "blue", yaw=-30, scale=.85, a=.6, roll=-18)
    for x in (1.6, 2.8): ninja((x, 0, 1.4), "red", yaw=-150, scale=.85, a=.6, roll=18)
def S_gravityrun(c):
    for z in (0, 2.8): cube((0, 0, z + .05), (7, 2.2, .3), M((.35, .4, .6), .3, 0, .6), .1)
    ninja((-.8, 0, .8), "blue", yaw=-90, scale=.6, a=1.2)
    ninja((.9, 0, 2.1), "yellow", yaw=-90, scale=.6, a=1.9, flip=True)
    for x in (1.6, -2.4): cone((x, 0, .6), .45, .02, 1.0, M((.95, .2, .25), .25, 0, .6))
    for x in (-.4, 2.4): cone((x, 0, 2.3), .45, .02, 1.0, M((.95, .2, .25), .25, 0, .6), (180, 0, 0))
def S_simon(c):
    for (x, y, col) in [(-1.35, 1.2, (.2, .8, .3)), (1.35, 1.2, (.95, .2, .25)), (-1.35, -1.2, (1, .85, .2)), (1.35, -1.2, (.2, .55, 1))]: sp((x, y*.6, .3), 1.15, M(col, .15, 0, 1, .4), (1, 1, .5))
    cyl((0, 0, .4), .55, .6, M((.05, .05, .08), .3, .5), bevel=.05)
def S_lights(c):
    on = {(0, 0), (2, 0), (1, 1), (0, 2), (2, 2), (3, 1)}
    for i in range(4):
        for j in range(3): cube((-2.2 + i*1.45, -1.4 + j*1.45, .35), (1.3, 1.3, .6), M((1, .85, .3), .2, 0, .6, 3.0) if (i, j) in on else M((.18, .2, .3), .3, 0, .6), .25)
def S_slide(c):
    cols = [(.95, .8, .3), (.95, .45, .4), (.4, .7, 1), (.4, .85, .55)]
    k = 1
    for j in range(3):
        for i in range(4):
            if (i, j) == (3, 0): continue
            cube((-2.2 + i*1.45, 1.4 - j*1.45, .4), (1.35, 1.35, .6), M(cols[(i + j) % 4], .3, 0, .7), .18); txt(str(k), (-2.2 + i*1.45, 1.4 - j*1.45, .72), .7, M((1, 1, 1), .4), (0, 0, 0), .04); k += 1
def S_typing(c):
    for r, ks in enumerate(["QWERTZUI", "ASDFGHJ", "YXCVBN"]):
        for i, ch in enumerate(ks):
            x = -3.1 + i*.88 + r*.3; y = 1.2 - r*1.0
            cube((x, y, .35), (.8, .8, .5), M((1, .8, .25) if ch == "F" else (.93, .94, .97), .3, 0, .6), .12); txt(ch, (x, y, .65), .45, M((.1, .12, .2), .4), (0, 0, 0), .03)
def S_reaction(c):
    cyl((0, 0, .25), 1.7, .5, M((.22, .25, .35), .3, .5), bevel=.1); cyl((0, 0, .9), 1.25, .8, M((.95, .15, .2), .15, 0, 1), bevel=.2); tor((0, 0, .55), 1.5, .08, M((1, .8, .2), .2, 1))
    cyl((2.8, .0, .9), .9, .3, M((.9, .92, .96), .2, 1), (90, 0, 0)); tor((2.8, 0, .9), .95, .12, M((1, .8, .2), .2, 1), (90, 0, 0)); cube((2.8, -.2, 1.5), (.1, .05, .4), M((.1, .1, .15)), 0.01)
def S_wirbel(c):
    cols = [((.9, .15, .2), "7"), ((.15, .45, .95), "5"), ((.2, .75, .35), "9"), ((1, .8, .15), "2")]
    for i, (col, n) in enumerate(cols):
        x = -2.2 + i*1.4; r = -18 + i*12
        cube((x, -i*.1, 1.15), (1.4, .08, 2.0), M(col, .3, 0, .7), .12, (0, r, 0)); cyl((x, -i*.1 - .06, 1.15), .5, .02, M((1, 1, 1), .4), (90, r, 0), 0); txt(n, (x, -i*.1 - .1, 1.15), .8, M(col, .3), (90, r, 0), .02)
def S_romme(c):
    for i, (rk, red) in enumerate([("5", 0), ("6", 0), ("7", 0), ("8", 0)]): card((-2.0 + i*1.1, -i*.05, 1.1), -14 + i*9, rk, i % 2)
    for i in range(3): cube((2.6, 1.0, .1 + i*.07), (1.3, 1.85, .06), M((.2, .6, .45), .5), .03, (0, 0, 70))
def S_ladders(c):
    wd = M((.85, .6, .3), .4)
    for x in (-2.8, -1.9): cyl((x, 0, 1.6), .1, 4.0, wd, (0, 20, 0))
    for k in range(6): cyl((-2.35 + k*.045, 0, .3 + k*.62), .06, .95, wd, (0, 90, 0))
    g = M((.25, .8, .35), .25, 0, .6)
    for i in range(14):
        t = i/13; sp((.5 + math.sin(t*5)*.9, 1.2 - t*2.6, .4 + (1-t)*1.4), .34 - .12*t + .05, g)
    sp((.5, 1.2, 1.85), .5, g); die((2.2, -.6, .75), 20, 4)
def S_golf(c):
    cube((0, .3, .15), (6.4, 3.4, .3), M((.3, .7, .9), .6), .25)                      # the course (blue like the game)
    for x, y, w, h in ((0, 2.05, 6.6, .25), (0, -1.45, 6.6, .25), (-3.25, .3, .25, 3.7), (3.25, .3, .25, 3.7)): cube((x, y, .4), (w, h, .5), M((.96, .96, .98), .3), .08)
    cube((-.6, .9, .55), (.9, .9, .5), M((.12, .12, .15), .4), .1, (0, 0, 45))          # a diamond block
    cyl((2.1, .9, .31), .42, .04, M((.03, .03, .04), .6), bevel=0)                         # the cup
    cyl((2.1, .9, .33), .48, .02, M((.98, .98, .98), .3), bevel=0)                       # cup rim
    cyl((2.1, .9, .345), .42, .02, M((.02, .02, .03), .7), bevel=0)
    cyl((2.1, .9, 1.45), .035, 2.25, M((.95, .95, .95), .2, .8))
    cube((2.53, .9, 2.3), (.82, .03, .52), M((.95, .2, .2), .5), .015)                   # flag touching the pole
    sp((-1.55, -.6, .62), .32, M((.98, .98, .98), .25, 0, .4))                             # white ball
    import math; a = math.radians(22)
    cube((-2.12, -.6, .45), (.16, .62, .24), M((.75, .76, .8), .2, .9), .04)              # putter head right behind the ball
    L = 2.6; bx, bz = -2.12, .55
    cyl((bx - math.sin(a) * L / 2, -.6, bz + math.cos(a) * L / 2), .035, L, M((.8, .8, .85), .15, 1), rot=(0, -22, 0))
    cyl((bx - math.sin(a) * (L - .35), -.6, bz + math.cos(a) * (L - .35)), .06, .7, M((.08, .08, .1), .7), rot=(0, -22, 0))   # grip
def S_nullpegel(c):
    pet, dark, yel, rust, conc = M((.03, .24, .28), .35, .3, .4), M((.035, .04, .05), .4, .5), M((.95, .62, .06), .35, 0, .4), M((.55, .1, .05), .5, .2), M((.42, .43, .44), .8)
    # lighthouse
    for i in range(4): cone((-3.7, 2.6, .55 + i*1.05), .78 - i*.09, .69 - i*.09, 1.05, M((.8, .08, .06), .4) if i % 2 == 0 else M((.92, .92, .9), .4))
    cyl((-3.7, 2.6, 4.3), .58, .12, dark); cyl((-3.7, 2.6, 4.62), .3, .55, M((1, .8, .35), .2, 0, 0, 5)); cone((-3.7, 2.6, 5.1), .5, .03, .45, M((.8, .08, .06), .4))
    t = bpy.data.objects.new('tower', None); bpy.context.collection.objects.link(t)
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and abs(o.location.x + 3.7) < .01]: o.parent = t
    t.scale = (.4,)*3; t.location = (-1.9, 1.3, 0)
    # corrugated container and a concrete wall
    cube((3.6, 2.6, 1.0), (3.2, 1.6, 2.0), rust, .04)
    for i in range(13): cube((2.15 + i*.24, 1.78, 1.0), (.1, .08, 1.8), rust, .02)
    cube((0, 3.4, .6), (4.4, .4, 1.2), conc, .05); cube((0, 3.4, 1.24), (4.5, .5, .1), yel, .02)
    # resonator: ribbed case, glowing core
    cyl((2.75, -.7, .2), .72, .4, dark, bevel=.06); cyl((2.75, -.7, .95), .34, 1.3, M((.25, .95, 1), .2, 0, 0, 4)); cyl((2.75, -.7, 1.7), .62, .25, dark, bevel=.05)
    for k in range(4):
        a = math.radians(45 + k*90); cyl((2.75 + math.cos(a)*.52, -.7 + math.sin(a)*.52, .95), .07, 1.4, yel)
    tor((2.75, -.7, .95), .5, .05, yel)
    # rifle, tilted, muzzle to the left
    before = set(bpy.data.objects)
    cube((0, 0, 0), (1.9, .3, .46), pet, .06); cube((-1.45, 0, .03), (1.2, .26, .32), dark, .05); cyl((-2.55, 0, .06), .07, 1.3, dark, (0, 90, 0)); cyl((-3.15, 0, .06), .11, .3, dark, (0, 90, 0))
    for i in range(6): cube((-1.9 + i*.18, 0, .22), (.08, .2, .08), dark, .01)
    cube((1.45, 0, -.06), (1.1, .2, .3), pet, .06); cube((1.98, 0, -.14), (.16, .24, .62), dark, .05)
    cube((.45, 0, -.5), (.26, .22, .66), dark, .05, (0, -18, 0)); cube((-.35, 0, -.55), (.36, .2, .8), yel, .05, (0, 12, 0)); tor((.12, 0, -.32), .16, .03, dark, (90, 0, 0))
    cyl((-.05, 0, .46), .15, .8, dark, (0, 90, 0)); cyl((-.46, 0, .46), .12, .03, M((.2, .8, 1), .1, 0, 1, 1.5), (0, 90, 0)); cube((-.05, 0, .28), (.4, .12, .16), dark, .02)
    e = bpy.data.objects.new("rifle", None); bpy.context.collection.objects.link(e)
    for o in set(bpy.data.objects) - before - {e}: o.parent = e
    e.location = (-.35, -1.3, 1.35); e.rotation_euler = (math.radians(-12), math.radians(12), math.radians(-14)); e.scale = (1.05,)*3
def render(gid):
    sc = stage(gid, COLORS[gid]); globals()["S_" + gid](hexrgb(COLORS[gid]))
    # soft contact: a slight dark fill so objects read
    sc.render.filepath = os.path.join(OUTD, gid + ".png"); bpy.ops.render.render(write_still=True)
os.makedirs(OUTD, exist_ok=True)
for g in IDS:
    try: render(g); print("ok", g, flush=True)
    except Exception as e: print("FAIL", g, repr(e), flush=True)
