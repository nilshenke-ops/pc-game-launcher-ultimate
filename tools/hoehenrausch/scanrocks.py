"""Scanned boulders and wrecks as climbing pieces: real shape and picture, made light, with a top one can stand on.
usage: python scanrocks.py <cache of fetch-scans.py> <out dir> <group>…   → <group>.glb + <group>.col.json (origin = middle of the top)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
C, OUTD = sys.argv[1], sys.argv[2]
def load(d, rx=None):
    import re
    bpy.ops.object.select_all(action="DESELECT"); old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{C}/mod/{d}/{d}.gltf"); new = [o for o in bpy.data.objects if o not in old]; ms = [o for o in new if o.type == "MESH" and (rx is None or re.search(rx, o.name))]
    for o in ms: o.data = o.data.copy(); o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix.Identity(4)
    for o in new:
        if o not in ms: bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    return ms[0]
def rock(name, d, rx, size, n=2600, flat=.72, turn=(0, 0, 0), sz=1.0, col=150, wreck=False):
    """size = longest side in metres; flat = share of the height that keeps its shape, everything above is pressed to a floor"""
    ob = load(d, rx); ob.name = name; t = tris(ob)
    import bmesh; b = bmesh.new(); b.from_mesh(ob.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5 * max(ob.dimensions)); b.to_mesh(ob.data); b.free() # one skin instead of loose facets
    if t > 60000: decimate(ob, 60000)
    p = co(ob) @ np.array(Matrix.Rotation(turn[2], 3, 'Z') @ Matrix.Rotation(turn[1], 3, 'Y') @ Matrix.Rotation(turn[0], 3, 'X')).T; lo, hi = p.min(0), p.max(0); k = size / max(hi[0] - lo[0], hi[1] - lo[1]); p = (p - (lo + hi) / 2) * k; p[:, 2] *= sz
    if not wreck:
        z0, z1 = np.percentile(p[:, 2], 1), p[:, 2].max(); c = z0 + (z1 - z0) * flat; top = p[:, 2] > c; e = np.hypot(p[:, 0], p[:, 1]) / (size / 2); p[top, 2] = c + (p[top, 2] - c) * .13 - np.clip(e[top] - .8, 0, 1) * .25; p[:, 2] -= c + (z1 - c) * .06
        low = p[:, 2] < -.4; dd = np.hypot(p[:, 0], p[:, 1]); p[low, 2] *= 1 + .25 * np.clip(1 - dd[low] / (size * .5), 0, 1) # a little more body below: these stones float
    else: p[:, 2] -= p[:, 2].max()
    setco(ob, p); decimate(ob, n); ob.data.shade_smooth()
    for m in ob.data.materials: m.name = "SCAN" + name if len(ob.data.materials) == 1 else "SCAN" + name + m.name[-3:]
    c = ob.copy(); c.data = ob.data.copy(); bpy.context.collection.objects.link(c); decimate(c, col); c.data.calc_loop_triangles(); q = co(c); COL[name] = dict(v=[round(float(x), 3) for u in q for x in (u[0], u[2], -u[1])], i=[int(x) for t in c.data.loop_triangles for x in t.vertices]); bpy.data.objects.remove(c); OUT.append(ob); print(name, tris(ob), np.round(np.ptp(p, 0), 1))
def coast(): rock("kust0", "coast_rocks_05", None, 3.6); rock("kust1", "coast_land_rocks_02", None, 6.2); rock("kust2", "rock_moss_set_02", "rock11", 3.0); rock("kust3", "rock_moss_set_02", "rock13", 2.6)
def forest():
    for i, r in enumerate(["rock01", "rock02", "rock03", "rock04", "rock05", "rock06"]): rock(f"moos{i}", "rock_moss_set_01", r + "$", [3.7, 3.6, 2.7, 2.8, 3.4, 3.1][i])
def savanna(): rock("fels0", "namaqualand_boulder_02", None, 3.6); rock("fels1", "namaqualand_boulder_03", None, 3.5); rock("fels2", "namaqualand_boulder_04", None, 3.0); rock("fels3", "namaqualand_boulder_06", None, 2.9); rock("kopje", "namaqualand_cliff_01", None, 9.5, 5200, .8, col=300)
def ruin(): rock("find0", "boulder_01", None, 3.3); rock("find1", "namaqualand_boulder_05", None, 3.4)
def cold(): rock("kalt0", "rock_07", None, 3.5); rock("kalt1", "rock_09", None, 3.3); rock("kalt2", "stone_01", None, 2.8)
def moon():
    for i, (d, s) in enumerate((("moon_rock_01", 3.4), ("moon_rock_02", 3.6), ("moon_rock_04", 3.2), ("moon_rock_05", 2.9), ("moon_rock_06", 3.0), ("moon_rock_07", 3.3))): rock(f"mond{i}", d, "LOD0", s, 2200)
def scrap():
    rock("wrack", "covered_car", None, 4.4, 5200, wreck=True, turn=(0, 0, pi2), col=120); rock("reifen", "old_tyre", None, 2.3, 1800, wreck=True, turn=(pi2, 0, 0), col=110); rock("felge", "rusted_wheel_rim_01", None, 2.2, 2400, wreck=True, turn=(pi2, 0, 0), col=120); rock("tonne", "metal_trash_can", "trash_can_rust|trash_can_lid|st_handle", .95, 3000, wreck=True, col=70); rock("betonteil", "concrete_road_barrier", None, 3.6, 2200, wreck=True, col=60); rock("kiste2", "wooden_crate_02", None, 2.6, 2200, wreck=True, col=30); rock("tank", "propane_tank", None, 1.35, 1800, wreck=True, col=70); rock("kompressor", "old_military_compressor", None, 3.2, 5200, wreck=True, col=140)
def ship(): rock("schiff", "dutch_ship_medium", None, 26, 11000, wreck=True, col=60)
def sea(): rock("rettungsring", "lifebuoy", None, 2.6, 2200, wreck=True, turn=(pi2, 0, 0), col=130); rock("boje2", "ocean_buoy", None, 1.7, 2600, wreck=True, col=80); rock("wurzel", "root_cluster_01", None, 5.0, 5000, .85, col=220); rock("stamm2", "dead_tree_trunk_02", None, 5.6, 3600, .9, col=130)
pi2 = np.pi / 2
G = dict(r0=coast, r1=forest, r2=savanna, r3=ruin, r4=scrap, r5=cold, r8=moon, r9=sea, r7=ship); os.makedirs(OUTD, exist_ok=True)
for g in sys.argv[3:]:
    reset(); COL.clear(); G[g](); bpy.ops.object.select_all(action="DESELECT")
    for o in OUT: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f"{OUTD}/{g}.glb", use_selection=True, export_format="GLB", export_yup=True, export_animations=False, export_materials="EXPORT", export_image_format="AUTO"); json.dump(COL, open(f"{OUTD}/{g}.col.json", "w"), separators=(",", ":")); print(g, len(OUT))
