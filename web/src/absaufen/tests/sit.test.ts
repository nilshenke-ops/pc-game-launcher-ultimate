// Sitting down, drinking up, and who wears the captain's hat when the line breaks.
import { expect, it } from "vitest";
import { newBody, type Body } from "../shared/movement";
import { placesOn } from "../shared/guests";
import type { Decor } from "../shared/level";
import type { Prop } from "../server/base";
import { setup } from "./helpers";

type Inner = { players: Map<string, { body: Body; emote: string; carrying: string }>; level: { decor: Decor[] }; props: Prop[] };
const round = (n: number) => { const g = setup(n); g.startRound({}); return { g, r: g.room as unknown as Inner }; };
it("a chair takes one person, who gets up by walking", () => {
  const { g, r } = round(2), i = r.level.decor.findIndex((d) => ["x_cork", "deck_chair", "armchair"].includes(d.model)), d = r.level.decor[i], at = placesOn(d)[0];
  for (const id of g.ids) Object.assign(r.players.get(id)!.body, newBody(d.x + Math.sin(d.rot) * 1.2, d.y, d.z + Math.cos(d.rot) * 1.2));
  g.send(0, { t: "interact", target: `sit:${i}` }); g.run(0.5);
  const me = r.players.get(g.ids[0])!; expect(me.emote).toBe("sit"); expect(Math.hypot(me.body.x - at.x, me.body.z - at.z)).toBeLessThan(0.1); expect(me.body.y).toBeCloseTo(at.y, 1);
  g.send(1, { t: "interact", target: `sit:${i}` }); g.run(0.2); expect(r.players.get(g.ids[1])!.emote).not.toBe("sit");
});
it("the lemonade on the tables can be drunk up", () => {
  const { g, r } = round(1), o = r.props.find((p) => p.kind === "glass")!, me = r.players.get(g.ids[0])!;
  Object.assign(me.body, newBody(o.x, o.y - 0.3, o.z)); g.send(0, { t: "interact", target: `prop:${o.id}` }); expect(me.carrying).toBe(o.id);
  for (let i = 0; i < 3; i++) { g.send(0, { t: "consume" }); g.run(0.8); }
  expect(o.kind).toBe("glass_0"); g.run(1); expect(me.carrying).toBe(""); expect(r.props.some((p) => p.id === o.id), "the empty glass stays").toBe(true);
});
it("whoever stays under water runs out of breath; if everybody does, the round ends, and the next day all are back", () => {
  const { g } = round(2), room = g.room as unknown as { water: () => number }, dry = room.water, deep = () => 3 + Math.max(...[...(g.room as unknown as Inner).players.values()].map((p) => p.body.y));
  room.water = deep; g.run(6); expect(g.room.state.players[0].air).toBeLessThan(0.7); expect(g.room.state.players[0].out).toBeUndefined();
  room.water = dry; g.run(3); expect(g.room.state.players[0].air).toBeUndefined();
  room.water = deep; let out = 0;
  for (let i = 0; i < 40 && g.room.state.phase === "round"; i++) { g.send(0, { t: "hb", at: i }); g.send(1, { t: "hb", at: i }); g.send(0, { t: "getup" }); g.run(0.5); out = Math.max(out, g.room.state.players.filter((p) => p.out).length); }
  expect(g.notes(0)).toContain("note.drowned"); expect(g.notes(0)).toContain("note.allDrowned"); expect(out).toBeGreaterThan(0);
  expect(g.room.state.phase).toBe("payday"); expect(g.room.state.players.some((p) => p.out)).toBe(false);
});
it("when the captain's line breaks the next one is captain, stays it, and may send the other off", () => {
  const { g } = round(2), host = () => g.room.state.players.find((p) => p.host)!.id; expect(host()).toBe(g.ids[0]);
  g.room.leave(g.conns[0]); expect(host()).toBe(g.ids[1]); expect(g.notes(1)).toContain("note.captain");
  const token = (g.room as unknown as { players: Map<string, { token: string }> }).players.get(g.ids[0])!.token;
  expect(g.room.join("again", "x", token)).toBe(g.ids[0]); expect(host()).toBe(g.ids[1]);
  g.room.leave("again"); g.send(1, { t: "kick", pid: g.ids[0] }); expect(g.room.state.players).toHaveLength(1);
});
