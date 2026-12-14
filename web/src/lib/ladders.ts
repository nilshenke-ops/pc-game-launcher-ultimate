// Schlangen & Leitern (3.105): 2–6 players, five maps with their own snakes, ladders and look.
export interface LMap { id: string; name: string; text: string; snakes: [number, number][]; ladders: [number, number][]; theme: { a: string; b: string; bg: string; snake: [string, string]; ladder: string; deco: string } }
export const MAPS: LMap[] = [
  { id: "classic", name: "Klassisch", text: "Das bekannte Brett – ausgewogen für alle.",
    snakes: [[16, 6], [47, 26], [49, 11], [56, 53], [62, 19], [64, 60], [87, 24], [93, 73], [95, 75], [98, 78]],
    ladders: [[1, 38], [4, 14], [9, 31], [21, 42], [28, 84], [36, 44], [51, 67], [71, 91], [80, 100]],
    theme: { a: "#fef3c7", b: "#fde68a", bg: "#7c5a2b", snake: ["#16a34a", "#84cc16"], ladder: "#92400e", deco: "🎲" } },
  { id: "jungle", name: "Dschungel", text: "Viele Lianen nach oben – aber auch viele Schlangen.",
    snakes: [[25, 5], [34, 1], [47, 19], [65, 52], [87, 57], [91, 61], [99, 69], [77, 39], [58, 41]],
    ladders: [[3, 51], [6, 27], [20, 70], [36, 55], [63, 95], [68, 98], [50, 72]],
    theme: { a: "#dcfce7", b: "#86efac", bg: "#14532d", snake: ["#b45309", "#facc15"], ladder: "#65a30d", deco: "🌴" } },
  { id: "space", name: "Weltall", text: "Raketen-Leitern und Schwarze-Loch-Schlangen – sehr wild.",
    snakes: [[32, 10], [41, 20], [67, 17], [89, 53], [97, 3], [83, 45], [74, 36], [55, 13]],
    ladders: [[2, 23], [8, 34], [19, 81], [28, 50], [43, 77], [61, 99], [70, 90]],
    theme: { a: "#e0e7ff", b: "#a5b4fc", bg: "#1e1b4b", snake: ["#7c3aed", "#ec4899"], ladder: "#38bdf8", deco: "🚀" } },
  { id: "ocean", name: "Unterwasser", text: "Wenige, aber lange Schlangen – Glück entscheidet.",
    snakes: [[99, 4], [79, 22], [62, 18], [94, 46], [48, 9]],
    ladders: [[7, 29], [15, 46], [38, 59], [52, 88], [73, 93]],
    theme: { a: "#cffafe", b: "#67e8f9", bg: "#0c4a6e", snake: ["#f97316", "#fde047"], ladder: "#0e7490", deco: "🐠" } },
  { id: "volcano", name: "Vulkan", text: "Kurze Wege nach oben, gefährliche Lava am Ende.",
    snakes: [[92, 51], [95, 72], [97, 78], [99, 80], [86, 66], [69, 33], [44, 22], [29, 8]],
    ladders: [[5, 25], [12, 33], [24, 45], [39, 60], [53, 74], [64, 85], [76, 89]],
    theme: { a: "#fee2e2", b: "#fca5a5", bg: "#450a0a", snake: ["#dc2626", "#f59e0b"], ladder: "#57534e", deco: "🌋" } },
  { id: "candy", name: "Süßigkeiten", text: "Viele Leitern, kurze Schlangen – perfekt für Kinder.",
    snakes: [[27, 17], [54, 44], [73, 63], [88, 78], [96, 86]],
    ladders: [[2, 22], [10, 30], [18, 38], [33, 53], [46, 66], [59, 79], [67, 87], [81, 99]],
    theme: { a: "#fce7f3", b: "#f9a8d4", bg: "#831843", snake: ["#a855f7", "#f472b6"], ladder: "#db2777", deco: "🍭" } },
];
export const mapById = (id: string) => MAPS.find((m) => m.id === id) ?? MAPS[0];

/** Field 1–100 → row (0 = bottom) and column, the snake-like way boards are numbered. */
export function cellPos(f: number): { row: number; col: number } {
  const i = f - 1, row = Math.floor(i / 10), k = i % 10;
  return { row, col: row % 2 === 0 ? k : 9 - k };
}

export interface Ladders { n: number; map: string; pos: number[]; turn: number; over: boolean; winner: number | null; exact: boolean; six: boolean;
  last: { p: number; roll: number; from: number; to: number; land: number; via?: "snake" | "ladder"; again?: boolean } | null }

export const lNew = (n: number, map: string, exact = true, six = true): Ladders => ({ n, map, pos: Array(n).fill(0), turn: 0, over: false, winner: null, exact, six, last: null });

/** Moves the player to move by the roll. Exact 100: too much bounces back. A six rolls again. */
export function lMove(s: Ladders, roll: number): Ladders {
  if (s.over || roll < 1 || roll > 6) return s;
  const p = s.turn, from = s.pos[p], m = mapById(s.map);
  let land = from + roll;
  if (land > 100) land = s.exact ? 100 - (land - 100) : 100;
  let to = land; let via: "snake" | "ladder" | undefined;
  const sn = m.snakes.find(([a]) => a === land), ld = m.ladders.find(([a]) => a === land);
  if (sn) { to = sn[1]; via = "snake"; } else if (ld) { to = ld[1]; via = "ladder"; }
  const pos = s.pos.slice(); pos[p] = to;
  const over = to === 100;
  const again = !over && s.six && roll === 6;
  return { ...s, pos, over, winner: over ? p : null, turn: over || again ? p : (p + 1) % s.n, last: { p, roll, from, to, land, via, again } };
}
export const lValid = (s: unknown): s is Ladders => { const x = s as Ladders; return !!x && Number.isInteger(x.n) && x.n >= 2 && x.n <= 6 && Array.isArray(x.pos) && x.pos.length === x.n && typeof x.map === "string"; };
