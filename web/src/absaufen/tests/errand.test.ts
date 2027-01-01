// The work of the town: other shops every day, one job with one try, taken at the shop itself, the harder the better paid. And beds, shops and health.
import { describe, expect, it } from "vitest";
import { CLOTHES, ERRAND, HEALTH, MARKS } from "../shared/balance";
import { BED, BEDS, bedStands, CITY_HOUSES, cityHouse, counterOf, SHOP_IDS, shopAt, standAt, type ShopId } from "../shared/city";
import { bellOf, clothesFor, dealJobs, dealWares, HIDES, PARCEL, PLACES, STARS, TOUCH, WORK, type JobOffer, type Work } from "../shared/errands";
import { harbourLevel, makeBeds, mulberry32 } from "../shared/level";
import { newBody, stepBody, type Body } from "../shared/movement";
import { HEALS } from "../shared/things";
import type { Prop } from "../server/base";
import { setup } from "./helpers";

type Inner = { props: Prop[]; newErrands(): void; toHarbour(round: number): void; players: Map<string, { body: Body; ragdollUntil: number; yaw: number; carrying: string; emote: string }>; st: { marks: number } };
const start = (n = 2) => { const g = setup(n); g.toHarbour({}); return { g, r: g.room as unknown as Inner }; };
const errand = (g: ReturnType<typeof setup>) => g.room.state.errand!;
const at = (r: Inner, id: string, x: number, z: number, y = 0) => Object.assign(r.players.get(id)!.body, newBody(x, y, z));
const dice = (seed: number) => { const f = mulberry32(seed); return (n: number) => Math.floor(f() * n); };
/** Puts a job of this kind on the first board and takes it. */
function take(g: ReturnType<typeof setup>, r: Inner, work: Work): JobOffer {
  for (let s = 1; s < 200; s++) { const o = dealJobs(0, [], dice(s)).find((x) => x.work === work); if (!o) continue; errand(g).offers = [o]; at(r, g.ids[0], PLACES[o.shop].x, PLACES[o.shop].z); g.send(0, { t: "errand", id: o.shop }); expect(errand(g).state).toBe("run"); return o; }
  throw new Error("no such job");
}
const marksOf = (o: JobOffer) => o.pay.reduce((n, p) => n + (p.k === "marks" ? p.n : 0), 0);

describe("work of the town", () => {
  it("hangs in other shops every day, all kinds come up, harder ones pay better", () => {
    let before: ShopId[] = []; const seen = new Set<string>(), pays = new Set<string>(), worth: Record<number, number[]> = { 1: [], 2: [], 3: [] };
    for (let day = 0; day < 400; day++) {
      const jobs = dealJobs(day % 4, before, dice(day + 1)); expect(jobs).toHaveLength(ERRAND.options); expect(new Set(jobs.map((j) => j.shop)).size).toBe(ERRAND.options);
      for (const j of jobs) {
        expect(before).not.toContain(j.shop); expect(j.stars).toBe(STARS[j.work]); expect(j.places).not.toContain(j.shop); expect(new Set(j.places).size).toBe(j.places.length); expect(j.seconds).toBeGreaterThanOrEqual(25); seen.add(j.work);
        for (const p of j.pay) { pays.add(p.k); if (p.k === "cloth") worth[j.stars].push((CLOTHES[p.kind][p.i] as readonly [string, number])[1]); if (p.k === "marks" && j.pay.length === 1) expect(p.n).toBe(MARKS.quest[day % 4][j.stars - 1]); }
        if (j.stars > 1) expect(marksOf(j)).toBeGreaterThan(0);
      }
      before = jobs.map((j) => j.shop);
    }
    expect(seen.size).toBe(WORK.length); expect([...pays].sort()).toEqual(["cloth", "food", "items", "marks"]);
    expect(Math.max(...worth[1])).toBeLessThan(Math.min(...worth[2])); expect(Math.max(...worth[2])).toBeLessThan(Math.min(...worth[3]));
    for (const s of [1, 2, 3] as const) for (const c of clothesFor(s)) expect((CLOTHES[c.kind][c.i] as readonly [string, number])[1]).toBeGreaterThan(0); // never the hats one has to steal
  });
  it("is taken at the shop only, one a day, one try", () => {
    const { g, r } = start(), [a, b] = errand(g).offers;
    at(r, g.ids[0], 0, 5); g.send(0, { t: "errand", id: a.shop }); expect(errand(g).state).toBe("open");
    const q = PLACES[a.shop]; at(r, g.ids[0], q.x, q.z); g.send(0, { t: "errand", id: b.shop }); expect(errand(g).state).toBe("open");
    g.send(0, { t: "errand", id: a.shop }); expect(errand(g)).toMatchObject({ state: "run", id: a.shop });
    g.run(a.seconds + 1); expect(errand(g).state).toBe("failed");
    at(r, g.ids[1], PLACES[b.shop].x, PLACES[b.shop].z); g.send(1, { t: "errand", id: b.shop }); expect(errand(g).state).toBe("failed");
    const old = errand(g).offers.map((o) => o.shop); r.toHarbour(2); expect(errand(g).state).toBe("open"); expect(errand(g).offers.filter((o) => old.includes(o.shop))).toEqual([]);
  });
  it("can be done, every kind, and pays once", () => {
    for (const work of WORK) {
      const { g, r } = start(), o = take(g, r, work), before = g.room.state.marks, orders = g.room.state.orders.length, me = g.ids[0], move = (s: { x: number; z: number }) => { at(r, me, s.x, s.z); g.run(0.3); };
      if (work === "find") for (const n of o.hides) move(HIDES[n]);
      else if (work === "tour" || work === "recall") for (const id of o.places) { const c = standAt(cityHouse(id as ShopId)); at(r, me, c.x + 0.8, c.z); g.send(0, { t: "interact", target: `touch:${bellOf(id as ShopId)}` }); }
      else { if (work !== "run") { g.send(0, { t: "interact", target: `prop:${PARCEL}` }); expect(r.players.get(me)!.carrying, work).toBe(PARCEL); } for (const id of o.places) move(PLACES[id]); }
      expect(errand(g).state, work).toBe("done"); expect(g.room.state.marks - before).toBe(marksOf(o));
      expect(g.room.state.orders.length - orders).toBe(o.pay.reduce((n, p) => n + (p.k === "items" ? p.ids.length : 0), 0));
      expect(g.inbox.get("c1")!.filter((m) => m.t === "unlock")).toHaveLength(o.pay.filter((p) => p.k === "cloth").length); // the whole crew gets the clothes
      g.run(1); expect(g.room.state.marks - before).toBe(marksOf(o)); expect(r.props.some((p) => p.id === PARCEL)).toBe(false);
    }
  });
  it("is spoiled by the wrong bell and by putting the fragile parcel down", () => {
    { const { g, r } = start(), o = take(g, r, "recall"), wrong = SHOP_IDS.find((id) => id !== o.places[0])!, c = standAt(cityHouse(wrong)); at(r, g.ids[0], c.x + 0.8, c.z); g.send(0, { t: "interact", target: `touch:${bellOf(wrong)}` }); expect(errand(g).state).toBe("failed"); }
    { const { g, r } = start(); take(g, r, "fragile"); g.run(0.5); expect(errand(g).state).toBe("run"); g.send(0, { t: "interact", target: `prop:${PARCEL}` }); g.run(0.3); g.send(0, { t: "throw", yaw: 0, pitch: 0, soft: true }); g.run(0.3); expect(errand(g).state).toBe("failed"); }
  });
});

describe("town", () => {
  it("every shop, counter, bed, hiding place and goal can be reached on foot", { timeout: 60_000 }, () => {
    const l = harbourLevel(0); makeBeds(l, 6);
    const seen = new Set<string>(), q: [number, number][] = [[0, 13]], pts: [number, number][] = [], S = 0.8;
    while (q.length) {
      const [x, z] = q.pop()!, k = `${Math.round(x / S)}|${Math.round(z / S)}`; if (seen.has(k)) continue; seen.add(k); pts.push([x, z]);
      for (const [mx, mz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const b = newBody(x, 0, z); for (let i = 0; i < 6; i++) stepBody(l, b, { seq: 0, mx, mz, yaw: 0, run: true, jump: false, crouch: false }, { water: -9, boots: false, frozen: false, float: false }, 1 / 30); if (b.y < 0.3) q.push([b.x, b.z]); }
    }
    const near = (s: { x: number; z: number }, d: number, what: string) => expect(pts.some(([x, z]) => Math.hypot(x - s.x, z - s.z) < d), what).toBe(true);
    for (const h of CITY_HOUSES) if (h.id !== "home") near(standAt(h), 0.8, h.id);
    for (const [id, p] of Object.entries(PLACES)) near(p, 1.2, id); HIDES.forEach((h, i) => near(h, 0.8, `hide ${i}`)); BEDS.forEach((b, i) => near({ x: b.x, z: b.z + 1.6 }, 0.9, `bed ${i}`)); TOUCH.forEach((t, i) => near(t, 1.4, `bell ${i}`));
    for (const h of CITY_HOUSES) expect(shopAt(counterOf(h).x, h.z1 + 1)?.id).toBe(h.id);
    for (const h of CITY_HOUSES) for (const o of CITY_HOUSES) if (h !== o) expect(h.x1 < o.x0 || o.x1 < h.x0 || h.z1 < o.z0 || o.z1 < h.z0).toBe(true);
  });
  it("leaves enough time for every job, but not much for the hard ones", { timeout: 60_000 }, () => {
    const l = harbourLevel(0), S = 0.8, free = new Map<string, [number, number]>(), key = (i: number, j: number) => `${i}|${j}`; makeBeds(l, 6);
    for (let i = -54; i <= 54; i++) for (let j = -62; j <= 24; j++) { const x = i * S, z = j * S; if (!l.walls.some((w) => !w.off && w.y0 < 1.2 && w.y1 > 0.5 && x > w.x0 - 0.36 && x < w.x1 + 0.36 && z > w.z0 - 0.36 && z < w.z1 + 0.36)) free.set(key(i, j), [i, j]); }
    const cell = (s: { x: number; z: number }) => [...free.values()].reduce((a, b) => (Math.hypot(b[0] * S - s.x, b[1] * S - s.z) < Math.hypot(a[0] * S - s.x, a[1] * S - s.z) ? b : a));
    const from = (s: { x: number; z: number }) => { const d = new Map<string, number>(), q: [number, number][] = [cell(s)]; d.set(key(...q[0]), 0); for (let n = 0; n < q.length; n++) { const [i, j] = q[n], at = d.get(key(i, j))!; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (free.has(k) && !d.has(k)) { d.set(k, at + S); q.push([i + a, j + b]); } } } return d; };
    const maps = Object.fromEntries(Object.entries(PLACES).map(([id, p]) => [id, from(p)])), cells = Object.fromEntries(Object.entries(PLACES).map(([id, p]) => [id, key(...cell(p))])), slack: Record<string, number[]> = {};
    for (let s = 1; s <= 300; s++) for (const o of dealJobs(0, [], dice(s))) if (o.places.length) { let way = 0, at: string = o.shop; for (const id of o.places) { way += maps[at].get(cells[id])!; at = id; } if (o.work === "tour" || o.work === "recall") way += o.places.length * 8; const need = way * 0.85 / 6; (slack[o.work] ??= []).push(o.seconds / need); }
    for (const [w, r] of Object.entries(slack)) expect(Math.min(...r), w).toBeGreaterThan(1.15);
    console.log(Object.entries(slack).map(([w, r]) => `${w} ${Math.min(...r).toFixed(2)} ${(r.reduce((a, b) => a + b) / r.length).toFixed(2)}`).join(", "));
  });
  it("sells meals that heal, balls and the piece in the window", () => {
    const { g, r } = start(), me = g.ids[0], pub = () => g.room.state.players.find((p) => p.id === me)!, buy = (id: ShopId) => { const c = standAt(cityHouse(id)); at(r, me, c.x, c.z); g.send(0, { t: "interact", target: `buy:${id}` }); };
    r.st.marks = 40; pub().hp = 20; buy("noodles"); expect(g.room.state.marks).toBe(37); expect(pub().hp).toBe(20);
    for (let i = 0; i < 4; i++) { g.send(0, { t: "consume" }); g.run(0.8); } expect(HEALS.bowl).toBe(100); expect(pub().hp).toBeUndefined();
    const balls = r.props.filter((p) => p.kind === "ball").length; buy("toys"); expect(r.props.filter((p) => p.kind === "ball").length).toBe(balls + 1);
    const w = g.room.state.wares!.find((x) => x.shop === "workshop")!; buy("workshop"); expect(g.room.state.orders).toContain(w.item); buy("workshop"); expect(g.room.state.orders).toHaveLength(1);
    buy("tailor"); expect(g.inbox.get("c0")!.some((m) => m.t === "unlock" && m.keep)).toBe(true); expect(g.inbox.get("c1")!.some((m) => m.t === "unlock")).toBe(false);
    r.st.marks = 0; buy("bakery"); expect(g.notes(0)).toContain("err.marks"); expect(g.room.state.marks).toBe(0);
    for (let s = 1; s < 200; s++) for (const x of dealWares(s % 4, dice(s))) { expect(x.price).toBeGreaterThan(0); expect(!!x.cloth !== !!x.item).toBe(true); }
  });
  it("has a bed for everybody; when all sleep a new day begins, once", () => {
    const { g, r } = start(3); expect(BEDS.filter((_, i) => bedStands(i, 3))).toHaveLength(9); // all six in the hotel, three in the crew's house
    const lie = (i: number, bed: number) => { at(r, g.ids[i], BEDS[bed].x, BEDS[bed].z + 1.7); g.send(i, { t: "interact", target: `bed:${bed}` }); };
    const old = errand(g).offers.map((o) => o.shop); g.room.state.players.forEach((p) => (p.hp = 50));
    lie(0, 0); lie(1, 0); expect(r.players.get(g.ids[1])!.emote).not.toBe("sleep"); lie(1, 1); lie(2, 9); g.run(1); expect(g.room.state.nightUntil).toBeUndefined(); // the fourth bed in the house of the crew is not there
    { const b = r.players.get(g.ids[0])!.body; expect([b.x, b.y, b.z].map((v) => Math.round(v * 100) / 100)).toEqual([BEDS[0].x, BED.y, BEDS[0].z + BED.feet].map((v) => Math.round(v * 100) / 100)); } // stays on the mattress
    lie(2, 8); g.run(0.2); expect(g.room.state.nightUntil).toBeDefined(); expect(g.room.state.phase).toBe("harbour");
    g.run(HEALTH.night + 0.3); expect(g.room.state.slept).toBe(true); expect(g.room.state.nightUntil).toBeUndefined(); expect(g.room.state.players.every((p) => p.hp === undefined)).toBe(true);
    expect(errand(g).state).toBe("open"); expect(errand(g).offers.filter((o) => old.includes(o.shop))).toEqual([]);
    lie(0, 0); expect(g.notes(0)).toContain("err.slept"); expect(g.room.state.round).toBe(1);
  });
  it("lets the mates sleep too, and getting up ends the night", () => {
    const { g, r } = start(1); g.send(0, { t: "mates", on: true, n: 2 }); g.run(0.2); expect(g.room.state.players).toHaveLength(3);
    at(r, g.ids[0], BEDS[1].x, BEDS[1].z + 1.7); g.send(0, { t: "interact", target: "bed:1" }); g.run(1); expect([...r.players.values()].every((p) => p.emote === "sleep")).toBe(true);
    g.send(0, { t: "in", seq: 1, mx: 0, mz: 1, yaw: Math.PI, pitch: 0, run: false, jump: false, crouch: false }); g.run(0.2); expect(g.room.state.nightUntil).toBeUndefined(); expect(g.room.state.slept).toBeUndefined();
  });
  it("hurts after a deep fall only, never for good", () => {
    const { g, r } = start(1), me = g.ids[0], pub = () => g.room.state.players.find((p) => p.id === me)!; let seq = 1;
    const fall = (h: number) => { at(r, me, 0, 15, h); r.players.get(me)!.ragdollUntil = 0; for (let i = 0; i < 75; i++) { g.send(0, { t: "in", seq: seq++, mx: 0, mz: 0, yaw: 0, pitch: 0, run: false, jump: false, crouch: false }); g.run(1 / 30); } };
    fall(3.2); expect(pub().hp).toBeUndefined(); fall(7); const left = pub().hp!; expect(left).toBeGreaterThan(50); expect(left).toBeLessThan(90);
    fall(30); expect(g.notes(0)).toContain("note.faint"); expect(pub().hp).toBeCloseTo(HEALTH.back); expect(pub().out).toBeUndefined();
  });
});
