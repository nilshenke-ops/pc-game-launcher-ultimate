import { describe, expect, it, vi } from "vitest";
import { Hearing, atEar, bearing, eighth, soundKind } from "./hear";
import { pose, toView, turned } from "./tilt";
import { stick } from "./pad";
import { accept, complete, loadBook, readBook, run } from "./console";
import { DEFAULTS, loadSettings, type Settings } from "./settings";
import type { Engine } from "./engine";

describe("captions", () => {
  const me = { x: 0, y: 1.6, z: 0 };
  it("point to where the sound is, as seen from the view", () => {
    const at = (x: number, z: number, yaw = 0) => eighth(bearing(me, { x, z }, yaw)); // yaw 0 looks along -z, positive turns left
    expect([at(0, -5), at(5, -5), at(5, 0), at(0, 5), at(-5, 0)]).toEqual([0, 1, 2, 4, 6]); expect(at(-5, 0, Math.PI / 2)).toBe(0); expect(at(0, -5, Math.PI / 2)).toBe(2);
  });
  it("join steps of one person, keep two directions apart, and leave out what is too faint", () => {
    const h = new Hearing(); h.add(1, "step:stone:1", { x: 5, y: 1.6, z: 0 }, me, 2.6, false); h.add(1.4, "step:stone:3", { x: 5, y: 1.6, z: 1 }, me, 2.6, false); h.add(1.5, "step:wood:0", { x: -6, y: 5, z: 0 }, me, 2.6, false); h.add(1.5, "magin", { x: 20, y: 1.6, z: 0 }, me, 0.5, true); h.add(1.5, "imp:wood", { x: 2, y: 1.6, z: 0 }, me, 1, false);
    const c = h.captions(1.6, me, 0); expect(c.map((q) => [q.de, q.dir, q.level])).toEqual([["Schritte", 2, 0], ["Schritte", 6, 1]]); expect(h.captions(4, me, 0)).toEqual([]);
  });
  it("say who speaks, without an arrow", () => { const h = new Hearing(); h.say(1, "Enno", "Gegner bei A"); expect(h.captions(2, me, 0)).toMatchObject([{ who: "Enno", dir: -1 }]); expect(h.captions(6, me, 0)).toEqual([]); });
  it("get quieter with distance and walls", () => { expect(atEar(1, 1, false)).toBe(1); expect(atEar(1, 20, false)).toBeLessThan(atEar(1, 10, false)); expect(atEar(1, 10, true)).toBeLessThan(atEar(1, 10, false)); expect(soundKind("shot:lotse:0")?.id).toBe("shot"); expect(soundKind("constructor")).toBeNull(); });
});

describe("aiming by tilting", () => {
  const D = Math.PI / 180, view = (a: [number, number, number], b: [number, number, number], s: number) => { const v = toView(turned(pose(...a), pose(...b)), s); return [v.yaw / D, v.pitch / D]; };
  it("upright: turning the device about the vertical turns the view the same way", () => { const [y, p] = view([10, 90, 0], [15, 90, 0], 0); expect(y).toBeCloseTo(5, 1); expect(p).toBeCloseTo(0, 1); });
  it("upright: leaning the top towards you looks up", () => { const [y, p] = view([0, 80, 0], [0, 84, 0], 0); expect(y).toBeCloseTo(0, 3); expect(p).toBeCloseTo(4, 3); });
  it("works over the jump from 359 to 0 degrees", () => { expect(view([359, 90, 0], [2, 90, 0], 0)[0]).toBeCloseTo(3, 1); });
  // sideways, held upright in front of the face: the axis through the long side now points sideways
  it("sideways: both directions still fit", () => { const hold: [number, number, number] = [0, 0, -90], [y, p] = view(hold, [4, 0, -90], 90); expect(Math.abs(y)).toBeCloseTo(4, 1); expect(Math.abs(p)).toBeLessThan(0.2); expect(y).toBeGreaterThan(0); });
});

it("sticks: nothing in the dead zone, everything at the edge", () => { expect(stick(0.2, 0, 0.25)).toEqual([0, 0]); expect(stick(1, 0, 0.25)[0]).toBeCloseTo(1); expect(stick(0.3, 0, 0.25)[0]).toBeLessThan(0.1); });

function store() { const m = new Map<string, string>(); vi.stubGlobal("localStorage", { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }); return m; }
it("settings from before keep their meaning", () => { const m = store(); m.set("nullpegel.settings.v1", JSON.stringify({ aimHelp: false, rumble: true })); const s = loadSettings(); expect([s.aimHelp, s.rumble, s.padDead, s.tog.crouch]).toEqual([0, 1, 0.14, false]); });

describe("console", () => {
  const L = (de: string) => de, fake = (mode: string, online = false) => { const e = { settings: { ...DEFAULTS, keys: { ...DEFAULTS.keys } } as Settings, game: { cfg: { mode } }, me: { money: 0, alive: true }, online, book: null, change(p: Partial<Settings>) { e.settings = { ...e.settings, ...p }; }, reread() { /* nothing cached here */ } }; return e as unknown as Engine & { me: { money: number } }; };
  it("changes settings, several commands in one line", () => { store(); const e = fake("match"); run(e, "show_fps 1; fov 100", L); expect([e.settings.showFps, e.settings.fov]).toEqual([true, 100]); });
  it("cheats only in training and own games, never online", () => { store(); const a = fake("match"); run(a, "money 5000", L); expect(a.me.money).toBe(0); const b = fake("train"); run(b, "money 5000", L); expect(b.me.money).toBe(5000); const c = fake("custom", true); run(c, "money 5000", L); expect(c.me.money).toBe(0); });
  it("a short name that calls itself ends", () => { store(); const e = fake("match"); run(e, 'alias a "b"', L); run(e, 'alias b "a"', L); expect(() => run(e, "a", L)).not.toThrow(); expect(loadBook().alias).toEqual({ a: "b", b: "a" }); });
  it("completes commands", () => { store(); expect(complete("show_f")).toContain("show_fps"); expect(accept("show_f", "show_fps").trim()).toBe("show_fps"); });
  it("throws away what does not belong into the book", () => { expect(readBook({ binds: { __proto__: "x", KeyK: "help", "bad key": "x" }, alias: { help: "x" }, start: 5 })).toEqual({ binds: { KeyK: "help" }, alias: {}, start: "" }); });
});
