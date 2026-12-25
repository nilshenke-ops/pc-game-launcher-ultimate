import { cleanCfg } from "./net";
import { nextLead, teamsFor } from "../Online";
import { describe, expect, it } from "vitest";
import { TIMES } from "./data";
import { Game, emptyInput, rng } from "./game";
import type { Input, Seat } from "./game";
import { BotDirector } from "./bots";
import { NetGuest, NetHost, packInput, readInput } from "./net";
import type { GuestMsg, HostMsg } from "./net";

/** A match on a line with delay, jitter and loss. Reliable messages arrive late but always and in order. */
function line(opt: { mode?: "short" | "dm" | "team" | "ladder" | "match" | "rescue" | "storm"; map?: "siel" | "faehre" | "sturm"; warmup?: boolean; delay?: number; jitter?: number; loss?: number; seats?: number; seed?: number } = {}) {
  const { mode = "short", map = "siel", delay = 0.05, jitter = 0.02, loss = 0.1, seats = 3, seed = 5, warmup } = opt, r = rng(seed);
  const roster: Seat[] = Array.from({ length: seats }, (_, i) => ({ seat: i, name: `P${i}`, squad: (i % 2) as 0 | 1 }));
  const g = new Game({ mode, map, level: "normal", seed, roster, warmup }), bots = new BotDirector(g, "normal"); let now = 0, big = 0, firm = 0;
  const wire: { at: number; run: () => void }[] = [], guests = new Map<number, NetGuest>(), cut = new Set<number>(), last = new Map<string, number>();
  const put = (key: string, fast: boolean, run: () => void) => { if (fast && r() < loss) return; let at = now + delay + r() * jitter; if (!fast) { at = Math.max(at, last.get(key) ?? 0); last.set(key, at); } wire.push({ at, run }); };
  const toGuest = (s: number, text: string, fast: boolean) => { if (!cut.has(s)) put(`g${s}`, fast, () => {
    const m = JSON.parse(text) as HostMsg; if (m.k === "go") { guests.set(s, new NetGuest(m.cfg, m.id, s, (x) => toHost(s, x, true), (x) => toHost(s, x, false))); return; } guests.get(s)?.message(m, now + s * 100); }); };
  const toHost = (s: number, m: GuestMsg, fast: boolean) => { const text = JSON.stringify(m); if (!cut.has(s)) put(`h${s}`, fast, () => host.message(s, JSON.parse(text))); };
  const all = () => roster.map((x) => x.seat).filter((s) => s);
  const host: NetHost = new NetHost(g, bots, 0, (m) => { const t = JSON.stringify(m); big = Math.max(big, t.length); for (const s of all()) toGuest(s, t, true); }, (m, to) => { const t = JSON.stringify(m); firm = Math.max(firm, t.length); for (const s of to === undefined ? all() : [to]) toGuest(s, t, false); });
  const run = (sec: number, input: (s: number, n: NetGuest) => Input, each?: () => void) => { for (let i = 0; i < sec * 64; i++) {
    now += TIMES.tick; for (let k = 0; k < wire.length;) if (wire[k].at <= now) wire.splice(k, 1)[0].run(); else k++;
    host.before(); bots.update(); g.step(); host.after(); g.events.length = 0;
    for (const [s, n] of guests) if (!cut.has(s)) { n.tick(input(s, n), now + s * 100); n.g.events.length = 0; } each?.(); } };
  return { g, bots, host, guests, cut, run, size: () => [big, firm] };
}
const walk = (seed: number) => { const r = rng(seed), st = new Map<number, { i: Input; t: number }>(); return (s: number) => { let o = st.get(s); if (!o || o.t-- <= 0) { o = { t: 20 + r() * 60, i: { ...emptyInput(), fwd: r() < 0.8 ? 1 : -1, right: Math.round(r() * 2 - 1), yaw: r() * 6.28, jump: r() < 0.2, crouch: r() < 0.15, walk: r() < 0.2 } }; st.set(s, o); } return { ...o.i }; }; };

describe("nullpegel online", { timeout: 30000 }, () => {
  it("inputs survive the trip and rubbish is thrown away", () => {
    const i: Input = { ...emptyInput(), fwd: 1, right: -1, yaw: 1.2345, pitch: -0.5, jump: true, fire: true, slot: 4, nade: "blitz" };
    expect(readInput(packInput(7, i))).toEqual({ n: 7, i });
    for (const bad of [null, {}, [1, 2], [1, NaN, 0, 0, 0, 0, 0, 0], ["a", 1, 1, 1, 1, 1, 1, 1]]) expect(readInput(bad)).toBeNull();
    expect(readInput([1, 99, -99, 0, 9, 0, 77, 99])!.i).toMatchObject({ fwd: 1, right: -1, pitch: 1.5, slot: 6, nade: null });
  });
  it("own movement runs ahead without tearing, others are where the host has them", () => {
    const L = line({ mode: "dm", seats: 3 }), w = walk(3); let far = 0, sum = 0, n = 0, bad = 0;
    L.run(25, (s) => w(s), () => { for (const [s, q] of L.guests) { if (!q.me?.alive) continue; if (![q.me.x, q.me.y, q.me.z, q.off.x, q.g.time].every(Number.isFinite)) bad++; const o = Math.hypot(q.off.x, q.off.z); far = Math.max(far, o); sum += o; n++; expect(s).toBeGreaterThan(0); } });
    expect(bad).toBe(0); expect(n).toBeGreaterThan(1000); expect(sum / n).toBeLessThan(0.05); expect(far).toBeLessThan(2.6);
    const q = L.guests.get(1)!; let ok = 0, all = 0; for (const p of q.g.players) { const h = L.g.byId(p.id)!; if (p === q.me || !p.alive || !h.alive) continue; all++; if (Math.hypot(p.x - h.x, p.z - h.z) < 2.2) ok++; } expect(ok).toBe(all);
    expect(q.g.players).toHaveLength(10); expect(L.size()[0]).toBeLessThan(7000); expect(L.size()[1]).toBeLessThan(7900);
  });
  it("guests see the hostages where the host has them, also on somebody's shoulder", () => {
    const L = line({ mode: "rescue", map: "faehre", seats: 2, loss: 0.02 }), still = (_: number, n: NetGuest) => ({ ...emptyInput(), yaw: n.me?.yaw ?? 0 }); L.run(1, still); while (L.g.phase !== "live") L.run(0.2, still);
    const q = L.guests.get(1)!; let carried = 0, n = 0; for (let i = 0; i < 400 && carried < 20; i++) { L.run(0.25, still); if (q.g.captives.length !== 2) continue; n++; for (const [k, c] of L.g.captives.entries()) { const o = q.g.captives[k]; if (c.state === "carried" && o.state === "carried") { carried++; expect(o.carrier).toBe(c.carrier); expect(q.g.byId(c.carrier)!.carry).toBe(k); expect(Math.hypot(o.x - c.x, o.z - c.z)).toBeLessThan(1.5); const v = q.g.byId(c.carrier)!; expect(Math.hypot(o.x - v.x, o.z - v.z)).toBeLessThan(0.3); } } }
    expect(n).toBeGreaterThan(5); expect(carried).toBeGreaterThan(0);
  });
  it("guests see the same row of arenas, the same front and the same tower", () => {
    const L = line({ mode: "storm", map: "sturm", seats: 2, loss: 0.02 }), still = (_: number, n: NetGuest) => ({ ...emptyInput(), yaw: n.me?.yaw ?? 0 }); L.run(1.5, still); const q = L.guests.get(1)!; let own = 0, on = 0; expect(q.g.row).toEqual(L.g.row);
    for (let i = 0; i < 500 && L.g.round < 5; i++) { L.run(0.3, still); const a = L.g, b = q.g; if (a.phase !== "live" || a.time - a.roundStart < 7.5) continue; expect(b.front).toBe(a.front); expect(b.plot?.name).toBe(a.plot?.name); if (a.tower.owner >= 0 && b.tower.owner === a.tower.owner) own++; if (a.tower.by >= 0 && b.tower.by === a.tower.by) { on++; expect(Math.abs(b.tower.take - a.tower.take)).toBeLessThan(0.2); } }
    expect(L.g.round).toBeGreaterThan(2); expect(own + on).toBeGreaterThan(3);
  }, 60000);
  it("a guest who is out goes on as a bot, in the right place and with the right weapon", () => {
    const L = line({ seats: 2, loss: 0.02 }), still = (_: number, n: NetGuest) => ({ ...emptyInput(), yaw: n.me?.yaw ?? 0 }); L.run(1, still); while (L.g.phase !== "live") L.run(0.2, still);
    const q = L.guests.get(1)!, h = L.g.byId(q.me!.id)!, mate = L.g.players.find((p) => p.bot && p.squad === h.squad && p.alive)!; expect(q.g.canTake(q.me!)).toBeNull(); h.alive = false; h.hp = 0; h.deadAt = L.g.time; L.run(0.6, still); expect(q.me!.alive).toBe(false);
    mate.primary = L.g.newGun("brecher", mate); expect(q.g.canTake(q.me!, mate.id)?.id).toBe(mate.id); q.g.act(q.me!, "takeover", mate.id); L.run(1, still); expect(h.took).toBe(mate.id);
    if (h.alive) { expect(q.me!.alive).toBe(true); expect(Math.hypot(q.me!.x - h.x, q.me!.z - h.z)).toBeLessThan(1); expect(q.me!.primary?.id).toBe("brecher"); expect(q.g.byId(mate.id)!.alive).toBe(false); }
  });
  it("rounds, score, money and purchases reach the guest", () => {
    const L = line({ seats: 2 }), still = (_: number, n: NetGuest) => ({ ...emptyInput(), yaw: n.me?.yaw ?? 0 });
    L.run(1.5, still); const q = L.guests.get(1)!, me = q.me!; expect(me.name).toBe("P1"); expect(q.g.phase).toBe("buy"); expect(q.g.canBuy(me)).toBe(true); const money = me.money, h = L.g.byId(me.id)!;
    expect(q.g.buy(me, "vest")).toBe(true); L.run(0.6, still); expect(h.armor).toBe(100); expect(q.me!.armor).toBe(100); expect(q.me!.money).toBe(money - 650);
    q.g.sell(q.me!, "vest"); L.run(0.6, still); expect(h.armor).toBe(0); expect(q.me!.money).toBe(money);
    L.run(150, still); L.run(0.5, still); expect(q.g.round).toBe(L.g.round); expect(q.g.score).toEqual(L.g.score); expect(q.g.phase).toBe(L.g.phase); expect(L.g.score[0] + L.g.score[1]).toBeGreaterThan(0);
    for (const p of q.g.players) expect(p.stats.kills).toBe(L.g.byId(p.id)!.stats.kills);
  });
  it("a guest hits what it sees, although the target has moved on since", () => {
    const L = line({ seats: 2, delay: 0.09, loss: 0.05 }), g = L.g; L.bots.brains.clear();
    L.run(16, (_, n) => ({ ...emptyInput(), yaw: n.me?.yaw ?? 0 })); expect(g.phase).toBe("live");
    const q = L.guests.get(1)!, me = g.byId(q.me!.id)!, foe = g.players.find((p) => g.enemies(me, p))!; for (const p of g.players) if (p !== me && p !== foe) { p.x = 2 + p.id; p.z = 2; }
    // both on open ground, the target runs from side to side in front of the guest
    let spot = { x: 0, z: 0, y: 0 }; const W = g.world; outer: for (let z = 10; z < W.d - 3; z++) for (let x = 5; x < W.w - 5; x++) { const y = W.top(x + 0.5, z + 0.5); if (y > 1 || y < -0.5) continue; let ok = true; for (let a = -5; a <= 5 && ok; a++) for (let b = 0; b <= 7 && ok; b++) if (Math.abs(W.top(x + a + 0.5, z - b + 0.5) - y) > 0.05) ok = false; if (ok) { spot = { x: x + 0.5, z: z + 0.5, y }; break outer; } }
    expect(spot.x).toBeGreaterThan(0); me.x = spot.x; me.z = spot.z; me.y = spot.y; foe.x = spot.x; foe.z = spot.z - 6; foe.y = spot.y; foe.hp = 1e6;
    let t = 0, hits = 0, shots = 0, hp = foe.hp;
    L.run(8, (_, n) => { t++; const f = n.g.byId(foe.id)!, m = n.me!; if (me.secondary!.ammo < 12) shots++; m.secondary!.ammo = 12; me.secondary!.ammo = 12; return { ...emptyInput(), yaw: Math.atan2(-(f.x - m.x), -(f.z - m.z)), pitch: Math.atan2(f.y + 1.1 - m.eye, Math.hypot(f.x - m.x, f.z - m.z)), slot: 2, fire: t > 100 && t % 40 < 3 }; },
      () => { foe.input = { ...emptyInput(), yaw: Math.PI, right: Math.floor(g.time * 0.9) % 2 ? 1 : -1 }; if (foe.hp < hp) { hits++; hp = foe.hp; } });
    expect(shots).toBeGreaterThan(6); expect(hits / shots).toBeGreaterThan(0.6);
  });
  it("a bot takes over when somebody leaves and hands back", () => {
    const L = line({ seats: 3 }), w = walk(9); L.run(2, (s) => w(s)); const p = L.g.players.find((x) => x.seat === 1)!; expect(p.bot).toBe(false);
    L.cut.add(1); L.host.drop(1); L.run(2, (s) => w(s)); expect(p.bot).toBe(true); expect(L.guests.get(2)!.g.byId(p.id)!.bot).toBe(true);
    L.cut.delete(1); expect(L.host.add({ seat: 1, name: "Neu", squad: 1 })).toBe(true); L.run(1.5, (s) => w(s)); expect(p.bot).toBe(false); expect(L.guests.get(1)!.me!.id).toBe(p.id); expect(L.guests.get(1)!.me!.name).toBe("Neu");
  });
  it("weapon ladder and pointing work for a guest", () => {
    const L = line({ mode: "ladder", seats: 2 }), n = () => L.guests.get(1)!; L.run(2, () => emptyInput()); const p = L.g.players.find((x) => x.seat === 1)!; expect(n().me!.primary?.id).toBe("stint"); expect(n().g.dmLimit).toBe(L.g.dmLimit); expect(n().g.canBuy(n().me!)).toBe(false);
    p.rung = 9; p.hp = 0.1; p.primary = p.secondary = null; p.slot = 3; L.run(1.5, () => emptyInput()); expect(n().me!.primary).toBe(null); expect(n().g.stage(n().me!)).toBe(9);
    const T = line({ mode: "team", seats: 3 }); T.run(2, () => emptyInput()); const g = T.guests.get(1)!, real = T.g.ping.bind(T.g); let got = 0; T.g.ping = (...x) => { const ok = real(...x); if (ok) got++; return ok; };
    expect(g.g.ping(g.me!, 20, 1, 30)).toBe(true); expect(g.g.ping(g.me!, 20, 1, 30)).toBe(false); T.run(0.5, () => emptyInput()); expect(got).toBe(1);
  });
  it("ready, time-out and votes travel, nonsense in a start message does not", () => {
    const L = line({ mode: "match", seats: 3, warmup: true }), n = () => L.guests.get(1)!, two = () => L.guests.get(2)!; L.run(2, () => emptyInput()); expect(n().g.warm).toBe(true); n().g.act(n().me!, "ready"); two().g.act(two().me!, "ready"); L.run(0.5, () => emptyInput()); expect(L.g.players.filter((p) => p.ready).length).toBe(2); L.g.act(L.g.players.find((p) => p.seat === 0)!, "ready"); L.run(4, () => emptyInput());
    expect(L.g.warm).toBe(false); expect(n().g.warm).toBe(false); const me = n().me!, squad = me.squad; n().g.act(me, "timeout"); L.run(0.6, () => emptyInput()); expect(L.g.timeouts[squad]).toBe(2); expect(n().g.pauseEnd).toBeGreaterThan(n().g.time);
    n().g.act(me, "giveUp"); L.run(0.6, () => emptyInput()); const people = L.g.players.filter((p) => !p.bot && p.squad === squad).length; if (people > 1) { expect(n().g.vote?.kind).toBe("giveUp"); expect(L.g.phase).not.toBe("over"); } else expect(L.g.phase).toBe("over");
    expect(cleanCfg({ mode: "toString", map: "siel", level: "normal" })).toBe(null); expect(cleanCfg({ mode: "custom", map: "siel", level: "normal", rules: { def: 99, round: -4, evil: 1 } })?.rules).toMatchObject({ def: 5 });
  });
  it("the host leaves: the next device runs the same match on, the others notice nothing but a bot", () => {
    const L = line({ seats: 3 }), w = walk(4); L.run(22, (s) => w(s)); const a = L.guests.get(1)!, b = L.guests.get(2)!, round = a.g.round, money = a.g.players.map((p) => p.money), hostId = L.g.players.find((p) => p.seat === 0)!.id, bId = b.me!.id, mine = a.me!;
    const g = a.promote(), bots = new BotDirector(g, "normal"); let now = 1000; const out: string[] = [];
    const h: NetHost = new NetHost(g, bots, 1, (m) => out.push(JSON.stringify(m)), (m, to) => { if (to === undefined || to === 2) out.push(JSON.stringify(m)); }, [1, 2]); bots.adopt();
    expect(g.byId(hostId)!.bot).toBe(true); expect(bots.brains.has(hostId)).toBe(true); expect(h.seats()).toEqual([2]); expect(g.round).toBe(round); expect(g.players.map((p) => p.money)).toEqual(money);
    (b as unknown as { fast: (m: GuestMsg) => void }).fast = (m) => h.message(2, m);
    const x0 = g.time; for (let i = 0; i < 64 * 40; i++) { now += TIMES.tick; h.before(); mine.input = w(1); bots.update(); g.step(); h.after(); g.events.length = 0; for (const t of out.splice(0)) { const m = JSON.parse(t) as HostMsg; if (m.k !== "go") b.message(m, now); } b.tick(w(2), now); b.g.events.length = 0; }
    expect(g.time).toBeGreaterThan(x0 + 39); expect(b.me!.id).toBe(bId); expect(Math.abs(b.g.time - g.time)).toBeLessThan(0.3); expect(b.g.round).toBe(g.round); expect(b.g.score).toEqual(g.score); expect(b.g.byId(hostId)!.bot).toBe(true);
    if (b.me!.alive) expect(Math.hypot(b.me!.x - g.byId(bId)!.x, b.me!.z - g.byId(bId)!.z)).toBeLessThan(0.4);
    expect(g.buy).toBe(Game.prototype.buy); expect(h.add({ seat: 0, name: "Zurück", squad: 0 })).toBe(true); expect(g.byId(hostId)!.name).toBe("Zurück"); // comes back to the old place
    for (let i = 0; i < 64 * 360 && g.round < round + 2; i++) { h.before(); bots.update(); g.step(); h.after(); g.events.length = 0; } expect(g.round).toBeGreaterThanOrEqual(round + 2);
  });
  it("somebody who only watches sees all ten and changes nothing", () => {
    const L = line({ seats: 2, seed: 9 }), w = walk(3); L.run(1, w); L.host.drop(1); L.host.watch(1); L.run(20, w); const n = L.guests.get(1)!; expect(n.me).toBe(null); expect(n.g.players.length).toBe(10); expect(L.host.seats()).toEqual([]);
    expect(L.g.players.filter((p) => p.seat >= 0).length).toBe(1); for (const p of L.g.players) { const q = n.g.byId(p.id)!; expect(q.alive).toBe(p.alive); if (p.alive) { expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeLessThan(2.5); expect(q.name).toBe(p.name); expect(q.money).toBe(p.money); } }
    const m = L.g.players[3].money; L.host.message(1, { k: "buy", item: "vest" } as GuestMsg); expect(L.g.players[3].money).toBe(m);
  });
  it("people who watch keep their place, never more than two, and never lead while somebody plays", () => {
    expect(teamsFor([0, 1, 2, 3], { 1: 2, 2: 2, 3: 2 }, 0)).toEqual({ 0: 0, 1: 2, 2: 2, 3: 1 }); expect(teamsFor([1, 2], { 1: 2, 2: 2 }, 1)[1]).not.toBe(2);
    const P = (l: number[]) => l.map((seat) => ({ seat, name: "", j: 0 })); expect(nextLead(P([1, 2, 3]), { 1: 2, 2: 0, 3: 1 })).toBe(2); expect(nextLead(P([1, 3]), { 1: 2, 3: 2 })).toBe(1); expect(nextLead([], {})).toBe(99);
  });
  it("a guest whose line is dead stands still instead of running on", () => { const L = line({ seats: 2 }); L.run(17, () => ({ ...emptyInput(), fwd: 1 })); L.cut.add(1); L.run(1.5, () => emptyInput()); const p = L.g.players.find((x) => x.seat === 1)!; expect(p.alive ? p.speed() : 0).toBeLessThan(0.01); });
});
