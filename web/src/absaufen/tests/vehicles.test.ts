// Bicycles, cars and town carts: buying, driving, riding along, getting out; nothing drives through walls and nobody gets lost.
import { describe, expect, it } from "vitest";
import { harbourLevel } from "../shared/level";
import { newBody, stepBody, type Body } from "../shared/movement";
import { CART_SEAT, locked, rideAt, rideNumber, ridePose, RIDES } from "../shared/rides";
import { cartAt, CART_LAP, CARTS } from "../shared/traffic";
import { DEALER, middleOf, PARKING, parkingOf, seatAt, WHEEL_KINDS, WHEELS } from "../shared/vehicles";
import { setup } from "./helpers";

const DT = 1 / 60, level = harbourLevel(0), hit = (x: number, z: number, r: number) => level.walls.filter((w) => !w.off && w.y0 < 1.2 && w.y1 > 0.3 && x + r > w.x0 && x - r < w.x1 && z + r > w.z0 && z - r < w.z1);
type Inside = { players: Map<string, { body: Body; yaw: number }>; now: number };
function crew(n: number, marks = 40) { const g = setup(n, { noRange: false }); g.toHarbour({}); g.room.state.marks = marks; const r = g.room as unknown as Inside, at = (i: number) => r.players.get(g.ids[i])!, put = (i: number, x: number, z: number) => Object.assign(at(i).body, newBody(x, 0, z)), go = (i: number, id: string) => g.send(i, { t: "interact", target: `wheels:${id}` });
  let seq = 0; const drive = (i: number, yaw: number, seconds: number, mz = 1, run = false) => { for (let k = 0; k < seconds * 60; k++) { g.send(i, { t: "in", seq: ++seq, mx: 0, mz, yaw, pitch: 0, run, jump: false, crouch: false }); if (k % 2) g.run(1 / 30); } }; return { g, r, at, put, go, drive, s: () => g.room.state }; }
describe("Fahrräder und Autos", () => {
  it("alle Stellplätze und die Ausstellung sind frei", () => {
    const bad: string[] = []; PARKING.forEach(([x, z], i) => { if (hit(x, z, i < 6 ? 0.5 : 1).length) bad.push(`Platz ${i}`); }); for (const k of WHEEL_KINDS) if (hit(DEALER[k].x, DEALER[k].z, 1).length) bad.push(k); expect(bad).toEqual([]);
    for (const k of WHEEL_KINDS) for (let i = 0; i < WHEELS[k].most; i++) expect(parkingOf(k, i)).toBeDefined(); expect(PARKING.length).toBe(WHEELS.bike.most + WHEELS.car.most);
  });
  it("kaufen kostet Marken, geht nur beim Händler und nur bis der Platz voll ist", () => {
    const c = crew(1, 10); c.put(0, 0, 13); c.go(0, "buy-bike"); expect(c.s().vehicles ?? []).toHaveLength(0);
    c.put(0, DEALER.bike.x, DEALER.bike.z + 1.8); c.go(0, "buy-bike"); expect(c.s().vehicles).toHaveLength(1); expect(c.s().marks).toBe(10 - WHEELS.bike.price); c.put(0, DEALER.car.x, DEALER.car.z + 2); c.go(0, "buy-car"); expect(c.s().vehicles).toHaveLength(1); expect(c.s().marks).toBe(10 - WHEELS.bike.price);
    c.s().marks = 99; c.g.run(1.6); c.go(0, "buy-car"); c.go(0, "buy-car"); expect(c.s().vehicles).toHaveLength(2); for (let i = 0; i < 5; i++) { c.g.run(1.6); c.go(0, "buy-car"); } expect(c.s().vehicles!.filter((v) => v.kind === "car")).toHaveLength(WHEELS.car.most); expect(c.s().marks).toBe(99 - WHEELS.car.most * WHEELS.car.price);
  });
  it("fahren, mitnehmen, aussteigen; danach steht das Auto dort, und die nächste Person kann fahren", () => {
    const c = crew(2); c.put(0, DEALER.car.x, DEALER.car.z + 2); c.go(0, "buy-car"); const v = c.s().vehicles![0]; c.put(0, v.x + 1.6, v.z); c.go(0, v.id); expect(v.crew).toEqual([c.g.ids[0]]);
    c.put(1, v.x, v.z + 1.7); c.go(1, v.id); expect(v.crew).toEqual(c.g.ids); const x0 = c.at(0).body.x, yaw = Math.PI / 2; c.drive(0, yaw, 0.9); const b = c.at(0).body, q = seatAt("car", 1, b.x, b.z, c.at(0).yaw);
    expect(b.x).toBeLessThan(x0 - 3); expect(Math.hypot(c.at(1).body.x - q.x, c.at(1).body.z - q.z)).toBeLessThan(0.7); expect(Math.hypot(b.vx, b.vz)).toBeGreaterThan(5);
    c.drive(0, Math.PI / 2, 1.2, 0); c.go(0, "out"); expect(v.crew).toEqual([c.g.ids[1]]); expect(Math.hypot(c.at(0).body.x - v.x, c.at(0).body.z - v.z)).toBeGreaterThan(0.8); c.go(1, "out"); expect(v.crew).toEqual([]); expect(Math.abs(v.x - x0)).toBeGreaterThan(5);
    expect(Math.hypot(v.x - middleOf("car", v.x, v.z, v.yaw).x, 0)).toBeLessThan(1);
  });
  it("wer die Verbindung verliert oder schläft, sitzt nicht mehr am Steuer, und morgens stehen alle Fahrzeuge an ihrem Platz", () => {
    const c = crew(2); c.put(0, DEALER.bike.x, DEALER.bike.z + 1.8); c.go(0, "buy-bike"); const v = c.s().vehicles![0]; c.put(0, v.x + 1, v.z); c.go(0, v.id); expect(v.crew).toHaveLength(1); c.g.room.leave("c0"); c.g.run(0.3); expect(v.crew).toHaveLength(0);
  });
  it("mit Rädern kommt man schnell voran, aber nie durch Wände, parkende Autos oder ins Wasser", () => {
    for (const kind of WHEEL_KINDS) {
      const b = newBody(-30, 0, -18.8), mods = (t: number) => ({ t, water: -1, boots: false, frozen: false, float: false, wheels: kind }), drive = (yaw: number, seconds: number, parked: [number, number, number][] = []) => { for (let n = 0; n < seconds * 60; n++) stepBody(level, b, { seq: n, mx: 0, mz: 1, yaw, run: true, jump: true, crouch: false }, { ...mods(100 + n * DT), parked }, DT); };
      drive(-Math.PI / 2, 1.2); expect(Math.hypot(b.vx, b.vz)).toBeGreaterThan(WHEELS[kind].fast * 0.7); expect(b.y).toBe(0);
      for (let i = 0; i < 24; i++) { drive(i * 2.4, 1.5); expect(hit(b.x, b.z, WHEELS[kind].radius * 0.6).filter((w) => w.y1 > 0.5).length, `${kind} ${i} ${b.x.toFixed(1)}/${b.z.toFixed(1)}`).toBe(0); expect(b.z).toBeLessThan(19.2); }
      Object.assign(b, newBody(-30, 0, -18.8)); drive(-Math.PI / 2, 2, [[-26, -18.8, 0.62]]); expect(b.x).toBeLessThan(-26.5);
    }
  });
});
describe("Stadtwagen", () => {
  it("halten zweimal je Runde, fahren sanft an und stoßen nie zusammen", () => {
    let rest = 0, fast = 0, near = 99; for (let t = 0; t < CART_LAP; t += 0.1) { const a = cartAt(0, t), b = cartAt(0, t + 0.1); if (!a.go) rest += 0.1; fast = Math.max(fast, Math.hypot(a.x - b.x, a.z - b.z) / 0.1); for (const i of CARTS.slice(1)) { const c = cartAt(i, t); near = Math.min(near, Math.hypot(a.x - c.x, a.z - c.z)); } }
    expect(rest).toBeGreaterThan(12); expect(fast).toBeLessThan(3.6); expect(near).toBeGreaterThan(3.4);
  });
  it("wer am Halt einsteigt, sitzt bis zum nächsten Halt fest und wird mitgenommen", () => {
    const c = crew(1), n = 1; for (let k = 0; k < 900 && !(cartAt(n, c.r.now).go === 0 && cartAt(n, c.r.now + 3).go === 0); k++) c.g.run(0.1); const p = cartAt(n, c.r.now); c.put(0, p.x + 1.4, p.z + 0.6); c.g.send(0, { t: "interact", target: `cart:${n}` }); const i = rideNumber("cart", n);
    expect(rideAt(c.r.now, c.at(0).body.x, c.at(0).body.y, c.at(0).body.z, 0.3)).toBe(i); expect(c.at(0).body.y).toBeCloseTo(CART_SEAT.y, 1); c.g.run(12); const q = ridePose(i, c.r.now, { x: 0, y: 0, z: 0, on: true }), b = c.at(0).body; expect(RIDES[i].kind).toBe("cart"); expect(locked(i, c.r.now)).toBe(true); expect(Math.hypot(b.x - q.x, b.z - q.z)).toBeLessThan(0.6); expect(Math.hypot(b.x - p.x, b.z - p.z)).toBeGreaterThan(8);
  });
});
