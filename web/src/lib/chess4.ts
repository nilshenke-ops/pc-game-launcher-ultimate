// Chess for four (3.101): 14×14 board without the 3×3 corners. Red (bottom), Blue (left), Yellow (top) and Green (right) move
// clockwise. Simplified rules: no castling, no en passant; there is no "checkmate" – whoever captures a king knocks that player
// out (their pieces turn grey and stay on the board as obstacles). The last player standing wins.
export const N4 = 14;
export type P4 = 0 | 1 | 2 | 3;
export type T4 = "P" | "N" | "B" | "R" | "Q" | "K";
export const NAMES4 = ["Rot", "Blau", "Gelb", "Grün"] as const;
export const COLORS4 = ["#e5484d", "#3e8ef7", "#f5c518", "#30a46c"] as const;
export interface C4 {
  b: string[]; turn: P4; dead: boolean[]; last: { from: number; to: number } | null; winner: P4 | null; over: boolean; moves: number;
  /** 3.207: points per player (captures, king capture +20), captured pieces per capturer, order in which players went out */
  pts?: number[]; cap?: string[][]; out?: P4[];
}
/** Points for capturing a live piece (as on the common 4-player boards); a king is worth 20, grey pieces nothing. */
export const PTS4: Record<T4, number> = { P: 1, N: 3, B: 5, R: 5, Q: 9, K: 20 };

const FWD: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const BACK: T4[] = ["R", "N", "B", "Q", "K", "B", "N", "R"];
export const VAL: Record<T4, number> = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 40 };
export const ok4 = (r: number, c: number) => r >= 0 && c >= 0 && r < N4 && c < N4 && !((r < 3 || r > 10) && (c < 3 || c > 10));
export const rot4 = (r: number, c: number): [number, number] => [c, N4 - 1 - r];
const rotN = (r: number, c: number, n: number): [number, number] => { for (let i = 0; i < n; i++) [r, c] = rot4(r, c); return [r, c]; };

export function c4New(): C4 {
  const b = Array<string>(N4 * N4).fill("");
  for (let p = 0; p < 4; p++) {
    BACK.forEach((t, i) => { const [r, c] = rotN(13, 3 + i, p); b[r * N4 + c] = `${p}${t}`; });
    for (let i = 0; i < 8; i++) { const [r, c] = rotN(12, 3 + i, p); b[r * N4 + c] = `${p}P`; }
  }
  return { b, turn: 0, dead: [false, false, false, false], last: null, winner: null, over: false, moves: 0 };
}
export const owner = (cell: string): P4 | null => (cell ? (Number(cell[0]) as P4) : null);
export const kind = (cell: string) => cell[1] as T4;
const progress = (p: P4, r: number, c: number) => (p === 0 ? 13 - r : p === 1 ? c : p === 2 ? r : 13 - c);

const ORTH: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const KN: [number, number][] = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];

/** Squares a piece attacks (pawns: only the two diagonals, even when empty). */
function attacks(s: C4, from: number): number[] {
  const cell = s.b[from], o = owner(cell)!, t = kind(cell), r0 = Math.floor(from / N4), c0 = from % N4, out: number[] = [];
  const step = (dirs: [number, number][], slide: boolean) => {
    for (const [dr, dc] of dirs) { let r = r0 + dr, c = c0 + dc; while (ok4(r, c)) { out.push(r * N4 + c); if (s.b[r * N4 + c] || !slide) break; r += dr; c += dc; } }
  };
  if (t === "P") { const f = FWD[o]; for (const sg of [1, -1]) { const r = r0 + f[0] + sg * f[1], c = c0 + f[1] + sg * f[0]; if (ok4(r, c)) out.push(r * N4 + c); } }
  else if (t === "N") { for (const [dr, dc] of KN) if (ok4(r0 + dr, c0 + dc)) out.push((r0 + dr) * N4 + c0 + dc); }
  else if (t === "K") step([...ORTH, ...DIAG], false);
  else if (t === "R") step(ORTH, true); else if (t === "B") step(DIAG, true); else step([...ORTH, ...DIAG], true);
  return out;
}

export function c4Moves(s: C4, from: number): number[] {
  const cell = s.b[from], o = owner(cell); if (o === null || s.dead[o]) return [];
  const free = (to: number) => !s.b[to] || owner(s.b[to]) !== o;
  if (kind(cell) !== "P") return attacks(s, from).filter(free);
  const f = FWD[o], r0 = Math.floor(from / N4), c0 = from % N4, out: number[] = [];
  const r1 = r0 + f[0], c1 = c0 + f[1];
  if (ok4(r1, c1) && !s.b[r1 * N4 + c1]) {
    out.push(r1 * N4 + c1);
    const r2 = r1 + f[0], c2 = c1 + f[1];
    if (progress(o, r0, c0) === 1 && ok4(r2, c2) && !s.b[r2 * N4 + c2]) out.push(r2 * N4 + c2);
  }
  for (const to of attacks(s, from)) if (s.b[to] && owner(s.b[to]) !== o) out.push(to);
  return out;
}

const alive = (s: C4) => [0, 1, 2, 3].filter((p) => !s.dead[p]) as P4[];
export const c4All = (s: C4, p: P4): { from: number; to: number }[] => {
  const out: { from: number; to: number }[] = [];
  s.b.forEach((cell, i) => { if (cell && owner(cell) === p) for (const to of c4Moves(s, i)) out.push({ from: i, to }); });
  return out;
};

export function c4Play(s: C4, from: number, to: number): C4 {
  const b = s.b.slice(), dead = s.dead.slice(), cell = b[from], o = owner(cell)!, victim = b[to];
  b[to] = cell; b[from] = "";
  if (kind(cell) === "P" && progress(o, Math.floor(to / N4), to % N4) >= 7) b[to] = `${o}Q`;
  const pts = (s.pts ?? [0, 0, 0, 0]).slice(), cap = (s.cap ?? [[], [], [], []]).map((x) => x.slice()), out = (s.out ?? []).slice();
  if (victim && !dead[owner(victim)!]) { pts[o] += PTS4[kind(victim)]; cap[o].push(victim); }
  if (victim && kind(victim) === "K") { const q = owner(victim)!; if (q !== o && !dead[q]) { dead[q] = true; out.push(q); } }
  const n: C4 = { b, dead, turn: s.turn, last: { from, to }, winner: null, over: false, moves: s.moves + 1, pts, cap, out };
  const left = alive(n);
  if (left.length <= 1) { n.over = true; n.winner = left[0] ?? null; return n; }
  // next player who is still in and can move (others are skipped)
  for (let i = 1; i <= 4; i++) {
    const q = ((o + i) % 4) as P4;
    if (dead[q]) continue;
    if (c4All(n, q).length) { n.turn = q; return n; }
  }
  n.over = true; return n; // nobody can move any more
}

/** Eliminated players keep their pieces as grey obstacles. */
export const isDeadPiece = (s: C4, cell: string) => !!cell && s.dead[owner(cell)!];
export function c4InCheck(s: C4, p: P4): boolean {
  const k = s.b.findIndex((c) => c === `${p}K`); if (k < 0) return false;
  return s.b.some((c, i) => c && owner(c) !== p && !s.dead[owner(c)!] && attacks(s, i).includes(k));
}

export function c4Ai(s: C4, level: "easy" | "normal" | "hard"): { from: number; to: number } | null {
  const p = s.turn, all = c4All(s, p); if (!all.length) return null;
  const enemy = new Set<number>(); s.b.forEach((c, i) => { if (c && owner(c) !== p && !s.dead[owner(c)!]) attacks(s, i).forEach((x) => enemy.add(x)); });
  const noise = level === "easy" ? 3 : level === "normal" ? 1.2 : 0.4;
  let best = all[0], bs = -1e9;
  for (const m of all) {
    const cell = s.b[m.from], t = kind(cell), v = VAL[t], vic = s.b[m.to];
    let sc = vic ? (s.dead[owner(vic)!] ? 0.3 : VAL[kind(vic)]) : 0;
    if (t === "P" && progress(p, Math.floor(m.to / N4), m.to % N4) >= 7) sc += 8;
    if (enemy.has(m.to)) sc -= t === "K" ? 60 : v * 0.9;
    if (enemy.has(m.from)) sc += v * 0.5;
    const r = Math.floor(m.to / N4), c = m.to % N4; sc += (6.5 - Math.hypot(r - 6.5, c - 6.5)) * 0.08;
    if (t === "P") sc += 0.1; if (t === "K" && s.moves < 40) sc -= 0.5;
    sc += Math.random() * noise;
    if (sc > bs) { bs = sc; best = m; }
  }
  return best;
}

/** The player to move gives up: out of the game, pieces stay as grey obstacles. */
export function c4Resign(s: C4): C4 {
  const dead = s.dead.slice(); dead[s.turn] = true;
  const out = [...(s.out ?? []), s.turn], left = [0, 1, 2, 3].filter((p) => !dead[p]) as P4[];
  let next = s.turn; for (let i = 1; i <= 4; i++) { const q = ((s.turn + i) % 4) as P4; if (!dead[q]) { next = q; break; } }
  return { ...s, dead, out, turn: next, over: left.length <= 1, winner: left.length === 1 ? left[0] : null };
}

/** Final places: the winner first, then still-standing players by points, then the eliminated, last out first. */
export function c4Ranking(s: C4): P4[] {
  const pts = s.pts ?? [0, 0, 0, 0], out = s.out ?? [];
  const standing = ([0, 1, 2, 3] as P4[]).filter((p) => !s.dead[p]).sort((a, b) => (a === s.winner ? -1 : b === s.winner ? 1 : pts[b] - pts[a]));
  const gone = ([0, 1, 2, 3] as P4[]).filter((p) => s.dead[p]).sort((a, b) => out.indexOf(b) - out.indexOf(a));
  return [...standing, ...gone];
}
