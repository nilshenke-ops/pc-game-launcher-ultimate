// The sports ground: rules, physics, computer players, whole matches over the server.
import { describe, expect, it } from "vitest";
import { harbourLevel } from "../shared/level";
import { newBody, type Body } from "../shared/movement";
import { ARCHERY, BASKET, basket, bits, bowlScore, CANS, COURTS, decided, drift, FULL, GROUND, isRally, knock, PINS, ringOf, roll, SEATS, shoot, SPORTS, STACKS, stackFull, teamSum, standOf, swayOf, tennisWords, type RallyMatch, type SoloMatch, type SportId } from "../shared/sport";
import { aimed, aimSpot, ballAt, bounces, contact, FIELD, flight, gradeAt, HELP, keepOf, mayHit, tossed } from "../shared/rally";
import { setup } from "./helpers";
import { act, person, type Person } from "./rallyplayer";

type Inside = { players: Map<string, { body: Body; yaw: number }>; now: number };
function ground(n: number, seed = 1) { const g = setup(n, { noRange: false, seed }); g.toHarbour({}); const r = g.room as unknown as Inside, send = (i: number, m: object) => g.send(i, { t: "sport", ...m }), join = (i: number, sport: SportId) => { const b = COURTS[sport].board; Object.assign(r.players.get(g.ids[i])!.body, newBody(b.x, 0, b.z + 0.8)); send(i, { do: "join", sport }); }; return { g, r, send, join, m: (s: SportId) => g.room.state.sports?.find((x) => x.sport === s) }; }
describe("Sportpark: Regeln", () => {
  it("Bowling zählt Strike und Spare richtig, im letzten Durchgang gibt es bis zu drei Kugeln", () => {
    expect(bowlScore([10, 10, 10, 10, 10, 10, 10]).total).toBe(150); expect(bowlScore([10, 10, 10, 10, 10, 10, 10]).over).toBe(true); expect(bowlScore([5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]).total).toBe(75);
    const a = bowlScore([3, 4, 10]); expect([a.total, a.over, a.fresh, a.frame]).toEqual([7, false, true, 2]); const b = bowlScore([3, 4, 7]); expect([b.fresh, b.frame]).toEqual([false, 1]); expect(bowlScore([0, 0, 0, 0, 0, 0, 0, 0, 3, 4]).over).toBe(true); expect(bowlScore([0, 0, 0, 0, 0, 0, 0, 0, 3, 7]).over).toBe(false); expect(bowlScore([1, 1, 1, 1, 1, 1, 1, 1, 10, 4]).fresh).toBe(false);
  });
  it("die Kugel: derselbe Wurf wirft immer dieselben Pins um, ein guter alle, ein schiefer landet in der Rinne", () => {
    const t = { a: 0.2, b: -0.1, p: 0.7 }; expect(roll(t, FULL).left).toBe(roll(t, FULL).left); let strikes = 0, all = 0, sum = 0; for (let a = -0.6; a <= 0.601; a += 0.05) for (let b = -0.3; b <= 0.301; b += 0.1) { all++; const r = roll({ a, b, p: 0.75 }, FULL), n = 10 - bits(r.left); sum += n; if (n === 10) strikes++; }
    expect(strikes / all).toBeGreaterThan(0.06); expect(strikes / all).toBeLessThan(0.45); expect(sum / all).toBeGreaterThan(5.5); expect(roll({ a: 1, b: 1, p: 0.6 }, FULL).gutter).toBe(true); expect(roll({ a: 1, b: 1, p: 0.6 }, FULL).left).toBe(FULL);
    for (let i = 0; i < 10; i++) { let ok = false; for (let a = -1; a <= 1 && !ok; a += 0.05) for (const b of [-0.4, 0, 0.4]) if (roll({ a, b, p: 0.6 }, 1 << i).left === 0) ok = true; expect(ok, `Pin ${i} ist zu treffen`).toBe(true); } expect(PINS).toHaveLength(10);
  });
  it("Bogen: Wind und Fall lassen sich ausgleichen, Wackeln wird mit Ruhe klein und später wieder groß", () => {
    for (const far of ARCHERY.far) { const d = drift(far, 2), h = shoot({ a: -d.x / 3, b: -d.y / 3, p: 1 }, far, 2); expect(h.points).toBe(10); } expect(shoot({ a: 0, b: 0, p: 1 }, 19.5, 3).points).toBeLessThan(6); expect(swayOf(0)).toBeGreaterThan(swayOf(1.5) * 4); expect(swayOf(6)).toBeGreaterThan(swayOf(2)); expect([ringOf(0, 0), ringOf(0.3, 0), ringOf(0.7, 0)]).toEqual([10, 6, 0]);
  });
  it("Körbe: im grünen Feld trifft man immer, daneben nie; Gold zählt doppelt", () => { for (let s = 0; s < 5; s++) { expect(basket(BASKET.zone[s], s, false, 0)).toMatchObject({ in: true, swish: true, points: 3 }); expect(basket(BASKET.zone[s] + 0.06, s, true, 0).points).toBe(4); expect(basket(BASKET.zone[s] + 0.11, s, false, 0).in).toBe(false); } });
  it("Dosen: was keinen Halt mehr hat, fällt; jede Pyramide ist mit drei Bällen zu schaffen", () => {
    const k = knock({ a: 0, b: 0.15 / 1.6, p: 1 }, 0, stackFull(0)); expect(bits(k.left)).toBeLessThan(4);
    for (let n = 0; n < 3; n++) { const best = (left: number, balls: number): boolean => { if (!left) return true; if (!balls) return false; const seen = new Set<number>(); for (let a = -1.4; a <= 1.4; a += 0.07) for (const y of [0.15, 0.45]) seen.add(knock({ a: a / 2.2, b: y / 1.6, p: 1 }, n, left).left); return [...seen].sort((x, y) => bits(x) - bits(y)).slice(0, 5).some((l) => l !== left && best(l, balls - 1)); }; expect(best(stackFull(n), CANS.balls), `Stapel ${n}`).toBe(true); for (const c of STACKS[n]) for (const o of c.on) expect(STACKS[n][o].y).toBeLessThan(c.y); }
  });
  it("Zählweisen: Tennis mit Einstand, Tischtennis und Volleyball mit zwei Punkten Abstand", () => { expect(tennisWords(3, 3)).toEqual(["40", "40"]); expect(tennisWords(4, 3)).toEqual(["A", "40"]); expect(decided("tennis", 4, 3)).toBe(-1); expect(decided("tennis", 5, 3)).toBe(0); expect(decided("pingpong", 7, 6)).toBe(-1); expect(decided("pingpong", 6, 8)).toBe(1); expect(decided("volley", 8, 7)).toBe(0); });
  it("ein Schlag fliegt übers Netz und landet dort, wohin man schaut; was zu weit geht, ist aus", () => {
    for (const s of ["tennis", "pingpong", "volley"] as const) for (const side of [0, 1] as const) for (const x of [-0.7, 0, 0.8]) for (const pitch of [-0.5, -0.1, 0.3]) { const F = FIELD[s], k = side ? -1 : 1, from = [x * F.hw, F.ideal + 0.2, k * (F.hl * 0.95)], yaw = (side ? Math.PI : 0) + x * 0.2, [tx, tz] = aimSpot(s, side, from[0], from[2], yaw, pitch); expect(tz * k).toBeLessThan(0); expect(Math.abs(tz)).toBeLessThan(F.hl); const f = flight(s, from, aimed(s, from, tx, tz, F.speed[1]), 5, side, "drive", 1); expect(Math.hypot(f.land[0] - tx, f.land[1] - tz), s).toBeLessThan(0.02); expect(f.out).toBeUndefined(); for (let t = 5; t < f.land[2]; t += 0.004) { const p = ballAt(f, s, t); if (Math.abs(p[2]) < 0.05) expect(p[1], s).toBeGreaterThan(F.net); } expect(f.end > f.land[2]).toBe(s !== "volley"); }
    expect(flight("tennis", [0, 1, 8], aimed("tennis", [0, 1, 8], 0, -11, 12), 0, 0, "drive", 1).out).toBe(true); expect(aimSpot("tennis", 0, 0, 8, 0.3, 0)[0]).toBeLessThan(-1); expect(aimSpot("tennis", 1, 0, -8, Math.PI + 0.3, 0)[0]).toBeGreaterThan(1); // links heißt links, auch von drüben
  });
  it("treffen kann nur, wer nah genug steht; am Tisch muss der Ball erst aufkommen, beim Volleyball nie zweimal derselbe", () => {
    expect(contact("tennis", [1, 1, 5], 0.4, 0, 5.5)).toBeLessThan(0.6); expect(contact("tennis", [4, 1, 5], 0, 0, 5)).toBeGreaterThan(1); expect(contact("volley", [0, 3.1, 1], 0, 0, 1.3)).toBeGreaterThan(1); expect(contact("volley", [0, 3.1, 1], 0, 0.7, 1.3)).toBeLessThan(1); expect([0.1, 0.6, 0.9].map(gradeAt)).toEqual([2, 1, 0]);
    expect(contact("tennis", [2.2, 1, 5], 0, 0, 5)).toBeGreaterThan(1); expect(contact("tennis", [2.2, 1, 5], 0, 0, 5, HELP[0])).toBeLessThanOrEqual(1); // gegen leichte Computer-Spieler reicht der Arm weiter
    const p = [0, 1.1, -2.2], f = flight("pingpong", p, aimed("pingpong", p, 0.3, 1.2, 4), 0, 1, "drive", 1); expect(mayHit("pingpong", f, 0, 1, 0.1)).toBe(false); expect(bounces(f, f.land[2] + 0.05)).toBe(1); expect(mayHit("pingpong", f, 0, 1, f.land[2] + 0.05)).toBe(true); expect(mayHit("pingpong", f, 1, 1, f.land[2] + 0.05)).toBe(false);
    const v = flight("volley", [0, 1.4, 4], aimed("volley", [0, 1.4, 4], 1, 2, 7, 2), 0, 0, "bump", 1); expect(mayHit("volley", v, 0, 2, 1)).toBe(false); expect(mayHit("volley", v, 2, 2, 1)).toBe(true); expect(tossed("tennis", 0, 0, 7.8, 3).legs[0].v[1]).toBeGreaterThan(4);
  });
});
describe("Sportpark: Plätze", () => {
  it("alle Plätze liegen im Gelände, überlappen nicht und sind frei von Hindernissen", () => {
    const l = harbourLevel(0), free = (x: number, z: number, r: number) => !l.walls.some((w) => !w.off && w.y0 < 1.4 && w.y1 > 0.45 && x + r > w.x0 && x - r < w.x1 && z + r > w.z0 && z - r < w.z1), bad: string[] = [];
    for (const s of SPORTS) { const c = COURTS[s]; if (!free(c.board.x, c.board.z + 0.8, 0.35)) bad.push(`${s} Tafel`); for (let i = 0; i < (isRally(s) ? SEATS.rally : SEATS.solo); i++) { const p = standOf(s, i); if (p.x < GROUND.x0 || p.x > GROUND.x1 || p.z < GROUND.z0 || p.z > GROUND.z1) bad.push(`${s} ${i} draußen`); if (!free(p.x, p.z, 0.3)) bad.push(`${s} Platz ${i}`); } } expect(bad).toEqual([]);
  });
});
/** Stands where the next throw counts and looks straight ahead. */
function place(g: ReturnType<typeof ground>, i: number, s: SportId, seat: SoloMatch["seats"][number], k: number) { const at = standOf(s, k, seat), p = g.r.players.get(g.g.ids[i])!; if (s === "basket") Object.assign(p.body, newBody(at.x, 0, at.z)); p.yaw = at.yaw; }
/** People who walk and swing by themselves until the match is over. Returns who struck the ball. */
function play(g: ReturnType<typeof ground>, sport: SportId, people: (Partial<Person> | null)[], seconds: number) {
  const hit = new Set<number>(), at = new Map<number, Person>(); for (let n = 0; n < seconds * 30; n++) { const m = g.m(sport) as RallyMatch | undefined; if (!m || m.phase === "over") break; if (m.ball && m.ball.by >= 0) hit.add(m.ball.by);
    people.forEach((more, i) => { if (!more || m.phase === "wait") return; let q = at.get(i); if (!q) at.set(i, q = person(m.seats.findIndex((s) => s.pid === g.g.ids[i]), g.r.players.get(g.g.ids[i])!.body, more)); const a = act(q, m, g.r.now); g.g.send(i, a.step as never); if (a.hit) g.send(i, a.hit); }); g.g.run(1 / 30); } return hit;
}
describe("Sportpark: ganze Spiele", () => {
  it("mitspielen, starten, gewinnen: wer immer genau trifft, schlägt die leichten Computer-Spieler und bekommt eine Marke", () => {
    for (const s of ["tennis", "pingpong", "volley"] as const) { const g = ground(1, 5); const marks = g.g.room.state.marks; g.join(0, s); expect(g.m(s)?.phase).toBe("wait"); g.send(0, { do: "level", level: 0 }); g.send(0, { do: "start" }); expect(g.m(s)?.seats).toHaveLength(s === "volley" ? 4 : 2); let k = 0; play(g, s, [{ aim: () => (k++ % 2 ? 0.9 : -0.9) }], 420); const m = g.m(s) as RallyMatch; expect(m?.phase, s).toBe("over"); expect(m.winner, s).toBe(0); expect(g.g.room.state.marks, s).toBe(marks + 1); g.send(0, { do: "leave" }); expect(g.m(s)).toBeUndefined(); }
  }, 60_000);
  it("wer nie schlägt, verliert; wer stehen bleibt und wild schlägt, auch", () => { for (const wild of [false, true]) { const g = ground(1, 3); g.join(0, "pingpong"); g.send(0, { do: "start" }); for (let n = 0; n < 2600 && (g.m("pingpong") as RallyMatch | undefined)?.phase !== "over" && g.m("pingpong"); n++) { if (wild && n % 5 === 0) g.send(0, { do: "hit", yaw: 1.2, pitch: 0, at: g.r.now }); g.g.run(0.1); } const m = g.m("pingpong") as RallyMatch | undefined; expect(m === undefined || (m.phase === "over" && m.winner === 1), String(wild)).toBe(true); } }, 60_000);
  it("schwere Computer-Spieler gewinnen gegen mittelmäßige Leute öfter als leichte", () => {
    const wins = [0, 2].map((level) => { let w = 0; for (let k = 0; k < 6; k++) { const g = ground(1, 20 + k); g.join(0, "pingpong"); g.send(0, { do: "level", level }); g.send(0, { do: "start" }); let n = k * 7; play(g, "pingpong", [{ good: 0.95, skip: () => Math.sin(n++ * 2.7) > 0.965, aim: () => Math.sin(n * 1.3) * 0.4 }], 420); if ((g.m("pingpong") as RallyMatch)?.winner === 0) w++; } return w; }); expect(wins[0]).toBeGreaterThan(wins[1]); expect(wins[0]).toBeGreaterThanOrEqual(3);
  }, 90_000);
  it("zu zweit gegeneinander; geht einer, gewinnt der andere, und der Platz wird wieder frei", () => {
    const g = ground(2); g.join(0, "tennis"); g.join(1, "tennis"); expect(g.m("tennis")?.seats.map((s) => s.pid)).toEqual(g.g.ids); g.send(1, { do: "start" }); expect(g.m("tennis")?.phase).toBe("wait"); g.send(0, { do: "start" }); g.g.run(0.2); expect(g.m("tennis")?.seats.every((s) => s.bot === undefined)).toBe(true);
    const a = g.r.players.get(g.g.ids[0])!.body, b = g.r.players.get(g.g.ids[1])!.body; expect(a.z).toBeGreaterThan(b.z + 6); g.g.send(0, { t: "in", seq: 1, mx: 1, mz: 1, yaw: 0, pitch: 0, run: true, jump: false, crouch: false }); for (let n = 2; n < 120; n++) { g.g.send(0, { t: "in", seq: n, mx: 1, mz: 1, yaw: 0, pitch: 0, run: true, jump: false, crouch: false }); g.g.run(1 / 30); } const k = keepOf("tennis", 0), c = COURTS.tennis; expect(a.x - c.x).toBeGreaterThan(3); expect(a.x - c.x).toBeLessThanOrEqual(k.hx + 0.01); expect(a.z - c.z).toBeGreaterThan(0.4); // one walks by oneself, but never through the net
    g.send(0, { do: "leave" }); expect((g.m("tennis") as RallyMatch).phase).toBe("over"); g.send(1, { do: "leave" }); expect(g.m("tennis")).toBeUndefined(); expect(Math.hypot(b.x - COURTS.tennis.board.x, b.z - COURTS.tennis.board.z)).toBeLessThan(2);
  });
  it("alleine gegen Computer: Bowling, Bogen, Körbe und Dosen laufen bis zum Ergebnis", () => {
    for (const s of ["bowling", "archery", "basket", "cans"] as const) for (const level of [0, 2]) { const g = ground(1, 9); g.join(0, s); g.send(0, { do: "level", level }); g.send(0, { do: "start" }); for (let n = 0; n < 200 && g.m(s)?.phase === "play"; n++) { const me = (g.m(s) as SoloMatch).seats[0]; if (!me.done && g.r.now >= me.next) { place(g, 0, s, me, 0); g.send(0, { do: "throw", a: 0.05, b: 0, p: 0.7 }); } g.g.run(0.5); } const m = g.m(s) as SoloMatch; expect(m.phase, s).toBe("over"); expect(m.seats.every((q) => q.done)).toBe(true); expect(m.seats[1].score, `${s} ${level}`).toBeGreaterThan(0); }
  }, 60_000);
  it("die Computer-Spieler werden mit jeder Stufe besser und bleiben schlagbar", () => {
    const GAMES = 24; /* few games say little about the average */ const top: Record<string, number> = { bowling: 150, archery: 90, basket: 65, cans: 60 }; for (const s of ["bowling", "archery", "basket", "cans"] as const) { const avg = [0, 1, 2].map((level) => { let sum = 0; for (let k = 0; k < GAMES; k++) { const g = ground(1, 40 + k); g.join(0, s); g.send(0, { do: "level", level }); g.send(0, { do: "start" }); for (let n = 0; n < 130 && g.m(s) && !(g.m(s) as SoloMatch).seats[1].done; n++) g.g.run(1); sum += (g.m(s) as SoloMatch).seats[1].score; } return sum / GAMES; }); expect(avg[2], `${s} ${avg.map((x) => x.toFixed(0))}`).toBeGreaterThan(avg[0]); expect(avg[2], `${s} ${avg.map((x) => x.toFixed(0))}`).toBeLessThan(top[s] * 0.93); }
  }, 90_000);
  it("der erste Sieg in jeder Sportart bringt der Crew einen Pokal; vier und acht geben Marken, gespielt wird dafür wirklich", () => {
    const g = ground(1, 5), room = g.g.room as unknown as { won(m: object, pid: string): void }, cups = () => g.g.room.state.explore!.cups ?? [], was = g.g.room.state.marks; g.join(0, "pingpong"); g.send(0, { do: "level", level: 0 }); g.send(0, { do: "start" }); play(g, "pingpong", [{}], 420); expect(cups()).toEqual(["pingpong"]); expect(g.g.room.state.marks).toBe(was + 1); g.send(0, { do: "leave" });
    for (const s of SPORTS) { room.won({ sport: s }, g.g.ids[0]); room.won({ sport: s }, g.g.ids[0]); } expect([...cups()].sort()).toEqual([...SPORTS].sort()); expect(g.g.room.state.marks).toBe(was + 3 + 2 + 5); // drei Tagesmarken, dazu die Pokale
  }, 30_000);
  it("nur echte Zahlen kommen durch, niemand spielt für andere oder doppelt", () => {
    const g = ground(2); g.join(0, "cans"); g.send(1, { do: "start" }); expect(g.m("cans")?.phase).toBe("wait"); g.send(0, { do: "start" }); g.g.run(1.3); g.send(0, { do: "throw", a: 0, b: 0.1, p: 1 }); g.send(0, { do: "throw", a: 0, b: 0.1, p: 1 }); expect((g.m("cans") as SoloMatch).seats[0].tries.length).toBe(1); g.send(0, { do: "throw", a: 99, b: 0, p: 1 }); g.send(1, { do: "throw", a: 0, b: 0, p: 1 }); expect((g.m("cans") as SoloMatch).seats[0].tries.length).toBe(1); g.join(1, "cans"); expect(g.m("cans")?.seats.filter((s) => s.bot === undefined)).toHaveLength(1);
  });
  it("beim Korbwerfen zählt nur der Platz, der dran ist, und wer am Korb vorbei schaut, trifft nicht; beim Bowling rollt die Kugel dorthin, wohin man schaut", () => {
    const g = ground(1, 3); g.join(0, "basket"); g.send(0, { do: "start" }); g.g.run(1.3); const b = g.r.players.get(g.g.ids[0])!, me = () => (g.m("basket") as SoloMatch).seats[0]; Object.assign(b.body, newBody(COURTS.basket.x, 0, COURTS.basket.z + 5.6)); g.send(0, { do: "throw", a: 0, b: 0, p: 0.6 }); expect(me().tries).toHaveLength(0);
    place(g, 0, "basket", me(), 0); const yaw = b.yaw; g.send(0, { do: "throw", a: 0, b: 0, p: BASKET.zone[0], yaw: yaw + 0.3 }); expect(me().tries).toEqual([0]); g.g.run(1.5); g.send(0, { do: "throw", a: 0, b: 0, p: BASKET.zone[0], yaw }); expect(me().tries[1]).toBeGreaterThan(0);
    for (const turn of [-0.09, 0.09]) { const h = ground(1, 3); h.join(0, "bowling"); h.send(0, { do: "start" }); h.g.run(1.3); h.send(0, { do: "throw", a: 0, b: 0, p: 0.6, yaw: turn }); const t = (h.m("bowling") as SoloMatch).seats[0].shot!.t; expect(Math.sign(t.c!)).toBe(-Math.sign(turn)); const r = roll(t, FULL).ball, far = r[Math.min(r.length - 1, 30)]; expect(Math.sign(far[0])).toBe(-Math.sign(turn)); }
  });
});
describe("Sportpark: zusammen und gegeneinander", () => {
  const sides = (m: { seats: { team: number; bot?: number }[] }) => m.seats.map((s) => `${s.team}${s.bot === undefined ? "p" : "c"}`).join();
  it("zwei Leute stehen erst gegeneinander und können ins selbe Team wechseln; dann füllt der Computer auf", () => {
    for (const s of ["tennis", "pingpong", "volley"] as const) { const g = ground(2, 5); g.join(0, s); g.join(1, s); expect(sides(g.m(s) as never)).toBe("0p,1p"); g.send(1, { do: "side" }); expect(g.m(s)!.size).toBe(2); g.send(0, { do: "size", level: 0 }); expect(g.m(s)!.size).toBe(2); g.send(0, { do: "start" }); expect(sides(g.m(s) as never)).toBe("0p,1c,0p,1c"); }
  });
  it("zu dritt und zu viert, bunt gemischt: das Doppel läuft bis zum Ergebnis und alle vier schlagen den Ball", () => {
    for (const s of ["tennis", "pingpong", "volley"] as const) for (const people of [1, 3, 4]) {
      const g = ground(people, 7); for (let i = 0; i < people; i++) g.join(i, s); g.send(0, { do: "size", level: 1 }); g.send(0, { do: "start" }); expect(g.m(s)!.seats).toHaveLength(4); const hit = new Set<number>(); // every eleventh ball is missed, or perfect people would never end
      const c = { n: 0 }; for (const i of play(g, s, Array.from({ length: people }, (_, i) => ({ skip: (t0) => { c.n++; return Math.floor(t0 * 10) % 9 === 0; }, aim: () => Math.sin(c.n * 1.7 + i) * 0.8 })), 900)) hit.add(i); const m = g.m(s) as RallyMatch; expect(m.phase, `${s} ${people}`).toBe("over"); expect([...hit].sort(), `${s} ${people}`).toEqual([0, 1, 2, 3]);
    }
  }, 90_000);
  it("geht jemand aus dem Doppel, spielt der Computer weiter", () => { const g = ground(3, 4); for (let i = 0; i < 3; i++) g.join(i, "tennis"); g.send(0, { do: "start" }); g.g.run(3); g.send(1, { do: "leave" }); expect(g.m("tennis")!.seats).toHaveLength(4); expect((g.m("tennis") as RallyMatch).phase).not.toBe("over"); g.g.run(20); g.send(0, { do: "leave" }); g.send(2, { do: "leave" }); expect(g.m("tennis")).toBeUndefined(); });
  it("Bowling, Bogen, Körbe und Dosen auch als Teams: die Punkte zählen zusammen", () => {
    for (const s of ["bowling", "archery", "basket", "cans"] as const) { const g = ground(2, 9); g.join(0, s); g.join(1, s); g.send(1, { do: "side" }); expect(g.m(s)!.size).toBe(1); g.send(0, { do: "size", level: 1 }); g.send(0, { do: "start" }); expect(sides(g.m(s) as never)).toBe("0p,1c,0p,1c"); for (let n = 0; n < 240 && g.m(s)!.phase === "play"; n++) { for (const i of [0, 1]) { const q = g.m(s) as SoloMatch, k = q.seats.findIndex((x) => x.pid === g.g.ids[i]); place(g, i, s, q.seats[k], k); g.send(i, { do: "throw", a: 0.05, b: 0, p: 0.7 }); } g.g.run(0.5); } const m = g.m(s) as SoloMatch; expect(m.phase, s).toBe("over"); expect(teamSum(m, m.top!)).toBeGreaterThanOrEqual(teamSum(m, (1 - m.top!) as 0 | 1)); expect(m.seats[m.best!].team).toBe(m.top); }
  }, 60_000);
  it("die eigenen Begleiter spielen mit und stehen danach wieder an der Tafel", () => {
    for (const s of ["tennis", "hoops", "bowling"] as const) { const g = ground(1, 6); g.g.send(0, { t: "mates", on: true, n: 3 }); g.join(0, s); g.send(0, { do: "size", level: 1 }); g.send(0, { do: "start" }); const ids = [...g.r.players.keys()].filter((id) => id !== g.g.ids[0]); expect(g.m(s)!.seats.filter((q) => ids.includes(q.pid)), s).toHaveLength(3); g.g.run(8); const c = COURTS[s]; if (s !== "bowling") for (const id of ids) expect(Math.hypot(g.r.players.get(id)!.body.x - c.x, g.r.players.get(id)!.body.z - c.z), s).toBeLessThan(12.5); g.send(0, { do: "leave" }); g.g.run(3); for (const id of ids) expect(Math.hypot(g.r.players.get(id)!.body.x - c.board.x, g.r.players.get(id)!.body.z - c.board.z), s).toBeLessThan(7); }
  }, 60_000);
});
