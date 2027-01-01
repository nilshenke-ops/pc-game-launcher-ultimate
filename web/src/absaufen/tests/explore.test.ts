// The wood and the mountain: everything can be reached on foot, nothing stands in the way, and what is found stays found.
import { describe, expect, it } from "vitest";
import { BALLOONS, CATS, CAVE, DECK, DIGS, DIGS_A_DAY, FRIENDS, CHESTS, MAZE_HEART, MOUNT, OAKS, PLACES, RUNES, SCOPES, SMALL_SOLID, STARS, stoneAt, TERRACES, WOOD } from "../shared/explore";
import { harbourLevel, type Level } from "../shared/level";
import { setup } from "./helpers";
import { around, groundAt } from "../shared/movement";

/** All places one gets to on foot from the quay, in steps of half a metre: "i,j" → heights. */
export function reach(l: Level, from = l.spawn): Map<string, number[]> {
  const S = 0.5, out = new Map<string, number[]>(), todo: [number, number, number][] = [[Math.round(from.x / S), Math.round(from.z / S), 0]]; out.set(`${todo[0][0]},${todo[0][1]}`, [0]);
  const free = (x: number, y: number, z: number) => !around(l, x, y, z).walls.some((w) => !w.off && y + 1.6 > w.y0 && y + 0.45 < w.y1 && x > w.x0 - 0.33 && x < w.x1 + 0.33 && z > w.z0 - 0.33 && z < w.z1 + 0.33);
  while (todo.length) { const [i, j, y] = todo.pop()!; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, x = u * S, z = v * S, g = groundAt(l, x, z, y); if (g < -1 || g > y + 0.45 || g < y - 1.2 || !free(x, g, z)) continue; const k = `${u},${v}`, have = out.get(k); if (have?.some((h) => Math.abs(h - g) < 0.2)) continue; if (have) have.push(g); else out.set(k, [g]); todo.push([u, v, g]); } }
  return out;
}
const near = (m: Map<string, number[]>, x: number, z: number, y = 0, r = 1.6) => { for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const u = Math.round(x / 0.5) + i, v = Math.round(z / 0.5) + j; if (Math.hypot(u * 0.5 - x, v * 0.5 - z) <= r && m.get(`${u},${v}`)?.some((h) => Math.abs(h - y) < 0.7)) return true; } return false; };
describe("Flüsterwald und Möwenberg", () => {
  const l = harbourLevel(0), all = reach(l);
  it("jeder Ort ist zu Fuß zu erreichen, die Höhle erst mit offener Tür", () => {
    const spots: [string, number, number, number][] = [["Irrgarten", MAZE_HEART[0], MAZE_HEART[1] + 0.6, 0], ["Baumhaus", DECK.x0 + 0.8, DECK.z1 - 0.8, DECK.y], ["Steine", WOOD.stones.x, WOOD.stones.z, 0], ["Brücke", WOOD.pond.x, WOOD.pond.z, 0.34], ["Feuer", WOOD.fire.x, WOOD.fire.z + 1.8, 0], ...TERRACES.map(([a, , , d, y], i) => [`Stufe ${i + 1}`, a + 2.5, d - 1.5, y] as [string, number, number, number]), ["Gipfel", MOUNT.peak.x, MOUNT.peak.z + 1, 22], ["Hütte", MOUNT.hut.x, MOUNT.hut.z, MOUNT.hut.y]];
    expect(spots.filter(([, x, z, y]) => !near(all, x, z, y)).map((s) => s[0])).toEqual([]); expect(near(all, CAVE.dragon[0], CAVE.dragon[1] + 2)).toBe(false); const open = harbourLevel(0); open.cave!.off = true; expect(near(reach(open), CAVE.dragon[0], CAVE.dragon[1] + 2.5)).toBe(true); expect(OAKS.length).toBeGreaterThan(50);
  }, 30_000);
});
describe("Sterne, Runen, Katzen und Ballons", () => {
  it("alles ist erreichbar, steht frei und nicht aufeinander", () => {
    const l = harbourLevel(0); l.cave!.off = true; const all = reach(l), list: [string, number, number, number, number][] = [...STARS.map(([x, z, y], i) => [`Stern ${i}`, x, z, y, 0.9] as [string, number, number, number, number]), ...RUNES.map(([x, z], i) => [`Rune ${i}`, x, z, 0, 1.6] as never), ...CATS.map(([x, z], i) => [`Katze ${i}`, x, z, 0, 1.2] as never), ...DIGS.map(([x, z], i) => [`Hügel ${i}`, x, z, 0, 1] as never), ...SCOPES.map(([x, z, y], i) => [`Fernrohr ${i}`, x, z, y, 1.3] as never), ...BALLOONS.map(([x, z, y], i) => [`Ballon ${i}`, x, z + 2, y, 0.6] as never), ...PLACES.filter((p) => !["fountain", "clock", "lighthouse"].includes(p.id)).map((p) => [`Ort ${p.id}`, p.at[0], p.at[1], p.at[2], Math.min(3.5, p.r)] as never), ...CHESTS.map(([x, z], i) => [`Truhe ${i}`, x, z, 0, 1.6] as never), ...FRIENDS.map(([k, x, z, y], i) => [`${k} ${i}`, x, z, y, 2] as never), ["Ziege", MOUNT.goat.x, MOUNT.goat.z, MOUNT.goat.y, 1.5], ["Schneemann", MOUNT.snow.x, MOUNT.snow.z, MOUNT.snow.y, 1.5], ["Gleitschirm", MOUNT.glide.x, MOUNT.glide.z, 22, 1]];
    const bad = list.filter(([, x, z, y, r]) => { for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const u = Math.round(x / 0.5) + i, v = Math.round(z / 0.5) + j; if (Math.hypot(u * 0.5 - x, v * 0.5 - z) <= r && all.get(`${u},${v}`)?.some((h) => Math.abs(h - y) < 0.5)) return false; } return true; }).map((q) => q[0]); expect(bad).toEqual([]);
    const own = SMALL_SOLID.filter((a) => harbourLevel(0).walls.some((w) => !SMALL_SOLID.some((q) => q[0] === w.x0 && q[2] === w.z0) && w.y0 < a[5] && w.y1 > a[4] + 0.1 && w.x0 < a[1] && w.x1 > a[0] && w.z0 < a[3] && w.z1 > a[2])); expect(own).toEqual([]);
  }, 30_000);
});
type Inner = { now: number; players: Map<string, { body: { x: number; y: number; z: number; vy: number; grounded: boolean } }>; level: Level };
describe("Entdecken: der Server", () => {
  const start = (n = 1) => { const g = setup(n, { noRange: false }); g.toHarbour(); const r = g.room as unknown as Inner, body = (i = 0) => r.players.get(g.ids[i])!.body, go = (x: number, z: number, y = 0, i = 0) => { Object.assign(body(i), { x, y, z, vx: 0, vy: 0, vz: 0, grounded: true }); g.run(0.3); }, use = (t: string, i = 0) => g.send(i, { t: "interact", target: `ex:${t}` }), e = () => g.room.state.explore!; return { g, r, body, go, use, e }; };
  it("jeder Stern zählt einmal für alle, und Marken gibt es in Schritten", () => { const q = start(2), was = q.g.room.state.marks; STARS.forEach(([x, z, y], i) => { q.go(x, z, y, i % 2); q.go(x, z, y, (i + 1) % 2); }); expect([...q.e().stars].sort((a, b) => a - b)).toEqual(STARS.map((_, i) => i)); expect(q.g.room.state.marks).toBe(was + 2 * (STARS.length / 6 - 1) + 5); });
  it("drei Runen öffnen die Höhle, aus der Ferne geht nichts", () => { const q = start(); q.use("rune:0"); expect(q.e().runes).toEqual([]); q.use("dragon:0"); q.use("chest:1"); expect(q.e().chests).toEqual([]); RUNES.forEach(([x, z], i) => { q.go(x, z + 1); q.use(`rune:${i}`); q.use(`rune:${i}`); }); expect(q.e().open).toBe(true); expect(q.r.level.cave!.off).toBe(true); const was = q.g.room.state.marks; q.go(CAVE.chest[0], CAVE.chest[1] + 1); q.use("chest:1"); q.use("chest:1"); expect(q.g.room.state.marks).toBe(was + 4); });
  it("die Steine singen drei Lieder; richtig nachgespielt gibt es zwei Marken, falsch von vorn", () => {
    const q = start(), was = q.g.room.state.marks, play = (wrong = false) => { const g = q.e().song!; q.g.run(g.at - q.r.now + g.seq.length * 0.62 + 0.2); for (const k of [...g.seq]) { const n = wrong ? (k + 1) % 5 : k, [x, z] = stoneAt(n); q.go(x, z + 1); q.use(`stone:${n}`); if (wrong) return; } };
    q.go(WOOD.stones.x, WOOD.stones.z + 1.6); q.use("altar:0"); play(true); expect(q.e().song).toBeUndefined(); q.go(WOOD.stones.x, WOOD.stones.z + 1.6); q.use("altar:0"); play(); expect(q.e().song!.seq).toHaveLength(4); play(); play(); expect(q.e().sung).toBe(true); expect(q.g.room.state.marks).toBe(was + 2); q.go(WOOD.stones.x, WOOD.stones.z + 1.6); q.use("altar:0"); expect(q.e().song).toBeUndefined();
  });
  it("graben geht nur, wo heute ein Hügel ist", () => { const q = start(), no = DIGS.findIndex((_, i) => !q.e().digs.includes(i)); q.go(DIGS[no][0], DIGS[no][1]); q.use(`dig:${no}`); expect(q.e().digs).toHaveLength(DIGS_A_DAY); for (const i of [...q.e().digs]) { q.go(DIGS[i][0], DIGS[i][1]); q.use(`dig:${i}`); } expect(q.e().digs).toEqual([]); });
  it("der Ballon fliegt nur zu Stationen, an denen schon jemand war", () => { const q = start(); q.go(BALLOONS[0][0], BALLOONS[0][1] + 2); q.use("fly:3"); expect(Math.hypot(q.body().x - BALLOONS[0][0], q.body().z - BALLOONS[0][1])).toBeLessThan(4); q.go(BALLOONS[3][0], BALLOONS[3][1] + 2); q.g.run(0.3); q.use("fly:0"); expect(Math.hypot(q.body().x - BALLOONS[0][0], q.body().z - BALLOONS[0][1])).toBeLessThan(3); });
  it("vom Gipfel segelt man weit ins Land und landet sanft", () => {
    const q = start(); q.go(MOUNT.glide.x, MOUNT.glide.z, 22); q.use("glide:0"); let seq = 1, t = 0, top = 0; for (; t < 40; t += 1 / 30) { q.g.send(0, { t: "in", seq: seq++, mx: 0, mz: 0.4, yaw: Math.PI, pitch: 0, run: false, jump: false, crouch: false }); q.g.run(1 / 30); top = Math.max(top, q.body().y); if (t > 1 && q.body().grounded) break; }
    expect(t).toBeGreaterThan(8); expect(t).toBeLessThan(38); expect(q.body().z).toBeGreaterThan(-135); expect(q.body().y).toBeLessThan(5); expect(top).toBeLessThan(26);
  });
  it("Funde bleiben über den Tag hinaus, Truhen und Hügel sind neu", () => { const q = start(); q.go(...([STARS[0][0], STARS[0][1]] as [number, number])); q.go(MAZE_HEART[0], MAZE_HEART[1] + 1); q.use("chest:0"); expect(q.e().chests).toEqual([0]); (q.g.room as unknown as { freshExplore(): void }).freshExplore(); expect(q.e().stars).toEqual([0]); expect(q.e().chests).toEqual([]); expect(q.e().digs).toHaveLength(DIGS_A_DAY); });
});
describe("Die Welt ist breit", () => {
  const l = harbourLevel(0);
  it("man kommt auf mehreren Wegen in jedes Land, nicht nur geradeaus", () => {
    const lands: [string, number, number][] = [["Burg", -92, -38], ["Wald", -88, -117], ["Berg", -49, -184], ["Strand", 88, 8], ["Hof", 76, -96], ["See", 92, -160], ["Wiese", -10, -244]], doors: [string, [number, number, number, number]][] = [["Kai West", [-50, -44, 11, 20]], ["Straße West", [-50, -44, -23, -14]], ["Nordstraße West", [-50, -44, -43, -35]], ["Park West", [-45, -42, -122, -116]], ["Sport West", [-45, -42, -168, -162]], ["Kai Ost", [44, 50, 11, 20]], ["Straße Ost", [44, 50, -23, -14]], ["Nordstraße Ost", [44, 50, -43, -35]], ["Park Ost", [42, 45, -122, -116]], ["Sport Ost", [42, 45, -168, -162]], ["Sport Nord", [12, 19, -223, -220]]];
    for (const [name] of doors) { const only = harbourLevel(0); for (const [n, [x0, x1, z0, z1]] of doors) if (n !== name) only.walls.push({ x0, x1, z0, z1, y0: 0, y1: 9 }); const all = reach(only); expect([name, ...lands.filter(([, x, z]) => !near(all, x, z, 0, 2.5)).map((q) => q[0])]).toEqual([name]); }
  }, 120_000);
  it("auf die Burgmauer, auf den Ausguck, auf den Heuboden und auf den Steg kommt man zu Fuß", () => { const all = reach(l); expect(([["Mauer", -92, -53, 4.2], ["Turm", -109, -53, 4.2], ["Ausguck", 103, -28, 2.8], ["Heuboden", 60, -84, 2.8], ["Seebrücke", 120, -6, 0.34], ["Insel", 94, -206, 0], ["Saal", -101, -39, 0], ["Scheune", 70, -84, 0]] as const).filter(([, x, z, y]) => !near(all, x, z, y)).map((q) => q[0])).toEqual([]); });
});
