// Game controller: plays the match and walks through every menu. Standard layout (Xbox, PlayStation, and most others).
import type { Engine } from "./engine";

const B = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, back: 8, start: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15 };
export interface PadState { mx: number; my: number; fire: boolean; alt: boolean; jump: boolean; crouch: boolean; walk: boolean; reload: boolean; use: boolean }
const none = (): PadState => ({ mx: 0, my: 0, fire: false, alt: false, jump: false, crouch: false, walk: false, reload: false, use: false });
/** Dead zone in the middle, then smoothly up to full. */
export function stick(x: number, y: number, dead = 0.14): [number, number] { const l = Math.hypot(x, y); if (!(l > dead)) return [0, 0]; const k = Math.min(1, (l - dead) / (0.96 - dead)) / l; return [x * k, y * k]; }

export class Pad {
  state = none(); private was: boolean[] = []; private rep = 0; private full = 0; private hold = new Set<number>(); private dev: Gamepad | null = null; private ui = false;
  constructor(private e: Engine) {}
  private get(): Gamepad | null { if (typeof navigator === "undefined" || !navigator.getGamepads) return null; let g: Gamepad | null = null; try { for (const p of navigator.getGamepads()) if (p?.connected && p.buttons.length >= 12 && (!g || p.timestamp > g.timestamp)) g = p; } catch { /* blocked by the page policy */ } return g; }
  rumble(strong: number, weak: number, ms: number) { const d = this.dev as (Gamepad & { vibrationActuator?: { playEffect?(t: string, o: object): Promise<unknown> } }) | null; try { void d?.vibrationActuator?.playEffect?.("dual-rumble", { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch(() => undefined); } catch { /* not supported */ } }
  /** Once per picture, before the match moves on. */
  update(dt: number) {
    const g = this.dev = this.get(), e = this.e; if (!g) { if (this.was.length) { this.state = none(); this.was = []; } return; }
    const down = g.buttons.map((b) => b.pressed || b.value > 0.4), hit = (i: number) => !!down[i] && !this.was[i], [lx, ly] = stick(g.axes[0] ?? 0, g.axes[1] ?? 0, e.settings.padDead), [rx, ry] = stick(g.axes[2] ?? 0, g.axes[3] ?? 0, e.settings.padDead);
    if (down.some(Boolean) || lx || ly || rx || ry) e.padUsed();
    const me = e.me, ui = e.menuMode || e.uiOpen || e.paused || !e.game || e.game.phase === "over";
    if (ui) { this.state = none(); this.menu(down, hit, lx, ly, dt); }
    else {
      if (this.ui) down.forEach((v, i) => { if (v) this.hold.add(i); }); for (const i of this.hold) if (!down[i]) this.hold.delete(i); // the press that closed a menu does nothing in the match
      const on = (i: number) => !!down[i] && !this.hold.has(i), s = this.state;
      s.mx = lx; s.my = ly; s.fire = on(B.rt); s.alt = on(B.lt); s.jump = on(B.a); s.crouch = on(B.b); s.walk = on(B.l3); s.reload = on(B.x); s.use = on(B.rb);
      const l = Math.hypot(rx, ry); this.full = l > 0.97 ? this.full + dt : 0; const v = l ? Math.pow(l, e.settings.padCurve) * 3.3 * e.settings.padSens * (this.full > 0.2 ? 1.4 : 1) * (e.isScoped() ? 0.36 : 1) * e.slow() : 0;
      if (l) e.turn(-rx * v * dt, -ry * v * 0.62 * dt * (e.settings.invertY ? -1 : 1));
      if (me && !me.alive) { if (hit(B.a) || hit(B.rt)) e.nextSpectate(); if (hit(B.rb)) e.team("takeover", e.spectate); }
      else if (me && e.ordersUntil > (e.game?.time ?? 0)) { // the list of orders is open
        const n = e.orderList().length; if (hit(B.down)) e.orderOn = (e.orderOn + 1) % n; if (hit(B.up)) e.orderOn = (e.orderOn + n - 1) % n; if (hit(B.right) || hit(B.y)) e.giveOrder(e.orderOn); if (hit(B.left) || hit(B.r3)) e.ordersUntil = -1;
      } else if (me) {
        if (hit(B.y)) e.pendingSlot = me.slot === 1 && me.secondary ? 2 : me.primary ? 1 : me.secondary ? 2 : 3;
        if (hit(B.lb)) e.nextNade(); if (hit(B.down)) e.pendingSlot = me.slot === 3 && me.shock ? 6 : 3; if (hit(B.right) && me.resonator) e.pendingSlot = 5; if (hit(B.left)) e.point(); if (hit(B.r3)) e.toggleOrders();
        if (hit(B.up) && e.game?.canBuy(me)) e.onAction("buy");
      }
      if (hit(B.back)) e.onAction("score"); if (this.was[B.back] && !down[B.back]) e.onAction("scoreUp"); if (hit(B.start)) e.onAction("pause");
    }
    this.ui = ui; this.was = down;
  }
  // ---------- menus ----------
  private menu(down: boolean[], hit: (i: number) => boolean, lx: number, ly: number, dt: number) {
    const root = document.querySelector<HTMLElement>(".np-root"); if (!root) return;
    const dx = down[B.right] ? 1 : down[B.left] ? -1 : Math.abs(lx) > 0.55 && Math.abs(lx) > Math.abs(ly) ? Math.sign(lx) : 0, dy = dx ? 0 : down[B.down] ? 1 : down[B.up] ? -1 : Math.abs(ly) > 0.55 ? Math.sign(ly) : 0;
    let go = false; if (dx || dy) { this.rep -= dt; if (this.rep <= 0) { go = true; this.rep = this.rep < -5 ? 0.38 : 0.13; } } else this.rep = -9;
    if (!go && !hit(B.a) && !hit(B.b) && !hit(B.start)) return;
    root.classList.add("np-pad");
    const layers = root.querySelectorAll<HTMLElement>(".np-dim, .np-screen, .np-click, .np-menu"), scope = layers[layers.length - 1] ?? root;
    const all = [...scope.querySelectorAll<HTMLElement>("button:not(:disabled), input, select, [data-pad]")]; if (scope.matches("[data-pad]")) all.push(scope);
    const list = all.filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(x).visibility !== "hidden"; }), cur = list.includes(document.activeElement as HTMLElement) ? document.activeElement as HTMLElement : null;
    const focus = (x?: HTMLElement | null) => { if (!x) return; x.focus({ preventScroll: true }); x.scrollIntoView({ block: "nearest", inline: "nearest" }); };
    if (hit(B.b) || (hit(B.start) && scope.classList.contains("np-dim"))) { scope.querySelector<HTMLElement>("[data-back]")?.click(); return; }
    if (!cur) { const f = list.find((x) => x.classList.contains("primary")) ?? list[0]; focus(f); if (hit(B.a) && f?.matches("[data-pad]")) f.click(); return; }
    if (hit(B.a)) { cur.click(); return; }
    if (dx && cur instanceof HTMLInputElement && cur.type === "range") { const v = Number(cur.value) + dx * Number(cur.step || 1); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(cur, String(v)); cur.dispatchEvent(new Event("input", { bubbles: true })); return; }
    if (dx && cur instanceof HTMLSelectElement) { const n = cur.selectedIndex + dx; if (n >= 0 && n < cur.options.length) { cur.selectedIndex = n; cur.dispatchEvent(new Event("change", { bubbles: true })); } return; }
    // nearest control in the wished direction
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best: HTMLElement | null = null, bd = 1e9;
    for (const x of list) {
      if (x === cur) continue; const r = x.getBoundingClientRect(), along = dx ? (dx > 0 ? r.left - a.right : a.left - r.right) : dy > 0 ? r.top - a.bottom : a.top - r.bottom; if (along < -6) continue;
      const side = dx ? Math.max(0, r.top - ay, ay - r.bottom) : Math.max(0, r.left - ax, ax - r.right), d = Math.max(0, along) + side * 2.5 + Math.abs(dx ? r.top + r.height / 2 - ay : r.left + r.width / 2 - ax) * 0.05; if (d < bd) { bd = d; best = x; }
    }
    focus(best);
  }
}
