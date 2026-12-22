import { describe, expect, it } from "vitest";
import { AH, ahClampPad, type Vec } from "./minigames2";
import { hnMerge, hnNew, hnOver, hnStep, type Hn } from "./hockey-net";
import { Glide, NetClock } from "./net-sync";
import { addKeys, soCatchUp } from "./soccer-net";
import { soNew, soStep } from "./soccer";
import { seeded } from "./minigames";

/** Two devices with a line between them that is slow and loses packets. */
function match(lag: number, loss: number, seed: number, secs = 240) {
  const rng = seeded(seed), s: [Hn, Hn] = [hnNew(1, 5), hnNew(1, 5)], pads: [Vec, Vec] = [{ x: 50, y: 142 }, { x: 50, y: 18 }], wire: { at: number; to: 0 | 1; o: Hn }[] = [];
  let goals = 0, twoOwners = 0, ticks = 0, jump = 0;
  for (let i = 0; i < secs * 120; i++) {
    const now = i / 120;
    for (const me of [0, 1] as const) {
      const home = me === 0 ? 140 : 20, q = s[me].puck, near = me === 0 ? q.y > 70 : q.y < 90;
      const want = ahClampPad(near ? { x: q.x + (rng() - 0.5) * 60, y: q.y + (me === 0 ? 4 : -4) } : { x: 50, y: home }, me === 0 ? 1 : 2), o = pads[me];
      const dx = want.x - o.x, dy = want.y - o.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, (80 / 120) / d), p = { x: o.x + dx * k, y: o.y + dy * k };
      const r = hnStep(s[me], me, p, { x: (p.x - o.x) * 120, y: (p.y - o.y) * 120 }, 1 / 120); pads[me] = p; s[me] = r.s; if (r.goal) goals++;
      if (i % 4 === 0 && rng() > loss) wire.push({ at: now + lag * (0.8 + rng() * 0.4), to: me === 0 ? 1 : 0, o: structuredClone(s[me]) });
    }
    for (const w of wire.filter((x) => x.at <= now)) { const before = s[w.to].puck, r = hnMerge(s[w.to], w.o, w.to, lag); if (r.took && !r.goal && s[w.to].pause <= 0) jump = Math.max(jump, Math.hypot(before.x - r.s.puck.x, before.y - r.s.puck.y)); s[w.to] = r.s; }
    for (let k = wire.length - 1; k >= 0; k--) if (wire[k].at <= now) wire.splice(k, 1);
    ticks++; if (s[0].own === 0 && s[1].own === 1) twoOwners++;
  }
  return { s, goals, share: twoOwners / ticks, jump };
}
describe("Air-Hockey auf zwei Geräten", () => {
  for (const [lag, loss] of [[0.01, 0], [0.06, 0.1], [0.15, 0.25]] as const) it(`beide sehen dasselbe Ergebnis – ${lag * 1000} ms, ${loss * 100} % Verlust`, () => {
    for (let seed = 1; seed <= 6; seed++) {
      const r = match(lag, loss, seed);
      expect(r.s[0].score).toEqual(r.s[1].score); expect(r.s[0].score[0] + r.s[0].score[1]).toBe(r.goals); // no goal lost, none counted twice
      expect(r.goals).toBeGreaterThan(0); expect(r.share).toBeLessThan(0.02);
      expect(Math.hypot(r.s[0].puck.x - r.s[1].puck.x, r.s[0].puck.y - r.s[1].puck.y)).toBeLessThan(AH.h);
    }
  });
  it("neues Spiel, alte und kaputte Pakete", () => {
    const s = { ...hnNew(2, 5), ep: 4 };
    expect(hnMerge(s, { ...hnNew(1, 5), ep: 99 }, 0, 0).took).toBe(false);
    expect(hnMerge(s, { ...s, ep: 3, own: 1 }, 0, 0).took).toBe(false);
    expect(hnMerge(s, { ...s, ep: 4, own: 1 }, 0, 0).took).toBe(false);          // both claim it: player 0 keeps the puck
    expect(hnMerge({ ...s, own: 1 }, { ...s, own: 0 }, 1, 0).took).toBe(true);
    expect(hnMerge(s, hnNew(3, 7), 0, 0)).toMatchObject({ took: true, fresh: true, s: { m: 3, g: 7 } });
    expect(hnMerge(s, { ...s, ep: 9, puck: { x: NaN, y: 1 } }, 0, 0).took).toBe(false);
    expect(hnOver({ ...s, score: [5, 1] })).toBe(true);
  });
});
describe("Kopfball auf zwei Geräten", () => {
  it("Rot sieht die eigenen Tasten sofort – und Blau kommt später zum selben Ergebnis", () => {
    const host = soNew("normal"), red = { left: true, right: false, jump: false }, none = { left: false, right: false, jump: false };
    let log = addKeys([], 0, none); log = addKeys(log, 100, red);
    const snap = structuredClone(host), seen = soCatchUp(snap, none, log, 200, 100); // packet from the time before the key
    for (let i = 0; i < 12; i++) soStep(host, [none, red], 1 / 120);
    expect(seen.p[1].x).toBeLessThan(snap.p[1].x); expect(Math.abs(seen.p[1].x - host.p[1].x)).toBeLessThan(1); expect(snap.p[1].x).toBe(160);
  });
});
describe("Zeit und Gleiten", () => {
  it("misst den Weg hin und zurück", () => {
    const a = new NetClock(), b = new NetClock(); let t = 1000;
    for (let i = 0; i < 40; i++, t += 33) { b.hear(a.stamp(t), 5000 + t + 40); a.hear(b.stamp(5000 + t + 50), t + 90); }
    expect(a.rtt).toBeGreaterThan(70); expect(a.rtt).toBeLessThan(90); expect(a.quiet(t + 2000)).toBeGreaterThan(1900);
  });
  it("kleine Fehler gleiten, große springen", () => {
    const g = new Glide(); g.fix({ x: 10, y: 0 }, { x: 0, y: 0 }); expect(g.x).toBe(10); g.tick(0.2); expect(g.x).toBeLessThan(1);
    g.fix({ x: 90, y: 0 }, { x: 0, y: 0 }); expect(g.x).toBe(0);
  });
});
