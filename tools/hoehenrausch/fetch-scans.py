"""Scanned plants, stones and surfaces from Poly Haven (CC0). usage: python fetch-scans.py <cache dir>"""
import concurrent.futures as cf, json, os, sys, urllib.request
C = sys.argv[1]; UA = {"User-Agent": "asset-fetch"}
MOD = "rock_moss_set_01 grass_bermuda_01 dandelion_01 fern_02 tree_stump_01 shrub_04 weed_plant_02 pine_roots namaqualand_boulder_02 dry_branches_medium_01 cheiridopsis_succulent flower_gazania fir_sapling dead_tree_trunk dead_quiver_trunk moon_rock_01 moon_rock_03 coast_rocks_05 nettle_plant".split()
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
