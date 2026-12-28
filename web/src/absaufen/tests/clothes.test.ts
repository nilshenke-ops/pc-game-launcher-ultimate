import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CLOTH_KINDS, CLOTHES, DUETS, EMOTES, EMOTE_TIME, GAME_IDS, GUEST_HAT, PLAYER, rarity, STOLEN } from "../shared/balance";
import { FLAG, lookOf } from "../shared/protocol";
import { owns, randomLook, wearable } from "../client/settings";
import { de } from "../client/i18n/de";
import { en } from "../client/i18n/en";
import { FEATS } from "../shared/quests";
import { REWARDS } from "../shared/rewards";
import { withReward } from "../client/settings";
import { setup } from "./helpers";

describe("clothes", () => {
  it("has the promised number of pieces, prices of 3 to 25 marks and a name for each in both languages", () => {
    const n = Object.fromEntries(CLOTH_KINDS.map((k) => [k, CLOTHES[k].length]));
    expect(n.top - 1).toBeGreaterThanOrEqual(24); expect(n.face - 1).toBeGreaterThanOrEqual(16); expect(n.wear - 1).toBeGreaterThanOrEqual(16); expect(n.gear - 1).toBeGreaterThanOrEqual(12);
    expect(n.pattern).toBeGreaterThanOrEqual(12); expect(n.color).toBeGreaterThanOrEqual(12); expect(n.back).toBeGreaterThanOrEqual(12);
    for (const k of CLOTH_KINDS) {
      expect(de.clothes[k].length).toBe(n[k]); expect(en.clothes[k].length).toBe(n[k]); expect(new Set(CLOTHES[k].map(([id]) => id)).size).toBe(n[k]); expect(CLOTHES[k][0][1]).toBe(0);
      for (const [id, price] of CLOTHES[k]) if (price && price !== STOLEN) { expect(price, id).toBeGreaterThanOrEqual(3); expect(price, id).toBeLessThanOrEqual(25); expect(rarity(price)).toBeGreaterThan(0); }
    }
  });
  it("has a model for every piece", () => {
    const names = (f: string) => { const b = readFileSync(`absaufen-assets/models/${f}.glb`); return (JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()) as { nodes: { name: string; extras?: { name?: string } }[] }).nodes.map((x) => x.extras?.name ?? x.name); };
    const have = new Set([...names("character"), ...names("clothes")]), want: string[] = [];
    CLOTHES.top.forEach((_, i) => i && i <= GUEST_HAT && want.push(i === 1 ? "hat" : `top_${i}`)); for (const k of ["face", "wear", "trinket"] as const) CLOTHES[k].forEach((_, i) => i && want.push(`${k}_${i}`));
    CLOTHES.helmet.forEach((_, i) => want.push(`helmet_${i}`)); CLOTHES.back.forEach((_, i) => want.push(`back_${i}`)); CLOTHES.gear.forEach((_, i) => i && want.push(`glove_${i}L`, `glove_${i}R`, `boot_${i}L`, `boot_${i}R`));
    expect(want.filter((w) => !have.has(w))).toEqual([]);
  });
  it("sells for marks in the harbour only and takes them exactly once", () => {
    const g = setup(1); g.room.state.marks = 40; g.send(0, { t: "wardrobe", kind: "top", i: 22 }); expect(g.room.state.marks).toBe(40); // lobby
    g.toHarbour(); g.room.state.marks = 30; g.send(0, { t: "wardrobe", kind: "top", i: 22 });
    expect(g.room.state.marks).toBe(8); expect(g.room.state.players[0].top).toBe(22); expect(g.inbox.get("c0")!.some((m) => m.t === "unlock" && m.kind === "top" && m.i === 22)).toBe(true);
    g.send(0, { t: "wardrobe", kind: "gear", i: 12 }); expect(g.room.state.marks).toBe(8); expect(g.room.state.players[0].gear).toBe(0); expect(g.notes(0)).toContain("err.marks");
    g.send(0, { t: "wardrobe", kind: "top", i: 1 }); g.send(0, { t: "wardrobe", kind: "top", i: 99 }); g.send(0, { t: "wardrobe", kind: "hat", i: 3 }); expect(g.room.state.marks).toBe(8); expect(g.room.state.players[0].top).toBe(22);
  });
  it("accepts complete looks and nothing outside the lists", () => {
    const g = setup(1), l = { ...lookOf({}), color: 11, face: 16, gear: 12, back: 11, pattern: 11 };
    g.send(0, { t: "look", ...l }); expect(lookOf(g.room.state.players[0])).toEqual(l);
    g.send(0, { t: "look", ...l, face: 17 }); g.send(0, { t: "look", ...l, color: -1 }); g.send(0, { t: "look", ...l, wear: 1.5 }); expect(lookOf(g.room.state.players[0])).toEqual(l);
    expect(lookOf({ top: 999, color: Number.NaN, back: -3 })).toEqual({ ...lookOf({}), top: CLOTHES.top.length - 1 });
  });
  it("only picks what you own for chance and saved looks", () => {
    const s = { clothes: ["top:22", "face:3"] };
    expect(owns(s, "top", 22)).toBe(true); expect(owns(s, "top", 21)).toBe(false); expect(owns(s, "top", 0)).toBe(true);
    for (let i = 0; i < 500; i++) { const l = randomLook(s); for (const k of CLOTH_KINDS) expect(owns(s, k, l[k]), `${k}:${l[k]}`).toBe(true); }
    expect(wearable({ top: 22, face: 4, color: 2 }, s)).toEqual({ ...lookOf({}), top: 22, color: 2 });
  });
  it("has one fixed reward for every feat, each a different piece, and one feat for every table", () => {
    expect(Object.keys(REWARDS).sort()).toEqual([...FEATS].sort()); expect(new Set(Object.values(REWARDS).map((r) => r.join(":"))).size).toBe(FEATS.length);
    for (const [k, i] of Object.values(REWARDS)) expect(CLOTHES[k][i][1]).toBeGreaterThan(0);
    for (const g of GAME_IDS) expect(FEATS).toContain(`game:${g}`);
    const [k, i] = REWARDS.saved; expect(withReward("saved", { clothes: [] })).toEqual({ clothes: [`${k}:${i}`] }); expect(withReward("saved", { clothes: [`${k}:${i}`] })).toEqual({});
  });
  it("gives the feat of a table after five wins there, once", () => {
    const g = setup(1, { level: 1 }); g.startRound(); g.setMoney(1e6); const room = g.room as unknown as { tables: { s: { id: string; game: string; startedAt: number } }[]; settle(t: unknown, b: object, f: number, tags: string[]): void };
    const t = room.tables[0].s, feats = () => g.inbox.get("c0")!.filter((m) => m.t === "feat" && m.id === `game:${t.game}`).length;
    for (let i = 0; i < 4; i++) room.settle(t, { pid: g.ids[0], amount: 10, pick: 0 }, 2, []); expect(feats()).toBe(0);
    for (let i = 0; i < 4; i++) room.settle(t, { pid: g.ids[0], amount: 10, pick: 0 }, 2, []); expect(feats()).toBe(1);
  });
  it("cannot sell the hats of the guests", () => {
    const g = setup(1); g.toHarbour(); g.room.state.marks = 90; g.send(0, { t: "wardrobe", kind: "top", i: GUEST_HAT + 2 }); expect(g.room.state.marks).toBe(90); expect(g.room.state.players[0].top).not.toBe(GUEST_HAT + 2);
    expect(CLOTHES.top.length).toBe(GUEST_HAT + 7);
  });
  it("gives new people a free look", () => {
    const g = setup(6); for (const p of g.room.state.players) for (const k of CLOTH_KINDS) expect(CLOTHES[k][p[k]][1]).toBe(0);
    expect(new Set(g.room.state.players.map((p) => p.color)).size).toBe(6);
  });
});

describe("gestures", () => {
  const pose = (g: ReturnType<typeof setup>, i: number) => [...(g.room as unknown as { players: Map<string, { emote: string; body: { x: number; y: number; z: number }; ragdollUntil: number }> }).players.values()][i];
  const near = (g: ReturnType<typeof setup>, d: number) => { pose(g, 0).body.x = 0; pose(g, 1).body.x = d; for (const i of [0, 1]) { pose(g, i).body.z = 2; pose(g, i).body.y = 0; } };
  const duets = (g: ReturnType<typeof setup>) => g.inbox.get("c0")!.filter((m) => m.t === "fx" && m.fx.startsWith("duet_"));
  it("has twenty with names, all accepted, and each ends by itself", () => {
    expect(EMOTES.length).toBe(20); expect(new Set(EMOTES).size).toBe(20);
    const g = setup(1); g.toHarbour(); g.run(0.5);
    for (const e of EMOTES) { expect(de.emotes[e]).toBeTruthy(); expect(en.emotes[e]).toBeTruthy(); g.send(0, { t: "emote", emote: e }); expect(pose(g, 0).emote).toBe(e); if (e !== "sit") { g.run(EMOTE_TIME.wait + 0.2); expect(pose(g, 0).emote).toBe(""); } g.run(1); }
  });
  it.each([...DUETS])("%s needs two people close together", (kind) => {
    const g = setup(3); g.toHarbour(); g.run(0.5);
    near(g, 6); g.send(0, { t: "emote", emote: kind }); g.run(0.2); near(g, 6); g.send(1, { t: "emote", emote: kind }); expect(duets(g)).toHaveLength(0);
    g.run(EMOTE_TIME.wait + 0.5); near(g, 1.5); g.send(0, { t: "emote", emote: kind }); expect(duets(g)).toHaveLength(0);
    g.run(1); near(g, 1.5); g.send(1, { t: "emote", emote: kind === "hug" ? "rps" : "hug" }); expect(duets(g)).toHaveLength(0);
    g.run(1); near(g, 1.5); g.send(1, { t: "emote", emote: kind }); expect(duets(g)).toHaveLength(1);
    const m = duets(g)[0] as { pid: string; to: string; pair?: number[] }; expect([m.pid, m.to].sort()).toEqual([g.ids[0], g.ids[1]].sort()); expect(!!m.pair).toBe(kind === "rps");
    g.run(1); near(g, 1.5); g.send(1, { t: "emote", emote: kind }); expect(duets(g)).toHaveLength(1); // busy
    g.run(EMOTE_TIME.both); expect(pose(g, 0).emote).toBe("");
  });
  it("draws rock, paper and scissors fairly on the server", () => {
    const n = [0, 0, 0], g = setup(2); g.toHarbour(); g.run(0.5);
    for (let k = 0; k < 300; k++) { g.run(EMOTE_TIME.both + 0.3); near(g, 1.2); g.send(0, { t: "emote", emote: "rps" }); g.send(1, { t: "emote", emote: "rps" }); }
    for (const m of duets(g)) for (const x of (m as { pair: number[] }).pair) n[x]++;
    expect(duets(g).length).toBe(300); for (const x of n) expect(Math.abs(x / 600 - 1 / 3)).toBeLessThan(0.07);
  });
  it("lets you get up by key, but not at once, and in any case by itself", () => {
    const g = setup(1); g.toHarbour(); g.run(0.5);
    const knock = () => (g.room as unknown as { knock: (p: unknown, x: number, y: number, z: number, t: boolean) => void }).knock(pose(g, 0), 0, 1, 0, true), down = () => pose(g, 0).ragdollUntil > (g.room as unknown as { now: number }).now;
    knock(); g.run(0.3); g.send(0, { t: "getup" }); expect(down()).toBe(true); g.run(PLAYER.ragdollMin); g.send(0, { t: "getup" }); expect(down()).toBe(false);
    g.run(PLAYER.safe + 0.1); knock(); g.run(PLAYER.ragdoll - 0.3); expect(down()).toBe(true); g.run(0.5); expect(down()).toBe(false); expect(FLAG.ragdoll).toBeGreaterThan(0);
  });
});
