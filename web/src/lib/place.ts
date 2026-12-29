// The name of the place this device is at. The position is only used here: the nearest place is looked up in a list that comes with the app
// (GeoNames, CC BY 4.0: Germany, Austria, Switzerland). Only the name leaves the device – sealed, for the own account.
export interface Place { lat: number; lon: number; pop: number; name: string }

export function readPlaces(text: string): Place[] {
  let la = 0; return text.split("\n").filter(Boolean).map((l) => { const i = l.split(",", 3), name = l.slice(i.join(",").length + 1); la += parseInt(i[0], 36); return { lat: la / 200, lon: parseInt(i[1], 36) / 200, pop: parseInt(i[2], 36), name }; });
}
const km = (a: number, b: number, c: number, d: number) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos(((a + c) / 2) * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; };
/** The place one is in: a big town reaches further from its middle than a village. */
export function nearest(list: Place[], lat: number, lon: number): string | null {
  let best: string | null = null, score = 8;                                      // more than 8 km from every place: unknown
  for (const p of list) { if (Math.abs(p.lat - lat) > 0.4 || Math.abs(p.lon - lon) > 0.6) continue; const s = km(lat, lon, p.lat, p.lon) - Math.sqrt(p.pop / 1500 / Math.PI); if (s < score) { score = s; best = p.name; } }
  return best;
}
let places: Promise<Place[]> | null = null;
const load = () => (places ??= fetch(new URL("./geo/places-dach.txt", document.baseURI)).then(async (r) => { if (!r.ok) throw new Error(); return readPlaces(await r.text()); }).catch((e) => { places = null; throw e; }));

/** denied = not allowed; unknown = outside the list or no position. */
export function whereAmI(): Promise<string | "denied" | "unknown"> {
  if (!navigator.geolocation) return Promise.resolve("denied");
  return new Promise((ok) => navigator.geolocation.getCurrentPosition(
    (p) => { load().then((l) => ok(nearest(l, p.coords.latitude, p.coords.longitude) ?? "unknown")).catch(() => ok("unknown")); },
    (e) => ok(e.code === 1 ? "denied" : "unknown"), { maximumAge: 600_000, timeout: 20_000 }));
}
