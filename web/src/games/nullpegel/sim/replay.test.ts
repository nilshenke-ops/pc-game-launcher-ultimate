import { describe, expect, it } from "vitest";
import { TIMES } from "./data";
import { Game } from "./game";
import { BotDirector } from "./bots";
import { NetHost } from "./net";
import type { NetCfg } from "./net";
import { Replay, Taper, readHead, scenes } from "./replay";

const cfg: NetCfg = { mode: "short", map: "siel", level: "normal", seed: 5 };
async function record(seconds: number) {
  const g = new Game({ ...cfg, humans: 0 }), bots = new BotDirector(g, "normal"), tape = new Taper(cfg), h = new NetHost(g, bots, -1, (m) => tape.feed(m), (m) => tape.feed(m), undefined, true), seen = new Map<number, { x: number; z: number; hp: number; score: string; phase: string }[]>();
  for (let i = 0; i < seconds * 64 && g.phase !== "over"; i++) { bots.update(); g.step(); h.after(); if (i % 640 === 320) seen.set(g.time, g.players.map((p) => ({ x: p.x, z: p.z, hp: Math.max(0, Math.round(p.hp)), score: g.score.join(":"), phase: g.phase }))); g.events.length = 0; }
  return { g, tape, seen, file: await tape.file(g.players[0].id, 1) };
}
describe("recording", () => {
  it("plays back what happened, also after jumping around, and stays small", async () => {
    const { tape, seen, file, g } = await record(200); expect(file.length / tape.seconds * 60).toBeLessThan(120e3); // per minute
    const r = (await Replay.open(file))!; expect(r).toBeTruthy(); expect(r.head.people.length).toBe(g.players.length); expect(r.head.marks.some((m) => m.k === "round")).toBe(true); expect(r.head.marks.some((m) => m.k === "kill")).toBe(true);
    const times = [...seen.keys()], order = [times[8], times[2], times[times.length - 1], times[5], times[0]];
    for (const t of order) {
      r.seek(t); for (let i = 0; i < Math.round(r.guest.delay / TIMES.tick); i++) r.tick(); const was = seen.get(t)!;
      r.game.players.forEach((p, i) => { if (was[i].hp > 0) { expect(Math.hypot(p.x - was[i].x, p.z - was[i].z)).toBeLessThan(1.2); expect(p.hp).toBe(was[i].hp); } else expect(p.alive).toBe(false); }); expect(r.game.score.join(":")).toBe(was[0].score); expect(r.game.phase).toBe(was[0].phase);
    }
    r.seek(r.head.t0); let kills = 0, shots = 0; while (!r.done) { r.tick(); for (const e of r.game.events) { if (e.t === "kill") kills++; if (e.t === "shot") shots++; } r.game.events.length = 0; }
    expect(kills).toBe(r.head.marks.filter((m) => m.k === "kill").length); expect(shots).toBeGreaterThan(20);
  }, 60_000);
  it("says no to broken files", async () => {
    const { file } = await record(20); expect(await Replay.open(file)).toBeTruthy(); expect(readHead(new Uint8Array(40))).toBeNull(); expect(await Replay.open(file.slice(0, file.length - 900))).toBeNull(); const odd = file.slice(); odd[9] = 0; expect(await Replay.open(odd)).toBeNull();
  }, 30_000);
  it("finds the best scenes", () => {
    const k = (t: number, by: number, who: number, head = false) => ({ t, k: "kill" as const, by, who, w: "leuchtturm" as never, head, s: 0 as const }), people = [1, 2, 3, 4, 5].map((id) => ({ id, name: "x", squad: 0 as const, bot: true }));
    const s = scenes({ people, marks: [k(10, 1, 2), k(14, 1, 3, true), k(18, 1, 4), k(30, 2, 1), k(33, 2, 5), k(90, 3, 1)] }); expect(s.map((x) => [x.by, x.n])).toEqual([[1, 3], [2, 2]]); expect(s[0].heads).toBe(1);
  });
});
