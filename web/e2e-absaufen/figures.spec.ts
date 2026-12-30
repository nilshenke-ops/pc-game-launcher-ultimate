// The figures: feet stay on the floor in every gait, knees give way on landing, and no gesture tears a figure apart.
import { expect, test } from "@playwright/test";
import { errors, harbour, leaveAll, person } from "./helpers";

test("Figuren: Füße auf dem Boden, weiche Landung, jede Geste bleibt heil", async ({ browser }) => {
  test.setTimeout(150_000); const p = await person(browser, "Mia"); await harbour([p]);
  const r = await p.evaluate(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = (window as any).__absaufen.world, { Avatar } = await import(/* @vite-ignore */ "/src/absaufen/client/engine/avatar.ts" as string), { EMOTES } = await import(/* @vite-ignore */ "/src/absaufen/shared/balance.ts" as string);
    const make = () => new Avatar(w.assets, "low", { color: 1, helmet: 0, pattern: 0, back: 0 }, ""), pose = { speed: 0, flags: 1, emote: "", pitch: 0, vy: 0, vx: 0, vz: 0 }, out = { feet: [] as string[], knee: [0, 0, 0], bad: [] as string[], weights: true };
    /** height of the sole above the floor, for both feet */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const soles = (a: any) => { a.root.updateMatrixWorld(true); return ["footL", "footR"].map((n) => a.bones[n].matrixWorld.elements[13] - 0.18); };
    for (const [name, o] of Object.entries({ stehen: {}, gehen: { speed: 4, vz: 4 }, rennen: { speed: 6, vz: 6 }, rückwärts: { speed: 4, vz: -4 }, seitwärts: { speed: 4, vx: 4 }, geduckt: { speed: 2, vz: 2, flags: 5 } })) {
      const a = make(); let low = 9, both = 0; for (let i = 0; i < 400; i++) { a.update(1 / 60, { ...pose, ...o }); if (i < 90) continue; const s = soles(a); low = Math.min(low, ...s); both = Math.max(both, Math.min(...s)); }
      if (low < -0.05 || both > 0.075) out.feet.push(`${name}: ${low.toFixed(3)} bis ${both.toFixed(3)}`); a.dispose();
    }
    { const a = make(), twin = make(), bend = () => a.bones.shinL.rotation.x; twin.t = a.t; twin.phase = a.phase; // the twin only stands: at the end both must stand alike, whatever moment of shifting their weight it is
      for (let i = 0; i < 90; i++) a.update(1 / 60, pose); out.knee[0] = bend(); for (let i = 0; i < 40; i++) a.update(1 / 60, { ...pose, flags: 0, vy: 4 - i * 0.24 }); let most = 0; for (let i = 0; i < 90; i++) { a.update(1 / 60, pose); if (i > 3) most = Math.max(most, bend()); } out.knee[1] = most; for (let i = 0; i < 220; i++) twin.update(1 / 60, pose); out.knee[2] = bend() - twin.bones.shinL.rotation.x; twin.dispose();
      const g = a.mesh.geometry.getAttribute("skinWeight"); for (let i = 0; i < g.count; i++) if (Math.abs(g.getX(i) + g.getY(i) + g.getZ(i) + g.getW(i) - 1) > 0.01) out.weights = false; a.dispose(); }
    for (const e of [...EMOTES, "sit", "sleep"]) { const a = make(); for (let i = 0; i < 80; i++) a.update(1 / 60, { ...pose, emote: e }); a.root.updateMatrixWorld(true); for (const [n, b] of Object.entries(a.bones) as [string, { matrixWorld: { elements: number[] } }][]) { const m = b.matrixWorld.elements; if (!m.every(Number.isFinite) || Math.hypot(m[12], m[13] - 0.8, m[14]) > 1.9) out.bad.push(`${e} ${n}`); } a.dispose(); }
    return out;
  });
  expect(r.feet).toEqual([]); expect(r.bad).toEqual([]); expect(r.weights).toBe(true);
  expect(r.knee[1]).toBeGreaterThan(r.knee[0] + 0.35); expect(Math.abs(r.knee[2])).toBeLessThan(0.2);
  expect(errors).toEqual([]); await leaveAll([p]);
});
