import { describe, expect, it } from "vitest";
import { DAY_ENTRIES } from "../shared/protocol";
import { setup } from "./helpers";

const sum = (log: [number, string, number, string][], pid?: string) => log.filter((e) => !pid || e[1] === pid).reduce((a, e) => a + e[2], 0);
type Inner = { tally(pid: string, n: number, what: string): void };

describe("the figures of the day", () => {
  it("start empty with every round and count the seconds from its beginning", () => {
    const g = setup(2); g.toHarbour(); g.sail();
    const day = g.room.state.day!;
    expect(day.log).toEqual([]); expect(day.from).toBeGreaterThan(0);
  });
  it("a long day is pressed together without losing a chip", () => {
    const g = setup(3); g.toHarbour(); g.sail();
    const room = g.room as unknown as Inner, ids = g.room.state.players.map((p) => p.id), want = new Map<string, number>();
    for (let i = 0; i < 700; i++) { const pid = ids[i % 3], n = (i % 5) - 2 || 7; want.set(pid, (want.get(pid) ?? 0) + n); room.tally(pid, n, i % 4 ? "slots" : "job"); }
    const log = g.room.state.day!.log!;
    expect(log.length).toBeLessThanOrEqual(DAY_ENTRIES);
    for (const pid of ids) expect(sum(log, pid)).toBe(want.get(pid));
    expect(log.map((e) => e[0])).toEqual([...log.map((e) => e[0])].sort((a, b) => a - b));
  });
  it("nothing won and nothing lost makes no line", () => {
    const g = setup(1); g.toHarbour(); g.sail();
    (g.room as unknown as Inner).tally(g.room.state.players[0].id, 0, "slots");
    expect(g.room.state.day!.log).toEqual([]);
  });
});
