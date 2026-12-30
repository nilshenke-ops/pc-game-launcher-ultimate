"""Scanned plants, stones and surfaces from Poly Haven (CC0). usage: python fetch-scans.py <cache dir>"""
import concurrent.futures as cf, json, os, sys, urllib.request
C = sys.argv[1]; UA = {"User-Agent": "asset-fetch"}
MOD = "rock_moss_set_01 grass_bermuda_01 dandelion_01 fern_02 tree_stump_01 shrub_04 weed_plant_02 pine_roots namaqualand_boulder_02 dry_branches_medium_01 cheiridopsis_succulent flower_gazania fir_sapling dead_tree_trunk dead_quiver_trunk moon_rock_01 moon_rock_03 coast_rocks_05 nettle_plant rock_moss_set_02 rock_07 rock_09 boulder_01 stone_01 namaqualand_boulder_03 namaqualand_boulder_04 namaqualand_boulder_05 namaqualand_boulder_06 namaqualand_cliff_01 coastal_cliff_01 coastal_cliff_04 coast_land_rocks_02 coast_rocks_01 coast_rocks_03 moon_rock_02 moon_rock_04 moon_rock_05 moon_rock_06 moon_rock_07 covered_car old_tyre rusted_wheel_rim_01 metal_trash_can concrete_road_barrier industrial_pastic_container propane_tank wooden_crate_02 barrel_03 dutch_ship_large_01 dutch_ship_medium ship_pinnace ocean_buoy lifebuoy quiver_tree_01 quiver_tree_02 island_tree_01 island_tree_02 jacaranda_tree tree_small_02 pine_tree_01 fir_tree_01 searsia_burchellii searsia_lucida wild_rooibos_bush dead_tree_trunk_02 street_lamp_01 modular_electricity_poles overhead_crane old_military_compressor old_drill_press grass_medium_01 grass_medium_02 modular_fort_01 root_cluster_01".split()
TEX = "seaside_rock rock_boulder_dry dark_rock snow_02 moon_meteor_01 forest_ground_04 rock_face_03".split()
def api(p): return json.load(urllib.request.urlopen(urllib.request.Request("https://api.polyhaven.com" + p, headers=UA), timeout=60))
def get(u, p):
    if os.path.exists(p): return
    os.makedirs(os.path.dirname(p), exist_ok=True); d = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120).read(); open(p + ".part", "wb").write(d); os.rename(p + ".part", p)
def job(k, n):
    f = api("/files/" + n)
    if k == "t":
        for m, o in (("Diffuse", "c"), ("nor_gl", "n"), ("Rough", "r")):
            q = f[m]["1k"]; q = q.get("jpg") or q["png"]; get(q["url"], f"{C}/tex/{n}_{o}.jpg")
    else: g = f["gltf"]["1k"]["gltf"]; get(g["url"], f"{C}/mod/{n}/{n}.gltf"); [get(v["url"], f"{C}/mod/{n}/{p}") for p, v in g["include"].items()]
with cf.ThreadPoolExecutor(8) as e:
    J = {e.submit(job, k, n): n for k, l in (("m", MOD), ("t", TEX)) for n in l}
    for j in cf.as_completed(J):
        if j.exception(): print("FEHLER", J[j], j.exception())
