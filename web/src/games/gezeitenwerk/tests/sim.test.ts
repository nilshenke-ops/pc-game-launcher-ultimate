import { describe, expect, it } from "vitest";
import { BUILD, BUILDINGS } from "../data/buildings";
import { ITEM_INDEX, isFluid } from "../data/items";
import { STAGES } from "../data/progress";
import { RECIPES } from "../data/recipes";
import { exec } from "../sim/commands";
import { Sim } from "../sim/sim";
import { tideAt } from "../sim/env";
import { count } from "../sim/inventory";
import { DT } from "../sim/types";
import { Basins, Geo } from "../world/geo";
import { CN } from "../world/terrain";
import { decode, encode } from "../save/codec";
import { neighbour } from "../player/padnav";
import { line, must, plug, put, rich, run, totalItems, world } from "./kit";

const stock = (s: Sim, x: number, z: number, item: string, n = 2400) => { const k = put(s, "kiste", x, z); k.inv = { [item]: n }; return k; };

describe("Bänder", () => {
  it.each([["band1", 60], ["band2", 120], ["band3", 240], ["band4", 480], ["kapselband", 240]])("%s schafft genau %i in der Minute und verliert nichts", (def, rate) => {
    const s = rich(world()), a = stock(s, 0, 0, "rosteisen"), b = put(s, "kiste", 0, 30); line(s, def, a, 1, b, 0);
    run(s, 40); const n0 = b.inv?.rosteisen ?? 0; run(s, 120); const got = (b.inv!.rosteisen ?? 0) - n0;
    expect(Math.abs(got - rate * 2)).toBeLessThanOrEqual(Math.max(1, rate * 0.02)); expect(totalItems(s, ITEM_INDEX.rosteisen, "rosteisen")).toBe(2400);
  });
  it("läuft über Kurven, Lifte, Teiler und Sammler ohne Verlust oder Verdopplung", () => {
    const s = rich(world()), a = stock(s, 0, 0, "rosteisen", 700), t = put(s, "teiler", 0, 12), m = put(s, "sammler", 0, 30), b = put(s, "kiste", 0, 44); line(s, "band3", a, 1, t, 0);
    line(s, "band1", t, 1, m, 1); line(s, "band2", t, 2, m, 2); line(s, "band1", t, 3, m, 3); line(s, "band4", m, 0, b, 0);
    for (let k = 0; k < 300; k++) { run(s, 1); if (k % 10 === 0) expect(totalItems(s, ITEM_INDEX.rosteisen, "rosteisen")).toBe(700); } expect(b.inv!.rosteisen).toBe(700);
  });
  it("teilt gerecht, filtert und lässt überlaufen", () => {
    const s = rich(world()), a = stock(s, 0, 0, "rosteisen", 300), t = put(s, "teiler", 0, 12), c = [put(s, "kiste", 20, 12, 90), put(s, "kiste", 0, 30), put(s, "kiste", -20, 12, 270)]; line(s, "band2", a, 1, t, 0); c.forEach((k, i) => line(s, "band2", t, i + 1, k, 0)); run(s, 190); expect(c.map((k) => k.inv!.rosteisen)).toEqual([100, 100, 100]);
    const f = rich(world()), q = stock(f, 0, 0, "rosteisen", 100); q.inv!.draht = 100; const w = put(f, "filterweiche", 0, 12), d = [put(f, "kiste", 20, 12, 90), put(f, "kiste", 0, 30), put(f, "kiste", -20, 12, 270)]; line(f, "band2", q, 1, w, 0); d.forEach((k, i) => line(f, "band2", w, i + 1, k, 0)); must(f, { t: "set", id: w.id, key: "flt", port: 0, v: "draht" }); must(f, { t: "set", id: w.id, key: "flt", port: 1, v: "rosteisen" }); must(f, { t: "set", id: w.id, key: "flt", port: 2, v: "-" }); run(f, 130);
    expect(d[0].inv).toEqual({ draht: 100 }); expect(d[1].inv).toEqual({ rosteisen: 100 }); expect(d[2].inv ?? {}).toEqual({});
    const u = rich(world()), e = stock(u, 0, 0, "rosteisen", 200), o = put(u, "ueberlauf", 0, 12), x = put(u, "kiste", 0, 30), y = put(u, "kiste", 20, 12, 90); line(u, "band3", e, 1, o, 0); line(u, "band1", o, 2, x, 0); line(u, "band3", o, 1, y, 0); run(u, 60); expect(x.inv!.rosteisen).toBeGreaterThan(40); expect(y.inv!.rosteisen).toBeGreaterThan(120);
  });
  it("gibt beim Abbau alles zurück", () => {
    const s = rich(world()), a = stock(s, 0, 0, "rosteisen", 50), b = put(s, "kiste", 0, 30), l = line(s, "band1", a, 1, b, 0); run(s, 15); for (const e of [l, a, b]) must(s, { t: "remove", id: e.id }); expect(s.ents.size).toBe(0); expect(count(s.g.player.inv, "rosteisen")).toBeGreaterThanOrEqual(50); expect([...s.grid.values()].flat().length).toBe(0);
  });
});

describe("Maschinen", () => {
  it.each(RECIPES.map((r) => [r.id]))("%s stellt auf ein Prozent genau her, was das Rezept sagt", (id) => {
    const r = RECIPES.find((x) => x.id === id)!, s = rich(world()), def = BUILDINGS.find((b) => b.machine === r.machine)!, m = put(s, def.id, 0, 0); must(s, { t: "set", id: m.id, key: "rec", v: id }); plug(s, m); const min = Math.max(4, Math.ceil((r.time * 8) / 60)); for (const [k, n] of r.cin) m.inp![k] = n * 4;
    for (let i = 0; i < min * 1200; i++) { for (const e of s.ents.values()) if (e.def === "akku") e.ch = 60000; for (const [k, n] of r.cin) m.inp![k] = Math.max(m.inp![k] ?? 0, n * 4); s.step(); m.out = {}; } const sum = (h: "made" | "used", k: string) => s.hist.reduce((t, x) => t + (x[h][k] ?? 0), 0) + (s[h][k] ?? 0), made = Object.fromEntries(r.out.map(([k]) => [k, sum("made", k)])), used = Object.fromEntries(r.in.map(([k]) => [k, sum("used", k)]));
    for (const [k, n] of r.out) expect(Math.abs(made[k] / min / n - 1), k).toBeLessThan(0.01 + r.time / 60 / min); for (const [k, n] of r.in) expect(Math.abs(used[k] / min / n - 1), k).toBeLessThan(0.01 + (2 * r.time) / 60 / min);
  });
  it("Bohrglocken fördern nach Stufe und Reinheit, Tempo wirkt", () => {
    for (const [def, rate] of [["bohr1", 30], ["bohr2", 60], ["bohr3", 120]] as const) for (const p of [0.5, 1, 2]) { const s = rich(world()), n = s.geo.sites.nodes.find((q) => q.item === "rosterz" && q.purity === p)!, e = put(s, def, n.x, n.z, 0, { node: n.id }); const bat = plug(s, e); let c = 0; for (let i = 0; i < 2400; i++) { bat.ch = 60000; s.step(); c += e.out!.rosterz ?? 0; e.out = {}; } expect(Math.abs(c / 2 - rate * p)).toBeLessThanOrEqual(1); }
  });
  it("ganze Kette: Erz – Ofen – Presse über echte Bänder läuft mit dem Durchsatz des Rezepts", () => {
    const s = rich(world()), a = stock(s, 0, 0, "rosterz"), o = put(s, "ofen", 0, 16), p = put(s, "presse", 0, 32), b = put(s, "kiste", 0, 48); line(s, "band1", a, 1, o, 0); line(s, "band1", o, 1, p, 0); line(s, "band1", p, 1, b, 0); must(s, { t: "set", id: o.id, key: "rec", v: "rosteisen" }); must(s, { t: "set", id: p.id, key: "rec", v: "blech" }); const bat = plug(s, o, p);
    const go = (sec: number) => { for (let i = 0; i < sec; i++) { bat.ch = 60000; run(s, 1); } }; go(90); const n0 = b.inv!.blech; go(300); expect(Math.abs((b.inv!.blech - n0) / 5 - 20)).toBeLessThanOrEqual(0.41);
  });
});

describe("Energie", () => {
  it("löst bei Überlast die Sicherung aus und lässt sich zurücksetzen", () => {
    const s = rich(world()), k = put(s, "torfkessel", 0, 0), n = [0, 1, 2].map((i) => { const m = put(s, "mischer", 20 + i * 9, 0); must(s, { t: "set", id: m.id, key: "rec", v: "schwarzstahl" }); m.inp = { rosterz: 1e6, torfkoks: 1e6 }; return m; }), q = put(s, "mischer", 60, 0); must(s, { t: "set", id: q.id, key: "rec", v: "schwarzstahl" }); q.inp = { rosterz: 1e6, torfkoks: 1e6 }; k.inp = { schwarztorf: 50 };
    const mast = put(s, "mast2", 25, 10); for (const e of [k, ...n]) must(s, { t: "wire", a: mast.id, ap: 0, b: e.id, bp: 0 }); run(s, 5); expect(n.every((m) => m.st === "run")).toBe(true); const net = s.netOf(k)!; expect(net.demand).toBeCloseTo(36); expect(k.use).toBeCloseTo(36);
    must(s, { t: "wire", a: mast.id, ap: 0, b: q.id, bp: 0 }); run(s, 5); expect(k.fuse).toBe(true); expect(n[0].st).toBe("nopower"); must(s, { t: "set", id: q.id, key: "on", v: false }); must(s, { t: "fuse", id: k.id }); run(s, 2); expect(n[0].st).toBe("run");
  });
  it("wirft unwichtige Netze zuerst ab und schaltet sie später wieder zu", () => {
    const s = rich(world()), k = put(s, "torfkessel", 0, 0); k.inp = { schwarztorf: 50 }; const sw = [1, 5].map((prio, i) => { const w = put(s, "prioschalter", 20 + i * 14, 10); must(s, { t: "set", id: w.id, key: "prio", v: prio }); return w; }); const ms = [[0, 1], [2, 3]].map((g, i) => g.map((j) => { const m = put(s, "mischer", 16 + j * 8, 24); must(s, { t: "set", id: m.id, key: "rec", v: "schwarzstahl" }); m.inp = { rosterz: 1e6, torfkoks: 1e6 }; void i; return m; }));
    const p0 = put(s, "mast1", 12, 4); must(s, { t: "wire", a: k.id, ap: 0, b: p0.id, bp: 0 }); sw.forEach((w, i) => { must(s, { t: "wire", a: p0.id, ap: 0, b: w.id, bp: 0 }); const p = put(s, "mast1", 20 + i * 14, 14); must(s, { t: "wire", a: w.id, ap: 1, b: p.id, bp: 0 }); ms[i].forEach((m) => must(s, { t: "wire", a: p.id, ap: 0, b: m.id, bp: 0 })); });
    run(s, 6); expect(sw[1].shed).toBe(true); expect(sw[0].shed).toBeFalsy(); expect(ms[0].every((m) => m.st === "run")).toBe(true); expect(k.fuse).toBeFalsy();
    const w2 = put(s, "torfkessel", -8, 0); w2.inp = { schwarztorf: 50 }; must(s, { t: "wire", a: w2.id, ap: 0, b: p0.id, bp: 0 }); run(s, 15); expect(sw[1].shed).toBe(false); expect(ms[1].every((m) => m.st === "run")).toBe(true);
  });
  it("Akkus puffern, Brennstoff hält so lange wie angegeben", () => {
    const s = rich(world()), k = put(s, "torfkessel", 0, 0), a = put(s, "akku", 10, 0); k.inp = { schwarztorf: 10 }; must(s, { t: "wire", a: k.id, ap: 0, b: a.id, bp: 0 }); run(s, 59); expect(k.st).toBe("run"); run(s, 2); expect(k.st).toBe("nofuel"); expect(a.ch).toBeGreaterThan(2350); expect(a.ch).toBeLessThan(2450);
  });
});

describe("Rohre", () => {
  it("bewegen Flüssigkeit mit dem Nenndurchsatz und erhalten die Menge", () => {
    const s = rich(world()), a = put(s, "tank", 0, 0), p = put(s, "rohrpumpe", 0, 14), b = put(s, "tank", 0, 34); line(s, "rohr1", a, 1, p, 0); line(s, "rohr1", p, 1, b, 0); a.fl = "sole"; a.fa = 1000; s.pipeDirty = true; const bat = plug(s, p); const sum = () => { s.flushPipes(); let n = 0; for (const e of s.ents.values()) n += e.fa ?? 0; return n; };
    run(s, 60); expect(sum()).toBeCloseTo(1000, 3); bat.ch = 60000; const b1 = b.fa!; run(s, 120); expect(sum()).toBeCloseTo(1000, 3); expect(Math.abs((b.fa! - b1) / 2 - 120)).toBeLessThan(3);
  });
  it("mischen nie zwei Flüssigkeiten und bleiben beim Umbauen stabil", () => {
    const s = rich(world()), a = put(s, "tank", 0, 0), b = put(s, "tank", 0, 30); a.fl = "sole"; a.fa = 300; b.fl = "teer"; b.fa = 200; const v = put(s, "ventil", 0, 14); line(s, "rohr2", a, 1, v, 0); const l = line(s, "rohr2", v, 1, b, 0); run(s, 20); s.flushPipes(); expect(a.fl).toBe("sole"); expect(b.fl).toBe("teer"); expect(b.fa! + (l.fa ?? 0)).toBeCloseTo(200, 3); must(s, { t: "remove", id: v.id }); run(s, 2); s.flushPipes(); expect(b.fa! + (l.fa ?? 0)).toBeCloseTo(200, 3);
  });
  it("Destille mit zwei Ausgängen läuft über Rohre", () => {
    const s = rich(world()), t = put(s, "tank", 0, 0), d = put(s, "destille", 0, 18), o1 = put(s, "tank", -8, 36), o2 = put(s, "tank", 8, 36); t.fl = "schieferoel"; t.fa = 1200; line(s, "rohr1", t, 1, d, 0); line(s, "rohr1", d, 1, o1, 0); line(s, "rohr1", d, 2, o2, 0); must(s, { t: "set", id: d.id, key: "rec", v: "leichtoel" }); const bat = plug(s, d); for (let i = 0; i < 300; i++) { bat.ch = 60000; run(s, 1); } s.flushPipes(); expect(o1.fl).toBe("leichtoel"); expect(o2.fl).toBe("teer"); expect(o1.fa!).toBeGreaterThan(170); expect(o1.fa! / o2.fa!).toBeGreaterThan(1.7); expect(o1.fa! / o2.fa!).toBeLessThan(2.3);
  });
});

describe("Gezeiten", () => {
  it("laufen stufenlos und kündigen die Springtide an", () => {
    let l = tideAt(0).level; for (let t = 0; t < 1440 * 11; t += 0.5) { const x = tideAt(t); expect(Math.abs(x.level - l)).toBeLessThan(0.12); l = x.level; } expect(tideAt(1440 * 2 + 5).springIn).toBe(2); expect(tideAt(1440 * 4 + 800).level).toBe(6); expect(tideAt(800).level).toBe(2);
  });
  it("halten Maschinen unter Wasser an, zerstören nichts, Druckgehäuse hilft", () => {
    const s = rich(world()), low = s.geo.ground.slice(); void low; const o = put(s, "ofen", 0, 0), q = put(s, "ofen", 10, 0); for (const m of [o, q]) { must(s, { t: "set", id: m.id, key: "rec", v: "rosteisen" }); m.inp = { rosterz: 1e6 }; m.y = -5; } must(s, { t: "seal", id: q.id }); const bat = plug(s, o, q); bat.y = 9; s.basins.spill.fill(-6); s.basins.ground.fill(-6);
    s.g.tick = Math.round(100 / DT); run(s, 3); expect(o.st).toBe("run"); s.g.tick = Math.round(800 / DT); bat.ch = 60000; run(s, 3); expect(o.st).toBe("flood"); expect(q.st).toBe("run"); s.g.tick = Math.round(1500 / DT); bat.ch = 60000; run(s, 3); expect(o.st).toBe("run");
  });
});

describe("Fahrzeuge", () => {
  const ring = () => { // oval with two stations
    const s = rich(world()), A = put(s, "bahnhof", 0, 0, 0), B = put(s, "bahnhof", 60, 0, 180); const P = (e: typeof A, i: number) => { const rot = e.rot === 0 ? 1 : -1; return { x: e.x - 1.5 * rot, z: e.z + (i ? 12 : -12) * rot, y: 9.5 }; };
    const rail = (a: [number, number, number], b: [number, number, number]) => must(s, { t: "line", def: "gleis", a: { x: a[0], y: 9.5, z: a[1], a: a[2] }, b: { x: b[0], y: 9.5, z: b[1], a: b[2] } });
    const a1 = P(A, 1), a0 = P(A, 0), b0 = P(B, 0), b1 = P(B, 1); rail([a1.x, a1.z, 0], [a1.x + 31, a1.z + 25, 90]); rail([a1.x + 31, a1.z + 25, 90], [b0.x, b0.z, 180]); rail([b1.x, b1.z, 180], [b1.x - 31, b1.z - 25, 270]); rail([b1.x - 31, b1.z - 25, 270], [a0.x, a0.z, 0]); return { s, A, B, a1, a0, b0, b1 }; };
  it("ein Zug liefert Waren nach Fahrplan", () => {
    const { s, A, B } = ring(); A.inv = { rosteisen: 3000 }; plug(s, A, B); const z = must(s, { t: "buyVehicle", at: A.id }).id!; must(s, { t: "vehicle", id: z, v: { stops: [{ ent: A.id, mode: "laden", wait: 10 }, { ent: B.id, mode: "entladen", wait: 10 }], on: true } }); for (let i = 0; i < 180; i++) { run(s, 1); expect(totalItems(s, ITEM_INDEX.rosteisen, "rosteisen")).toBe(3000); } expect(B.inv?.rosteisen ?? 0).toBeGreaterThan(500);
  });
  it("zwei Züge mit Signalen stoßen nie zusammen", () => {
    const { s, A, B, a0, a1, b0, b1 } = ring(); for (const p of [a0, a1, b0, b1, { x: a1.x + 31, z: a1.z + 25 }, { x: b1.x - 31, z: b1.z - 25 }]) put(s, "gleissignal", p.x + 1.8, p.z); A.inv = { rosteisen: 5000 }; plug(s, A, B); const ids = [A, B].map((h, i) => { const z = must(s, { t: "buyVehicle", at: h.id }).id!; must(s, { t: "vehicle", id: z, v: { stops: [{ ent: A.id, mode: "laden", wait: 8 }, { ent: B.id, mode: "entladen", wait: 8 }], on: true } }); s.g.vehicles.find((v) => v.id === z)!.cur = i; return z; });
    let min = 1e9; for (let i = 0; i < 20 * 400; i++) { s.step(); const [u, v] = ids.map((id) => s.g.vehicles.find((q) => q.id === id)!); if (i > 40) min = Math.min(min, Math.hypot(u.x - v.x, u.z - v.z)); } expect(min).toBeGreaterThan(20); expect(s.g.prog.stats.trips).toBeGreaterThan(8);
  });
  it("meldet eine Blockade, statt sie zu verschweigen", () => {
    const { s, A, B } = ring(); plug(s, A, B); A.inv = { rosteisen: 500 }; const z = must(s, { t: "buyVehicle", at: A.id }).id!, y = must(s, { t: "buyVehicle", at: B.id }).id!; void y; const stops = [{ ent: A.id, mode: "laden" as const, wait: 3 }, { ent: B.id, mode: "entladen" as const, wait: 3 }]; must(s, { t: "vehicle", id: z, v: { stops, on: true } }); put(s, "gleissignal", -1.5 + 1.8, 12); put(s, "gleissignal", 61.5 - 1.8, 12); run(s, 90); expect(s.g.vehicles[0].state).toBe("block"); expect(s.events.some((e) => e.e === "jam")).toBe(true);
  });
  it("Wattwagen fährt den aufgezeichneten Weg, Gondel und Drachen fliegen", () => {
    const s = rich(world()), a = put(s, "wagenstation", 0, 0), b = put(s, "wagenstation", 80, 0); a.inv = { draht: 4000 }; plug(s, a, b); const w = must(s, { t: "buyVehicle", at: a.id }).id!; must(s, { t: "vehicle", id: w, v: { path: [0, 9, 40, 12, 80, 9, 80, 25, 40, 30, 0, 25, 0, 9], stops: [{ ent: a.id, mode: "laden", wait: 8 }, { ent: b.id, mode: "entladen", wait: 8 }], on: true } }); run(s, 90); expect(b.inv?.draht ?? 0).toBeGreaterThan(400);
    for (const def of ["seilstation", "drachenport"]) { const t = rich(world()), p = put(t, def, 0, 0), q = put(t, def, 200, 0); p.inv = { draht: 4000 }; plug(t, p, q); const v = must(t, { t: "buyVehicle", at: p.id }).id!; must(t, { t: "vehicle", id: v, v: { stops: [{ ent: p.id, mode: "laden", wait: 8 }, { ent: q.id, mode: "entladen", wait: 8 }], on: true } }); run(t, 120); expect(q.inv?.draht ?? 0, def).toBeGreaterThan(100); expect(totalItems(t, ITEM_INDEX.draht, "draht")).toBe(4000); }
  });
});

describe("Bauen", () => {
  it("nennt den Grund, wenn etwas nicht geht", () => {
    const s = world("kampagne", false); s.g.player.inv = Array(24).fill(null); s.g.opt.buildCost = 1; expect(exec(s, { t: "build", def: "mischer", x: 0, y: 9.5, z: 0, rot: 0 }).why).toBe("locked"); expect(exec(s, { t: "build", def: "ofen", x: 0, y: 9.5, z: 0, rot: 0 }).why).toBe("cost"); expect(exec(s, { t: "build", def: "bohr1", x: 0, y: 9.5, z: 0, rot: 0 }).why).toBe("node"); rich(s); put(s, "ofen", 0, 0); expect(exec(s, { t: "build", def: "ofen", x: 1, y: 9.5, z: 0, rot: 0 }).why).toBe("blocked"); expect(exec(s, { t: "build", def: "ofen", x: 10, y: 14, z: 0, rot: 0 }).why).toBe("floating");
  });
  it("setzt Blaupausen und stellt Abgebautes samt Anschlüssen wieder her", async () => {
    const { capture } = await import("../sim/commands"); const s = rich(world()), a = stock(s, 0, 0, "rosterz", 400), o = put(s, "ofen", 0, 14), l = line(s, "band1", a, 1, o, 0), k = put(s, "handkurbel", 6, 14); must(s, { t: "set", id: o.id, key: "rec", v: "rosteisen" }); must(s, { t: "wire", a: o.id, ap: 0, b: k.id, bp: 0 }); const bp = capture(s, [a.id, o.id, l.id, k.id], "Test")!; const r = must(s, { t: "paste", bp, x: 60, y: 9.5, z: 0, rot: 90 }); expect(r.ids!.length).toBe(4); const [a2, o2] = r.ids!.map((i) => s.ents.get(i)!), k2 = s.ents.get(r.ids![3])!; a2.inv = { rosterz: 100 }; k2.crank = 500; run(s, 30); expect(o2.made ?? 0).toBeGreaterThan(2);
    const snap = JSON.parse(JSON.stringify([a, o, l])), wires = s.g.wires.filter((w) => w.a === o.id); for (const e of [l, a, o]) must(s, { t: "remove", id: e.id }); must(s, { t: "restore", ents: snap, wires }); k.crank = 100; const o3 = [...s.ents.values()].find((e) => e.def === "ofen" && e.x === 0)!; run(s, 20); expect(o3.links!.filter(Boolean).length).toBe(1); expect(s.netOf(o3)!.gens.length).toBe(1);
  });
});

describe("Speichern", () => {
  const factory = () => { const s = rich(world()), a = stock(s, 0, 0, "rosterz"), o = put(s, "ofen", 0, 16), b = put(s, "kiste", 0, 32); line(s, "band1", a, 1, o, 0); line(s, "band2", o, 1, b, 0); must(s, { t: "set", id: o.id, key: "rec", v: "rosteisen" }); const k = put(s, "torfkessel", 12, 8); k.inp = { schwarztorf: 50 }; must(s, { t: "wire", a: k.id, ap: 0, b: o.id, bp: 0 }); run(s, 33); return s; };
  it("führt nach dem Laden zu genau demselben Ablauf", () => { const s = factory(), t = new Sim(s.geo, decode(encode(s)).state); run(s, 60); run(t, 60); expect(JSON.stringify(t.g)).toBe(JSON.stringify(s.g)); });
  it("erkennt und rettet beschädigte Stände", () => { const s = factory(), box = JSON.parse(encode(s)); const cut = JSON.stringify({ ...box, body: box.body.slice(0, Math.floor(box.body.lastIndexOf("},{\"id\"") + 40)) }), r = decode(cut); expect(r.repaired).toContain("cut"); expect(r.state.ents.length).toBeGreaterThan(2); run(new Sim(s.geo, r.state), 5); const g = JSON.parse(box.body); g.ents[0].def = "quatsch"; g.ents[1].links[0] = [999, 0]; const q = decode(JSON.stringify({ ...box, body: JSON.stringify(g) })); expect(q.repaired.length).toBeGreaterThan(1); run(new Sim(s.geo, q.state), 5); expect(() => decode("{}")).toThrow(); });
});

describe("Kampagne", () => {
  it("lässt sich per Skript von Stufe 0 bis zum Finale spielen", () => {
    const s = world("kampagne", false), p = s.g.prog; for (let guard = 0; guard < 60 && p.stage < STAGES.length; guard++) { const st = STAGES[p.stage]; for (const o of st.orders) for (const [k, n] of o.items) { expect(isFluid(k)).toBe(false); s.g.player.inv = Array(60).fill(null); s.give(k, n); exec(s, { t: "deliver" }); } run(s, 2); if (st.tower && p.stage < STAGES.length) { s.g.player.inv = Array(60).fill(null); for (const [k, n] of st.tower.items) s.give(k, n); must(s, { t: "tower", i: st.tower.index }); } run(s, 2); }
    expect(p.stage).toBe(STAGES.length); expect(p.towers.every(Boolean)).toBe(true); must(s, { t: "finale", sound: 1, color: "#7be0c3" }); expect(p.endless!.items.length).toBe(3); for (const b of BUILDINGS) if (b.cat !== "zier") expect(s.has(b.id), b.id).toBe(true); run(s, 200); expect(p.achieved).toContain("a40"); expect(p.radio).toContain("r01"); void BUILD;
    for (let i = 0; i < 6; i++) must(s, { t: "find", kind: "bottles", id: i }); expect(p.altChoice!.length).toBe(3); must(s, { t: "alt", id: p.altChoice![0] }); expect(p.altChoice!.length).toBe(3);
  });
  it("hält ein Deich das Meer ab, und das Schöpfwerk legt das Becken trocken", () => {
    const b = new Basins(new Geo(world().geo.terrain, new Float32Array(CN * CN).fill(-4), new Float32Array(CN * CN).fill(-4))), i0 = 200 * CN + 200; const walls = new Map<number, number>(); for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (i % 6 === 0 || j % 6 === 0) walls.set(i0 + j * CN + i, 5); b.rebuild(walls);
    const k = i0 + 3 * CN + 3, out = i0 - 5; expect(b.enclosed(k)).toBe(true); expect(b.enclosed(out)).toBe(false); expect(b.level(k)).toBe(2); expect(b.level(k, 1)).toBe(-5.5);
    walls.delete(i0 + 3); b.rebuild(walls); expect(b.enclosed(k)).toBe(false);
  });
});

describe("Gamepad in Fenstern", () => {
  it("findet den Nachbarn in jeder Richtung", () => {
    const b = (x: number, y: number, w = 40) => ({ left: x, right: x + w, top: y, bottom: y + 20 }), l = [b(0, 0), b(60, 0), b(0, 30), b(60, 30), b(0, 200, 300)];
    expect(neighbour(l[0], l, "right")).toBe(1); expect(neighbour(l[0], l, "down")).toBe(2); expect(neighbour(l[3], l, "left")).toBe(2); expect(neighbour(l[3], l, "up")).toBe(1); expect(neighbour(l[3], l, "down")).toBe(4); expect(neighbour(l[0], l, "up")).toBe(-1);
  });
});
