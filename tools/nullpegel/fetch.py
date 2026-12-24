"""Downloads the free source files (Poly Haven, CC0) into a cache folder outside the repository.
usage: python3 fetch.py <cache dir>"""
import concurrent.futures as cf, json, os, sys, urllib.request
C = sys.argv[1]; UA = {"User-Agent": "asset-fetch"}
TEX = "rough_plaster_broken plaster_stone_wall_01 beige_wall_002 clay_plaster sandstone_blocks_05 sandstone_blocks_08 old_stone_wall rustic_stone_wall cobblestone_large_01 cobblestone_floor_08 gravel_ground_01 gravelly_sand stone_floor clay_roof_tiles_02 weathered_planks medieval_wood rusty_painted_metal green_metal_rust hessian_230 medieval_red_brick red_brick_03 thatch_roof_angled concrete_wall_007 floor_klinkers_01 leafy_grass coast_sand_01".split()
MOD = "Barrel_01 wine_barrel_01 wooden_crate_01 wooden_crate_02 old_military_crate ammo_box bolt_action_rifle_7_62 service_pistol stick_grenade machete ornate_medieval_dagger large_castle_door street_lamp_02 planter_pot_clay potted_plant_01 dutch_ship_medium hand_truck vintage_radio_transceiver shrub_01 shrub_03 searsia_lucida garden_gloves_01 wooden_lantern_01 wooden_bucket_01 wicker_basket_01 island_tree_02".split()
HDR = "kloofendal_48d_partly_cloudy_puresky kloppenheim_06_puresky".split()
def api(p): return json.load(urllib.request.urlopen(urllib.request.Request("https://api.polyhaven.com" + p, headers=UA), timeout=60))
def get(url, path):
    if os.path.exists(path): return
    os.makedirs(os.path.dirname(path), exist_ok=True); d = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=240).read(); open(path + ".part", "wb").write(d); os.rename(path + ".part", path)
def job(kind, n):
    f = api(f"/files/{n}"); L = []
    if kind == "tex":
        for k, o in (("Diffuse", "c"), ("nor_gl", "n"), ("arm", "o"), ("Displacement", "h")):
            if k in f: q = f[k]["2k"]; q = q.get("jpg") or q["png"]; L.append((q["url"], f"{C}/tex/{n}_{o}.{q['url'].rsplit('.', 1)[1]}"))
    elif kind == "mod":
        g = f["gltf"]["2k" if "2k" in f["gltf"] else "1k"]["gltf"]; L.append((g["url"], f"{C}/mod/{n}/{n}.gltf")); L += [(v["url"], f"{C}/mod/{n}/{k}") for k, v in g["include"].items()]
    else: L += [(f["hdri"]["4k"]["hdr"]["url"], f"{C}/hdr/{n}.hdr")]
    for u, p in L: get(u, p)
    return n
with cf.ThreadPoolExecutor(8) as e:
    J = [e.submit(job, k, n) for k, l in (("tex", TEX), ("mod", MOD), ("hdr", HDR)) for n in l]
    for j in cf.as_completed(J):
        try: j.result()
        except Exception as x: print("FEHLER", x)
