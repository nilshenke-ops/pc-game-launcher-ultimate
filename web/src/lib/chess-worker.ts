// Runs the chess computer off the main thread, so the board and animations stay smooth while it thinks.
// "ai": the computer's move. "analyse": evaluates every position of a game one after another and reports each.
import { chAi, chAnalyse, type Chess } from "./minigames3";
import type { Lvl } from "./minigames2";

type In = { id: number; kind?: "ai"; s: Chess; level: Lvl } | { id: number; kind: "analyse"; states: Chess[]; budget: number; from?: number };
const ctx = self as unknown as { onmessage: ((e: MessageEvent<In>) => void) | null; postMessage(m: unknown): void };
let current = 0;
ctx.onmessage = (e) => {
  const d = e.data;
  if (d.kind === "analyse") {
    current = d.id;
    const run = (k: number) => {
      if (current !== d.id || k >= d.states.length) { if (current === d.id) ctx.postMessage({ id: d.id, done: true }); return; }
      ctx.postMessage({ id: d.id, k, score: chAnalyse(d.states[k], d.budget, 5) });
      setTimeout(() => run(k + 1), 0); // lets a newer request (another game) cancel this one
    };
    run(d.from ?? 0);
    return;
  }
  ctx.postMessage({ id: d.id, m: chAi(d.s, d.level, Math.random, 1500) });
};
