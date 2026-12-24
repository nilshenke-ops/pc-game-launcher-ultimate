// A small working factory next to the first tower: it runs behind the main menu.
import { exec, type Cmd, type End } from "../sim/commands";
import { portAt } from "../sim/geom";
import type { Sim } from "../sim/sim";
import type { Ent } from "../sim/types";
export function demo(sim: Sim) {
  const Y = sim.geo.sites.pads[0].y, put = (def: string, x: number, z: number, rot = 0, y = Y, node?: number): Ent | null => { const r = exec(sim, { t: "build", def, x, y, z, rot, node }); return r.ok ? sim.ents.get(r.id!)! : null; }, end = (e: Ent, q: number, role: 0 | 1): End => { const p = portAt(e, q); return { e: e.id, q, x: p.x, y: p.y, z: p.z, a: role ? p.a + 180 : p.a }; };
  const belt = (a: Ent | null, ap: number, b: Ent | null, bp: number, def = "band2") => { if (a && b) exec(sim, { t: "line", def, a: end(a, ap, 0), b: end(b, bp, 1) } as Cmd); }, wire = (a: Ent | null, b: Ent | null) => { if (a && b) exec(sim, { t: "wire", a: a.id, ap: 0, b: b.id, bp: 0 }); }, rec = (e: Ent | null, v: string) => { if (e) { exec(sim, { t: "set", id: e.id, key: "rec", v }); e.inp ??= {}; } };
  const node = sim.geo.sites.nodes.find((n) => n.item === "rosterz" && Math.hypot(n.x + 46, n.z - 596) < 3); if (!node) return; const x = node.x, z = node.z, drill = put("bohr2", x, z, 90, node.y, node.id), split = put("teiler", x + 10, z, 90), k1 = put("ofen", x + 19, z - 6, 90), k2 = put("ofen", x + 19, z + 6, 90), merge = put("sammler", x + 28, z, 90), press = put("presse", x + 36, z, 90), store = put("kiste", x + 45, z, 90) ?? put("speicher", x + 45, z, 90);
  belt(drill, 0, split, 0); belt(split, 1, k1, 0); belt(split, 3, k2, 0); belt(k1, 1, merge, 3); belt(k2, 1, merge, 1); belt(k1, 1, merge, 1); belt(k2, 1, merge, 3); belt(merge, 0, press, 0); belt(press, 1, store, 0); rec(k1, "rosteisen"); rec(k2, "rosteisen"); rec(press, "blech");
  const w1 = put("windsegel", x + 8, z + 22), w2 = put("windsegel", x + 22, z + 24), kettle = put("torfkessel", x + 38, z + 20, 180), m1 = put("mast1", x + 12, z + 12), m2 = put("mast1", x + 28, z + 13); for (const g of [w1, w2, kettle]) { wire(g, m1); wire(g, m2); } wire(m1, drill); wire(m1, k2); wire(m2, press); wire(m1, m2); wire(m2, k1); if (kettle) kettle.inp = { schwarztorf: 90 };
  for (const [a, b] of [[x + 14, z - 12], [x + 30, z - 10], [x + 48, z + 12], [x + 2, z + 14]]) put("laternenmast", a, b); for (let i = 0; i < 1600; i++) sim.step();
}
