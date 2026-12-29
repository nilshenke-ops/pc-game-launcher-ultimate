import { writeFileSync } from "node:fs"; import { describe, expect, it } from "vitest";
import { exec } from "../sim/commands"; import { RECIPE } from "../data/recipes"; import type { Ent } from "../sim/types"; import { line, put, rich, world } from "./kit";
/** a thousand machines, each with a chest and a long belt on both sides */
function big(n = 1000) {
  const s = rich(world("frei")); Object.defineProperty(s, "free", { value: true }); const kinds: [string, string][] = [["ofen", "rosteisen"], ["presse", "blech"]], M: Ent[] = [];
  for (let i = 0; i < n; i++) { const x = -790 + (i % 125) * 12.5, z = -760 + Math.floor(i / 125) * 150, [def, rec] = kinds[i % 2], m = put(s, def, x, z), a = put(s, "kiste", x, z - 32), b = put(s, "kiste", x, z + 32); exec(s, { t: "set", id: m.id, key: "rec", v: rec }); a.inv = { [RECIPE[rec].cin[0][0]]: 1200 }; line(s, "band2", a, 1, m, 0); line(s, "band2", m, 1, b, 0); M.push(m); }
  return { s, M };
}
const goods = (s: ReturnType<typeof world>) => { let n = 0; for (const e of s.ents.values()) n += e.it?.length ?? 0; return n; };
describe("Last", () => { it("rechnet 1.000 Maschinen und 10.000 Waren in unter 6 ms je Schritt", () => {
  const { s, M } = big(); /* standing machines let the belts fill up */ for (const m of M) m.on = false; for (let i = 0; i < 500; i++) s.step(); for (const m of M) m.on = true; for (let i = 0; i < 60; i++) s.step(); const n = goods(s), t: number[] = []; for (let i = 0; i < 400; i++) { const a = performance.now(); s.step(); t.push(performance.now() - a); } t.sort((a, b) => a - b); const mid = t[200], p95 = t[380], run = M.filter((m) => m.st === "run").length;
  if (process.env.LAST) writeFileSync(process.env.LAST, JSON.stringify({ ents: s.ents.size, goods: n, after: goods(s), run, mid, p95, max: t[399], mean: t.reduce((a, b) => a + b) / 400 })); expect(M.length).toBe(1000); expect(n).toBeGreaterThan(9000); expect(mid).toBeLessThan(6);
}, 120000); });
