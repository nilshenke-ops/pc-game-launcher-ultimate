#!/usr/bin/env python3
"""Builds web/src/lib/geo-data.json for the mini game "Geografie" (country outlines, capitals, population, area).

Sources (both are free to use):
  - Natural Earth 50m countries (public domain) – outlines and population   https://www.naturalearthdata.com
  - mledoze/countries (ODbL) – German names, capitals, area, coordinates      https://github.com/mledoze/countries

Usage: python3 scripts/make-geo-data.py natural-earth-50m.geojson countries.json web/src/lib/geo-data.json
Outline format: every polygon is one string "lng0,lat0;dlng,dlat;..." in steps of 0.05 degrees (first point absolute).
"""
import json, math, sys

ne_path, rest_path, out_path = sys.argv[1:4]
ne = json.load(open(ne_path, encoding="utf-8"))
rest = {c["cca2"]: c for c in json.load(open(rest_path, encoding="utf-8"))}
STEP = 20  # 1 / 0.05

# German capital names where they differ from the English ones in the source data.
CAPITAL_DE = {
    "Vienna": "Wien", "Moscow": "Moskau", "Copenhagen": "Kopenhagen", "Prague": "Prag", "Brussels": "Brüssel",
    "Lisbon": "Lissabon", "Warsaw": "Warschau", "Rome": "Rom", "Athens": "Athen", "Bucharest": "Bukarest",
    "Beijing": "Peking", "New Delhi": "Neu-Delhi", "Cairo": "Kairo", "Baghdad": "Bagdad", "Tehran": "Teheran",
    "Belgrade": "Belgrad", "Bern": "Bern", "Kyiv": "Kiew", "Kiev": "Kiew", "Helsinki": "Helsinki", "Luxembourg": "Luxemburg",
    "Nur-Sultan": "Astana", "Astana": "Astana", "Tbilisi": "Tiflis", "Yerevan": "Eriwan", "Damascus": "Damaskus",
    "Mogadishu": "Mogadischu", "Khartoum": "Khartum", "Algiers": "Algier", "Tunis": "Tunis", "Havana": "Havanna",
    "Mexico City": "Mexiko-Stadt", "Panama City": "Panama-Stadt", "Bogotá": "Bogotá", "Brasília": "Brasília",
    "Canberra": "Canberra", "Wellington": "Wellington", "Tokyo": "Tokio", "Seoul": "Seoul", "Pyongyang": "Pjöngjang",
    "Kuala Lumpur": "Kuala Lumpur", "Hanoi": "Hanoi", "Phnom Penh": "Phnom Penh", "Vientiane": "Vientiane",
    "Naypyidaw": "Naypyidaw", "Kathmandu": "Kathmandu", "Colombo": "Colombo", "Sri Jayawardenepura Kotte": "Sri Jayawardenepura Kotte",
    "Dhaka": "Dhaka", "Islamabad": "Islamabad", "Kabul": "Kabul", "Ashgabat": "Aschgabat", "Tashkent": "Taschkent",
    "Bishkek": "Bischkek", "Dushanbe": "Duschanbe", "Ulan Bator": "Ulaanbaatar", "Jakarta": "Jakarta", "Manila": "Manila",
    "Reykjavik": "Reykjavík", "Oslo": "Oslo", "Stockholm": "Stockholm", "Dublin": "Dublin", "London": "London",
    "Edinburgh": "Edinburgh", "Madrid": "Madrid", "Andorra la Vella": "Andorra la Vella", "Valletta": "Valletta",
    "Nicosia": "Nikosia", "Sofia": "Sofia", "Zagreb": "Zagreb", "Ljubljana": "Ljubljana", "Sarajevo": "Sarajevo",
    "Podgorica": "Podgorica", "Skopje": "Skopje", "Tirana": "Tirana", "Chisinau": "Chișinău", "Riga": "Riga", "Vilnius": "Vilnius",
    "Tallinn": "Tallinn", "Minsk": "Minsk", "Bratislava": "Pressburg", "Budapest": "Budapest", "Amsterdam": "Amsterdam",
    "Berlin": "Berlin", "Paris": "Paris", "Monaco": "Monaco", "Vatican City": "Vatikanstadt", "San Marino": "San Marino",
    "Vaduz": "Vaduz", "Ankara": "Ankara", "Jerusalem": "Jerusalem", "Beirut": "Beirut", "Amman": "Amman", "Riyadh": "Riad",
    "Abu Dhabi": "Abu Dhabi", "Muscat": "Maskat", "Kuwait City": "Kuwait-Stadt", "Doha": "Doha", "Manama": "Manama",
    "Sana'a": "Sanaa", "Addis Ababa": "Addis Abeba", "Nairobi": "Nairobi", "Kampala": "Kampala", "Dodoma": "Dodoma",
    "Lusaka": "Lusaka", "Harare": "Harare", "Pretoria": "Pretoria", "Windhoek": "Windhuk", "Gaborone": "Gaborone",
    "Maputo": "Maputo", "Antananarivo": "Antananarivo", "Kinshasa": "Kinshasa", "Brazzaville": "Brazzaville",
    "Lagos": "Lagos", "Abuja": "Abuja", "Accra": "Accra", "Dakar": "Dakar", "Rabat": "Rabat", "Tripoli": "Tripolis",
    "N'Djamena": "N'Djamena", "Niamey": "Niamey", "Bamako": "Bamako", "Ouagadougou": "Ouagadougou", "Yaoundé": "Yaoundé",
    "Washington, D.C.": "Washington, D.C.", "Ottawa": "Ottawa", "Buenos Aires": "Buenos Aires", "Santiago": "Santiago de Chile",
    "Lima": "Lima", "Quito": "Quito", "Caracas": "Caracas", "La Paz": "La Paz", "Asunción": "Asunción", "Montevideo": "Montevideo",
    "Copenhagen ": "Kopenhagen", "Singapore": "Singapur", "Bangkok": "Bangkok", "Thimphu": "Thimphu", "Kampala ": "Kampala",
    "Port Louis": "Port Louis", "Victoria": "Victoria", "Mogadishu ": "Mogadischu", "Djibouti": "Dschibuti", "Asmara": "Asmara",
    "Cape Town": "Kapstadt", "Bloemfontein": "Bloemfontein", "Kingston": "Kingston", "Port-au-Prince": "Port-au-Prince",
    "Santo Domingo": "Santo Domingo", "San José": "San José", "Managua": "Managua", "Tegucigalpa": "Tegucigalpa",
    "San Salvador": "San Salvador", "Guatemala City": "Guatemala-Stadt", "Belmopan": "Belmopan", "Bridgetown": "Bridgetown",
    "Port of Spain": "Port of Spain", "Georgetown": "Georgetown", "Paramaribo": "Paramaribo", "Suva": "Suva",
    "Port Moresby": "Port Moresby", "Honiara": "Honiara", "Nuku'alofa": "Nuku'alofa", "Apia": "Apia", "Funafuti": "Funafuti",
    "Rome ": "Rom", "Jerusalem ": "Jerusalem",
}
HALF_LNG, HALF_LAT = 20, 15
RADIUS = {"IDN": (42, 20), "CAN": (55, 30), "USA": (30, 25), "PHL": (14, 14), "JPN": (22, 14), "NZL": (14, 12), "CHL": (20, 40), "RUS": (60, 25),
          "AUS": (40, 20), "ESP": (10, 6), "PRT": (8, 4), "GRC": (18, 8), "ITA": (12, 10), "HRV": (10, 6), "NOR": (25, 10), "GBR": (10, 10), "IRL": (8, 6), "ISL": (12, 5), "DNK": (8, 5), "FJI": (8, 6)}


def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay; ln = math.hypot(dx, dy) or 1e-9
        md, mi = 0, -1
        for i in range(a + 1, b):
            d = abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / ln
            if d > md: md, mi = d, i
        if md > eps and mi > 0:
            keep[mi] = True; stack.append((a, mi)); stack.append((mi, b))
    return [p for p, k in zip(pts, keep) if k]


def area(ring):
    s = 0
    for i in range(len(ring)):
        x1, y1 = ring[i]; x2, y2 = ring[(i + 1) % len(ring)]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2


def encode(ring):
    q = [(round(x * STEP), round(y * STEP)) for x, y in ring]
    out = [q[0]]
    for a, b in zip(q, q[1:]):
        if b != a: out.append(b)
    if len(out) < 4:
        return None
    s = [f"{out[0][0]},{out[0][1]}"]
    for a, b in zip(out, out[1:]):
        s.append(f"{b[0] - a[0]},{b[1] - a[1]}")
    return ";".join(s)


result = []
for f in ne["features"]:
    p = f["properties"]
    a2 = p.get("ISO_A2_EH") if p.get("ISO_A2_EH") not in (None, "-99") else p.get("ISO_A2")
    r = rest.get(a2)
    if not r or not r.get("independent"):
        continue
    g = f["geometry"]
    polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    rings = [(poly[0], area(poly[0])) for poly in polys]
    total = sum(a for _, a in rings) or 1
    big = max(rings, key=lambda t: t[1])[0]
    bx = sum(x for x, _ in big) / len(big); by = sum(y for _, y in big) / len(big)
    rl, rt = RADIUS.get(p.get("ADM0_A3") or r["cca3"], (HALF_LNG, HALF_LAT))
    polys_out = []
    for ring, ar in sorted(rings, key=lambda t: -t[1]):
        if ar / total < 0.00004 and len(rings) > 1 and ar < 0.02:  # tiny islets are noise at this scale
            continue
        eps = 0.05 if ar > 4 else 0.03
        s = encode(rdp(ring[:-1] if ring[0] == ring[-1] else ring, eps))
        if not s:
            continue
        cx = sum(x for x, _ in ring) / len(ring); cy = sum(y for _, y in ring) / len(ring)
        main = ring is big or (abs(cx - bx) <= rl and abs(cy - by) <= rt and ar / total >= 0.003)
        polys_out.append([1 if main else 0, s])
    if not polys_out:
        continue
    cap = (r.get("capital") or [""])[0]
    deu = r["translations"].get("deu", {}).get("common") or r["name"]["common"]
    result.append({
        "a": a2, "d": deu, "e": r["name"]["common"], "cap": CAPITAL_DE.get(cap, cap), "pop": int(p.get("POP_EST") or 0), "ar": int(r.get("area") or 0),
        "rg": {"Europe": "eu", "Asia": "as", "Africa": "af", "Oceania": "oc"}.get(r["region"], "na" if r.get("subregion") in ("North America", "Caribbean", "Central America") else "sa"),
        "ll": r.get("latlng", [0, 0]), "p": polys_out,
    })

result.sort(key=lambda c: c["a"])
json.dump({"step": STEP, "countries": result}, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(result), "countries,", round(len(open(out_path, encoding="utf-8").read()) / 1024), "KB")
