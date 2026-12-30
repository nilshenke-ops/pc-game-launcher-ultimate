import { describe, expect, it } from "vitest";
import { JOBS, TIMING, type ChoreId } from "../shared/balance";
import { needle } from "../shared/jobs";
import { buildLevel } from "../shared/halls";
import { leastOf } from "../shared/spots";
import { levelWith, setup } from "./helpers";

/** Presses the right thing at the right time, as a person does. */
function workOn(g: ReturnType<typeof setup>, i: number, kind: ChoreId) {
  const step = () => { const m = g.inbox.get(g.conns[i])!.filter((x) => x.t === "job").at(-1); return m && m.t === "job" ? m.step : null; };
  for (let n = 0; n < 30 * 40 && g.room.state.chores.some((c) => c.by === g.ids[i]); n++) {
    const s = step(), now = (g.room as unknown as { now: number }).now; if (!s) return;
    const way = JOBS[kind].way, k = now < s.from ? null : way === "beat" ? (Math.abs(needle(kind, s.from, now) - s.mid!) < JOBS[kind].zone! * 0.6 ? 4 : null) : way === "tilt" ? (s.want === 0 ? 2 : 0) : way === "turn" ? 2 : s.want!;
    if (k !== null) g.send(i, { t: "work", k, at: now });
    g.run(1 / 30);
  }
}

/** A whole voyage with nothing but what players can send: no toolbox, no money given, no clock set.
 *  Everybody plays red at roulette until the bill is covered, then somebody rings the ship's bell. */
function voyage(players: number, seed: number) {
  const level = levelWith(buildLevel, 0, ["roulette"]), g = setup(players, { seed, level });
  const room = g.room, st = () => room.state, inner = () => room as unknown as { now: number }, steps = new Set<number>(), waits: Record<string, number> = {};
  const until = (phase: string, limit: number) => { const was = st().phase; let t = 0; while (st().phase !== phase && t < limit) { g.run(0.5); t += 0.5; } waits[was] = Math.max(waits[was] ?? 0, t); return st().phase === phase; };
  g.send(0, { t: "rules", minutes: 3, difficulty: 1, money: 1, noLimit: false, endless: false, marks: 4, harbour: 0 });
  for (let i = 1; i < players; i++) g.send(i, { t: "ready", ready: true });
  g.send(0, { t: "start" });
  for (let round = 1; round <= 12; round++) {
    if (!until("harbour", 60)) return { reached: round - 1, waits };
    g.each({ t: "boat", on: true });
    if (!until("briefing", 30) || !until("round", 30)) return { reached: round - 1, waits };
    // the board jobs first, until they bring next to nothing …
    for (let job = 0; job < 10 && st().phase === "round" && st().money < st().bill * 0.75; job++) {
      const free = st().chores.find((c) => !c.by && c.readyAt <= inner().now);
      if (!free) { g.run(3); continue; }
      const i = job % players; g.send(i, { t: "interact", target: `chore:${free.id}` }); g.run(0.1); workOn(g, i, free.kind); steps.delete(i);
    }
    // … then red at roulette with exactly what is missing
    for (let turn = 0; turn < 10 && st().phase === "round" && st().money < st().bill; turn++) {
      const t = st().tables.filter((x) => x.game === "roulette" && !x.flooded).sort((a, b) => b.limit - a.limit)[0]; if (!t || !st().money) break; // big stakes belong upstairs
      g.send(turn % players, { t: "bet", table: t.id, amount: Math.max(1, Math.floor(Math.min(st().money, t.limit, Math.max(leastOf(t.limit, t.vip, t.hall), st().bill - st().money)))), pick: 37 }); g.run(21.5);
    }
    if (st().phase === "round") g.each({ t: "interact", target: "bell" }); // everybody has to want it
    if (!until("payday", 40)) return { reached: round - 1, waits };
    g.each({ t: "lever" });
    let t = 0; while (st().phase === "payday" && t < 60) { g.run(0.5); t += 0.5; } waits.payday = Math.max(waits.payday ?? 0, t);
    if ((st().phase as string) === "sinking" || (st().phase as string) === "result") return { reached: round - 1, waits };
    if (round === 12) break;
  }
  expect(until("finale", 30)).toBe(true);
  g.each({ t: "vote", coin: false });
  expect(until("result", TIMING.finale + 30)).toBe(true);
  return { reached: 12, waits };
}

describe("a whole voyage, played only with what players can do", () => {
  for (const players of [2, 6]) it(`${players} people get through all twelve rounds and nobody is made to wait`, () => {
    const trips: ReturnType<typeof voyage>[] = [];
    while (trips.length < 40 && trips.at(-1)?.reached !== 12) trips.push(voyage(players, trips.length + 1)); // the odds are real: most trips sink on the way
    const done = trips.find((t) => t.reached === 12);
    console.log(players, "people: trip", trips.length, "reaches round", trips.at(-1)!.reached, JSON.stringify(done?.waits));
    expect(done).toBeDefined();
    for (const [phase, seconds] of Object.entries(done!.waits)) if (phase !== "round") expect(seconds, phase).toBeLessThanOrEqual(20);
  }, 600_000);
});
