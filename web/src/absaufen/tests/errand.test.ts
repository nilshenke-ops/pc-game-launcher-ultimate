// The harbour jobs: a choice every day, one of them with one try, none of yesterday's.
import { describe, expect, it } from "vitest";
import { ERRAND } from "../shared/balance";
import { ERRAND_IDS, ERRANDS, PARCEL, type Errand, type ErrandId } from "../shared/errands";
import { HARBOUR } from "../shared/level";
import { LANGUAGES, loadTexts } from "../client/i18n";
import { newBody, type Body } from "../shared/movement";
import type { Prop } from "../server/base";
import { setup } from "./helpers";

type Inner = { props: Prop[]; newErrands(): void; toHarbour(round: number): void; players: Map<string, { body: Body }> };
const start = () => { const g = setup(2); g.toHarbour({}); return { g, r: g.room as unknown as Inner }; };
const errand = (g: ReturnType<typeof setup>) => g.room.state.errand!;
/** forces a particular job, as if today's draw had been this one */
const give = (g: ReturnType<typeof setup>, id: ErrandId) => { errand(g).options = [id, ...errand(g).options.filter((o) => o !== id)].slice(0, ERRAND.options); };
const take = (g: ReturnType<typeof setup>, i = 0, id = errand(g).options[0]) => g.send(i, { t: "errand", id });

describe("harbour job", () => {
  it("offers a few different ones every day, none of them from the day before", () => {
    const { g, r } = start(); let before = errand(g).options; const seen = new Set(before);
    for (let i = 0; i < 60; i++) {
      r.newErrands(); const today = errand(g).options;
      expect(new Set(today).size).toBe(ERRAND.options); expect(today.filter((id) => before.includes(id))).toEqual([]);
      today.forEach((id) => seen.add(id)); before = today;
    }
    expect(seen.size).toBe(ERRAND_IDS.length);
  });
  it("lets the crew do only one of them, and only one on offer", () => {
    const { g } = start(), [first, second] = errand(g).options;
    take(g, 0, ERRAND_IDS.find((id) => !errand(g).options.includes(id))!); expect(errand(g).state).toBe("open");
    take(g, 0, first); take(g, 1, second); expect(errand(g)).toMatchObject({ state: "run", id: first });
    g.run(ERRAND.seconds + 1); take(g, 1, second); expect(errand(g)).toMatchObject({ state: "failed", id: first });
  });
  it("pays marks when the parcel arrives, and only once", () => {
    const { g, r } = start(); give(g, "to_lighthouse");
    const before = g.room.state.marks, x = ERRANDS.to_lighthouse as Extract<Errand, { kind: "carry" }>;
    take(g); expect(errand(g).state).toBe("run");
    const parcel = r.props.find((o) => o.id === PARCEL)!; expect(parcel).toBeTruthy();
    Object.assign(parcel, { x: x.to.x, z: x.to.z, y: 0.3, vx: 0, vz: 0 }); g.run(0.2);
    expect(errand(g).state).toBe("done"); expect(g.room.state.marks).toBe(before + errand(g).reward);
    expect(r.props.some((o) => o.id === PARCEL)).toBe(false);
    take(g, 1); expect(errand(g).state).toBe("done");
  });
  it("is lost when the time is up, with no second try", () => {
    const { g } = start(); give(g, "to_jetty"); const before = g.room.state.marks;
    take(g); g.run(ERRAND.seconds + 1);
    expect(errand(g).state).toBe("failed"); take(g); expect(errand(g).state).toBe("failed"); expect(g.room.state.marks).toBe(before);
  });
  it("wants the places of a tour in order: a wrong one spoils it", () => {
    for (const [order, state] of [[[0, 1, 3], "done"], [[0, 3], "failed"]] as const) {
      const { g } = start(); give(g, "tour_stamp"); take(g);
      for (const n of order) { const at = HARBOUR.touch[n]; Object.assign((g.room as unknown as Inner).players.get(g.ids[0])!.body, newBody(at.x, 0, at.z + 0.6)); g.send(0, { t: "interact", target: `touch:${n}` }); g.run(0.2); }
      expect(errand(g).state).toBe(state);
    }
  });
  it("comes anew with the next day", () => {
    const { g, r } = start(); take(g); g.run(ERRAND.seconds + 1); const old = errand(g).options;
    r.toHarbour(2); expect(errand(g).state).toBe("open"); expect(errand(g).id).toBeUndefined(); expect(errand(g).options.filter((id) => old.includes(id))).toEqual([]);
  });
  it("has a sentence for every job in every language", async () => {
    for (const l of LANGUAGES) { const t = await loadTexts(l[0]); for (const id of ERRAND_IDS) expect(t.errand.task[id].length).toBeGreaterThan(5); }
  });
});
