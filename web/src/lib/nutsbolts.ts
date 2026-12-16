// Schrauben-Sortierer (3.134): sort the nuts so every bolt holds one colour. Pure logic.
type Rng = () => number;
export type NbDiff = "easy" | "normal" | "hard" | "extra";
export const NB_DIFFS: { id: NbDiff; label: string }[] = [{ id: "easy", label: "Leicht" }, { id: "normal", label: "Mittel" }, { id: "hard", label: "Schwer" }, { id: "extra", label: "Extra schwer" }];
export const NB_CAP = 4;
/** bolts[i] is the stack of one bolt, bottom first; values are colour indexes. */
export type NbBolts = number[][];

export function nbParams(diff: NbDiff, level: number) {
  const base = { easy: 4, normal: 6, hard: 9, extra: 12 }[diff];
  const colors = Math.min(12, base + Math.floor((level - 1) / 3));
  const empty = diff === "easy" ? 2 : diff === "extra" ? 2 : 2;
  const scramble = 40 + colors * 22 + level * 6 + { easy: 0, normal: 40, hard: 80, extra: 140 }[diff];
  return { colors, empty, scramble };
}
export const nbCanMove = (b: NbBolts, from: number, to: number) => {
  if (from === to) return false;
  const a = b[from], d = b[to];
  if (!a?.length || !d || d.length >= NB_CAP) return false;
  return d.length === 0 || d[d.length - 1] === a[a.length - 1];
};
export const nbMove = (b: NbBolts, from: number, to: number): NbBolts => {
  const n = b.map((x) => x.slice()); n[to].push(n[from].pop()!); return n;
};
export const nbDone = (b: NbBolts) => b.every((x) => x.length === 0 || (x.length === NB_CAP && x.every((v) => v === x[0])));
/** Is this bolt finished (full and one colour)? */
export const nbBoltDone = (x: number[]) => x.length === NB_CAP && x.every((v) => v === x[0]);

/** Solved position scrambled by reversed legal moves, so every level can be solved. */
export function nbGenerate(diff: NbDiff, level: number, rng: Rng = Math.random): NbBolts {
  const { colors, empty, scramble } = nbParams(diff, level);
  let b: NbBolts = Array.from({ length: colors + empty }, (_, i) => (i < colors ? Array(NB_CAP).fill(i) : []));
  for (let k = 0; k < scramble; k++) {
    const moves: [number, number][] = [];
    for (let i = 0; i < b.length; i++) {
      if (!b[i].length) continue;
      const x = b[i][b[i].length - 1], rest = b[i].length > 1 ? b[i][b[i].length - 2] : -1;
      if (rest !== -1 && rest !== x) continue; // forward move would not have been legal
      for (let j = 0; j < b.length; j++) if (j !== i && b[j].length < NB_CAP) moves.push([i, j]);
    }
    if (!moves.length) break;
    const [i, j] = moves[Math.floor(rng() * moves.length)];
    b = nbMove(b, i, j);
  }
  if (nbDone(b)) return nbGenerate(diff, level, rng);
  return b;
}

const key = (b: NbBolts) => b.map((x) => x.join(",")).sort().join("|");
/** Shortest-ish way to solve it (breadth first search with a cap) – or a simple helpful move. */
export function nbHint(b: NbBolts, cap = 25000): [number, number] | null {
  if (nbDone(b)) return null;
  type Node = { b: NbBolts; first: [number, number] | null };
  let layer: Node[] = [{ b, first: null }]; const seen = new Set([key(b)]); let n = 0;
  while (layer.length && n < cap) {
    const next: Node[] = [];
    for (const node of layer) for (let i = 0; i < node.b.length; i++) for (let j = 0; j < node.b.length; j++) {
      if (!nbCanMove(node.b, i, j)) continue;
      // moving a whole single-colour bolt onto an empty bolt changes nothing
      if (node.b[j].length === 0 && node.b[i].every((v) => v === node.b[i][0]) && node.b[i].length === node.b[i].length) { if (new Set(node.b[i]).size === 1) continue; }
      const nb = nbMove(node.b, i, j), k = key(nb); if (seen.has(k)) continue; seen.add(k); n++;
      const first = node.first ?? [i, j] as [number, number];
      if (nbDone(nb)) return first;
      next.push({ b: nb, first });
    }
    layer = next;
  }
  for (let i = 0; i < b.length; i++) for (let j = 0; j < b.length; j++) if (nbCanMove(b, i, j) && b[j].length > 0) return [i, j];
  for (let i = 0; i < b.length; i++) for (let j = 0; j < b.length; j++) if (nbCanMove(b, i, j)) return [i, j];
  return null;
}
export const nbStuck = (b: NbBolts) => { for (let i = 0; i < b.length; i++) for (let j = 0; j < b.length; j++) if (nbCanMove(b, i, j) && !(b[j].length === 0 && new Set(b[i]).size === 1)) return false; return !nbDone(b); };
