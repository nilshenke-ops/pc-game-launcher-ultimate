import { firstWay, HALL_STAKES, VIP, wayLimit } from "../shared/ways";
import { describe, expect, it } from "vitest";
import { RISK, RULES, firstBill, nice, plainBill, tableLimit, wageNow } from "../shared/balance";
import { setup } from "./helpers";
import { measure, STYLES } from "./trip";

describe("how much is at stake", () => {
  it("normal is what it always was, and old trips are normal", () => {
    const g = setup(2); g.toHarbour(); expect(g.room.state.rules.risk).toBe(0); expect(g.room.state.bill).toBe(firstBill(2));
    const old = setup(2); old.send(0, { t: "rules", ...RULES, risk: undefined }); old.toHarbour(); expect(old.room.state.rules.risk ?? 0).toBe(0);
  });
  for (const risk of [1, 2]) it(`level ${risk}: higher bill and higher stakes, same pay for the jobs, same chances`, () => {
    const g = setup(2); g.toHarbour({ risk }); g.sail();
    const s = g.room.state, id = g.table("helm") ?? s.tables[0].id, t = g.st(id);
    expect(s.bill).toBe(nice(firstBill(2) * RISK[risk].bill));
    expect(t.limit).toBe(nice(RISK[risk].limit * HALL_STAKES[t.hall ?? 0].limit * (t.vip ? VIP.limit : 1) * wayLimit(t.game, firstWay(t.game, t.hall ?? 0)) * tableLimit(plainBill(s.bill, s.rules), t.game, 1, 2)));
    const normal = setup(2); normal.toHarbour(); normal.sail();
    expect(wageNow(s)).toBe(wageNow(normal.room.state));
  });
  for (const risk of [1, 2]) it(`level ${risk} can be done over all twelve rounds, but less often`, () => {
    for (const players of [1, 3, 6]) {
      const wins = measure(STYLES.planned, players, 1, 500, 1, risk).wins, easy = measure(STYLES.planned, players, 1, 500, 1, 0).wins;
      console.log(`risk ${risk}, ${players} people: ${(wins * 100).toFixed(1)} % (normal ${(easy * 100).toFixed(1)} %)`);
      expect(wins, `${players}`).toBeGreaterThan(risk === 1 ? 0.3 : 0.15);
      expect(wins, `${players}`).toBeLessThan(easy);
    }
  }, 110_000);
});
