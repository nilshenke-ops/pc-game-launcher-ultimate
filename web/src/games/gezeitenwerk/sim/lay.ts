// Laying longer things: routes of several pieces, junctions set into a running line, blueprints that find their neighbours.
import { BUILD, type BuildDef } from "../data/buildings";
import { along, isLine, makeTrack, portAt, portsOf, track, turn } from "./geom";
import { checkLine, checkWire, collides, dropEnt, insert, lacks, lineOf, make, pay, type Cmd, type End, type Res } from "./commands";
import type { Sim } from "./sim";
import { railEnds } from "./transport";
import type { Blueprint, Ent } from "./types";
export type Shape = "bogen" | "gerade" | "winkel" | "boden";
export const SHAPES: Shape[] = ["bogen", "gerade", "winkel", "boden"];
const DEG = Math.PI / 180, bear = (a: End, b: End) => Math.atan2(b.x - a.x, b.z - a.z) / DEG, wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180, flat = (a: End, b: End) => Math.hypot(b.x - a.x, b.z - a.z), back = (e: End): End => ({ ...e, a: e.a + 180 });

/** corner points of a route; every pair of neighbours becomes one piece */
export function route(sim: Sim, d: BuildDef, A: End, B: End, shape: Shape): End[] {
  if (d.kind === "lift" || shape === "bogen" || flat(A, B) < 1.2) return [A, B]; if (A.e === undefined && B.e !== undefined) return route(sim, d, back(B), back(A), shape).map(back).reverse();
  const R = d.kind === "rail" ? 11 : 2.5, min = d.kind === "rail" ? 6 : 1.2; let pts: End[];
  if (shape === "boden") { const n = Math.max(1, Math.ceil(flat(A, B) / 6)), a = bear(A, B); pts = [A]; for (let i = 1; i < n; i++) { const x = A.x + ((B.x - A.x) * i) / n, z = A.z + ((B.z - A.z) * i) / n; let y = -1e9; for (const s of [-2, 0, 2]) y = Math.max(y, sim.groundAt(x + Math.sin(a * DEG) * s, z + Math.cos(a * DEG) * s)); pts.push({ x, y: Math.round((y + 0.75) * 100) / 100, z, a }); } pts.push(B.e === undefined ? { ...B, a } : B); return pts; }
  if (shape === "gerade") {
    if (A.e === undefined) { const a = bear(A, B); pts = [{ ...A, a }, { ...B, a }]; }
    else if (B.e === undefined) { const [, f] = turn(B.x - A.x, B.z - A.z, -A.a), l = Math.max(min, f), [x, z] = turn(0, l, A.a); pts = [A, { ...B, x: A.x + x, z: A.z + z, a: A.a }]; }
    else { const [l] = turn(B.x - A.x, B.z - A.z, -A.a); if (Math.abs(l) > 0.3 || Math.abs(wrap(B.a - A.a)) > 8) return route(sim, d, A, B, "winkel"); pts = [A, B]; }
  } else {
    const [l, f] = turn(B.x - A.x, B.z - A.z, -A.a), free = B.e === undefined, da = wrap(B.a - A.a), P = (x: number, z: number, a: number): End => { const [u, v] = turn(x, z, A.a); return { x: A.x + u, y: A.y, z: A.z + v, a: A.a + a }; };
    /** walks a list of corners in A's own space and rounds each of them */
    const bend = (c: [number, number][]): End[] | null => { const o: End[] = [A]; let dir = 0, px = 0, pz = 0; for (let i = 0; i < c.length; i++) { const [x, z] = c[i], [nx, nz] = c[i + 1] ?? [l, f], len = Math.hypot(x - px, z - pz), nl = Math.hypot(nx - x, nz - z), nd = Math.atan2(nx - x, nz - z) / DEG, last = i === c.length - 1, r = Math.min(R, len, last ? nl : nl / 2); if (r < (d.kind === "rail" ? 9 : 1.4)) return null; const ux = (x - px) / len, uz = (z - pz) / len, vx = (nx - x) / nl, vz = (nz - z) / nl; if (len - r > 0.05) { if (len - r < min) { if (i) return null; } else o.push(P(x - ux * r, z - uz * r, dir)); } o.push(P(x + vx * r, z + vz * r, nd)); dir = nd; px = x + vx * r; pz = z + vz * r; } const rest = Math.hypot(l - px, f - pz); if (rest > 0.05 && rest < min) o[o.length - 1] = free ? { ...B, a: A.a + dir } : B; else if (rest > 0.05) o.push(free ? { ...B, a: A.a + dir } : B); else o[o.length - 1] = free ? { ...B, a: A.a + dir } : B; return o; };
    let r: End[] | null = null; if (Math.abs(l) < 1) r = free ? route(sim, d, A, B, "gerade") : Math.abs(l) < 0.3 && Math.abs(da) < 8 ? [A, B] : null; else if (f > 0.5 && (free || Math.abs(da - Math.sign(l) * 90) < 8)) r = bend([[0, f]]); else if (f > 1 && !free && Math.abs(da) < 8) r = bend([[0, f / 2], [l, f / 2]]); pts = r ?? [A, free ? { ...B, a: A.a + wrap(2 * wrap(bear(A, B) - A.a)) * 0.5 } : B];
  }
  // height runs evenly along the way, long stretches are cut into pieces that can be built
  const out: End[] = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = out[out.length - 1], b = pts[i], n = Math.abs(wrap(b.a - a.a)) < 1 ? Math.ceil(flat(a, b) / (d.maxLen! - 1)) : 1; for (let k = 1; k < n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, y: 0, z: a.z + ((b.z - a.z) * k) / n, a: b.a }); out.push(b); }
  let sum = 0; const at = [0]; for (let i = 1; i < out.length; i++) at.push((sum += flat(out[i - 1], out[i]))); return out.map((p, i) => (i && i < out.length - 1 ? { ...p, y: Math.round((A.y + ((B.y - A.y) * at[i]) / sum) * 100) / 100 } : p));
}
const free = (e: End, inner: boolean): End => (inner ? { x: e.x, y: e.y, z: e.z, a: e.a } : e);
export const chainLen = (d: BuildDef, pts: End[]) => { let n = 0; for (let i = 1; i < pts.length; i++) n += lineOf(d, pts[i - 1], pts[i]).len; return n; };
export function chainCost(sim: Sim, d: BuildDef, pts: End[]): [string, number][] { const m = new Map<string, number>(); for (let i = 1; i < pts.length; i++) for (const [k, n] of sim.cost(d, 0, lineOf(d, pts[i - 1], pts[i]).len)) m.set(k, (m.get(k) ?? 0) + n); return [...m]; }
export function checkChain(sim: Sim, def: string, pts: End[]): string | null {
  const d = BUILD[def]; if (!d || pts.length < 2 || pts.length > 40) return "unknown"; if (pts.length === 2) return checkLine(sim, { t: "line", def, a: pts[0], b: pts[1] });
  if (!sim.has(def)) return "locked"; for (let i = 1; i < pts.length; i++) { const w = checkLine(sim, { t: "line", def, a: free(pts[i - 1], i > 1), b: free(pts[i], i < pts.length - 1) }, true); if (w) return w; } if (pts[0].e !== undefined && pts[0].e === pts[pts.length - 1].e) return "same"; return lacks(sim, chainCost(sim, d, pts)).length ? "cost" : null;
}
export function layChain(sim: Sim, c: Extract<Cmd, { t: "chain" }>, exec: (s: Sim, c: Cmd) => Res): Res {
  const why = checkChain(sim, c.def, c.pts); if (why) return { ok: false, why }; const ids: number[] = [], rail = BUILD[c.def].kind === "rail";
  for (let i = 1; i < c.pts.length; i++) { const a = c.pts[i - 1], r = exec(sim, { t: "line", def: c.def, a: i > 1 && !rail ? { ...a, e: ids[ids.length - 1], q: 1 } : a, b: c.pts[i], col: c.col }); if (!r.ok) { for (const id of ids.reverse()) exec(sim, { t: "remove", id, undo: true }); return r; } ids.push(r.id!); } return { ok: true, id: ids[ids.length - 1], ids };
}

// ---- junctions set into a line ----
const inOut = (def: string): [number, number] => (def === "sammler" || def === "prioweiche" ? [2, 0] : [0, 2]);
export interface Cut { x: number; y: number; z: number; rot: number; a: [End, End]; b: [End, End]; s0: number; s1: number }
/** where a junction would sit in the line and what is left of it on both sides */
export function cutAt(e: Ent, s: number): Cut {
  const d = BUILD[e.def], t = track(e), o = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0 }, p = e.p!, A: End = { x: p[0], y: p[1], z: p[2], a: e.a0! }, B: End = { x: p[3], y: p[4], z: p[5], a: e.a1! }, r2 = (v: number) => Math.round(v * 100) / 100; along(t, s, o);
  if (d.kind === "lift") { const [hx, hz] = turn(0, 1, A.a), x = A.x + hx, z = A.z + hz, y = r2(o.y); return { x, y: y - 1, z, rot: A.a, a: [A, { x: x + hx, y, z: z + hz, a: A.a }], b: [{ x: x - hx, y, z: z - hz, a: A.a }, B], s0: s, s1: s }; }
  const rot = Math.atan2(o.dx, o.dz) / DEG, [ux, uz] = turn(0, 1.5, rot), y = r2(o.y); return { x: o.x, y: y - 1, z: o.z, rot, a: [A, { x: o.x - ux, y, z: o.z - uz, a: rot }], b: [{ x: o.x + ux, y, z: o.z + uz, a: rot }, B], s0: s - 1.5, s1: s + 1.5 };
}
export function checkSplit(sim: Sim, id: number, def: string, s: number): string | null {
  const e = sim.ents.get(id), d = BUILD[def]; if (!e?.p || !d || d.kind !== "junction") return "unknown"; const L = BUILD[e.def]; if (L.kind !== "belt" && L.kind !== "lift") return "port"; if (!sim.has(def)) return "locked"; const c = cutAt(e, s);
  if (L.kind === "lift") { if (Math.abs(c.a[1].y - c.a[0].y) < 2 || Math.abs(c.b[1].y - c.b[0].y) < 2) return "short"; } else for (const [a, b] of [c.a, c.b]) { const w = checkLine(sim, { t: "line", def: e.def, a, b }, true); if (w) return w; }
  if (collides(sim, d, c.x, c.y, c.z, c.rot)) return "blocked"; return lacks(sim, sim.cost(d)).length ? "cost" : null;
}
export function split(sim: Sim, c: Extract<Cmd, { t: "split" }>): Res {
  const why = checkSplit(sim, c.id, c.def, c.s); if (why) return { ok: false, why }; const e = sim.ents.get(c.id)!, L = BUILD[e.def], q = cutAt(e, c.s), [pi, po] = inOut(c.def), d = BUILD[c.def], ends = e.links ?? [null, null], cost = sim.cost(d); pay(sim, cost); dropEnt(sim, e);
  const j = make(sim, d, q.x, q.y, q.z, q.rot); j.paid = cost; const parts = [q.a, q.b].map(([a, b]) => { const n = make(sim, L, a.x, a.y, a.z, 0); Object.assign(n, lineOf(L, a, b)); n.links = [null, null]; n.it = []; n.ps = []; if (e.col !== undefined) n.col = e.col; return n; }), f = parts[0].len! / (parts[0].len! + parts[1].len!);
  parts[0].paid = (e.paid ?? []).map(([k, n]) => [k, Math.round(n * f)]); parts[1].paid = (e.paid ?? []).map(([k, n], i) => [k, n - parts[0].paid![i][1]]); j.buf = [];
  e.ps!.forEach((s, i) => { const it = e.it![i], put = (n: Ent, at: number) => { const last = n.ps![n.ps!.length - 1] ?? 1e9, v = Math.min(at, n.len!, last - 1); if (v < 0) return false; n.ps!.push(v); n.it!.push(it); return true; }; if (s >= q.s1 && put(parts[1], s - q.s1)) return; if (s < q.s1 && s > q.s0 && j.buf!.length < 2) { j.buf!.push(it); return; } if (s <= q.s0 && put(parts[0], s)) return; if (!put(parts[0], parts[0].len!)) sim.give(ITEM(it), 1, q.x, q.y + 1, q.z); });
  for (const n of [parts[0], j, parts[1]]) insert(sim, n); sim.link(parts[0], 1, j, pi); sim.link(j, po, parts[1], 0); const o0 = ends[0] && sim.ents.get(ends[0][0]), o1 = ends[1] && sim.ents.get(ends[1][0]); if (o0) sim.link(parts[0], 0, o0, ends[0]![1]); if (o1) sim.link(parts[1], 1, o1, ends[1]![1]);
  sim.stat("built"); sim.stat(`b:${c.def}`); sim.ev("built", { id: j.id, x: j.x, y: j.y, z: j.z, key: c.def }); return { ok: true, id: j.id, ids: [parts[0].id, j.id, parts[1].id] };
}
import { ITEMS } from "../data/items"; const ITEM = (i: number) => ITEMS[i].id;

// ---- a whole line at once ----
/** everything that hangs together with this belt or pipe */
export function strand(sim: Sim, id: number): Ent[] {
  const s = sim.ents.get(id); if (!s?.p) return []; const pipe = BUILD[s.def].kind === "pipe", seen = new Set([id]), q = [s], out: Ent[] = []; while (q.length && out.length < 600) { const e = q.pop()!, k = BUILD[e.def].kind; if (isLine(BUILD[e.def])) out.push(e); for (const l of e.links ?? []) { const o = l && sim.ents.get(l[0]); if (!o || seen.has(o.id)) continue; const ok = BUILD[o.def].kind; if (pipe ? ok === "pipe" || ok === "pipex" : ok === "belt" || ok === "lift" || ok === "junction") { seen.add(o.id); q.push(o); } } void k; } return out;
}
/** the piece of the same kind on the wanted level; sealed belts stay as they are */
export const sameTier = (e: Ent, to: BuildDef): string | null => { const d = BUILD[e.def]; if (d.sealed || d.id === to.id) return null; if (d.kind === to.kind) return to.id; const id = `${d.kind === "lift" ? "lift" : "band"}${to.tier}`; return BUILD[id] && id !== d.id ? id : null; };
export function strandCost(sim: Sim, l: Ent[], to: BuildDef): [string, number][] { const m = new Map<string, number>(); for (const e of l) { const id = sameTier(e, to); if (!id) continue; for (const [k, n] of sim.cost(BUILD[id], 0, e.len ?? 0)) m.set(k, (m.get(k) ?? 0) + n); for (const [k, n] of e.paid ?? []) m.set(k, (m.get(k) ?? 0) - n); } return [...m].filter(([, n]) => n > 0); }

// ---- blueprints that look for their neighbours ----
/** a piece of a blueprint where it will stand */
export function settle(o: Ent, at: { x: number; y: number; z: number; rot: number }): Ent {
  const e: Ent = JSON.parse(JSON.stringify(o)), t = (x: number, z: number): [number, number] => { const [u, v] = turn(x, z, at.rot); return [Math.round((u + at.x) * 100) / 100, Math.round((v + at.z) * 100) / 100]; };
  if (e.p) { [e.p[0], e.p[2]] = t(e.p[0], e.p[2]); [e.p[3], e.p[5]] = t(e.p[3], e.p[5]); e.p[1] += at.y; e.p[4] += at.y; e.a0! += at.rot; e.a1! += at.rot; e.x = e.p[0]; e.y = e.p[1]; e.z = e.p[2]; } else { [e.x, e.z] = t(e.x, e.z); e.y += at.y; e.rot = (e.rot + at.rot + 360) % 360; } return e;
}
export type Joint = { t: "line"; /** index in the plan */ i: number; q: number; /** the plan's end is the start of the new piece */ out: boolean; def: string; a: End; b: End } | { t: "touch"; i: number; q: number; e: number; p: number } | { t: "wire"; i: number; e: number };
export function joints(sim: Sim, bp: Blueprint, at: { x: number; y: number; z: number; rot: number }): Joint[] {
  const out: Joint[] = [], all: { l: number; j: Joint; k: string[] }[] = [], ents = bp.ents.map((e) => settle(e, at)), best = (kind: string) => { const own = bp.ents.filter((e) => BUILD[e.def].kind === kind && sim.has(e.def)).sort((a, b) => BUILD[b.def].tier! - BUILD[a.def].tier!)[0]; return own?.def ?? (kind === "belt" ? "band1" : kind === "pipe" ? "rohr1" : "gleis"); };
  ents.forEach((e, i) => {
    const d = BUILD[e.def]; if (d.kind === "rail" || d.kind === "railstop") { for (const n of railEnds(e)) { if (ents.some((o) => o !== e && ["rail", "railstop"].includes(BUILD[o.def].kind) && railEnds(o).some((m) => Math.hypot(m.x - n.x, m.z - n.z) < 0.6))) continue; for (const [, l] of sim.rails.joints) { if (l.length > 1) continue; const w = sim.rails.ents.get(l[0].id)!, m = railEnds(w)[l[0].end], L = Math.hypot(m.x - n.x, m.z - n.z); if (L < 6 || L > 24) continue; const def = best("rail"), a: End = { x: n.x, y: n.y, z: n.z, a: n.a }, b: End = { x: m.x, y: m.y, z: m.z, a: m.a + 180 }; if (!checkLine(sim, { t: "line", def, a, b }, true)) all.push({ l: L, j: { t: "line", i, q: 0, out: true, def, a, b }, k: [`r${n.x},${n.z}`, `w${m.x},${m.z}`] }); } } }
    if (d.kind === "rail") return;
    portsOf(e).forEach((_, q) => { if (e.links?.[q]) return; const p = portAt(e, q), pipe = p.def.k === "p"; for (const o of sim.near(p.x, p.z, 10)) { if (BUILD[o.def].kind === "rail") continue; portsOf(o).forEach((_2, w) => {
      const r = portAt(o, w); if (r.def.k !== p.def.k || !sim.portFree(o, w) || (p.def.io !== "x" && p.def.io === r.def.io)) return; if (!pipe && p.def.io === r.def.io) return; const L = Math.hypot(p.x - r.x, p.y - r.y, p.z - r.z), k = [`p${i}:${q}`, `e${o.id}:${w}`]; if (L > 9) return;
      if (L < 0.35 && (e.p || o.p)) { all.push({ l: L, j: { t: "touch", i, q, e: o.id, p: w }, k }); return; } const def = best(pipe ? "pipe" : "belt"); if (!sim.has(def)) return; const o2 = pipe ? r.def.io !== "o" : p.def.io === "o", mine: End = { x: p.x, y: p.y, z: p.z, a: o2 ? p.a : p.a + 180 }, other: End = { x: r.x, y: r.y, z: r.z, a: o2 ? r.a + 180 : r.a }, a = o2 ? mine : other, b = o2 ? other : mine; if (checkLine(sim, { t: "line", def, a, b }, true)) return; const len = lineOf(BUILD[def], a, b).len; if (len > L * 1.6 + 1) return; all.push({ l: len, j: { t: "line", i, q, out: o2, def, a, b: b }, k }); }); } });
  });
  const used = new Set<string>(); for (const c of all.sort((a, b) => a.l - b.l)) { if (c.k.some((k) => used.has(k))) continue; c.k.forEach((k) => used.add(k)); out.push(c.j); }
  let bl = 1e9, w: Joint | null = null; ents.forEach((e, i) => { const d = BUILD[e.def]; if (d.kind !== "pole" || bp.wires.filter((q) => q.a === bp.ents[i].id || q.b === bp.ents[i].id).length >= d.wires!) return; for (const o of sim.near(e.x, e.z, 60)) { const D = BUILD[o.def]; if (D.kind !== "pole" || sim.g.wires.filter((q) => q.a === o.id || q.b === o.id).length >= D.wires!) continue; const l = Math.hypot(o.x - e.x, o.y - e.y, o.z - e.z); if (l < bl && l <= Math.max(d.range ?? 24, D.range ?? 24)) { bl = l; w = { t: "wire", i, e: o.id }; } } }); if (w) out.push(w); return out;
}
export function jointCost(sim: Sim, l: Joint[]): [string, number][] { const m = new Map<string, number>(); for (const j of l) for (const [k, n] of j.t === "line" ? sim.cost(BUILD[j.def], 0, makeTrack(lineOf(BUILD[j.def], j.a, j.b).p!, j.a.a, j.b.a, false).len) : j.t === "wire" && !sim.free ? ([["draht", 1]] as [string, number][]) : []) m.set(k, (m.get(k) ?? 0) + n); return [...m]; }
/** builds the connections; ids: the plan's pieces in their order */
export function join(sim: Sim, l: Joint[], ids: number[], exec: (s: Sim, c: Cmd) => Res): number[] {
  const made: number[] = []; for (const j of l) { const me = ids[j.i]; if (j.t === "wire") { if (!checkWire(sim, me, 0, j.e, 0)) exec(sim, { t: "wire", a: me, ap: 0, b: j.e, bp: 0 }); continue; } if (j.t === "touch") { const a = sim.ents.get(me)!, b = sim.ents.get(j.e)!; if (sim.portFree(a, j.q) && sim.portFree(b, j.p)) { sim.link(a, j.q, b, j.p); sim.dirty(BUILD[a.def]); sim.dirty(BUILD[b.def]); } continue; }
    const rail = BUILD[j.def].kind === "rail", mine = { e: me, q: j.q }, at = j.out ? j.b : j.a, o = rail ? undefined : [...sim.near(at.x, at.z, 3)].flatMap((e) => portsOf(e).map((_, q) => ({ e, q, p: portAt(e, q) }))).find((v) => v.e.id !== me && !ids.includes(v.e.id) && Math.hypot(v.p.x - at.x, v.p.y - at.y, v.p.z - at.z) < 0.05 && sim.portFree(v.e, v.q)); if (!rail && !o) continue; const other = o ? { e: o.e.id, q: o.q } : {}; const r = exec(sim, { t: "line", def: j.def, a: rail ? j.a : { ...j.a, ...(j.out ? mine : other) }, b: rail ? j.b : { ...j.b, ...(j.out ? other : mine) } }); if (r.ok) made.push(r.id!); }
  return made;
}
