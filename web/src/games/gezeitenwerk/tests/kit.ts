import { BUILD } from "../data/buildings";
import { STAGES } from "../data/progress";
import { ALTS } from "../data/recipes";
import { exec, type Cmd, type End, type Res } from "../sim/commands";
import { portAt } from "../sim/geom";
import { newState, Sim } from "../sim/sim";
import { DT, type Ent, type Mode } from "../sim/types";
import { Geo } from "../world/geo";
import { CN, N, Terrain } from "../world/terrain";

let flat: Geo | null = null;
/** an empty plain well above the water: quick to make, the same rules as the real map */
export const plain = () => (flat ??= new Geo(new Terrain(new Float32Array(N * N).fill(9.5)), new Float32Array(CN * CN).fill(9.5), new Float32Array(CN * CN).fill(9.5)));
export function world(mode: Mode = "kampagne", all = true, geo = plain()): Sim {
  const s = new Sim(geo, newState(mode)); if (all) { for (const st of STAGES) { s.g.prog.unlocked.push(...st.start); for (const o of st.orders) s.g.prog.unlocked.push(...o.unlock); } s.g.prog.alts.push(...ALTS); } s.g.opt.buildCost = 0; s.g.weather = { now: "klar", next: "klar", until: 1e9 }; s.g.player.inv = Array(200).fill(null); return s;
}
export const rich = (s: Sim) => { s.g.opt.buildCost = 0; for (const d of Object.values(BUILD)) for (const [k] of d.cost) if (k !== "*") s.g.depot[k] = 1e7; for (const k of ["kalkmoertel", "kelpholz", "gruenkupfer", "glas", "druckgehaeuse", "draht", "tidenmotor", "laufwerk", "gehaeuse", "blech", "rechenwerk", "seegras", "mondsilber", "traeger"]) s.g.depot[k] = 1e7; return s; };
export function must(s: Sim, c: Cmd): Res { const r = exec(s, c); if (!r.ok) throw new Error(`${c.t} ${JSON.stringify(c).slice(0, 160)}: ${r.why}`); return r; }
export const put = (s: Sim, def: string, x: number, z: number, rot = 0, extra: Partial<Extract<Cmd, { t: "build" }>> = {}): Ent => s.ents.get(must(s, { t: "build", def, x, y: 9.5, z, rot, ...extra }).id!)!;
export const end = (e: Ent, q: number, role: 0 | 1): End => { const p = portAt(e, q); return { e: e.id, q, x: p.x, y: p.y, z: p.z, a: role ? p.a + 180 : p.a }; };
export const line = (s: Sim, def: string, a: Ent, ap: number, b: Ent, bp: number): Ent => s.ents.get(must(s, { t: "line", def, a: end(a, ap, 0), b: end(b, bp, 1) }).id!)!;
export const run = (s: Sim, sec: number) => { for (let i = 0; i < Math.round(sec / DT); i++) s.step(); };
/** unlimited power for one building */
export const plug = (s: Sim, ...list: Ent[]) => { const m = put(s, "akku", 600 + s.ents.size * 5, 600); m.ch = 60000; let last = m; for (let i = 0; i < Math.floor(list.reduce((a, e) => a + (BUILD[e.def].kw ?? 0), 0) / 90); i++) { const k = put(s, "akku", 600 + s.ents.size * 5, 620); k.ch = 60000; s.g.wires.push({ id: s.g.next++, a: last.id, ap: 0, b: k.id, bp: 0 }); last = k; } for (const e of list) { s.g.wires.push({ id: s.g.next++, a: m.id, ap: 0, b: e.id, bp: 0 }); } s.powerDirty = true; return m; };
export const totalItems = (s: Sim, id: number, name: string) => { let n = 0; for (const e of s.ents.values()) { n += e.it?.filter((k) => k === id).length ?? 0; n += e.buf?.filter((k) => k === id).length ?? 0; n += (e.inv?.[name] ?? 0) + (e.inp?.[name] ?? 0) + (e.out?.[name] ?? 0); } for (const v of s.g.vehicles) n += v.inv[name] ?? 0; return n; };
/** the answer of something that reports back, when nobody else plays along */
export const now = (f: (then: (r: Res) => void) => void): Res => { let r: Res | undefined; f((x) => (r = x)); if (r === undefined) throw new Error("no answer"); return r; };
