// Basketball on the whole court: the ball always belongs to somebody or flies, both teams score, and the whistle comes in time.
import { describe, expect, it } from "vitest";
import { flyAt, greenHalf, guardOf, HOOPS, type HoopMatch } from "../shared/hoops";
import { harbourLevel } from "../shared/level";
import { COURTS } from "../shared/sport";
import { setup } from "./helpers";

type Inner = { now: number; players: Map<string, { body: { x: number; y: number; z: number; vx: number; vy: number; vz: number; grounded: boolean }; yaw: number }>; hoopRows(): number[][] };
function court(people = 1, size = 3, level = 1, seed = 5) {
  const g = setup(people, { seed }); g.toHarbour(); const r = g.room as unknown as Inner, b = COURTS.hoops.board, m = () => g.room.state.sports?.find((x) => x.sport === "hoops") as HoopMatch;
  const body = (i: number) => r.players.get(g.ids[i])!.body, send = (i: number, x: object) => g.send(i, { t: "sport", ...x } as never);
  for (let i = 0; i < people; i++) { Object.assign(body(i), { x: b.x, y: 0, z: b.z + 1.2 }); send(i, { do: "join", sport: "hoops" }); } send(0, { do: "level", level }); send(0, { do: "size", level: size - 1 });
  return { g, r, m, body, send, start: () => { send(0, { do: "start" }); g.run(0.05); } };
}
describe("Basketball: Zahlen", () => {
  it("beide Körbe und die Startplätze sind frei, das Feld passt zwischen die Zäune", () => {
    const walls = harbourLevel(0).walls.filter((w) => !w.off && w.y0 < 1.5 && w.y1 > 0.5), bad: string[] = [];
    for (let x = -HOOPS.bx; x <= HOOPS.bx; x += 0.5) for (let z = -HOOPS.bz; z <= HOOPS.bz; z += 0.5) if (walls.some((w) => HOOPS.x + x > w.x0 && HOOPS.x + x < w.x1 && HOOPS.z + z > w.z0 && HOOPS.z + z < w.z1)) bad.push(`${x}/${z}`);
    expect(bad).toEqual([]);
  });
  it("nah ist leichter als fern, frei leichter als bedrängt; wer abgehängt ist, stört nicht", () => {
    expect(greenHalf(1.5, 9, false)).toBeGreaterThan(greenHalf(4, 9, false)); expect(greenHalf(4, 9, false)).toBeGreaterThan(greenHalf(7, 9, false)); expect(greenHalf(4, 0.8, false)).toBeLessThan(greenHalf(4, 9, false)); expect(greenHalf(9, 0, true)).toBeGreaterThan(0.015);
    expect(guardOf(0, 0, 0, [{ x: 0, z: -1, team: 1 }])).toBe(1); expect(guardOf(0, 0, 0, [{ x: 0, z: 1, team: 1 }])).toBe(2); expect(guardOf(0, 0, 0, [{ x: 0, z: -1, team: 0 }])).toBe(9);
  });
});
describe("Basketball: Spiel", () => {
  it("auch ohne Zutun läuft ein ganzes Spiel: beide treffen, niemand verlässt das Feld, am Ende steht ein Ergebnis", () => {
    for (const size of [1, 2, 3]) for (const level of [0, 1, 2]) {
      const c = court(1, size, level, size * 7 + level); c.start(); (c.r as unknown as { hoopLeave(m: HoopMatch, i: number, b: object, yaw: number): void }).hoopLeave(c.m(), 0, c.body(0), 0); expect(c.m().seats).toHaveLength(size * 2); let stuck = 0, last = "", worst = 0; const seen = new Set<string>();
      for (let n = 0; n < 330 * 10 && c.m().phase === "play"; n++) {
        c.g.run(0.1); const m = c.m(), key = JSON.stringify(m.ball); stuck = key === last ? stuck + 1 : 0; last = key; worst = Math.max(worst, stuck); if (m.note) seen.add(`${m.note.k}${m.note.at}`);
        for (const q of c.r.hoopRows() ?? []) { expect(Math.abs(q[1] - HOOPS.x)).toBeLessThan(HOOPS.bx + 0.2); expect(Math.abs(q[3] - HOOPS.z)).toBeLessThan(HOOPS.bz + 0.2); }
        if (m.ball?.k === "fly") { const p = flyAt(m.ball, c.r.now); expect(Math.abs(p[0])).toBeLessThan(HOOPS.bx + 1.5); expect(Math.abs(p[2])).toBeLessThan(HOOPS.bz + 2); }
      }
      const m = c.m(); if (process.env.SHOW) console.log(size, level, m.points, m.phase, "still", worst / 10, [...seen].reduce((o, k) => { const w = k.replace(/[\d.]+$/, ""); o[w] = (o[w] ?? 0) + 1; return o; }, {} as Record<string, number>)); expect(m.phase).toBe("over"); expect(m.points[0]).not.toBe(m.points[1]); expect(worst).toBeLessThan(230); expect(m.points[0] + m.points[1]).toBe(m.seats.reduce((s, x) => s + x.score, 0)); expect(Math.min(...m.points)).toBeGreaterThan(0);
    }
  }, 60_000);
  it("Wurf im Grünen trifft, daneben nicht; drei Punkte nur von außerhalb des Bogens", () => {
    const c = court(1, 1, 0); c.start(); const b = c.body(0), m = c.m, away = () => (c.r as unknown as { heads: Map<string, { body: object }> }).heads.forEach((h) => Object.assign(h.body, { x: HOOPS.x + 6, z: HOOPS.z + 9 }));
    const shot = (d: number, p: number) => { away(); Object.assign(b, { x: HOOPS.x, y: 0, z: HOOPS.z - HOOPS.half + d, vx: 0, vy: 0, vz: 0 }); (m().ball as unknown) = { k: "held", by: 0, since: c.r.now }; m().own = 0; m().clockAt = c.r.now + 20; c.r.players.get(c.g.ids[0])!.yaw = 0; (c.r as unknown as { noGrab: Map<number, number> }).noGrab.clear(); const was = m().points[0]; c.send(0, { do: "charge" }); c.g.run(p * HOOPS.fill); c.send(0, { do: "shoot", p }); const f = m().ball; expect(f?.k).toBe("fly"); c.g.run(2.6); return m().points[0] - was; };
    m().ball = { k: "held", by: 0, since: 0 }; expect(shot(4, HOOPS.zone)).toBe(2); expect(shot(7, HOOPS.zone)).toBe(3); expect(shot(7, 0.95)).toBe(0); expect(m().seats[0].score).toBe(5);
  });
  it("Seitenwechsel, Teamgröße, und wer geht, wird ersetzt; ohne Menschen endet das Spiel", () => {
    const c = court(3, 1); expect(c.m().seats.map((s) => s.team)).toEqual([0, 1, 0]); expect(c.m().size).toBe(2); c.send(1, { do: "side" }); expect(c.m().seats.filter((s) => s.team === 0)).toHaveLength(3); expect(c.m().size).toBe(3); c.send(1, { do: "size", level: 0 }); expect(c.m().size).toBe(3); c.start();
    expect(c.m().seats).toHaveLength(6); c.send(1, { do: "leave" }); expect(c.m().seats).toHaveLength(6); expect(c.m().seats.filter((s) => s.bot === undefined)).toHaveLength(2); c.g.run(2); c.send(0, { do: "leave" }); c.send(2, { do: "leave" }); expect(c.m()).toBeUndefined(); c.g.run(1);
  });
  it("das Körbewerfen und das Spiel teilen sich den Platz", () => {
    const c = court(2, 1); c.send(1, { do: "leave" }); const b = COURTS.basket.board; Object.assign(c.body(1), { x: b.x, y: 0, z: b.z + 1 }); c.send(1, { do: "join", sport: "basket" }); expect(c.g.room.state.sports!.some((m) => m.sport === "basket")).toBe(false); expect(c.g.notes(1)).toContain("err.court");
  });
  it("Passen kommt beim Mitspieler an, klauen geht nur aus der Nähe", () => {
    const c = court(2, 2, 1, 9); c.send(1, { do: "side" }); c.start(); const m = c.m; expect(m().seats[1].team).toBe(0); (c.r as unknown as { heads: Map<string, { body: object }> }).heads.forEach((h) => Object.assign(h.body, { x: HOOPS.x + 6, z: HOOPS.z + 9 }));
    Object.assign(c.body(0), { x: HOOPS.x, y: 0, z: HOOPS.z, vx: 0, vz: 0 }); Object.assign(c.body(1), { x: HOOPS.x, y: 0, z: HOOPS.z - 5, vx: 0, vz: 0 }); m().ball = { k: "held", by: 0, since: c.r.now }; m().own = 0; c.send(0, { do: "pass", at: 0 }); c.g.run(0.9); expect(m().ball).toMatchObject({ k: "held", by: 1 });
    const foe = m().seats.findIndex((s) => s.team === 1), h = (c.r as unknown as { heads: Map<string, { body: { x: number; z: number } }> }).heads.get(m().seats[foe].pid)!; for (let n = 0; n < 12; n++) { m().ball = { k: "held", by: foe, since: c.r.now - 1 }; Object.assign(h.body, { x: HOOPS.x + 5, z: HOOPS.z + 5 }); c.send(0, { do: "steal" }); expect(m().ball).toMatchObject({ by: foe }); c.g.run(1); }
  });
});
