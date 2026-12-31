// The fair and the cable car: everything carries its passengers to the end, can be boarded on foot, and never drives through a house.
import { describe, expect, it } from "vitest";
import { harbourLevel } from "../shared/level";
import { newBody, stepBody, type Body } from "../shared/movement";
import { CABLE, CART_LAP, CAROUSEL, COASTER, COASTER_TRACK, FLUME, FLUME_TRACK, KRAKEN, locked, rideAt, rideNumber, SHIP, ridePose, RIDES, TOWER, WHEEL } from "../shared/rides";
import { TRACK_SOLID } from "../shared/park";
import type { Pose } from "../shared/wreck";
import { setup } from "./helpers";

const DT = 1 / 60, pose = (): Pose => ({ x: 0, y: 0, z: 0, on: true }), mods = (t: number) => ({ t, water: -1, boots: false, frozen: false, float: false });
const still = { mx: 0, mz: 0, yaw: 0, run: false, jump: false, crouch: false }, full = (i: number) => (RIDES[i].kind === "wheel" ? WHEEL.turn : RIDES[i].kind === "tower" ? TOWER.period * 2 : { cable: (CABLE.rest + CABLE.way) * 2, coaster: COASTER_TRACK.lap, flume: FLUME_TRACK.lap, ship: SHIP.period, kraken: KRAKEN.period, cart: CART_LAP }[RIDES[i].kind as "cable"]);
describe("Rummelplatz und Seilbahn", () => {
  const level = harbourLevel(0);
  it("jede Kabine nimmt einen die ganze Runde mit, auch wenn ein langsames Gerät Schritte auslässt", () => {
    const bad: string[] = [];
    for (let i = 0; i < RIDES.length; i++) for (const lazy of [false, true]) {
      const t0 = 200; let t = t0; const a = ridePose(i, t, pose()), b = newBody(a.x + 0.3, a.y, a.z - 0.45 * RIDES[i].hz); let worst = 0; stepBody(level, b, { seq: 0, ...still }, mods(t), DT);
      for (let n = 1; t < t0 + full(i); n++) { t += lazy && n % 7 === 0 ? 0.25 : DT; stepBody(level, b, { seq: n, ...still }, mods(t), DT); const p = ridePose(i, t, pose()); worst = Math.max(worst, Math.abs(b.x - p.x - 0.3), Math.abs(b.y - p.y), Math.abs(b.z - p.z + 0.45 * RIDES[i].hz)); }
      if (worst > 0.35) bad.push(`${RIDES[i].kind} ${RIDES[i].n} ${lazy ? "langsam" : "schnell"}: ${worst.toFixed(2)}`);
    }
    expect(bad).toEqual([]);
  }, 60_000);
  it("keine Kabine und kein Mitfahrender berührt je ein Haus, einen Mast oder ein Dach", () => {
    const bad = new Set<string>(), p = pose(), low = new Set(TRACK_SOLID.map(([a, b, c, d]) => [a, b, c, d].join())), trough = Array.from({ length: 200 }, (_, k) => ({ ...FLUME_TRACK.spot((k * FLUME_TRACK.length) / 200, { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, roll: 0 }) })), own = new Set(level.walls.filter((w) => low.has([w.x0, w.x1, w.z0, w.z1].join()) || (w.z1 < -97 && w.y1 === 1.4 && trough.some((q) => q.y < 1.6 && Math.hypot(q.x - (w.x0 + w.x1) / 2, q.z - (w.z0 + w.z1) / 2) < 2)))); // the cars run on top of their own track
    for (let i = 0; i < RIDES.length; i++) for (let t = 0; t < full(i); t += 0.1) { ridePose(i, t, p); const r = RIDES[i]; for (const w of level.walls) if (w.x0 < p.x + r.hx && w.x1 > p.x - r.hx && w.z0 < p.z + r.hz && w.z1 > p.z - r.hz && w.y0 < p.y + 2.1 && w.y1 > p.y + 0.05 && !(r.kind === "tower" && Math.abs(w.x0 + w.x1 - TOWER.x * 2) < 0.1) && !own.has(w)) bad.add(`${r.kind}: ${[w.x0, w.x1, w.z0, w.z1, w.y1].map((v) => v.toFixed(1)).join()}`); }
    expect([...bad]).toEqual([]);
  });
  it("man kann zu Fuß einsteigen: unten ist jede Kabine nur eine Stufe hoch und der Weg frei", () => {
    const walk = (from: [number, number], to: () => Pose, t0: number, seconds: number) => { const b: Body = newBody(from[0], 0, from[1]); let t = t0; for (let n = 0; n < seconds * 60; n++) { t += DT; const q = to(), dx = q.x - b.x, dz = q.z - b.z, far = Math.hypot(dx, dz) > 0.25; stepBody(level, b, { ...still, seq: n, mz: far ? 1 : 0, yaw: Math.atan2(-dx, -dz) }, mods(t), DT); } return rideAt(t, b.x, b.y, b.z); };
    const at = (x: number, z: number) => () => ({ x, y: 0, z, on: true });
    expect(walk([TOWER.x, TOWER.z + 5], at(TOWER.x, TOWER.z + 1.2), TOWER.period * 4, 3)).toBeGreaterThanOrEqual(0);
    const round = (CABLE.rest + CABLE.way) * 2; for (const [z, s, n] of [[CABLE.z0, -1, 0], [CABLE.z1, 1, 1]] as const) expect(RIDES[walk([CABLE.x + (n ? CABLE.side : -CABLE.side), z - s * 4], at(CABLE.x + (n ? CABLE.side : -CABLE.side), z), round * 4, 3)]?.n, `Seilbahn ${z}`).toBe(n);
    let got = 0; for (let t0 = 0; t0 < WHEEL.turn; t0 += 2.1) if (walk([WHEEL.x, WHEEL.z + 3], at(WHEEL.x, WHEEL.z), t0, 2.2) >= 0) got++; expect(got).toBeGreaterThan(4);
  });
  /** Walks from one place towards another and says where one ends up. */
  const go = (from: [number, number], to: [number, number], t0: number, seconds: number, y = 0) => { const b = newBody(from[0], y, from[1]); let t = t0; for (let n = 0; n < seconds * 60; n++) { t += DT; const dx = to[0] - b.x, dz = to[1] - b.z; stepBody(level, b, { ...still, seq: n, mz: Math.hypot(dx, dz) > 0.12 ? 1 : 0, yaw: Math.atan2(-dx, -dz) }, mods(t), DT); } return { b, t }; };
  it("in Achterbahn, Wildwasserbahn, Schiffschaukel und Krake steigt man zu Fuß ein und bleibt bis zum Ende sitzen", () => {
    const seat = (i: number) => { let t = 400; while (!(locked(i, t - 0.1) && !locked(i, t))) t += 0.1; return t + 0.2; }; // it has just arrived
    for (const [i, from] of [[rideNumber("coaster", 2), [-27.1, -95]], [rideNumber("flume", 1), [21.4, -98]], [rideNumber("ship", 2), [0, -92]], [rideNumber("kraken", 0), [KRAKEN.x + 2, KRAKEN.z + 9]]] as const) {
      const t0 = seat(i), p = ridePose(i, t0, pose()), via: [number, number] = RIDES[i].kind === "coaster" ? [p.x, -97.6] : RIDES[i].kind === "flume" ? [21.4, -100.8] : [p.x, p.z + 2];
      const a = go(from as unknown as [number, number], via, t0, 1.6), b = go([a.b.x, a.b.z], [p.x, p.z], a.t, 1.6, a.b.y); expect(rideAt(b.t, b.b.x, b.b.y, b.b.z), RIDES[i].kind).toBe(i);
      let t = b.t, gone = 0, high = 0; for (let n = 0; n < 60 * 90 && t < t0 + full(i) - 1; n++) { t += DT; stepBody(level, b.b, { ...still, seq: n, mz: locked(i, t) ? 1 : 0, jump: n % 90 < 3 && locked(i, t), yaw: n * 0.01 }, mods(t), DT); if (locked(i, t)) { const q = ridePose(i, t, pose()); high = Math.max(high, q.y); if (Math.hypot(q.x - b.b.x, q.z - b.b.z) > 1.4 || Math.abs(q.y - b.b.y) > 0.05) gone++; } }
      expect(gone, `${RIDES[i].kind} verliert jemanden`).toBe(0); expect(high).toBeGreaterThan(1.5);
    }
  });
  it("durch das Geländer vom Freien Fall, durch Züge und Schaukeln läuft niemand", () => {
    const rest = TOWER.period * 5 + 0.5, out = (x: number, z: number) => Math.abs(x - TOWER.x) > 1.75 || Math.abs(z - TOWER.z) > 1.75;
    for (const [dx, dz] of [[-4, 0], [4, 0], [0, -4], [-4, 1.2]] as const) { const { b } = go([TOWER.x + dx, TOWER.z + dz], [TOWER.x, TOWER.z + dz * 0.3], rest, 4); expect(out(b.x, b.z), `Turm ${dx},${dz}`).toBe(true); }
    for (let t = TOWER.period * 5; t < TOWER.period * 6; t += 1) { if (!locked(8, t) || !locked(8, t + 1.4)) continue; const { b } = go([TOWER.x, TOWER.z + 4.4], [TOWER.x, TOWER.z + 1.2], t, 1.4); expect(out(b.x, b.z), `unter dem Turm ${t}`).toBe(true); }
    const swing = SHIP.period * 5 + SHIP.rest + 8; const s = go([0, SHIP.z + 4.4], [0, SHIP.z], swing, 3).b; expect(s.z).toBeGreaterThan(SHIP.z + SHIP.hz); const k = go([KRAKEN.x, KRAKEN.z + 9], [KRAKEN.x, KRAKEN.z + 5], KRAKEN.period * 5 + KRAKEN.rest + 6, 3).b; expect(Math.hypot(k.x - KRAKEN.x, k.z - KRAKEN.z)).toBeGreaterThan(KRAKEN.r + 1);
    const inside = go([TOWER.x, TOWER.z + 4.4], [TOWER.x, TOWER.z + 1.2], rest, 3).b; expect(out(inside.x, inside.z)).toBe(false); // through the gate it works
  });
  it("Züge und Baumstämme stoßen nie zusammen und werden nicht rasend schnell", () => {
    const a = pose(), b = pose(); let near = 9, fast = 0; for (let t = 0; t < FLUME_TRACK.lap; t += 0.1) for (let i = 0; i < FLUME.boats; i++) { ridePose(rideNumber("flume", i), t, a); ridePose(rideNumber("flume", (i + 1) % FLUME.boats), t, b); near = Math.min(near, Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)); }
    expect(near).toBeGreaterThan(2.6); for (let i = 1; i < COASTER.cars; i++) for (let t = 0; t < COASTER_TRACK.lap; t += 0.1) { ridePose(rideNumber("coaster", i), t, a); ridePose(rideNumber("coaster", i - 1), t, b); expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)).toBeGreaterThan(1.4); ridePose(rideNumber("coaster", i), t + 0.1, b); fast = Math.max(fast, Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) / 0.1); }
    expect(fast).toBeGreaterThan(8); expect(fast).toBeLessThan(17);
  });
  it("das Karussell dreht einen mit", () => {
    const b = newBody(CAROUSEL.x + 3, CAROUSEL.y, CAROUSEL.z); let turned = 0, was = 0; for (let n = 0; n < 60 * 8; n++) { stepBody(level, b, { seq: n, ...still }, mods(n * DT), DT); const a = Math.atan2(b.x - CAROUSEL.x, b.z - CAROUSEL.z); turned += Math.abs(Math.atan2(Math.sin(a - was), Math.cos(a - was))) * (n ? 1 : 0); was = a; }
    expect(turned).toBeGreaterThan(2); expect(Math.hypot(b.x - CAROUSEL.x, b.z - CAROUSEL.z)).toBeLessThan(CAROUSEL.r);
  });
  it("vom Turm fällt man weich, und der Server fährt mit, auch wenn die Leitung kurz schweigt", () => {
    const g = setup(2); g.toHarbour({}); const r = g.room as unknown as { players: Map<string, { body: Body }>; now: number }, b = r.players.get(g.ids[0])!.body, p = ridePose(8, r.now, pose()); Object.assign(b, newBody(p.x + 1, p.y, p.z + 1));
    for (let i = 0; i < TOWER.period * 10; i++) g.run(0.1); const me = g.room.state.players.find((q) => q.id === g.ids[0])!; expect(me.hp ?? 100).toBe(100); expect(rideAt(r.now, b.x, b.y, b.z, 0.4)).toBe(8);
  });
});
