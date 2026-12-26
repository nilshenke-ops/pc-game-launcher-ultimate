import * as THREE from "three";
import { expect, it } from "vitest";
import { Animals, MOODS, type Animal } from "../render/animals";
import { BODY, HEAD, type Kind } from "../render/beasts";
import { Kit } from "../render/kit";
import type { Game } from "../game";
import { exec, type Cmd, type Res } from "../sim/commands";
import { line, put, rich, run, world } from "./kit";
const KINDS = Object.keys(MOODS) as Kind[];
function zoo() {
  const sim = rich(world("frei")), said = new Set<string>(), seen: Record<string, Set<string>> = {}, prints: string[] = [], cam = new THREE.PerspectiveCamera();
  const body = { speed: 0, ride: null, pose: "stand", hurt: () => 0, vx: 0, vy: 0, vz: 0 }, game = { run: (c: Cmd, d?: (r: Res) => void) => { const r = exec(sim, c); d?.(r); }, state: "play", story: { cut: null }, menuT: 0, yaw: 0, third: false, body, ui: { toast: () => 0 }, audio: { play: (k: string) => said.add(k), ui: () => 0 }, view: { cam, fx: { emit: () => 0 }, prints: { add: (_g: unknown, k: string) => prints.push(k) } } };
  const z = new Animals(new THREE.Scene(), sim, game as unknown as Game), raw = z as unknown as { add(k: Kind, x: number, z: number, s: number): Animal; populate(): void }; z.l = []; raw.populate = () => undefined; const at = (x: number, zz: number) => { const p = sim.g.player; p.x = x; p.z = zz; p.y = sim.groundAt(x, zz); cam.position.set(x, p.y + 1.6, zz); cam.updateMatrixWorld(); };
  const go = (sec: number, each?: (t: number) => void) => { for (let i = 0; i < sec * 20; i++) { each?.(i / 20); game.menuT += 0.05; z.update(0.05, cam, false); for (const a of z.l) (seen[a.kind] ??= new Set()).add(a.mood); } }; return { sim, z, add: raw.add.bind(z), body, said, seen, prints, at, go };
}
it("hat klare Körper und einen eigenen Kopf für jede Art", () => { for (const k of KINDS) for (const hi of [true, false]) { const b = new Kit(hi); BODY[k](b); expect(b.parts.length).toBeLessThanOrEqual(16); for (const shut of [true, false]) { const h = new Kit(hi); HEAD[k].make(h, shut); expect(h.P.length).toBeGreaterThan(0); expect(h.P.every(Number.isFinite)).toBe(true); } expect(b.P.every(Number.isFinite)).toBe(true); expect(b.I.length / 3).toBeLessThan(k === "alter" ? 18000 : 8000); } });
it("kennt je Art mindestens vier Zustände", () => { for (const k of KINDS) expect(MOODS[k].length).toBeGreaterThanOrEqual(4); });
it("Wattläuferling schaut her, flieht vor Rennenden, lässt Spuren und Laute hören", () => {
  const q = zoo(), a = q.add("laeuferling", 0, 0, 1); q.at(0, 7); a.wait = 60; a.voice = 0; q.go(12); expect(q.seen.laeuferling).toContain("look"); const e = Math.atan2(0 - a.x, 7 - a.z); expect(Math.abs(Math.atan2(Math.sin(a.rot + a.ly - e), Math.cos(a.rot + a.ly - e)))).toBeLessThan(0.4); q.at(a.x + 2, a.z); q.body.speed = 8; const x = a.x; q.go(3); expect(q.seen.laeuferling).toContain("flee"); expect(a.x).toBeLessThan(x - 5); expect([...q.said].filter((s) => s.startsWith("v_laeuferling")).length).toBeGreaterThanOrEqual(2);
});
it("beobachtet ein laufendes Band und die Fabrik merkt nichts davon", () => {
  const q = zoo(), s = q.sim, a = put(s, "kiste", 100, 0, 90), b = put(s, "kiste", 100, 30, 90); a.inv = { rosterz: 400 }; let l; try { l = line(s, "band1", a, 1, b, 0); } catch { l = line(s, "band1", b, 1, a, 0); b.inv = { rosterz: 400 }; } run(s, 4); expect(l.ps!.length).toBeGreaterThan(0); const w = q.add("laeuferling", 112, 14, 1); w.tried = 0.1; q.at(160, 14); const before = JSON.stringify([...s.ents.values()]); q.go(30); expect(q.seen.laeuferling).toContain("watch"); expect(JSON.stringify([...s.ents.values()])).toBe(before);
});
it("schläft auf einem warmen Kessel und springt herunter, wenn er ausgeht", () => {
  const q = zoo(), k = put(q.sim, "torfkessel", 200, 0), a = q.add("laeuferling", 214, 0, 1); k.st = "run"; a.tried = 0.1; q.at(250, 0); q.go(20); expect(a.mood).toBe("sleep"); expect(a.y).toBeCloseTo(k.y + 4.95, 1); expect(Math.hypot(a.x - k.x, a.z - k.z)).toBeLessThan(1); k.st = "nofuel"; q.go(16); expect(a.mood).not.toBe("sleep"); expect(a.y).toBeCloseTo(q.sim.groundAt(a.x, a.z), 1);
});
it("trägt einen Fund herbei und übergibt ihn erst beim Spieler", () => {
  const q = zoo(), a = q.add("laeuferling", 0, 40, 1); a.tame = true; q.at(0, 0); (q.z as unknown as { load(a: Animal, i: string, n: number): void }).load(a, "muschelkalk", 2); const n = () => q.sim.g.player.inv.reduce((s, i) => s + (i?.i === "muschelkalk" ? i.n : 0), 0), n0 = n(); q.go(1); expect(n()).toBe(n0); expect(a.mood).toBe("bring"); q.go(12); expect(n()).toBe(n0 + 2); expect(a.carry).toBeNull();
});
it("Krabben drohen und fliehen, Rochen tauchen, Wächter beobachten, Mäuler öffnen sich", () => {
  const q = zoo(), c = q.add("krabbe", 0, 0, 1); q.add("rochen", 20, 0, 1); q.add("waechter", 25, 0, 1); q.add("maul", 0, 8, 1); q.at(0, 3); q.go(3); expect(q.seen.krabbe).toContain("threat"); q.at(c.x + 1, c.z); q.go(4); expect(q.seen.krabbe).toContain("flee"); q.go(50); expect(q.seen.rochen).toContain("dive"); expect(q.seen.waechter).toContain("watch"); expect(q.seen.maul).toContain("open"); for (const a of q.z.l) for (const v of [a.x, a.y, a.z, a.rot, a.ly, a.lp, a.roll]) expect(Number.isFinite(v)).toBe(true);
});
