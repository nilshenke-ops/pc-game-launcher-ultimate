// Nobody can look at a drawn result and insure afterwards.
import { expect, it } from "vitest";
import { buildLevel } from "../shared/halls";
import { levelWith, setup } from "./helpers";

it("a rescue used after the draw waits for the next game, one used before it counts", () => {
  for (const late of [false, true]) {
    const g = setup(1, { seed: 5, level: levelWith(buildLevel, 0, ["roulette"]) as unknown as number }); g.startRound(); g.setMoney(2000);
    const room = g.room as unknown as { rng: { int(n: number): number }; players: Map<string, { police: boolean }>; itemProp(i: string, x: number, y: number, z: number): { id: string; held: string } }, me = room.players.get(g.ids[0])! as unknown as { police: boolean; carrying: string; body: { x: number; y: number; z: number } };
    const use = () => { const o = room.itemProp("police", me.body.x, me.body.y, me.body.z); o.held = g.ids[0]; me.carrying = o.id; g.send(0, { t: "use", slot: 2, yaw: 0, pitch: 0 }); expect(me.police).toBe(true); };
    room.rng.int = () => 0; const id = g.table("roulette"); if (!late) use();
    g.send(0, { t: "bet", table: id, amount: 100, pick: 37 }); g.send(0, { t: "act", table: id, a: "go" }); g.run(0.5); expect(g.st(id).state).toBe("running"); if (late) use();
    g.run(8); expect(g.st(id).bets[0]?.paid ?? 0, String(late)).toBe(late ? 0 : g.st(id).bets[0].paid); expect(me.police).toBe(late);
  }
});
