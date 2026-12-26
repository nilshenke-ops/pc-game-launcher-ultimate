import { describe, expect, it } from "vitest";
import { BUILD, BUILDINGS, MATERIALS, VEHICLES } from "../data/buildings";
import { ITEM_INDEX, ITEMS, isFluid } from "../data/items";
import { ACHIEVEMENTS, RESEARCH, REWARDS, STAGES } from "../data/progress";
import { ALTS, HAND, RECIPE, RECIPES } from "../data/recipes";
import { RADIO } from "../data/story";

const RAW = ["rosterz", "gruenspat", "muschelkalk", "quarzsand", "schwarztorf", "salzkristall", "mondsilbererz", "sole", "schieferoel", "glutgas", "seegras", "farnwedel", "kelpholz", "salzbluete", "schwammholz", "perle", "wrackteil", "flaschenpost"];
describe("Daten", () => {
  it("nennt nur Waren, die es gibt", () => {
    const names = [...RECIPES.flatMap((r) => [...r.in, ...r.out]), ...BUILDINGS.flatMap((b) => [...b.cost.filter(([k]) => k !== "*"), ...(b.fuel ?? [])]), ...HAND.flatMap((h) => [[h.id, 1], ...h.in]), ...STAGES.flatMap((s) => [...s.orders.flatMap((o) => o.items), ...(s.tower?.items ?? [])]), ...RESEARCH.flatMap((r) => r.cost), ...Object.values(VEHICLES).flatMap((v) => v.cost), ...MATERIALS.map((m) => [m.item, 1])].map(([k]) => k as string);
    expect([...new Set(names)].filter((k) => !(k in ITEM_INDEX))).toEqual([]);
  });
  it("hat 20 andere Rezepte, 40 Erfolge und Eingänge für jede Zutat", () => {
    expect(ALTS.length).toBe(20); expect(ACHIEVEMENTS.length).toBe(42); expect(RESEARCH.length).toBeGreaterThanOrEqual(20); expect(RADIO.length).toBeGreaterThanOrEqual(80);
    for (const r of RECIPES) { const b = BUILDINGS.find((x) => x.machine === r.machine)!, n = (k: "b" | "p", io: string) => b.ports!.filter((p) => p.k === k && p.io === io).length; const fi = r.in.filter(([k]) => isFluid(k)).length, fo = r.out.filter(([k]) => isFluid(k)).length;
      expect(n("p", "i"), r.id).toBeGreaterThanOrEqual(fi); expect(n("p", "o"), r.id).toBeGreaterThanOrEqual(fo); if (r.in.length > fi) expect(n("b", "i"), r.id).toBeGreaterThan(0); if (r.out.length > fo) expect(n("b", "o"), r.id).toBeGreaterThan(0); }
  });
  it("ist lückenlos: in jeder Stufe ist alles Verlangte mit dem bis dahin Freigeschalteten herstellbar", () => {
    const open = new Set<string>(), have = new Set(["seegras", "farnwedel", "kelpholz", "salzbluete", "schwammholz", "perle", "wrackteil"]), trouble: string[] = [];
    const grow = () => { for (let go = true; go; ) { go = false; const add = (k: string) => { if (!have.has(k)) { have.add(k); go = true; } };
      const can = (id: string) => open.has(id) && BUILD[id].cost.every(([k]) => k === "*" || have.has(k));
      for (const k of RAW.slice(0, 7)) if (["rosterz", "gruenspat", "muschelkalk", "quarzsand", "schwarztorf", "salzkristall"].includes(k)) add(k); // by hand with the pick
      if (open.has("g:druckanzug") && have.has("druckanzug")) add("mondsilbererz"); if (can("algengarten")) add("leuchtalgen"); if (can("solepumpe")) add("sole"); if (can("oelheber")) add("schieferoel"); if (can("gashaube")) add("glutgas"); for (const id of ["bohr1", "bohr2", "bohr3"]) if (can(id) && have.has("druckgehaeuse")) add("mondsilbererz");
      for (const h of HAND) if ((!h.need || open.has(`r:${h.need}`) || open.has(`g:${h.need}`)) && h.in.every(([k]) => have.has(k))) add(h.id);
      for (const r of RECIPES) if (!r.alt && open.has(`r:${r.id}`) && BUILDINGS.some((b) => b.machine === r.machine && can(b.id)) && r.in.every(([k]) => have.has(k))) r.out.forEach(([k]) => add(k)); } };
    STAGES.forEach((s, i) => { s.start.forEach((u) => open.add(u)); const left = [...s.orders]; for (let go = true; go && left.length; ) { go = false; grow(); for (const o of [...left]) if (o.items.every(([k]) => have.has(k))) { left.splice(left.indexOf(o), 1); o.unlock.forEach((u) => open.add(u)); go = true; } } grow();
      for (const o of left) trouble.push(`${o.id}: ${o.items.filter(([k]) => !have.has(k)).map(([k]) => k)}`); for (const [k] of s.tower?.items ?? []) if (!have.has(k)) trouble.push(`turm ${i}: ${k}`); });
    expect(trouble).toEqual([]);
    for (const b of BUILDINGS) if (b.cat !== "zier") { expect(open.has(b.id), `${b.id} wird nie freigeschaltet`).toBe(true); }
    for (const r of RECIPES) if (!r.alt) expect(open.has(`r:${r.id}`), r.id).toBe(true);
    for (const b of BUILDINGS) if (b.cat === "zier") expect(REWARDS.some((r) => r.unlock === b.id), b.id).toBe(true);
    for (const s of STAGES) for (const u of [...s.start, ...s.orders.flatMap((o) => o.unlock)]) { const [k, v] = u.includes(":") ? u.split(":") : ["b", u]; if (k === "b") expect(BUILD[v], u).toBeTruthy(); if (k === "r") expect(RECIPE[v], u).toBeTruthy(); if (k === "v") expect(VEHICLES[v], u).toBeTruthy(); if (k === "g") expect(ITEM_INDEX[v], u).toBeDefined(); }
    const made = new Set([...RAW, ...RECIPES.flatMap((r) => r.out.map(([k]) => k)), "leuchtalgen", ...HAND.map((h) => h.id)]); expect(ITEMS.filter((i) => !made.has(i.id)).map((i) => i.id)).toEqual([]);
  });
});
