// Several people in one world: same simulation everywhere, the host decides, everybody has their own rucksack.
import { between } from "../render/mates";
import { describe, expect, it } from "vitest";
import { Guest, Host, type CoopEvents } from "../net/coop";
import { Glue, pack, pieces, publicId, unpack, type Link, type RoomPeer } from "../net/line";
import { decode, encode } from "../save/codec";
import { mark, Table } from "../sim/crew";
import { count } from "../sim/inventory";
import type { Cmd, Res } from "../sim/commands";
import type { Sim } from "../sim/sim";
import { exec } from "../sim/commands";
import { RECIPE } from "../data/recipes";
import { line, plain, plug, put, rich, run, world } from "./kit";

const tick = () => new Promise((r) => setTimeout(r, 4));
/** a room in memory: seats, forwarding, and a line that can be cut */
class Hall {
  seats = new Map<number, { msg: (d: unknown, from: number) => void; peers: (l: RoomPeer[]) => void }>(); bytes = 0; log: string[] = [];
  list() { return [...this.seats.keys()].sort().map((seat) => ({ seat, name: `P${seat}` })); }
  add(seat: number, on: { msg: (d: unknown, from: number) => void; peers: (l: RoomPeer[]) => void }): Link { this.seats.set(seat, on); this.tell(); const send = (d: unknown, to?: number) => { if (this.seats.get(seat) !== on) return; const s = JSON.stringify(d); this.bytes += s.length; for (const [n, o] of [...this.seats]) if (n !== seat && (to === undefined || to === n)) o.msg(JSON.parse(s), seat); }; return { send, bulk: (d, to) => send(d, to), close: () => this.drop(seat) }; }
  drop(seat: number) { this.seats.delete(seat); this.tell(); }
  tell() { for (const o of [...this.seats.values()]) o.peers(this.list()); }
}
const events = (log: string[]): CoopEvents => ({ say: (k, _t, ...a) => log.push([k, ...a].join(" ")), world: (_s, first) => log.push(first ? "world" : "fixed"), over: (w) => log.push(`over ${w}`), people: () => 0, ping: (n) => log.push(`ping ${n}`), drain: () => 0, thrown: () => log.push("thrown") });
function party(sim: Sim = rich(world())) {
  const hall = new Hall(), hl: string[] = [], host = new Host(sim, "Anna", 0, "1", events(hl)); host.seat = 0; host.link = hall.add(0, { msg: (d, f) => host.message(d, f), peers: (l) => host.peers(l) });
  const join = async (seat: number, key = `secret-secret-${seat}`, app = "1") => { const log: string[] = [], g = new Guest(plain(), key, `Gast ${seat}`, 1, app, events(log)); g.seat = seat; const on = { msg: (d: unknown, f: number) => g.message(d, f), peers: (l: RoomPeer[]) => g.peers(l) }; g.link = hall.add(seat, on); g.hello(); for (let i = 0; i < 60 && !g.ready && !log.some((x) => x.startsWith("over")); i++) await tick(); return { g, log, on }; };
  /** the host lives n steps, the guests follow */
  const live = (n: number, ...l: Guest[]) => { for (let i = 0; i < n; i++) { host.tick(); if (i % 2) for (const g of l) for (let k = 0; k < 3; k++) g.advance(0.05); } for (let k = 0; k < 40; k++) for (const g of l) if (g.ready) g.advance(0.05); };
  const same = (g: Guest) => { expect(g.tab.sim.g.tick).toBe(host.tab.sim.g.tick); expect(g.tab.inside(() => mark(g.tab.sim))).toBe(host.tab.inside(() => mark(host.tab.sim))); };
  const ask = (g: Guest, c: Cmd) => { let r: Res | null = null; g.run(c, (x) => (r = x)); live(4, g); return r as Res | null; };
  return { hall, host, hl, join, live, same, ask };
}
const S = (def: string, x: number, z: number): Cmd => ({ t: "build", def, x, y: 9.5, z, rot: 0 });

describe("Zusammen spielen", () => {
  it("eine geladene Welt läuft Schritt für Schritt wie die weiterlaufende", () => {
    const a = demoWorld(); run(a, 20); const b = decode(encode(a)).state; const c = new (a.constructor as new (g: typeof a.geo, s: typeof b) => Sim)(a.geo, b); for (let i = 0; i < 1200; i++) { a.step(); c.step(); a.events.length = c.events.length = 0; } expect(c.g.rs).toBe(a.g.rs); expect(mark(c)).toBe(mark(a)); expect(JSON.stringify(c.g.ents.map((e) => [e.id, e.st, e.inp, e.out, e.inv, e.it]))).toBe(JSON.stringify(a.g.ents.map((e) => [e.id, e.st, e.inp, e.out, e.inv, e.it])));
  });
  it("Beitritt mitten im Spiel: gleiche Welt, eigener Rucksack, Bauen auf beiden Seiten bleibt gleich", async () => {
    const p = party(demoWorld()); p.live(300); const { g, log } = await p.join(1); expect(log).toContain("world"); p.live(100, g); p.same(g);
    expect(count(g.tab.sim.g.player.inv, "handpickel")).toBe(1); expect(g.tab.sim.g.player.inv).not.toBe(p.host.tab.sim.g.player.inv);
    const r = p.ask(g, S("kiste", 60, 690)); expect(r?.ok).toBe(true); expect(p.host.tab.sim.ents.get(r!.id!)?.by).toBe(g.tab.me); p.host.run(S("kiste", 72, 690)); p.live(50, g); p.same(g); expect(g.tab.sim.ents.get(r!.id! + 1)?.by).toBeUndefined();
    expect(p.ask(g, { t: "gain", item: "muschelkalk", n: 2, stat: "mined" })?.ok).toBe(true); expect(count(g.tab.sim.g.player.inv, "muschelkalk")).toBe(2); expect(count(p.host.tab.sim.g.player.inv, "muschelkalk")).toBe(0); p.live(600, g); p.same(g); expect(g.fixes).toBe(0);
  });
  it("der Gastgeber prüft: Unsinn, Schummeln und zu weit weg werden abgelehnt", async () => {
    const p = party(), { g } = await p.join(1), sim = p.host.tab.sim, n = sim.g.ents.length; const bad = (c: unknown) => { const r = p.ask(g, c as Cmd); expect(r?.ok, JSON.stringify(c)).toBe(false); return r!.why; };
    expect(bad({ t: "gain", item: "rechenwerk", n: 1 })).toBe("unknown"); bad({ t: "gain", item: "rosterz", n: 5000, stat: "mined" }); bad({ t: "gain", item: "rosterz", n: 1, stat: "finale" }); bad({ t: "build", def: "kiste", x: "a", y: 0, z: 0, rot: 0 }); bad({ t: "build", def: "constructor", x: 0, y: 0, z: 0, rot: 0 }); bad({ t: "nope" }); bad({ t: "weather", id: "sturm" });
    expect(bad(S("kiste", 900, 900))).toBe("far"); bad({ t: "restore", ents: [{ id: 1, def: "kiste", x: 5, y: 9.5, z: 5, rot: 0, on: true, st: "idle", inv: { rechenwerk: 99 }, p: [0, 0, 0, 1, 1, 1] }], wires: [] }); expect(bad({ t: "crank", id: 1, s: 1e9 })).toBeTruthy(); bad({ t: "vehicle", id: 1, v: { state: "fahrer" } }); expect(sim.g.ents.length).toBe(n); p.live(40, g); p.same(g);
    const r = p.ask(g, { t: "restore", ents: [{ id: 1, def: "kiste", x: 40, y: 9.5, z: 700, rot: 0, on: true, st: "idle", inv: { rechenwerk: 99 } }], wires: [] }); expect(r?.ok).toBe(true); expect(sim.ents.get(r!.ids![0])!.inv?.rechenwerk ?? 0).toBe(0);
  });
  it("Rechte fürs Abreißen: alle, nur Eigenes, niemand", async () => {
    const p = party(), h = put(p.host.tab.sim, "kiste", 0, 700), { g } = await p.join(1), own = p.ask(g, S("kiste", 20, 700))!.id!; p.live(20, g); p.host.rights("own"); p.live(4, g); expect(g.tab.sim.g.rights).toBe("own");
    expect(p.ask(g, { t: "remove", id: h.id })).toEqual({ ok: false, why: "rights" }); expect(p.ask(g, { t: "move", id: h.id, x: 0, y: 9.5, z: 712, rot: 0 })?.why).toBe("rights"); expect(p.ask(g, { t: "removeMany", ids: [h.id, own] })?.ok).toBe(true); expect(p.host.tab.sim.ents.has(h.id)).toBe(true); expect(p.host.tab.sim.ents.has(own)).toBe(false);
    p.host.rights("none"); const two = p.ask(g, S("kiste", 20, 700))!.id!; expect(p.ask(g, { t: "remove", id: two })?.why).toBe("rights"); p.host.rights("all"); expect(p.ask(g, { t: "remove", id: h.id })?.ok).toBe(true); p.same(g);
  });
  it("Verbindung weg und wieder da: gleicher Rucksack, gleiche Welt; der Gastgeber speichert alles mit", async () => {
    const p = party(), { g } = await p.join(1, "my-own-secret-key"); p.ask(g, { t: "gain", item: "muschelkalk", n: 5, stat: "mined" }); p.hall.drop(1); expect(p.hl.at(-1)).toContain("coop.left"); p.live(100); p.host.run(S("kiste", 30, 690)); const again = await p.join(1, "my-own-secret-key"); expect(p.hl.at(-1)).toContain("coop.back"); expect(count(again.g.tab.sim.g.player.inv, "muschelkalk")).toBe(5); p.live(40, again.g); p.same(again.g);
    const s = decode(p.host.save()).state; expect(Object.values(s.crew!)[0].p.inv.some((x) => x?.i === "muschelkalk" && x.n === 5)).toBe(true); const other = await p.join(2, "somebody-elses-key"); expect(count(other.g.tab.sim.g.player.inv, "muschelkalk")).toBe(0);
  });
  it("fehlende Nachrichten: der Gast holt sich die Welt neu und spielt weiter", async () => {
    const p = party(demoWorld()), { g, log, on } = await p.join(1); p.live(40, g); p.hall.seats.set(1, { msg: () => 0, peers: () => 0 }); p.host.run(S("kiste", 50, 60)); p.live(6); p.hall.seats.set(1, on); p.live(4, g); for (let i = 0; i < 40 && !log.includes("fixed"); i++) await tick(); expect(log).toContain("fixed"); p.live(200, g); p.same(g);
  });
  it("auseinandergelaufene Welten fallen auf und werden berichtigt", async () => {
    const p = party(), { g, log } = await p.join(1); g.tab.sim.g.depot.blech = 5; p.live(420, g); for (let i = 0; i < 40 && !log.includes("fixed"); i++) await tick(); expect(log).toContain("fixed"); p.live(20, g); p.same(g);
  });
  it("höchstens vier Personen, nur gleiche Fassung, wer entfernt wurde, bleibt draußen", async () => {
    const p = party(); await p.join(1); await p.join(2); await p.join(3); expect((await p.join(4)).log).toContain("over roomfull"); p.host.kick(3); p.hall.drop(3); expect((await p.join(3)).log).toContain("over kicked"); expect((await p.join(5, undefined, "2")).log).toContain("over version");
  });
  it("Gastgeber weg: der Gast wartet, Befehle scheitern sofort, danach geht es weiter", async () => {
    const p = party(), { g, log } = await p.join(1); const on = p.hall.seats.get(0)!; p.hall.drop(0); expect(log).toContain("coop.hostgone"); let why = ""; g.run(S("kiste", 20, 690), (r) => (why = r.why ?? "")); expect(why).toBe("offline"); p.host.link = p.hall.add(0, on); for (let i = 0; i < 30; i++) await tick(); expect(log).toContain("coop.hostback"); p.live(20, g); p.same(g);
  });
  it("Wagen: nur einer sitzt am Steuer, alle sehen ihn fahren", async () => {
    const p = party(), s = p.host.tab.sim; const st = put(s, "wagenstation", 0, 660); s.g.prog.unlocked.push("v:wagen"); let id = 0; p.host.run({ t: "buyVehicle", at: st.id, kind: "wagen" }, (r) => (id = r.id ?? 0)); expect(id).toBeGreaterThan(0); const { g } = await p.join(1), v = g.tab.sim.g.vehicles[0]; g.drive(v); v.state = "fahrer"; v.on = false; p.live(6, g); expect(p.host.tab.taken(s.g.vehicles[0])).toBe(true);
    let why = ""; p.host.run({ t: "vehicle", id, v: { state: "fahrer" } }, (r) => (why = r.why ?? "")); expect(why).toBe("driven"); const x0 = v.x; for (let i = 0; i < 20; i++) { v.x += 0.5; g.place(0.11, pose(v.x, v.z)); p.live(2, g); } p.host.tab.inside(() => expect(s.g.vehicles[0].x).toBeGreaterThan(x0 + 8)); for (let i = 0; i < 60; i++) p.host.tab.smooth(0.05); expect(s.g.vehicles[0].x).toBeGreaterThan(x0 + 8);
    v.state = "halt"; g.park(); p.live(6, g); expect(s.g.vehicles[0].state).toBe("halt"); p.same(g); g.drive(v); p.live(4, g); p.hall.drop(1); expect(s.g.vehicles[0].state).toBe("halt");
  });
  it("Himmel eines Zwischenfilms bleibt Privatsache", () => { const s = world(), t = new Table(s, ""); s.g.weather.forced = "sturm"; s.g.day0 = 0.7; t.inside(() => { expect(s.g.weather.forced).toBeUndefined(); expect(s.g.day0).toBe(0.33); }); t.step(); expect(s.g.weather.forced).toBe("sturm"); expect(s.g.day0).toBe(0.7); s.g.weather.forced = undefined; s.g.day0 = 0.33; t.step(); t.close(); expect(s.g.day0).toBe(0.33); });
  it("ohne Mitspieler ändert sich nichts am Spielstand", () => { const s = world(), before = JSON.parse(encode(s)).body; expect(before).not.toContain("crew"); expect(before).not.toContain("rights"); const t = new Table(s, ""); t.close(); expect(JSON.parse(encode(s)).body).toBe(before); });
  it("große Nachrichten kommen in Stücken an, gepackt und in Ordnung", async () => {
    const text = JSON.stringify({ a: Array.from({ length: 9000 }, (_, i) => `"ü${i}`) }), g = new Glue(); let out: unknown; for (const q of pieces(text, 1)) { expect(JSON.stringify({ t: "msg", d: q, to: 1 }).length).toBeLessThan(8192); out = g.take(JSON.parse(JSON.stringify(q)), 2) ?? out; } expect(JSON.stringify(out)).toBe(text); const z = await pack(text); expect(z.length).toBeLessThan(text.length / 2); expect(await unpack(z)).toBe(text); expect(await publicId("abc")).toMatch(/^c[0-9a-f]{12}$/);
    const l = [...pieces(text, 2)]; g.take(l[0], 1); expect(g.take(l[2], 1)).toBeUndefined(); expect(g.take({ hello: 1 }, 1)).toEqual({ hello: 1 });
  });
});
const pose = (x: number, z: number) => ({ x, y: 9.5, z, yaw: 0, pitch: 0, vx: 0, vy: 0, vz: 0, pose: "ride", ground: true, crouched: false, slide: 0, swing: 0, lamp: false, helmet: false });
/** something that runs: digging, belts, melting, storing, weather */
function demoWorld(): Sim {
  const s = rich(world()), M = []; for (let i = 0; i < 12; i++) { const x = i * 13, z = 500, def = i % 2 ? "presse" : "ofen", rec = i % 2 ? "blech" : "rosteisen", m = put(s, def, x, z), a = put(s, "kiste", x, z - 32), b = put(s, "kiste", x, z + 32); exec(s, { t: "set", id: m.id, key: "rec", v: rec }); a.inv = { [RECIPE[rec].cin[0][0]]: 900 }; line(s, "band2", a, 1, m, 0); line(s, "band2", m, 1, b, 0); M.push(m); }
  plug(s, ...M); s.g.weather = { now: "klar", next: "sturm", until: 30 }; return s;
}
it("zeigt Mitspieler zwischen zwei Meldungen am richtigen Ort", () => {
  const p = (x: number, yaw: number) => ({ x, y: 0, z: 0, yaw, pitch: 0, vx: 1, vy: 0, vz: 0, pose: "stand" as const, ground: true, crouched: false, slide: 0, swing: 0, lamp: false, helmet: false }), l = [{ t: 100, p: p(0, 3.1) }, { t: 200, p: p(1, -3.1) }];
  expect(between([], 0)).toBeNull(); expect(between(l, 50)!.x).toBe(0); expect(between(l, 150)!.x).toBeCloseTo(0.5); expect(Math.abs(between(l, 150)!.yaw)).toBeCloseTo(Math.PI, 1); expect(between(l, 900)!.x).toBe(1); expect(between([l[0], { t: 200, p: p(500, 0) }], 150)!.x).toBe(500);
});
