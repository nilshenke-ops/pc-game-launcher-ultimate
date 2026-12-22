#!/usr/bin/env python3
"""Street View places for the mini game "Welt-Raten" (web/src/lib/welt-data.json).

Source: data/world-main.json and public/countryMaxDists.json of https://github.com/codergautam/worldguessr
Licence: PolyForm Noncommercial 1.0.0 (https://polyformproject.org/licenses/noncommercial/1.0.0)
Required Notice: Copyright Gautam Anand (https://worldguessr.com)

A small, balanced sample (about the square root of what each country has), not the whole list.
Usage: make-welt-data.py <worldguessr checkout> <output.json>
"""
import collections, json, math, random, re, sys

src, out = sys.argv[1], sys.argv[2]
by = collections.defaultdict(list)
for x in json.load(open(f"{src}/data/world-main.json")):
    if re.fullmatch(r"[A-Z]{2}", x.get("country") or ""):
        by[x["country"]].append(x)
dist = json.load(open(f"{src}/public/countryMaxDists.json"))
rnd = random.Random(2026)
data = {"notice": "Required Notice: Copyright Gautam Anand (https://worldguessr.com) - PolyForm Noncommercial 1.0.0, https://polyformproject.org/licenses/noncommercial/1.0.0", "c": {}}
for cc in sorted(by):
    l = by[cc]
    n = min(len(l), max(20, round(math.sqrt(len(l)) * 2.4)))
    if cc in ("DE", "AT", "CH"):
        n = min(len(l), n * 2)
    data["c"][cc] = {"m": round(dist.get(cc, 2000)), "p": ";".join(f"{x['lat']:.5f},{x['lng']:.5f},{round(x.get('heading') or 0) % 360}" for x in rnd.sample(l, n))}
json.dump(data, open(out, "w"), separators=(",", ":"))
print(len(data["c"]), "countries,", sum(v["p"].count(";") + 1 for v in data["c"].values()), "places")
