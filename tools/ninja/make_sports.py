# Blender renders for Kopfball-Fußball and Tauziehen: ball, solid goal, pulling ninjas, flag.
# usage: python make_sports.py -- OUTDIR
import os, math, sys
_here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(_here, "make_hazards.py")).read().split("OUT2 = OUT")[0])
import bmesh
def side_cam(co, loc=(0,-12,0)): co.location = loc; co.rotation_euler = (math.radians(90),0,0)
def shot(sc, name): sc.render.filepath = os.path.join(OUT, name); bpy.ops.render.render(write_still=True)
def tube(a, b, r, m):
    import mathutils
    a, b = mathutils.Vector(a), mathutils.Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=r, depth=d.length, location=(a+b)/2); o = bpy.context.object
    o.rotation_euler = d.to_track_quat("Z","Y").to_euler(); o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
# --- football
sc, co = base(256, 256, ortho=2.5, samples=64); side_cam(co)
white = mat("wh",(0.97,0.97,0.97),0.25); black = mat("bl",(0.03,0.03,0.04),0.3)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=(0,0,0)); o = bpy.context.object; o.scale = (1,1,1); o.data.materials.append(white); bpy.ops.object.shade_smooth()
phi = (1+5**0.5)/2
import mathutils
verts = [(0,1,phi),(0,-1,phi),(0,1,-phi),(0,-1,-phi),(1,phi,0),(-1,phi,0),(1,-phi,0),(-1,-phi,0),(phi,0,1),(-phi,0,1),(phi,0,-1),(-phi,0,-1)]
for v in verts:
    v = mathutils.Vector(v).normalized()
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, location=v*0.97); p = bpy.context.object; p.scale = (0.34,0.34,0.14)
    p.rotation_euler = v.to_track_quat("Z","Y").to_euler(); p.data.materials.append(black); bpy.ops.object.shade_smooth()
sc.render.film_transparent = True; shot(sc, "ball.png")
# --- goal (net is drawn in the canvas) (side view, seen from the side: front post, crossbar leaning back, net)
sc, co = base(384, 512, ortho=9.6, samples=64); side_cam(co, (0,-14,0))
pw = mat("pw",(0.97,0.97,0.99),0.2); netm = mat("nt",(0.9,0.92,1.0),0.4)
H, D = 3.4, 2.4  # height, depth
tube((-D,0,-H),(-D,0,H),0.2,pw)           # front post (the mouth side faces the pitch)
tube((-D,0,H),(D,0,H*0.78),0.2,pw)         # crossbar toward the back
tube((D,0,H*0.78),(D,0,-H),0.18,pw)        # back post
tube((-D,0,-H),(D,0,-H),0.16,pw)           # base
sc.render.film_transparent = True; shot(sc, "goal.png")
# --- tug-of-war ninjas: leaning back, pulling to the left (mirror in canvas for the other side)
for i, c in enumerate(["blue","red"]):
    sc, co = base(400, 320, ortho=6.2, samples=64); side_cam(co)
    ninja((-0.6,0,0.2), c, yaw=0, scale=1.25, a=0.4+i)
    bpy.context.scene.objects  # keep
    r = [o for o in bpy.data.objects if o.name.startswith("n")][0]; r.rotation_euler[1] = math.radians(-24)
    rope = mat("rp",(0.55,0.32,0.12),0.7)
    tube((0.7,0,-0.1),(2.4,0,-0.1),0.12,rope)
    sc.render.film_transparent = True; shot(sc, f"tug_{c}.png")
# --- flag on the rope
sc, co = base(256, 256, ortho=4.6, samples=64); side_cam(co)
pole = mat("pl",(0.5,0.3,0.1),0.5); cloth = mat("cl",(1.0,0.75,0.1),0.4)
tube((0,0,-1.5),(0,0,1.3),0.09,pole)
box((0.7,0,0.85),(1.4,0.06,0.9),cloth,bevel=0.03)
bpy.ops.mesh.primitive_uv_sphere_add(location=(0,0,-1.5)); k = bpy.context.object; k.scale=(0.35,0.35,0.35); k.data.materials.append(mat("kn",(0.5,0.3,0.1),0.6)); bpy.ops.object.shade_smooth()
sc.render.film_transparent = True; shot(sc, "tug_flag.png")
