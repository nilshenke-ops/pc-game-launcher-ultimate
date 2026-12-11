// Runs the chess computer off the main thread, so the board and animations stay smooth while it thinks.
import { chAi, type Chess } from "./minigames3";
import type { Lvl } from "./minigames2";

const ctx = self as unknown as { onmessage: ((e: MessageEvent<{ id: number; s: Chess; level: Lvl }>) => void) | null; postMessage(m: unknown): void };
ctx.onmessage = (e) => {
  const { id, s, level } = e.data;
  ctx.postMessage({ id, m: chAi(s, level, Math.random, 1500) });
};
