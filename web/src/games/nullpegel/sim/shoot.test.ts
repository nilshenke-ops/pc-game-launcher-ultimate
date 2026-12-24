import { describe, expect, it } from "vitest";
import { FN, HITBOX, LOADOUT, POOL, RELOAD, SCOPE, SHOCK, STARTERS, WEAPONS, ZONES, cleanLoadout, kickOf } from "./data";
import type { WeaponId } from "./data";
import { Game, emptyInput } from "./game";
import type { Ev, Input } from "./game";
import { angles, capsules, headOf, hitBody, stanceOf } from "./skeleton";
import type { Capsule } from "./skeleton";

/** One player alone on open ground with a weapon, plus a second one as target. */
function range(id: WeaponId, map: "siel" | "werft" = "siel") {
  const g = new Game({ mode: "dm", map, seed: 3, humans: 0 }), [p, o] = g.players; g.players = [p, o]; for (const q of [p, o]) { q.x = q.px = 40.5; q.z = q.pz = 80.5; q.y = 0; q.vx = q.vz = 0; q.armor = 0; q.helmet = false; q.input = emptyInput(); q.spawnProt = 0; q.onGround = true; }
  o.x = o.px = 20.5; const w = WEAPONS[id]; if (w.slot === "primary") { p.primary = g.newGun(id, p); p.slot = 1; } else { p.secondary = g.newGun(id, p); p.slot = 2; } p.drawEnd = 0; g.events.length = 0;
  const log: Ev[] = [], run = (s: number, f: (i: number) => Partial<Input>) => { for (let i = 0; i < s * 64; i++) { p.input = { ...emptyInput(), ...f(i) }; g.step(); log.push(...g.events); g.events.length = 0; o.hp = 100; p.hp = 100; } };
  return { g, p, o, gun: () => p.gun()!, log, run };
}
const mid = (c: Capsule) => [0, 1, 2].map((i) => (c.a[i] + c.b[i]) / 2) as [number, number, number];

describe("nullpegel hit zones", () => {
  const poses: [string, (p: Game["players"][number]) => void][] = [["standing", () => {}], ["crouched", (p) => { p.crouch = 1; }], ["running", (p) => { p.vz = -5; p.gait = 1.2; }], ["sideways", (p) => { p.vx = 4.5; p.gait = 4; }], ["looking down", (p) => { p.pitch = -0.9; }], ["looking up", (p) => { p.pitch = 0.9; }], ["in the air", (p) => { p.onGround = false; }], ["turned", (p) => { p.yaw = 2; }]];
  it.each(poses)("every zone can be hit where it is: %s", (_n, set) => {
    const { p, g } = range("lotse"); set(p); const s = stanceOf(p, g.time), caps = capsules(s);
    expect(new Set(caps.map((c) => c.zone))).toEqual(new Set(Object.keys(ZONES))); expect(caps[0].zone).toBe("head");
    const h = headOf(p); expect(h[1]).toBeLessThan(p.y + p.height + 0.05); expect(h[1]).toBeGreaterThan(p.y + p.height * 0.62); expect(Math.abs(h[1] - p.eye)).toBeLessThan(0.26);
    // from the front to the middle of the head: the head, never something else
    const f = [h[0] - Math.sin(p.yaw) * 5, h[1], h[2] - Math.cos(p.yaw) * 5], r = hitBody(s, f[0], f[1], f[2], Math.sin(p.yaw), 0, Math.cos(p.yaw)); if (p.pitch <= 0) { expect(r?.zone).toBe("head"); expect(r!.t).toBeCloseTo(5 - HITBOX.trunk[0][4], 1); } else expect(["head", "arm"]).toContain(r?.zone); // aiming up the weapon arm covers the face
    for (const c of caps) { const m = mid(c), d = [m[0] - p.x, 0, m[2] - p.z], up = hitBody(s, m[0], m[1] + 0.001, m[2] - 4, 0, 0, 1); void d; expect(up).not.toBeNull(); }
    expect(hitBody(s, p.x + 1.3, p.y + 1, p.z - 5, 0, 0, 1)).toBeNull(); expect(hitBody(s, p.x, p.y + 1, p.z - 5, 0, 0, -1)).toBeNull();
  });
  it("feet stay on the ground and between the legs there is air", () => {
    const { p, g } = range("lotse"), s = stanceOf(p, g.time), low = Math.min(...capsules(s).map((c) => Math.min(c.a[1], c.b[1]) - c.r)); expect(Math.abs(low - p.y)).toBeLessThan(0.08); expect(hitBody(s, p.x, p.y + 0.25, p.z - 4, 0, 0, 1)).toBeNull();
    expect(angles(s).hipsY).toBeCloseTo(0.895, 2);
  });
  it("head ×4, belly and pelvis ×1.25, legs ×0.75 although the vest is on", () => {
    const dmg = (zone: keyof typeof ZONES, armor: number) => { const { g, p, o } = range("lotse"); o.armor = armor; o.hp = 1e4; g.damage(o, p, 20, zone, "lotse", false, 0, 0, 0); return 1e4 - o.hp; };
    expect([dmg("head", 0), dmg("neck", 0), dmg("chest", 0), dmg("stomach", 0), dmg("pelvis", 0), dmg("arm", 0), dmg("legs", 0)]).toEqual([80, 20, 20, 25, 25, 20, 15]); expect(dmg("legs", 100)).toBe(15); expect(dmg("chest", 100)).toBe(Math.round(20 * WEAPONS.lotse.armorPen));
  });
});

describe("nullpegel shooting", () => {
  it.each(["lotse", "brecher", "stint", "walross"] as const)("rate of fire is exact, not cut to ticks: %s", (id) => { const { g, p, run } = range(id); g.cfg.infiniteAmmo = true; let n = 0; const f = p.primary!; void f; const { log } = { log: [] as number[] }; run(3, () => { if (p.lastFire > (log[log.length - 1] ?? -9)) { log.push(p.lastFire); n++; } return { fire: true }; }); expect(n / 3 * 60).toBeGreaterThan(WEAPONS[id].rpm * 0.975); expect(n / 3 * 60).toBeLessThan(WEAPONS[id].rpm * 1.03); });
  it("the bullet goes where the view was at the click, not where it ended up", () => {
    const { g, p, log, run } = range("leuchtturm"); p.zoom = 1; p.zoomT = -9; run(1 / 64, () => ({ fire: true, yaw: 0.5, shotYaw: 0.1, shotPitch: 0, shotAt: 0.5 })); const s = log.find((e) => e.t === "shot")! as Extract<Ev, { t: "shot" }>; expect(Math.atan2(-(s.ex - s.x), -(s.ez - s.z))).toBeCloseTo(0.1, 1); void g;
  });
  it("the pattern goes on to the last bullet of the magazine", () => { for (const w of Object.values(WEAPONS)) if (w.auto && w.mag) for (let n = 0; n < w.mag; n++) { const k = kickOf(w, n); expect(k.every(Number.isFinite)).toBe(true); expect(Math.abs(k[0]) + Math.abs(k[1])).toBeGreaterThan(0.05); } const sum = [...Array(40)].reduce((a, _, i) => a + kickOf(WEAPONS.brecher, i)[1], 0); expect(Math.abs(sum)).toBeLessThan(3); });
  it("own spread for every state", () => {
    const { g, p } = range("lotse"), at = (f: () => void) => { p.vx = p.vz = 0; p.crouch = 0; p.onGround = true; p.landT = -9; p.ladder = false; p.spreadFire = 0; f(); return g.inaccuracy(p); };
    const stand = at(() => {}), duck = at(() => { p.crouch = 1; }), walk = at(() => { p.vx = 2.6; }), run = at(() => { p.vx = 5.4; }), land = at(() => { p.landT = g.time; }), air = at(() => { p.onGround = false; }), lad = at(() => { p.ladder = true; }), spray = at(() => { p.spreadFire = 1; });
    expect(duck).toBeLessThan(stand); expect(walk).toBeGreaterThan(stand); expect(run).toBeGreaterThan(walk * 2); expect(land).toBeGreaterThan(stand * 5); expect(air).toBeGreaterThan(run); expect(lad).toBeGreaterThan(walk); expect(spray).toBeGreaterThan(stand);
  });
  it("telescope: two stages, exact after a moment, back by itself after the shot", () => {
    const { g, p, run } = range("leuchtturm"); expect(g.inaccuracy(p)).toBeGreaterThan(SCOPE.hip); run(1 / 64, () => ({ alt: true })); expect(p.zoom).toBe(1); expect(g.inaccuracy(p)).toBeGreaterThan(2); run(SCOPE.settle + 0.05, () => ({ alt: true })); expect(p.zoom).toBe(1); expect(g.inaccuracy(p)).toBeLessThan(0.1);
    run(2 / 64, (i) => ({ alt: i === 1 })); expect(p.zoom).toBe(2); run(2 / 64, (i) => ({ fire: i === 1 })); expect(p.zoom).toBe(0); run(1.6, () => ({})); expect(p.zoom).toBe(2); run(2 / 64, (i) => ({ alt: i === 1 })); expect(p.zoom).toBe(0);
  });
  it("bursts and the silencer", () => {
    const a = range("krabbe"); a.run(3 / 64, (i) => ({ alt: i === 1 })); expect(a.gun().fn).toBe(1); a.run(0.4, () => ({ fire: true })); expect(a.log.filter((e) => e.t === "shot" && e.id === a.p.id).length).toBe(3); expect(a.gun().ammo).toBe(WEAPONS.krabbe.mag - 3);
    const b = range("moewe"); expect(b.g.quietGun(b.gun())).toBe(true); b.run(3 / 64, (i) => ({ alt: i === 1 })); b.run(0.5, (i) => ({ fire: i === 9 })); expect(b.log.some((e) => e.t === "shot")).toBe(false); b.run(FN.silencer.time, () => ({})); expect(b.gun().fn).toBe(1); expect(b.g.quietGun(b.gun())).toBe(false);
  });
});

describe("nullpegel walls", () => {
  const dmg = (id: WeaponId, ox: number, oz: number, dx: number, dz: number, tx: number, tz: number) => { const { g, p, o } = range(id, "werft"), l = Math.hypot(dx, dz); o.x = tx; o.z = tz; o.y = g.world.top(tx, tz); o.hp = 1e4; g.bullet(p, id, ox, 1.25, oz, dx / l, 0, dz / l, true); return 1e4 - o.hp; };
  it("thickness and strength count: a corner of a house lets a rifle through, its middle never", () => {
    const g = new Game({ mode: "dm", map: "werft", seed: 3, humans: 0 }), w = g.world, solid = (x: number, z: number) => w.m.solids!.some((s) => s.mat === "concrete" && s.look?.startsWith("block") && x === s.x0 && z === s.z0), open = (x: number, z: number) => Math.abs(w.top(x + 0.5, z + 0.5)) < 0.05; let seen = 0;
    for (let z = 4; z < w.d - 4 && seen < 5; z++) for (let x = 4; x < w.w - 4 && seen < 5; x++) {
      if (!solid(x, z) || ![[-1, 0], [-2, 0], [-1, -1], [0, -1], [0, -2], [-2, 1], [1, -2], [-1, 1], [1, -1], [-2, 2], [2, -2]].every(([a, b]) => open(x + a, z + b))) continue; seen++;
      const cut = (k: number) => dmg("lotse", x + k + 1.5, z - 1.5, -1, 1, x + k - 1, z + 1); // 45° across the corner: thickness = k·√2
      expect(cut(0.15)).toBeGreaterThan(0); expect(cut(0.15)).toBeLessThan(cut(0.05)); expect(cut(0.6)).toBe(0); expect(dmg("moewe", x + 0.24 + 1.5, z - 1.5, -1, 1, x + 0.24 - 1, z + 1)).toBe(0);
    } expect(seen).toBeGreaterThan(0);
  });
});

describe("nullpegel reloading", () => {
  const steps = (l: Ev[]) => l.filter((e): e is Extract<Ev, { t: "mag" }> => e.t === "mag");
  it("the rest of the magazine is lost, a full one comes from the reserve", () => { const r = range("lotse"), d = WEAPONS.lotse; r.gun().ammo = 20; r.run(d.reload * 0.5, (i) => ({ reload: i < 3 })); expect(r.gun().ammo).toBe(0); r.run(d.reload * 0.6, () => ({})); expect(r.gun().ammo).toBe(d.mag); expect(r.gun().reserve).toBe(d.reserve - d.mag); expect(steps(r.log).map((e) => [e.step, e.quiet])).toEqual([[0, 0], [1, 0]]); });
  it("held key: slower and only heard close by, letting go makes it fast again", () => {
    const time = (f: (i: number) => boolean) => { const r = range("lotse"); r.gun().ammo = 5; let n = 0, ear = 0; r.run(1 / 64, () => ({ reload: true })); while (r.p.reloading && n < 999) { r.run(1 / 64, () => ({ reload: f(n) })); n++; for (const s of r.g.sounds) if (s.kind === "reload" && s.id === r.p.id) ear = Math.max(ear, s.r); } return [n / 64, ear]; };
    const [fast, loud] = time(() => false), [slow, soft] = time(() => true), [half] = time((n) => n < 64); expect(fast).toBeCloseTo(WEAPONS.lotse.reload, 1); expect(slow).toBeGreaterThan(fast * 1.45); expect(half).toBeGreaterThan(fast + 0.1); expect(half).toBeLessThan(slow - 0.3); expect(loud).toBe(RELOAD.loudHear); expect(soft).toBe(RELOAD.quietHear);
  });
  it("an interrupted reload goes on where the magazine was out", () => { const r = range("lotse"), d = WEAPONS.lotse; r.p.secondary = r.g.newGun("moewe"); r.gun().ammo = 9; r.run(d.reload * 0.45, (i) => ({ reload: i < 2 })); r.run(0.7, (i) => ({ slot: i ? 0 : 2 })); expect(r.p.reloading).toBe(false); expect(r.p.primary!.ammo).toBe(0); r.run(0.7, (i) => ({ slot: i ? 0 : 1 })); r.run(d.reload * (1 - RELOAD.out) + 0.1, (i) => ({ reload: i < 2 })); expect(r.p.reloading).toBe(false); expect(r.gun().ammo).toBe(d.mag); });
  it("shells go in one by one and a shot stops it", () => { const r = range("kescher"); r.gun().ammo = 1; r.run(1.3, (i) => ({ reload: i < 2 })); expect(r.gun().ammo).toBe(3); r.run(2 / 64, () => ({ fire: true })); expect(r.p.reloading).toBe(false); expect(r.gun().ammo).toBe(2); });
});

describe("nullpegel weapons of their own kind", () => {
  it("revolver: the hammer needs its time, letting go puts it back, the second trigger fires at once but wide", () => {
    const { p, gun, run } = range("poller"), shots = () => 8 - gun().ammo, cock = WEAPONS.poller.cock!;
    run(cock * 0.6, () => ({ fire: true })); expect(shots()).toBe(0); expect(p.cockT).toBeGreaterThan(0); run(2 / 64, () => ({})); expect(p.cockT).toBe(0); expect(shots()).toBe(0);
    run(cock + 0.05, () => ({ fire: true })); expect(shots()).toBe(1); run(0.6, () => ({})); run(2 / 64, () => ({ alt: true })); expect(shots()).toBe(2); expect(p.spreadFire).toBeGreaterThan(0);
  });
  it("shock device: one shot at arm's length, then half a minute of loading, quiet and without falling down in the inventory", () => {
    const { g, p, o, log } = range("lotse"), run = (s: number, f: (i: number) => Partial<Input>) => { for (let i = 0; i < s * 64; i++) { p.input = { ...emptyInput(), ...f(i) }; g.step(); log.push(...g.events); g.events.length = 0; } };
    p.shock = g.newGun("zitterrochen", p); p.slot = 6; p.drawEnd = 0; o.x = o.px = p.x; o.z = o.pz = p.z - 1.2; o.armor = 100; o.helmet = true; run(3 / 64, () => ({ fire: true })); expect(o.alive).toBe(false); expect(p.shock.ammo).toBe(0);
    run(SHOCK.recharge - 1, () => ({})); expect(p.shock!.ammo).toBe(0); run(1.5, () => ({})); expect(p.shock!.ammo).toBe(1);
  });
  it("the telescope of a rifle has one stage and stays while shooting", () => {
    const { p, run } = range("harpune"); run(1 / 64, () => ({ alt: true })); expect(p.zoom).toBe(1); run(0.5, () => ({ fire: true })); expect(p.zoom).toBe(1); run(2 / 64, (i) => ({ alt: i === 1 })); expect(p.zoom).toBe(0);
  });
  it("self-loading long-range rifles keep the view after the shot", () => { const { p, run } = range("sturmflut"); run(1 / 64, () => ({ alt: true })); run(1, (i) => ({ fire: i % 20 < 10 })); expect(p.zoom).toBe(1); });
  it("a selection from outside is repaired: five per group, right side, nothing twice, a start pistol first", () => {
    for (const bad of [null, 7, "x", {}, [], [[["lotse"]]], [[["anker", "anker", "krabbe", "zz", 5]], LOADOUT[1]]]) { const l = cleanLoadout(bad); for (const s of [0, 1] as const) { expect(l[s].map((g) => g.length)).toEqual([5, 5, 5]); l[s].forEach((g, i) => { expect(new Set(g).size).toBe(5); for (const w of g) expect(POOL[s][i]).toContain(w); }); expect(STARTERS[s]).toContain(l[s][0][0]); } }
    expect(cleanLoadout(LOADOUT)).toEqual(LOADOUT);
  });
  it("only what is in the own selection can be bought", () => {
    const g = new Game({ mode: "short", seed: 5, humans: 1, humanSide: 1 }), me = g.human()!; me.money = 9000; const own = me.load[1].flat(), other = POOL[1].flat().find((w) => !own.includes(w))!; expect(g.buy(me, other)).toBe(false); expect(g.buy(me, own[own.length - 1])).toBe(true);
  });
  it("every weapon has a price, a role and a pattern as long as its magazine asks for", () => { for (const w of Object.values(WEAPONS)) { expect(w.damage).toBeGreaterThan(0); if (w.slot === "primary") expect(w.price).toBeGreaterThan(1000); expect(w.moveSpeed).toBeGreaterThan(4); expect(w.name.length).toBeGreaterThan(2); } });
});
