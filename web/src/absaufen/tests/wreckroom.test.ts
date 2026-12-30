// The wreck course on the server: rescue points, coins, marks, the bridge for two, and people who fall in or drop out.
import { describe, expect, it } from "vitest";
import { newBody, type Body } from "../shared/movement";
import { DRUM, WRECK, WRECK_COINS, WRECK_END, WRECK_PARTS } from "../shared/wreck";
import { setup } from "./helpers";

type Inner = { players: Map<string, { body: Body }>; now: number };
const start = (n = 1) => { const g = setup(n); g.toHarbour({}); return { g, r: g.room as unknown as Inner, w: () => g.room.state.wreck! }; };
const stand = (r: Inner, id: string, i: number, dx = 0, dz = 0) => { const p = WRECK_PARTS[i]; Object.assign(r.players.get(id)!.body, newBody(p.x + dx, p.y, p.z + dz)); };
/** From rescue point to rescue point up to the bell, without the jumps in between. */
function course(g: ReturnType<typeof setup>, r: Inner, id: string) { for (const i of [2, 4, 9, 13, DRUM]) { stand(r, id, i, i === DRUM ? 1.6 : 0, i === DRUM ? 1.7 : 0); g.run(0.1); } stand(r, id, WRECK_END, 0.6, 0.6); g.run(0.1); }

describe("Wrackweg auf dem Server", () => {
  it("zählt die Rettungspunkte der Reihe nach, läutet die Glocke und zahlt Marken nur einmal am Tag", () => {
    const { g, r, w } = start(), id = g.ids[0], before = g.room.state.marks;
    stand(r, id, WRECK_END, 0.6, 0.6); g.run(0.2); expect(w().done).toHaveLength(0); // straight to the bell counts for nothing
    course(g, r, id); expect(w().done).toHaveLength(1); expect(w().done[0].s).toBeGreaterThan(0); expect(w().best!.s).toBe(w().done[0].s);
    const coins = Math.floor(w().coins.length / WRECK.coins); expect(g.room.state.marks).toBe(before + WRECK.first + coins);
    const once = g.room.state.marks, c0 = w().coins.length; course(g, r, id); expect(w().done).toHaveLength(1); expect(g.room.state.marks).toBe(once + Math.floor(w().coins.length / WRECK.coins) - Math.floor(c0 / WRECK.coins));
  });
  it("wer ins Wasser fällt, steht wieder am letzten Rettungspunkt, die Zeit läuft weiter", () => {
    const { g, r, w } = start(), id = g.ids[0]; stand(r, id, 2); g.run(0.1); stand(r, id, 4); g.run(0.1); expect(w().run[id].cp).toBe(1); const at = w().run[id].at;
    Object.assign(r.players.get(id)!.body, newBody(-13, -1, 29)); g.run(0.1); const b = r.players.get(id)!.body, cp = WRECK_PARTS[4];
    expect(Math.abs(b.x - cp.x)).toBeLessThan(cp.hx); expect(b.y).toBeCloseTo(cp.y, 1); expect(w().run[id].at).toBe(at);
  });
  it("jede Münze gibt es einmal, vier ergeben eine Marke", () => {
    const { g, r, w } = start(), id = g.ids[0], before = g.room.state.marks;
    for (const c of WRECK_COINS) { Object.assign(r.players.get(id)!.body, newBody(c.x, c.y - 1, c.z), { grounded: false }); g.run(0.04); }
    expect(new Set(w().coins).size).toBe(w().coins.length); expect(w().coins.length).toBe(WRECK_COINS.length); expect(g.room.state.marks).toBe(before + 2);
  });
  it("zu zweit: ein Fuß auf der Platte hält die Brücke, allein bleibt sie sechs Sekunden", () => {
    const { g, r, w } = start(2), [a] = g.ids, d = WRECK_PARTS[DRUM]; const plate = () => Object.assign(r.players.get(a)!.body, newBody(WRECK.plate.x, d.y, WRECK.plate.z));
    for (let i = 0; i < 90; i++) { plate(); g.run(0.1); } expect(w().bridge).toBeGreaterThan(r.now + WRECK.bridge - 1);
    stand(r, a, WRECK_END); g.run(WRECK.bridge + 0.5); expect(w().bridge).toBeLessThan(r.now);
  });
  it("eine morsche Planke bricht, kommt wieder, und wer geht, lässt nichts zurück", () => {
    const { g, r, w } = start(2), [a, b] = g.ids; stand(r, a, 5); g.run(0.1); expect(w().fell[5]).toBeGreaterThan(0); stand(r, a, 4); g.run(WRECK.back + 0.3); expect(w().fell[5]).toBeUndefined();
    stand(r, b, 2); g.run(0.1); expect(w().run[b]).toBeTruthy(); g.room.leave(b); g.run(0.2); stand(r, a, 0, 0, -1.9); expect(Object.keys(w().run).every((id) => r.players.has(id))).toBe(true);
  });
  it("ein neuer Hafen: alles wieder heil, die Bestzeit bleibt", () => {
    const { g, r, w } = start(), id = g.ids[0]; course(g, r, id); const best = w().best; (g.room as unknown as { toHarbour(n: number): void }).toHarbour(2); expect(w().done).toEqual([]); expect(w().coins).toEqual([]); expect(w().best).toEqual(best);
  });
});
