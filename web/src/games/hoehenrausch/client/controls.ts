// Keyboard and mouse, controller, touch – all end in the same few wishes. Keys can be changed.
export type Act = "fwd" | "back" | "left" | "right" | "jump" | "sprint" | "grab" | "use1" | "use2" | "use3" | "pull" | "emote" | "respawn" | "shop" | "look" | "photo";
export const ACTS: [Act, string, string][] = [["fwd", "Vorwärts", "KeyW"], ["left", "Links", "KeyA"], ["back", "Zurück", "KeyS"], ["right", "Rechts", "KeyD"], ["jump", "Springen / hochziehen / gleiten", "Space"], ["sprint", "Sprinten", "ShiftLeft"], ["grab", "Rettungsgriff", "KeyF"], ["pull", "Kette einholen", "KeyE"], ["shop", "Händler öffnen, Tier streicheln", "KeyB"], ["use1", "Gegenstand 1", "Digit1"], ["use2", "Gegenstand 2", "Digit2"], ["use3", "Gegenstand 3", "Digit3"], ["emote", "Gesten", "KeyG"], ["respawn", "Zum letzten Rastfeuer (halten)", "KeyR"], ["look", "Nach unten schauen", "KeyC"], ["photo", "Fotomodus", "KeyP"]];
export type Keys = Record<Act, string>;
export const DEFAULT_KEYS = Object.fromEntries(ACTS.map((a) => [a[0], a[2]])) as Keys;
export const keyName = (c: string) => ({ Space: "Leertaste", ShiftLeft: "Umschalt links", ShiftRight: "Umschalt rechts", ControlLeft: "Strg links", ControlRight: "Strg rechts", AltLeft: "Alt", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Tab: "Tab", Enter: "Enter", Mouse0: "Linke Maustaste", Mouse1: "Mausrad", Mouse2: "Rechte Maustaste" } as Record<string, string>)[c] ?? c.replace(/^Key|^Digit/, "").replace(/^Numpad/, "Num ");
export interface LookSet { sens: number; invert: boolean; padSens: number; sprintToggle: boolean }
export class Controls {
  down = new Set<string>(); hit = new Set<Act>(); mx = 0; my = 0; wheel = 0; stick = { x: 0, y: 0 }; touch = new Set<Act>(); device: "keys" | "pad" | "touch" = typeof matchMedia !== "undefined" && matchMedia("(pointer:coarse)").matches ? "touch" : "keys"; locked = false; active = false; private toggled = false; private padPrev: boolean[] = []; private off: (() => void)[] = []; onPause: () => void = () => {};
  constructor(private el: HTMLElement, public keys: Keys, public set: LookSet) {
    const on = (t: EventTarget, n: string, f: (e: never) => void, o?: AddEventListenerOptions) => { t.addEventListener(n, f as EventListener, o); this.off.push(() => t.removeEventListener(n, f as EventListener, o)); };
    on(window, "keydown", (e: KeyboardEvent) => { if (!this.active || (e.target as HTMLElement)?.closest?.("input,textarea")) return; if (e.code === "Escape") return; if (["Space", "Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code) || (e.ctrlKey && e.code !== "KeyC")) e.preventDefault(); this.device = "keys"; if (!e.repeat) this.press(e.code); });
    on(window, "keyup", (e: KeyboardEvent) => this.down.delete(e.code)); on(window, "blur", () => this.down.clear());
    on(el, "mousedown", (e: MouseEvent) => { if (!this.active) return; this.device = "keys"; if (!this.locked) { this.lock(); return; } this.press("Mouse" + e.button); }); on(window, "mouseup", (e: MouseEvent) => this.down.delete("Mouse" + e.button)); on(el, "contextmenu", (e: Event) => e.preventDefault());
    on(window, "mousemove", (e: MouseEvent) => { if (!this.active || !this.locked) return; const f = (v: number) => (Math.abs(v) > 400 ? 0 : v); this.mx += f(e.movementX) * .0023 * this.set.sens; this.my += f(e.movementY) * .0023 * this.set.sens * (this.set.invert ? -1 : 1); }); on(el, "wheel", (e: WheelEvent) => { this.wheel += Math.sign(e.deltaY); }, { passive: true });
    on(document, "pointerlockchange", () => { const l = document.pointerLockElement === el; if (this.locked && !l && this.active) this.onPause(); this.locked = l; if (!l) this.down.clear(); });
  }
  lock() { try { const p = this.el.requestPointerLock?.() as unknown as Promise<void> | undefined; p?.catch?.(() => {}); } catch { /* touch devices */ } }
  /** gives the mouse free on purpose – that is no wish for a pause */
  unlock() { this.locked = false; this.down.clear(); if (document.pointerLockElement) document.exitPointerLock(); }
  private press(code: string) { this.down.add(code); for (const [a] of ACTS) if (this.keys[a] === code) { this.hit.add(a); if (a === "sprint") this.toggled = !this.toggled; } }
  tap(a: Act) { this.hit.add(a); this.device = "touch"; }
  is(a: Act): boolean { if (this.touch.has(a)) return true; if (a === "sprint" && this.set.sprintToggle && this.device === "keys") return this.toggled; return this.down.has(this.keys[a]) || this.pad.has(a); }
  took(a: Act): boolean { return this.hit.delete(a); }
  private pad = new Set<Act>(); private px = 0; private py = 0;
  /** once per frame; returns the walking wish in view space (y = forward) */
  poll(dt: number): { x: number; y: number } {
    this.pad.clear(); this.px = this.py = 0; const g = this.active ? [...(navigator.getGamepads?.() ?? [])].find((p) => p?.connected && p.mapping === "standard") : null;
    if (g) {
      const dz = (v: number) => (Math.abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84), lx = dz(g.axes[0]), ly = dz(g.axes[1]), rx = dz(g.axes[2]), ry = dz(g.axes[3]); if (lx || ly || rx || ry || g.buttons.some((b) => b.pressed)) this.device = "pad"; this.px = lx; this.py = -ly; const c = (v: number) => v * (.35 + .65 * Math.abs(v)); this.mx += c(rx) * dt * 3.1 * this.set.padSens; this.my += c(ry) * dt * 2.2 * this.set.padSens * (this.set.invert ? -1 : 1);
      const map: [number, Act][] = [[0, "jump"], [1, "respawn"], [2, "grab"], [3, "shop"], [4, "pull"], [5, "grab"], [6, "look"], [7, "sprint"], [10, "sprint"], [12, "emote"], [14, "use1"], [13, "use2"], [15, "use3"]]; map.forEach(([i, a]) => { const p = g.buttons[i]?.pressed; if (p) { this.pad.add(a); if (!this.padPrev[i]) this.hit.add(a); } }); if (g.buttons[9]?.pressed && !this.padPrev[9]) this.onPause(); this.padPrev = g.buttons.map((b) => b.pressed);
    }
    let x = (this.is("right") ? 1 : 0) - (this.is("left") ? 1 : 0) + this.px + this.stick.x, y = (this.is("fwd") ? 1 : 0) - (this.is("back") ? 1 : 0) + this.py + this.stick.y; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < .05) this.toggled = this.toggled && this.set.sprintToggle && l > 0; return { x, y };
  }
  rumble(s: number, ms: number) { const g = navigator.getGamepads?.()?.[0] as (Gamepad & { vibrationActuator?: { playEffect(t: string, o: object): Promise<unknown> } }) | null; if (this.device === "pad") void g?.vibrationActuator?.playEffect("dual-rumble", { duration: ms, strongMagnitude: s, weakMagnitude: s * .6 }).catch(() => {}); else if (this.device === "touch") navigator.vibrate?.(Math.min(60, ms * .4)); }
  dispose() { this.off.forEach((f) => f()); this.unlock(); }
}
