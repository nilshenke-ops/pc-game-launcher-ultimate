// Zeitraffer-Autotest: AUTOTEST=1 npx vitest run src/games/nullpegel/sim/autotest.test.ts  → writes autotest.json
import { it } from "vitest";
import { writeFileSync } from "node:fs";
import { Game } from "./game";
import { BotDirector } from "./bots";
import type { BotLevel } from "./data";
import type { MapId } from "./map";

it.runIf(process.env.AUTOTEST)("10 bot matches in fast forward", () => {
  const out: unknown[] = []; let atk = 0, def = 0, plants = 0, stuck = 0, rounds = 0, durations = 0; const reasons: Record<string, number> = {};
  const n = Number(process.env.AUTOTEST_N ?? 10), mode = (process.env.AUTOTEST_MODE ?? "short") as "short" | "match", map = (process.env.AUTOTEST_MAP ?? "siel") as MapId, from = Number(process.env.AUTOTEST_FROM ?? 0);
  for (let m = from; m < from + n; m++) {
    const level = (["leicht", "normal", "schwer", "experte"] as BotLevel[])[m % 4];
    const g = new Game({ mode, map, seed: 1000 + m * 7, humans: 0, level }); const d = new BotDirector(g, level);
    let lastRound = 0, roundT = g.time, planted = 0; const dur: number[] = [];
    let guard = 0; while (g.phase !== "over" && guard++ < 64 * 60 * 90) {
      d.update(); g.step();
      for (const e of g.events) { if (e.t === "plant") planted++; if (e.t === "phase" && e.phase === "live") roundT = g.time; if (e.t === "round") { dur.push(g.time - roundT); reasons[e.reason] = (reasons[e.reason] ?? 0) + 1; } }
      g.events.length = 0; if (g.round !== lastRound) lastRound = g.round;
    }
    const a = g.history.filter((h) => h.side === 1).length, de = g.history.filter((h) => h.side === 0).length;
    atk += a; def += de; plants += planted; stuck += d.stats.stuck; rounds += g.history.length; durations += dur.reduce((s, x) => s + x, 0);
    out.push({ match: m, level, score: g.score, attackWins: a, defenceWins: de, plants: planted, stuckEvents: d.stats.stuck, avgRound: +(dur.reduce((s, x) => s + x, 0) / dur.length).toFixed(1), finished: g.phase === "over" });
  }
  const summary = { map, matches: n, rounds, attackShare: +(atk / rounds).toFixed(3), defenceShare: +(def / rounds).toFixed(3), plantsPerRound: +(plants / rounds).toFixed(2), avgRoundSec: +(durations / rounds).toFixed(1), stuckEvents: stuck, reasons };
  writeFileSync(process.env.AUTOTEST_OUT ?? "src/games/nullpegel/autotest.json", JSON.stringify({ summary, matches: out }, null, 2));
  console.log(JSON.stringify(summary));
}, 600000);
