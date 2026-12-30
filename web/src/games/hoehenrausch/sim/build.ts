// Builds the level once, offline: npm run level:hoehenrausch  → public/hoehenrausch/level.json (same seed, same world).
import { readFileSync, writeFileSync } from "node:fs";
import { makeShapes } from "./shapes";
import { World, whalePose, WHALE, type Coin, type Edge, type Lift, type Level, type Piece, type Sign, type Trial, type Wind } from "./world";
import { BIOMES, type Pick } from "./biomes";
import { windowOf, gravityAt, attempt, possible, rides } from "./runner";
const D = process.argv[2]; const shapes = makeShapes(JSON.parse(readFileSync(D + "/col.json", "utf8")));
let seed = Number(process.argv[3] ?? 8); const R = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rr = (a: number, b: number) => a + (b - a) * R(), pick = (l: Pick[], last = ""): Pick => { const f = l.filter((p) => p[0] !== last), q = f.length ? f : l; let s = R() * q.reduce((n, p) => n + p[1], 0); for (const p of q) if ((s -= p[1]) <= 0) return p; return q[0]; };
const w = new World(shapes), edges: Edge[] = [], coins: Coin[] = [], signs: Sign[] = [], lifts: Lift[] = [], winds: Wind[] = [], trials: Trial[] = [], hubs: number[] = [], bands: number[] = [], traders: number[] = [];
const MAIN_WIN = 0.9, SIDE_WIN = 0.6, HARD_WIN = 0.3;
const reach = (i: number, wa: number) => { const p = w.pieces[i]; return shapes[p.a].reach(wa + p.r) * p.s; }; // world angle (atan2(z,x)); local = world + yaw
/** no overlap with others, room for the head above everything below, not inside the landmark */
function fits(p: Piece, skip: number[] = [], sweep = 0): boolean {
  const h = shapes[p.a], r = h.r * p.s, lo = p.y + h.min[1] * p.s, hi = p.y + Math.max(0.3, h.max[1] * p.s) + (p.k === "lift" ? p.p![0] : 0);
  for (let i = 0; i < w.pieces.length; i++) {
    const q = w.pieces[i], g = shapes[q.a]; if (skip.includes(i) || q.k === "whale") continue; const big = g.r * q.s > 14; if (big && q.w === 3) { const c = q.a === "caketower" ? 10.6 : q.a === "station" ? (Math.abs(p.y - q.y - 40) < 7 ? 19 : 5) : q.a === "crane" ? (p.y > q.y + 104 ? 40 : 4) : q.a === "worldtree" ? 9.5 : q.a === "baobab" ? 11.5 : q.a === "icespire" ? 13 : q.a === "crag0" ? 9 : q.a === "crag1" ? 12 : 10; if (Math.hypot(p.x - q.x, p.z - q.z) < c + r && hi > q.y + g.min[1] * q.s && lo < q.y + g.max[1] * q.s) return false; continue; }
    const m = q.k === "mv" ? Math.hypot(q.p![0], q.p![2]) : q.k === "swing" ? q.p![0] * Math.sin(q.p![1]) : 0, d = Math.hypot(p.x - q.x, p.z - q.z), rs = (r + g.r * q.s) * 0.86 + m + sweep; if (d > rs) continue;
    const qlo = q.y + g.min[1] * q.s, qhi = q.y + g.max[1] * q.s + (q.k === "lift" ? q.p![0] : 0); if (lo > qhi + 3.6 || hi + 3.6 < qlo) continue; return false;
  }
  return true;
}
let lastPhase = 0;
const behave = (k: Pick[4], dir: number, up: number): Partial<Piece> => k === "swing" ? { k, p: [rr(4.5, 7), rr(.24, .38), rr(3.6, 5), R(), ...(R() < .55 ? [-Math.sin(dir), Math.cos(dir)] : [Math.cos(dir), Math.sin(dir)])] } : k === "timed" ? { k, p: [6.4, (lastPhase = (lastPhase + .9) % 1), .64] } : k === "lift" ? { k, p: [rr(4, 7), rr(9, 11), R()] } : k === "belt" ? ((q: number) => ({ k, p: [Math.cos(dir) * q, Math.sin(dir) * q] }))(up > 1.2 ? 2.4 : R() < .5 ? 2.6 : -2.2) : k === "mv" ? (R() < 0.7 ? { k, p: [-Math.sin(dir) * rr(1.4, 2.4), 0, Math.cos(dir) * rr(1.4, 2.4), rr(5, 8), R()] } : { k, p: [0, rr(.8, 1.5), 0, rr(5, 7), R()] }) : k === "rot" ? { k, p: [(R() < .5 ? -1 : 1) * rr(.35, .7)] } : k === "crumble" ? { k, p: [] } : {};
interface Par { list: Pick[]; gap: [number, number]; rise: [number, number]; win: number; maxWin: number; w: number; tries: number }
/** puts the next piece after `a` in direction `dir` and proves the jump */
function next(a: number, dir: number, b: number, P: Par, last: string, tilt = 0): number {
  const A = w.pieces[a], grav = gravityAt(A.y, bands);
  for (let t = 0; t < P.tries; t++) {
    const ease = 1 - (P.w === 2 ? 0.22 : 0.55) * t / P.tries, [n, , s0, s1, k, srf] = pick(P.list, last), sh = shapes[n], s = rr(s0, s1), d0 = dir + rr(-.35, .35) * (1 + t / P.tries), yaw = n === "arch" || n === "log" || n === "ibeam" || n === "pipe" || n === "mast" || n === "fallen" || n === "fork" || n === "knife" || n === "steg" || n === "schaukel" || n === "band" || n === "stamm2" ? -d0 + rr(-.4, .4) : R() * 6.283;
    const gap = rr(P.gap[0], P.gap[1]) * ease, up = rr(P.rise[0], P.rise[1]) * (P.w === 2 ? 1 : ease) + tilt, ea = reach(a, d0), eb = sh.reach(d0 + Math.PI + yaw) * s, d = ea + gap + eb;
    const p: Piece = { a: n, x: A.x + Math.cos(d0) * d, y: A.y + up, z: A.z + Math.sin(d0) * d, r: yaw, s, b, w: P.w, ...behave(k, d0, up) }; if (sh === shapes.donutP || sh === shapes.donutC) p.y += 0;
    if (srf) p.ice = srf; if (k === "belt" || n === "band") p.r = -d0;
    if (!fits(p, [a], p.k === "mv" ? Math.hypot(p.p![0], p.p![2]) : p.k === "swing" ? p.p![0] * Math.sin(p.p![1]) : 0)) continue; const i = w.add(p), m = windowOf(w, a, i, grav, P.maxWin > 5 ? P.win : P.maxWin + .1);
    if (m >= P.win && m <= P.maxWin) { edges.push({ a, b: i, m: +m.toFixed(2), w: P.w }); return i; } w.cut(i);
  }
  return -1;
}
/** a second way from i to j on a lane of its own (inside = shorter and steeper, outside = longer). Everything or nothing. */
function route(i: number, j: number, b: number, P: Par, maxSteps: number, lane: number): number[] | null {
  const n0 = w.pieces.length, e0 = edges.length, J = w.pieces[j], aJ = Math.atan2(J.z, J.x), grav = gravityAt(J.y, bands), avgG = (P.gap[0] + P.gap[1]) / 2 + 2.2, wrap = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
  for (let t = 0; t < 12; t++) {
    let a = i, last = ""; const L: number[] = [];
    for (let s = 0; s < maxSteps; s++) {
      const A = w.pieces[a], ang = Math.atan2(A.z, A.x), rad = Math.hypot(A.x, A.z), dA = wrap(aJ - ang), d = Math.hypot(J.x - A.x, J.z - A.z), up = J.y - A.y, dir2 = Math.atan2(J.z - A.z, J.x - A.x);
      if (L.length > 0 && d - reach(a, dir2) - shapes[J.a].r * J.s * 0.7 < P.gap[1] + .4 && up < P.rise[1] + .5 && up > -4 && windowOf(w, a, j, grav, P.win) >= P.win) { edges.push({ a, b: j, m: P.win, w: P.w }); return L; }
      if (dA < -.25 || (L.length && w.pieces[a].y > J.y + 2.5)) break;
      const close = dA * rad < 4.5, left = Math.max(1, dA * Math.max(lane, 12) / avgG), need = up / (left + .6), pull = Math.max(-1.1, Math.min(1.1, (rad - (close ? (lane + Math.hypot(J.x, J.z)) / 2 : lane)) * .16)), dir = close && up < 4 ? dir2 : ang + Math.PI / 2 + pull;
      const lo = Math.max(P.w === 2 ? P.rise[0] * .75 : -.2, Math.min(P.rise[1] - .5, need - .5)), q = next(a, dir, b, { ...P, rise: [lo, Math.min(P.rise[1], lo + 1.1)] }, last); if (q < 0) break; L.push(q); last = w.pieces[q].a; a = q;
    }
    w.cut(n0); edges.length = e0;
  }
  return null;
}
const coin = (i: number, v = 1) => { const p = w.pieces[i]; if (p.k === "mv" || p.a.startsWith("donut")) return; coins.push({ x: +p.x.toFixed(2), y: +(p.y + 1.05).toFixed(2), z: +p.z.toFixed(2), v }); };
// ------------------------------------------------------------------ start island
const add = (a: string, x: number, y: number, z: number, r = 0, s = 1, b = 0, wy = 3, o: Partial<Piece> = {}) => w.add({ a, x, y, z, r, s, b, w: wy, ...o });
add("lighthouse", 0, -1.5, 0, 0, 1.75); add("crag1", 6, 3.5, -7, 1, .9);
const start = add("isle2", 0, 2.2, 26, 0, 1.5, 0, 0, { hub: 0 }); hubs.push(start); bands.push(2); let cur = start, last = ""; const spin = 1;
const mainPath: number[] = [start]; const stat: Record<string, number[]> = {};
for (let b = 0; b < 9; b++) {
  const B = BIOMES[b]; if (b) { bands.push(w.pieces[cur].y); }
  const base = w.pieces[cur].y; if (b) for (const [n, s] of B.land) add(n, 0, base + (n === "station" ? 4 : 6), 0, b, s, b); let hardN = 0, sideN = 0, jumpN = 0, airN = 0;
  if (b === 8) bands[8] = base;
  for (let q = 0; q < 4; q++) {
    const seg: number[] = [cur]; const act = B.acts[q], P: Par = { list: B.main, gap: B.gap, rise: B.rise, win: MAIN_WIN, maxWin: 9, w: 0, tries: 60 };
    const cur0 = cur, last0 = last, n0 = w.pieces.length, e0 = edges.length, m0 = mainPath.length, wn0 = winds.length, ln0 = lifts.length; let done = -1, tries = 0, stuck = false;
    const fail = () => { stuck = true; if (++tries > 40) throw new Error(`stuck at ${B.id} ${q} ${seg.length} y=${w.pieces[cur].y}`); };
    while (done < 0) {
    stuck = false; winds.length = wn0; w.winds = winds; lifts.length = ln0; cur = cur0; last = last0; w.cut(n0); edges.length = e0; mainPath.length = m0; seg.length = 1;
    for (let s = 0; s < B.steps && !stuck; s++) {
      const A = w.pieces[cur], ang = Math.atan2(A.z, A.x), rad = Math.hypot(A.x, A.z), pull = Math.max(-.7, Math.min(.7, (rad - B.radius) * .1)), soft = b === 0 && q === 0 ? .55 : .75 + .08 * q; const dir = ang + spin * (Math.PI / 2 + pull);
      const own = [...B.main, ...act.add], special = act.fx.length > 0 && s > 1 && s < B.steps - 1 && w.pieces[cur].k === undefined && R() < act.rate * 1.7, list = special ? act.fx : b > 0 && q === 0 && s < 6 ? [...own, ...BIOMES[b - 1].main.map((x) => [x[0], x[1] * (1 - s / 6), x[2], x[3], x[4]] as Pick)] : own; // worlds flow into each other
      let i = -1, back = 0; while (i < 0 && !stuck) { i = next(cur, dir + (back ? rr(-.8, .8) : 0), b, { ...P, list: back > 1 ? own : list, win: special && back < 2 ? .75 : P.win, tries: special ? 26 : P.tries, gap: [B.gap[0], B.gap[0] + (B.gap[1] - B.gap[0]) * soft], rise: [B.rise[0], B.rise[0] + (B.rise[1] - B.rise[0]) * soft] }, last); if (i < 0 && ++back > 8) fail(); } if (stuck) break;
      cur = i; last = w.pieces[i].a; seg.push(i); mainPath.push(i);
    }
    // rest island
    if (!stuck && act.wind) { const y0 = w.pieces[seg[2]].y, y1 = w.pieces[seg[seg.length - 1]].y - 2, a = Math.atan2(w.pieces[seg[4]].z, w.pieces[seg[4]].x) + (R() < .5 ? 0 : Math.PI) + rr(-.5, .5); winds.push({ y0: +y0.toFixed(1), y1: +y1.toFixed(1), a: +a.toFixed(2), f: act.wind, T: 7, ph: +R().toFixed(2) }); if (seg.slice(0, -1).some((x, i) => !possible(w, x, seg[i + 1], gravityAt(w.pieces[x].y, bands)))) winds.pop(); }
    const A = w.pieces[cur], ang = Math.atan2(A.z, A.x); if (stuck) continue;
    for (let t = 0; t < 160 && done < 0; t++) { const n = B.hub[(q + (t > 80 ? 1 : 0)) % 2], s = n === "meteor1" ? 1.7 : b === 8 ? .85 : 1, d0 = ang + spin * (Math.PI / 2 + rr(-.5, .4)), yaw = R() * 6.28, d = reach(cur, d0) + rr(.8, 1.8) + shapes[n].reach(d0 + Math.PI + yaw) * s; const p: Piece = { a: n, x: A.x + Math.cos(d0) * d, y: A.y + rr(.3, 1.2), z: A.z + Math.sin(d0) * d, r: yaw, s, b: Math.min(8, q === 3 ? b + 1 : b), w: 0, hub: hubs.length }; if (!fits(p, [cur])) continue; const i = w.add(p), m = windowOf(w, cur, i, gravityAt(A.y, bands), MAIN_WIN); if (m >= MAIN_WIN) { edges.push({ a: cur, b: i, m: +m.toFixed(2), w: 0 }); done = i; } else w.cut(i); }
    if (done < 0) fail(); }
    cur = done; hubs.push(cur); seg.push(cur); mainPath.push(cur); last = "";
    // shortcuts: longer, higher, smaller – and trampolines; then a calmer second way
    const hp: Par = { list: B.hard, gap: B.hg, rise: B.hr, win: HARD_WIN, maxWin: 9, w: 2, tries: 14 }, sp: Par = { list: B.side, gap: [B.gap[0], B.gap[1] * 1.08], rise: [B.rise[0], B.rise[1] * 1.1], win: SIDE_WIN, maxWin: 9, w: 1, tries: 7 }, N = seg.length;
    if (act.thermal) for (let t = 0, ok = false; t < 90 && !ok; t++) { // warm air: step in, be carried up, step out on a stone further up
      const i = seg[2 + Math.floor(R() * (N - 7))], I = w.pieces[i]; if (I.k) continue; const a0 = Math.atan2(I.z, I.x) + rr(-.9, .9), r = 2.3, d = reach(i, a0) + r + rr(.2, .8), h = rr(9, 13), L: Lift = { x: +(I.x + Math.cos(a0) * d).toFixed(2), z: +(I.z + Math.sin(a0) * d).toFixed(2), y0: +(I.y - 5).toFixed(1), y1: +(I.y + h).toFixed(1), r, b }; if (Math.hypot(L.x, L.z) < 16) continue;
      if (w.pieces.some((q, k) => k !== i && q.w !== 3 && q.k !== "whale" && Math.hypot(q.x - L.x, q.z - L.z) < r + shapes[q.a].r * q.s * .85 && q.y + 2.4 > L.y0 && q.y + shapes[q.a].min[1] * q.s < L.y1 + 2)) continue;
      const n0 = w.pieces.length, e0 = edges.length, da = Math.atan2(L.z, L.x) + Math.PI / 2 + rr(-.6, .6), [sn, , s0, s1] = pick(B.main), sc = rr(s0, s1), dd = r + shapes[sn].r * sc + rr(.2, 1), pc: Piece = { a: sn, x: L.x + Math.cos(da) * dd, y: L.y1 - rr(1.6, 2.6), z: L.z + Math.sin(da) * dd, r: R() * 6.28, s: sc, b, w: 2 }; if (!fits(pc)) continue; const f = w.add(pc); lifts.push(L); w.lifts = lifts;
      if (!rides(w, i, f, L, 1)) { w.cut(n0); lifts.pop(); continue; } const ahead = (m: number) => { const M = w.pieces[m], q = Math.atan2(M.z, M.x) - Math.atan2(pc.z, pc.x); return Math.atan2(Math.sin(q), Math.cos(q)); }, T = seg.filter((m) => w.pieces[m].y - pc.y > -.5 && w.pieces[m].y - pc.y < 11 && seg.indexOf(m) > seg.indexOf(i) + 3 && ahead(m) > .12 && ahead(m) < 2).sort((x, y) => ahead(x) - ahead(y)).slice(0, 3);
      edges.push({ a: i, b: f, m: 3, w: 4 }); for (const m of T) if (route(f, m, b, sp, 9, Math.hypot(pc.x, pc.z))) { ok = true; airN++; break; } if (!ok) { w.cut(n0); edges.length = e0; lifts.pop(); } }
    for (const [i0, len] of b === 0 && q === 0 ? [[5, 6]] : [[1 + Math.floor(R() * 2), 8], [Math.floor(N * .5), 7]]) for (const l of [len, len + 1, len - 1, len - 2]) { if (i0 + l >= N) continue; const L = route(seg[i0], seg[i0 + l], b, hp, l + 1, B.radius - 9.5 + rr(-1, 1.5)); if (L) { hardN++; if (L.length && !w.pieces[L[L.length - 1]].k) coin(L[L.length - 1], b >= 4 ? 3 : 2); break; } }
    for (const l of [6, 5, 7]) { const i0 = Math.floor(N * .3); if (i0 + l >= N) continue; const L = route(seg[i0], seg[i0 + l], b, sp, l + 4, B.radius + 9 + rr(-1, 2)); if (L) { sideN++; coin(L[Math.floor(L.length / 2)]); break; } }
    if (q > 0 || b > 0) { // trampoline or geyser beside the way
      const [n, s, kind, v] = B.bounce, g = gravityAt(w.pieces[seg[3]].y, bands), rise = v * v / (42 * g); let ok = false;
      for (let t = 0; t < 40 && !ok; t++) {
        const i = seg[2 + Math.floor(R() * (N - 6))], I = w.pieces[i], a0 = Math.atan2(I.z, I.x) + rr(-1.4, 1.4), d = reach(i, a0) + rr(.9, 2) + shapes[n].r * s, p: Piece = { a: n, x: I.x + Math.cos(a0) * d, y: I.y + rr(-.6, .5), z: I.z + Math.sin(a0) * d, r: R() * 6.28, s, b, w: 2, k: kind, p: kind === "vent" ? [v, 5, R()] : [v] }; if (Math.hypot(p.x, p.z) < 14 || !fits(p, [i])) continue;
        const k = w.add(p); if (windowOf(w, i, k, g, .7) < .5) { w.cut(k); continue; }
        // the flight ends on a stone of its own, from there a few jumps lead back to the way – higher up
        for (let u = 0; u < 6 && !ok; u++) { const e0 = edges.length, q0 = w.pieces.length, [sn, , s0, s1] = pick(B.main), da = Math.atan2(I.z, I.x) + Math.PI / 2 + rr(-1.1, 1.1), dd = rr(3.5, 7.5), e = w.pieces[k], pc: Piece = { a: sn, x: e.x + Math.cos(da) * dd, y: e.y + rise * rr(.7, .93), z: e.z + Math.sin(da) * dd, r: R() * 6.28, s: rr(s0, s1), b, w: 2 };
          if (!fits(pc)) continue; const f = w.add(pc); if (!(windowOf(w, k, f, g) > 0)) { w.cut(f); continue; }
          edges.push({ a: i, b: k, m: .6, w: 2 }, { a: k, b: f, m: 2, w: 2 });
          const ahead = (m: number) => { const M = w.pieces[m], q = Math.atan2(M.z, M.x) - Math.atan2(pc.z, pc.x); return Math.atan2(Math.sin(q), Math.cos(q)); };
          const T = seg.filter((m) => w.pieces[m].y - pc.y > -.5 && w.pieces[m].y - pc.y < 11 && seg.indexOf(m) > seg.indexOf(i) + 3 && ahead(m) > .12 && ahead(m) < 2).sort((x, y) => ahead(x) - ahead(y)).slice(0, 3);
          for (const m of T) if (route(f, m, b, sp, 9, Math.hypot(pc.x, pc.z))) { ok = true; jumpN++; break; }
          if (!ok) { w.cut(q0); edges.length = e0; } }
        if (!ok) w.cut(k);
      }
    }
    coin(seg[4 + Math.floor(R() * (N - 6))]);
  }
  // a bell on the second and fourth rest place: be at the next fire in time
  for (const h of [hubs.length - 4, hubs.length - 2]) { const A = w.pieces[hubs[h]], e = edges.find((x) => x.a === hubs[h] && x.w === 0); if (!e || h + 1 >= hubs.length) continue; const n = w.pieces[e.b], a = Math.atan2(n.z - A.z, n.x - A.x) + 1.9, d = reach(hubs[h], a) * .62, x = A.x + Math.cos(a) * d, z = A.z + Math.sin(a) * d, y = w.down(x, z, A.y + 1, A.y - 1.4), len = mainPath.slice(mainPath.indexOf(hubs[h]), mainPath.indexOf(hubs[h + 1])).length; if (y > -1e8) trials.push({ x: +x.toFixed(2), y: +y.toFixed(2), z: +z.toFixed(2), from: h, to: h + 1, s: Math.round(len * 3.4 + 8) }); }
  traders.push(hubs[hubs.length - 3]); stat[B.id] = [Math.round(base), hardN, sideN, jumpN, airN]; console.error(B.id, stat[B.id].join(), Math.round(performance.now() / 1000) + "s");
}
// the moon: a last path straight out into space, then a world of its own
let link = -1;
{ const c0 = cur, n0 = w.pieces.length, e0 = edges.length, m0 = mainPath.length;
  for (let t = 0; t < 30 && link < 0; t++) {
    w.cut(n0); edges.length = e0; mainPath.length = m0; let a = c0, l = ""; const o = Math.atan2(w.pieces[c0].z, w.pieces[c0].x);
    for (let k = 0; k < 14 && Math.hypot(w.pieces[a].x, w.pieces[a].z) < 62; k++) { const n: number = next(a, o + rr(-.25, .25), 8, { list: [...BIOMES[8].main, ["crystal0", 5, 1, 1.2]], gap: [3.4, 5.4], rise: [1.2, 2.6], win: MAIN_WIN, maxWin: 9, w: 0, tries: 60 }, l); if (n < 0) break; a = n; l = w.pieces[n].a; mainPath.push(n); }
    const N = w.pieces[a], g = Math.atan2(N.z, N.x); if (Math.hypot(N.x, N.z) < 60) continue;
    for (let k = 0; k < 24 && link < 0; k++) { const d = rr(11, 16), i = w.add({ a: "moonball", x: N.x + Math.cos(g) * d, y: N.y + rr(.4, 2), z: N.z + Math.sin(g) * d, r: R() * 6, s: 1, b: 8, w: 0, hub: hubs.length }); if (attempt(w, a, i, 0, true, 0, .52) || attempt(w, a, i, -.3, true, 0, .52)) { link = i; hubs.push(i); mainPath.push(i); edges.push({ a, b: i, m: 1, w: 0 }); } else w.cut(i); }
  } }
if (link < 0) throw new Error("no way to the moon");
// ------------------------------------------------------------------ star whales: from a rest island up past half a world
function whale(from: number, to: number, phase: number) {
  const mk = (h: number) => { const p = w.pieces[hubs[h]], a = Math.atan2(p.z, p.x), r = Math.hypot(p.x, p.z); return [a, r, p.y, shapes[p.a].r * p.s] as const; };
  const A = mk(from), B = mk(to); let best: number[] | null = null;
  for (const da of [0, .25, -.25, .5, -.5]) for (const db of [0, .25, -.25, .5, -.5]) { if (best) break; const r0 = A[1] + A[3] + 2.6, r1 = B[1] + B[3] + 2.6, p = [phase, Math.cos(A[0] + da) * r0, A[2] + .2, Math.sin(A[0] + da) * r0, Math.cos(B[0] + db) * r1, B[2] + .4, Math.sin(B[0] + db) * r1]; let clear = true; const o = { x: 0, y: 0, z: 0, r: 0, off: false };
    for (let t = 0; t < WHALE.wait * 2 + WHALE.up + WHALE.down && clear; t += .5) { whalePose(p, t - phase, o); const c = Math.cos(o.r), s = Math.sin(o.r); for (const lx of [-13, -8, -3, 2, 7]) { const x = o.x + lx * c, z = o.z - lx * s; if (w.pieces.some((q) => q.w !== 3 && Math.hypot(q.x - x, q.z - z) < shapes[q.a].r * q.s * .8 + 2.6 && q.y - 7 < o.y + 2.4 && q.y + 2 > o.y - 5)) { clear = false; break; } } }
    if (clear) best = p; }
  if (best) { w.add({ a: "whale", x: 0, y: 0, z: 0, r: 0, s: 1, b: w.pieces[hubs[from]].b, w: 2, k: "whale", p: best.map((x) => +x.toFixed(2)) }); return true; } return false;
}
const wh = [[6, 9], [5, 8], [7, 10], [26, 29], [25, 28], [27, 30]], got: string[] = []; for (const g of [wh.slice(0, 3), wh.slice(3)]) for (const [a, b] of g) if (whale(a, b, got.length * 30)) { got.push(`${a}-${b}`); break; }
// signs of the first stretch: 0 look/run 1 jump 2 sprint 3 pull up 4 rest fire 5 shortcut 6 coins 7 rescue grip
const sg = (i: number, id: number) => { const p = w.pieces[i], n = w.pieces[mainPath[mainPath.indexOf(i) + 1] ?? i], a = Math.atan2(n.z - p.z, n.x - p.x), l = a - 1.15, d = Math.min(3.2, reach(i, l) * .72), x = p.x + Math.cos(l) * d, z = p.z + Math.sin(l) * d, y = w.down(x, z, p.y + 1, p.y - 1.5); if (y > -1e8) signs.push({ x: +x.toFixed(2), y: +y.toFixed(2), z: +z.toFixed(2), r: +(Math.atan2(Math.cos(a), Math.sin(a)) + Math.PI + Math.PI).toFixed(2), id }); };
[[0, 0], [1, 1], [3, 2], [5, 3], [8, 6], [11, 7]].forEach(([m, id]) => sg(mainPath[m], id)); sg(hubs[1], 4); sg(mainPath[mainPath.indexOf(hubs[1]) + 2], 5);
for (const p of w.pieces) { p.x = +p.x.toFixed(3); p.y = +p.y.toFixed(3); p.z = +p.z.toFixed(3); p.r = +p.r.toFixed(3); p.s = +p.s.toFixed(3); if (p.p) p.p = p.p.map((x) => +x.toFixed(3)); }
// every landmark grows out of a floating rock
for (const q of w.pieces.filter((x) => /^(worldtree|baobab|ruin|crane|icespire|volcano|caketower)$/.test(x.a))) { const k = q.a === "worldtree" ? 1.75 : q.a === "baobab" ? 2 : q.a === "crane" ? 1.1 : q.a === "icespire" ? 1.75 : q.a === "caketower" ? 1.6 : 1.6; w.add({ a: "isle2", x: 0, y: q.y + (q.a === "worldtree" || q.a === "baobab" ? -2.5 : q.a === "caketower" ? .2 : .6), z: 0, r: 1, s: k, b: q.b, w: 3 }); }
// what was built later may stand in the way of earlier jumps: check the finished world and move such stones a little
w.winds = winds; w.lifts = lifts;
{ const ok = (v: World, e: Edge) => (e.w === 4 ? lifts.some((l) => rides(v, e.a, e.b, l, 1)) : possible(v, e.a, e.b, gravityAt(w.pieces[e.a].y, bands))), bad = edges.filter((e) => !ok(w, e)); let fixed = 0;
  for (const e of bad) { let done = false; for (const i of [e.b, e.a]) { if (done || w.pieces[i].hub !== undefined) continue; const p0 = { ...w.pieces[i] }, all = edges.filter((q) => q.a === i || q.b === i);
    for (let t = 0; t < 220 && !done; t++) { const k = .2 + t / 140, p = { ...p0, x: +(p0.x + rr(-k, k)).toFixed(3), y: +(p0.y + rr(-k, k * .6)).toFixed(3), z: +(p0.z + rr(-k, k)).toFixed(3) }, v = World.of({ pieces: w.pieces.map((q, j) => j === i ? p : q), lifts, winds } as unknown as Level, shapes); if (all.every((q) => ok(v, q))) { w.pieces[i] = p; done = true; fixed++; } } } // one end alone is not enough: move both, also when one of them is part of several ways
    for (let t = 0; t < 400 && !done; t++) { const k = .3 + t / 200, mv = [e.a, e.b].filter((i) => w.pieces[i].hub === undefined), q0 = new Map(mv.map((i) => { const p = w.pieces[i]; return [i, { ...p, x: +(p.x + rr(-k, k)).toFixed(3), y: +(p.y + rr(-k, k * .6)).toFixed(3), z: +(p.z + rr(-k, k)).toFixed(3) }] as const; })), v = World.of({ pieces: w.pieces.map((q, j) => q0.get(j) ?? q), lifts, winds } as unknown as Level, shapes); if (edges.filter((q) => q0.has(q.a) || q0.has(q.b)).every((q) => ok(v, q))) { for (const [i, p] of q0) w.pieces[i] = p; done = true; fixed++; } }
    if (!done) throw new Error(`jump ${e.a}-${e.b} ${JSON.stringify([w.pieces[e.a], w.pieces[e.b]])} stays blocked`); }
  console.error("blocked later:", bad.length, "repaired:", fixed); }
const L: Level = { v: 2, pieces: w.pieces, edges, coins, signs, lifts, winds, trials, hubs, traders, bands: bands.map((x) => +x.toFixed(1)), top: +w.pieces[link].y.toFixed(1), goal: link };
writeFileSync(D + "/level.json", JSON.stringify(L)); console.log(JSON.stringify({ pieces: w.pieces.length, main: mainPath.length, edges: edges.length, coins: coins.reduce((n, c) => n + c.v, 0), hubs: hubs.length, top: L.top, whales: got, stat }));
