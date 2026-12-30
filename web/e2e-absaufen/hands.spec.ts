// Playing without a window: every table only with the things that stand in the room.
import { expect, test, type Page } from "@playwright/test";
import { codeOf, ctl, errors, leaveAll, me, person, sameTill, start, state } from "./helpers";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Win = { __absaufen: { ui(): any; world: any } };
interface Seen { id: string; x: number; y: number; z: number }
const PLACE = { front: [0, 2.2], desk: [0, 0] };

/** Walks up to a table by remote control. */
async function walk(p: Page, name: string, code: string, game: string): Promise<Seen> {
  // the golden table takes no small stakes: whoever wants to stake 40 goes to another one if there is one
  const all = (await ctl("tp", code, { table: game, name })).tables.filter((x: { game: string }) => x.game === game) as (Seen & { vip?: boolean })[], t = all.find((x) => !x.vip) ?? all[0];
  await ctl("tp", code, { name, x: t.x + PLACE.front[0], y: t.y, z: t.z + PLACE.front[1] });
  await p.waitForFunction((id) => (window as unknown as Win).__absaufen.world.play.near === id, t.id);
  return t;
}
const spots = (p: Page, table: string): Promise<{ id: string; k: string; a?: string }[]> => p.evaluate((id) => (window as unknown as Win).__absaufen.world.play.spots(id).map((s: any) => ({ id: s.id, k: s.do.k, a: s.do.a })), table);
/** Turns the eyes to a thing and presses E, like a person does. False when it is gone. */
async function press(p: Page, table: string, id: string): Promise<boolean> {
  const there = await p.evaluate(([t, i]) => { const w = (window as unknown as Win).__absaufen.world.play, s = w.spots(t).find((x: any) => x.id === i); if (!s) return false; w.gaze(w.place(t, s)); return true; }, [table, id]);
  if (!there) return false;
  try { await p.waitForFunction((i) => (window as unknown as Win).__absaufen.world.play.hot?.spot.id === i, id, { timeout: 2500 }); } catch { if (!(await spots(p, table)).some((s) => s.id === id)) return false; throw Error(`${id} cannot be seen from the front`); }
  await p.keyboard.down("KeyE"); await p.waitForTimeout(60); await p.keyboard.up("KeyE"); return true;
}
const tableOf = async (p: Page, id: string) => (await state(p)).tables.find((t: { id: string }) => t.id === id);

/** What to press first, and what to press while the game runs. */
const PLAY: Record<string, [number, string[], string[]]> = {
  slots: [1, ["go"], []], roulette: [1, ["f17", "a1"], []], blackjack: [1, ["a1"], ["stand"]], helm: [1, ["go"], []], crabs: [1, ["f2", "go"], []], craps: [1, ["go"], ["roll"]],
  dice: [1, ["f1", "go"], []], allin: [1, ["go"], ["press"]], boiler: [4, ["a1"], ["cashout"]], cannon: [4, ["f0", "go"], []], depth: [4, ["up", "a1"], []], crossing: [4, ["a1"], ["leave", "step"]],
  plinko: [4, ["pump", "a1"], []], keno: [4, ["n7", "n12", "a1"], []], poker: [7, ["go"], ["draw"]], mines: [7, ["a1"], ["leave", "open"]], tower: [7, ["a1"], ["leave", "open"]], chests: [7, ["a1"], ["leave", "open"]], baccarat: [10, ["f0", "a1"], []],
};
const games = Object.keys(PLAY);

type Way = "eyes" | "keys" | "pad" | "touch";
/** The way from what is lit now to a thing, from neighbour to neighbour. */
const route = (p: Page, table: string, id: string): Promise<{ dir: number; id: string }[] | null> => p.evaluate(([t, goal]) => {
  const w = (window as unknown as Win).__absaufen.world.play, now = w.hot?.table === t ? w.hot.spot : null; if (now?.id === goal) return [];
  const key = (s: any) => s?.id ?? "", from = new Map<string, { back: string; dir: number }>(), at = new Map<string, any>([[key(now), now]]), q = [now];
  while (q.length) { const s = q.shift(); for (let d = 0; d < 4; d++) { const n = w.next(s && w.place(t, s), d); if (n && !at.has(n.id)) { at.set(n.id, n); from.set(n.id, { back: key(s), dir: d }); q.push(n); } } }
  if (!at.has(goal)) return null;
  const steps = []; for (let i = goal; i !== key(now); i = from.get(i)!.back) steps.unshift({ dir: from.get(i)!.dir, id: i }); return steps;
}, [table, id]);
const push = async (p: Page, n: number) => { for (const on of [true, false]) { await p.evaluate(([i, on]) => { (window as any).pad[i as number] = { pressed: on, touched: on, value: Number(on) }; }, [n, on]); await p.waitForTimeout(140); } };
/** Presses a button of a table with the arrow keys and E, with the cross of a controller and X, or with a finger. False when it is gone. */
async function reach(p: Page, table: string, id: string, way: Way): Promise<boolean> {
  if (way === "eyes") return press(p, table, id);
  const gone = async () => !(await spots(p, table)).some((s) => s.id === id);
  if (way === "touch") {
    const on = () => p.evaluate(([t, i]) => {
      const w = (window as unknown as Win).__absaufen.world, pl = w.play, s = pl.spots(t).find((x: any) => x.id === i); if (!s) return null; if (!pl.turn && (pl.hot?.spot.id !== i)) pl.gaze(pl.place(t, s));
      const v = pl.place(t, s).project(w.camera), k = document.querySelector("canvas")!.getBoundingClientRect(); return { x: k.left + (v.x + 1) / 2 * k.width, y: k.top + (1 - v.y) / 2 * k.height };
    }, [table, id]);
    let a = await on(); for (let still = 0, n = 0; a && still < 2 && n < 30; n++) { await p.waitForTimeout(150); const b = await on(); still = b && Math.hypot(a.x - b.x, a.y - b.y) < 3 ? still + 1 : 0; a = b; }
    if (!a) return false; await p.touchscreen.tap(a.x, a.y); return true;
  }
  for (let n = 0; n < 40; n++) { // a game that goes on changes the buttons: look for the way anew after every step
    let steps = await route(p, table, id); for (let k = 0; !steps && k < 12 && !(await gone()); k++) { await p.waitForTimeout(250); steps = await route(p, table, id); } // the view may still be moving
    if (!steps) { if (await gone()) return false; throw Error(`no way with the arrows to ${id}`); }
    if (!steps.length) { if (way === "keys") { await p.keyboard.down("KeyE"); await p.waitForTimeout(60); await p.keyboard.up("KeyE"); } else await push(p, 2); return true; }
    if (way === "keys") await p.keyboard.press(["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"][steps[0].dir]); else await push(p, [14, 12, 15, 13][steps[0].dir]);
    await p.waitForFunction((i) => { const w = (window as unknown as Win).__absaufen.world.play; return w.hot?.spot.id === i && !w.turn; }, steps[0].id, { timeout: 2000 }).catch(() => { /* gone meanwhile, or a neighbour lies closer */ });
  }
  throw Error(`${id} never lit up`);
}
const WAYS: [Way, string, number][] = [["eyes", "Hinschauen und E", 4], ["keys", "nur Pfeiltasten und E", 3], ["pad", "nur Controller", 3], ["touch", "nur Finger", 3]];
for (const [way, title, parts] of WAYS) for (let part = 0; part < parts; part++) test(`Mit den Händen, ${title}: ${games.filter((_, i) => i % parts === part).join(", ")}`, async ({ browser }) => {
  test.setTimeout(240_000);
  const p = await person(browser, "Mia", "", { hands: true, ...(way === "touch" ? { viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true } : {}) }), code = await codeOf(p); await start([p], code);
  if (way === "touch") await p.evaluate(() => (window as unknown as Win).__absaufen.world.input.unlock());
  if (way === "pad") await p.evaluate(() => { const b = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })); (window as any).pad = b; navigator.getGamepads = () => [{ id: "Test Pad", index: 0, connected: true, mapping: "standard", buttons: b, axes: [0, 0, 0, 0], timestamp: 0 } as any, null, null, null]; });
  for (const game of games.filter((_, i) => i % parts === part)) {
    const [round, first, then] = PLAY[game]; await ctl("deal", code, { n: round, game }); await ctl("time", code, { left: 280 }); await ctl("money", code, { to: 5000 });
    // the page must stand in the very deck the server has dealt: the old one may hold the same game in another place
    const seed = (await ctl("state", code)).state.seed as number;
    await p.waitForFunction(([g, n]) => { const a = (window as unknown as Win).__absaufen, s = a.ui().state; return s.phase === "round" && s.seed === n && s.tables.some((t: any) => t.game === g && a.world.play.desks.has(t.id)); }, [game, seed] as const, { timeout: 30_000 });
    const t = await walk(p, "Mia", code, game), before = (await state(p)).stats.wagered as number;
    // a table with chips on it starts by itself after a while: then its button is gone, and that is fine too
    for (const id of first) expect(await reach(p, t.id, id, way) || (await tableOf(p, t.id)).state !== "idle", `${game}: ${id}`).toBe(true);
    // the server has booked a stake and the game runs or is already over
    await expect.poll(async () => (await state(p)).stats.wagered > before, { message: `${game}: a stake was booked` }).toBe(true);
    await expect.poll(async () => {
      const now = await tableOf(p, t.id); if (now.state === "show" || now.state === "idle") return true;
      const s = await spots(p, t.id), next = then.map((a) => s.find((x) => x.k === "act" && x.a === a)).find(Boolean); if (next) await reach(p, t.id, next.id, way);
      return false;
    }, { message: `${game}: comes to an end`, timeout: 75_000, intervals: [400] }).toBe(true);
    expect(await p.locator(".ab-table").count(), "no window").toBe(0);
  }
  await sameTill([p], code); expect(errors).toEqual([]); await leaveAll([p]);
});

test("Nur mit der Tastatur: Pfeile springen von Knopf zu Knopf, Ziffern stellen den Einsatz, R startet", async ({ browser }) => {
  const p = await person(browser, "Mia", "", { hands: true }), code = await codeOf(p); await start([p], code, "roulette"); await ctl("money", code, { to: 5000 });
  const t = await walk(p, "Mia", code, "roulette"), hot = () => p.evaluate(() => (window as unknown as Win).__absaufen.world.play.hot?.spot.id ?? "");
  await p.keyboard.press("4"); await p.keyboard.press("0"); await expect.poll(async () => (await tableOf(p, t.id)).desk?.n).toBe(40);
  const seen = new Set<string>();
  for (const k of ["ArrowRight", "ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "ArrowLeft"]) { await p.keyboard.press(k); await p.waitForTimeout(450); seen.add(await hot()); }
  expect([...seen].filter(Boolean).length, [...seen].join()).toBeGreaterThan(2);
  // on with the arrows until a field of the cloth is lit, then E puts the chips there
  for (let i = 0; i < 24 && !/^f\d/.test(await hot()); i++) { await p.keyboard.press(i % 6 < 4 ? "ArrowLeft" : "ArrowUp"); await p.waitForTimeout(400); }
  expect(await hot()).toMatch(/^f\d/); await p.keyboard.press("e"); await expect.poll(async () => (await tableOf(p, t.id)).bets[0]?.amount).toBe(40);
  await p.keyboard.press("r"); await expect.poll(async () => (await tableOf(p, t.id)).state).toBe("running");
  await expect.poll(async () => (await tableOf(p, t.id)).state, { timeout: 30_000 }).toMatch(/show|idle/); await sameTill([p], code);
  // the next game starts with one press and the same stake
  await expect.poll(async () => (await tableOf(p, t.id)).state, { timeout: 30_000 }).toBe("idle");
  const at = Date.now(); await p.keyboard.press("r"); await expect.poll(async () => (await tableOf(p, t.id)).state, { intervals: [50] }).toBe("running"); expect(Date.now() - at).toBeLessThan(1500);
  expect((await tableOf(p, t.id)).bets[0].amount).toBe(40); expect(errors).toEqual([]); await leaveAll([p]);
});

test("iPad: ein Tipp auf den Knopf im Raum drückt ihn, die Knöpfe sind groß genug für Finger", async ({ browser }) => {
  const p = await person(browser, "Mia", "", { hands: true, viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true }), code = await codeOf(p); await start([p], code, "slots"); await ctl("money", code, { to: 5000 });
  const t = await walk(p, "Mia", code, "slots");
  const d = await p.evaluate((id) => { const w = (window as unknown as Win).__absaufen.world.play, v = w.spots(id).find((s: any) => s.id === "d5"), r = w.h.views.get(id).root.position; return { x: r.x + v.x, z: r.z + v.z }; }, t.id);
  await ctl("tp", code, { name: "Mia", x: d.x + 0.12, y: t.y, z: d.z + 0.72 });
  const on = (id: string) => p.evaluate(([tid, i]) => {
    const w = (window as unknown as Win).__absaufen.world, pl = w.play, s = pl.spots(tid).find((x: any) => x.id === i); if (!s) return null;
    const c = w.camera, a = pl.place(tid, s).clone().project(c), r = pl.place(tid, { ...s, x: s.x + s.w }).clone().project(c), k = document.querySelector("canvas")!.getBoundingClientRect();
    return { x: k.left + (a.x + 1) / 2 * k.width, y: k.top + (1 - a.y) / 2 * k.height, wide: Math.abs(r.x - a.x) * k.width };
  }, [t.id, id]);
  await expect.poll(async () => (await on("d5"))?.wide ?? 0, { message: "the eyes lean over the console" }).toBeGreaterThanOrEqual(44); await p.waitForTimeout(900);
  const still = async (id: string) => { let a = await on(id); await expect.poll(async () => { await p.evaluate(async () => { for (let i = 0; i < 6; i++) await new Promise((r) => requestAnimationFrame(r)); }); const b = await on(id), d = a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 99; a = b; return d; }, { intervals: [300], message: `${id} stands still in the picture` }).toBeLessThan(1); return a!; };
  await p.evaluate(() => (window as unknown as Win).__absaufen.world.input.unlock()); const seen: string[] = []; // the mouse click before had caught the pointer, an iPad never does that
  for (const id of ["dc", "d3", "d0"]) { const a = await still(id); await p.touchscreen.tap(a.x, a.y); await p.waitForTimeout(250); seen.push(`${id}@${Math.round(a.x)},${Math.round(a.y)}→${(await tableOf(p, t.id)).desk?.n}`); }
  await expect.poll(async () => (await tableOf(p, t.id)).desk?.n, { message: seen.join(" ") }).toBe(30);
  const go = await still("a1"); await p.touchscreen.tap(go.x, go.y); await expect.poll(async () => (await state(p)).stats.wagered).toBe(30);
  expect(errors).toEqual([]); await leaveAll([p]);
});

test("Controller: Steuerkreuz springt, X drückt", async ({ browser }) => {
  const p = await person(browser, "Mia", "", { hands: true }), code = await codeOf(p); await start([p], code, "helm"); await ctl("money", code, { to: 5000 });
  const t = await walk(p, "Mia", code, "helm");
  await p.evaluate(() => { const b = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })); (window as any).pad = b; navigator.getGamepads = () => [{ id: "Test Pad", index: 0, connected: true, mapping: "standard", buttons: b, axes: [0, 0, 0, 0], timestamp: 0 } as unknown as Gamepad]; });
  const push = async (n: number) => { await p.evaluate((i) => { (window as any).pad[i] = { pressed: true, touched: true, value: 1 }; }, n); await p.waitForTimeout(140); await p.evaluate((i) => { (window as any).pad[i] = { pressed: false, touched: false, value: 0 }; }, n); await p.waitForTimeout(420); };
  const hot = () => p.evaluate(() => (window as unknown as Win).__absaufen.world.play.hot?.spot.id ?? ""), seen = new Set<string>();
  for (const n of [15, 15, 13, 15, 12]) { await push(n); seen.add(await hot()); } expect(seen.size, [...seen].join()).toBeGreaterThan(2);
  for (let i = 0; i < 24 && !/^(d\d|dmin|dh|dq)$/.test(await hot()); i++) await push(i % 2 ? 13 : 15);
  const key = await hot(); await push(2); await expect.poll(async () => (await tableOf(p, t.id)).desk?.by, { message: key }).toBeTruthy();
  const way: string[] = []; for (let i = 0; i < 24 && !/^(go|a1)$/.test(await hot()); i++) { await push(/^a[23]$/.test(await hot()) ? 12 : (await hot()) === "plate" ? 14 : 15); way.push(await hot()); }
  expect(await hot(), way.join(" ")).toMatch(/^(go|a1)$/); await push(2); await expect.poll(async () => (await state(p)).stats.wagered).toBeGreaterThan(0); expect(errors).toEqual([]); await leaveAll([p]);
});

test("Zwei Personen drücken gleichzeitig: ein Einsatz, eine Kasse, und jede sieht den Druck der anderen", async ({ browser }) => {
  const a = await person(browser, "Mia", "", { hands: true }), code = await codeOf(a), b = await person(browser, "Ben", code, { hands: true }); await start([a, b], code, "slots"); await ctl("money", code, { to: 5000 });
  const t = await walk(a, "Mia", code, "slots"); await walk(b, "Ben", code, "slots"); await ctl("tp", code, { name: "Ben", x: t.x - 0.7, y: t.y, z: t.z + 2.1 });
  await Promise.all([a.keyboard.press("r"), b.keyboard.press("r")]);
  await expect.poll(async () => (await state(a)).stats.wagered).toBeGreaterThan(0); await a.waitForTimeout(600);
  const s = await tableOf(a, t.id), one = s.desk.last[0].n; expect((await state(a)).stats.wagered % one).toBe(0); await sameTill([a, b], code);
  // Ben changes the amount on the console, Mia sees it on hers
  await Promise.all([a, b].map((p) => expect.poll(async () => (await tableOf(p, t.id)).state, { timeout: 30_000 }).toBe("idle"))); await b.keyboard.press("7"); await b.keyboard.press("7");
  await expect.poll(async () => (await tableOf(a, t.id)).desk.n).toBe(77); expect((await tableOf(a, t.id)).desk.by).toBe(await me(b)); expect(errors).toEqual([]); await leaveAll([a, b]);
});

test("Fünf Bilder in der Sekunde: kein Tisch bleibt hängen, die nächste Runde startet mit einem Druck", async ({ browser }) => {
  test.setTimeout(240_000);
  const p = await person(browser, "Mia", "", { hands: true, frames: 5 }), code = await codeOf(p); await start([p], code);
  for (const [round, game] of [[1, "slots"], [1, "roulette"], [1, "crabs"], [4, "boiler"], [4, "keno"]] as const) {
    await ctl("deal", code, { n: round, game }); await ctl("time", code, { left: 280 }); await ctl("money", code, { to: 5000 });
    await p.waitForFunction((g) => { const s = (window as unknown as Win).__absaufen.ui().state; return s.phase === "round" && s.tables.some((t: any) => t.game === g); }, game);
    const t = await walk(p, "Mia", code, game); if (game !== "slots" && game !== "boiler" && game !== "keno") expect(await press(p, t.id, PLAY[game][1][0])).toBe(true);
    for (const again of [false, true]) {
      const wagered = (await state(p)).stats.wagered;
      await p.keyboard.press("r"); await expect.poll(async () => (await state(p)).stats.wagered, { message: `${game}: ${again ? "the second" : "the first"} game starts`, timeout: 8000 }).toBeGreaterThan(wagered);
      await expect.poll(async () => (await tableOf(p, t.id)).state, { message: `${game}: comes to an end`, timeout: 45_000 }).toBe("show");
      await expect.poll(async () => (await tableOf(p, t.id)).state, { message: `${game}: is free again`, timeout: 15_000 }).toBe("idle");
    }
  }
  await sameTill([p], code); expect(errors).toEqual([]); await leaveAll([p]);
});
