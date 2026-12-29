// Keys, mouse, gamepad and touch become named actions. Everything can be bound anew.
import type { PadNav } from "./padnav";
export const ACTIONS = ["fwd", "back", "left", "right", "jump", "sprint", "crouch", "use", "build", "dismantle", "rotate", "snap", "shape", "hold", "copy", "blueprint", "undo", "redo", "up", "down", "inv", "map", "log", "research", "stats", "power", "planner", "lamp", "ping", "camera", "photo", "hud", "help", "bar1", "bar2", "bar3", "bar4", "bar5", "bar6", "bar7", "bar8", "bar9", "bar10"] as const;
export type Action = (typeof ACTIONS)[number];
export const DEFAULT_KEYS: Record<Action, string> = { fwd: "KeyW", back: "KeyS", left: "KeyA", right: "KeyD", jump: "Space", sprint: "ShiftLeft", crouch: "ControlLeft", use: "KeyE", build: "KeyB", dismantle: "KeyX", rotate: "KeyR", snap: "KeyG", shape: "KeyQ", hold: "KeyU", copy: "KeyC", blueprint: "KeyN", undo: "KeyZ", redo: "KeyY", up: "PageUp", down: "PageDown", inv: "Tab", map: "KeyM", log: "KeyL", research: "KeyT", stats: "KeyJ", power: "KeyK", planner: "KeyO", lamp: "KeyF", ping: "KeyV", camera: "KeyP", photo: "F9", hud: "KeyH", help: "F1", bar1: "Digit1", bar2: "Digit2", bar3: "Digit3", bar4: "Digit4", bar5: "Digit5", bar6: "Digit6", bar7: "Digit7", bar8: "Digit8", bar9: "Digit9", bar10: "Digit0" };
const PAD: Partial<Record<Action, number>> = { jump: 0, crouch: 1, use: 2, build: 3, dismantle: 13, rotate: 14, sprint: 10, inv: 8, map: 12, copy: 15 };
/** readable name of a key on this keyboard */
const layout = new Map<string, string>(); void (navigator as unknown as { keyboard?: { getLayoutMap(): Promise<Map<string, string>> } }).keyboard?.getLayoutMap?.().then((m) => m.forEach((v, k) => layout.set(k, v))).catch(() => 0);
export const keyName = (c: string, words: Record<string, string>) => words[c] ?? (layout.get(c)?.toUpperCase() || c.replace(/^Key|^Digit/, "").replace(/^Numpad/, "Num "));
export class Input {
  keys: Record<Action, string> = { ...DEFAULT_KEYS }; private down = new Set<string>(); private act = new Set<Action>(); private once = new Set<Action>(); private rel = new Set<Action>(); private fresh = new Set<string>(); dx = 0; dy = 0; wheel = 0; btn = [false, false, false]; click = [false, false, false]; up = [false, false, false]; locked = false; sens = 1; invert = false; padOn = false; mx = 0; my = 0; touch = false;
  /** touch stick */ stick = { x: 0, y: 0 }; capture: ((code: string) => void) | null = null; /** true while the game (not a menu) has the controls */ playing = false; onLock: (on: boolean) => void = () => 0; onMenu: () => void = () => 0; /** gamepad in menus and windows */ nav: PadNav | null = null; onKey: (c: string, e: KeyboardEvent) => void = () => 0; toggles: { sprint: boolean; crouch: boolean } = { sprint: false, crouch: false }; private tog = new Set<Action>(); private off: (() => void)[] = []; private padBtn: boolean[] = []; private dragging = false; private quiet = 0;
  constructor(private el: HTMLElement) {
    const on = <T extends Event>(t: EventTarget, n: string, f: (e: T) => void, o?: AddEventListenerOptions) => { t.addEventListener(n, f as EventListener, o); this.off.push(() => t.removeEventListener(n, f as EventListener, o)); };
    on<KeyboardEvent>(window, "keydown", (e) => { if (this.capture) { e.preventDefault(); e.stopPropagation(); const c = this.capture; this.capture = null; c(e.code); return; } const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName ?? ""); this.onKey(e.code, e); if (typing) return; if (this.playing && !e.metaKey && (Object.values(this.keys).includes(e.code) || e.code === "Tab")) e.preventDefault(); if (e.repeat) return; this.down.add(e.code); if (!this.playing) return; if (e.code.startsWith("Arrow")) e.preventDefault(); this.fresh.add(e.code); for (const a of ACTIONS) if (this.keys[a] === e.code) this.press(a); });
    on<KeyboardEvent>(window, "keyup", (e) => { this.down.delete(e.code); for (const a of ACTIONS) if (this.keys[a] === e.code) this.release(a); }); on(window, "blur", () => this.clear());
    on<MouseEvent>(el, "mousedown", (e) => { if (!this.playing || this.touch) return; e.preventDefault(); if (!this.locked) { this.dragging = true; this.lock(); } this.btn[e.button] = true; this.click[e.button] = true; }); on<MouseEvent>(window, "mouseup", (e) => { this.dragging = false; if (this.btn[e.button]) { this.btn[e.button] = false; this.up[e.button] = true; } });
    on<MouseEvent>(window, "mousemove", (e) => { this.mx = e.clientX; this.my = e.clientY; if (this.playing && (this.locked || this.dragging)) { if (performance.now() < this.quiet || Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return; this.dx += e.movementX; this.dy += e.movementY; } });
    on<WheelEvent>(el, "wheel", (e) => { if (this.playing) { e.preventDefault(); this.wheel += Math.sign(e.deltaY); } }, { passive: false }); on(el, "contextmenu", (e) => e.preventDefault());
    on(document, "pointerlockchange", () => { this.locked = document.pointerLockElement === el; /* browsers report one wild jump when the pointer is caught */ this.quiet = performance.now() + 120; this.dx = this.dy = 0; if (!this.locked) this.clear(); this.onLock(this.locked); });
  }
  press(a: Action) { this.act.add(a); this.once.add(a); if (a === "sprint" || a === "crouch") { if (this.toggles[a]) { if (this.tog.has(a)) this.tog.delete(a); else this.tog.add(a); } } }
  release(a: Action) { this.act.delete(a); this.rel.add(a); }
  lock() { if (this.touch) return; try { const p = (this.el.requestPointerLock as (o?: object) => Promise<void> | void).call(this.el) as Promise<void> | void; p?.catch?.(() => 0); } catch { /* not allowed here: look by dragging */ } }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
  clear() { this.down.clear(); this.act.clear(); this.once.clear(); this.rel.clear(); this.btn = [false, false, false]; this.click = [false, false, false]; this.up = [false, false, false]; this.stick.x = this.stick.y = 0; this.dx = this.dy = 0; }
  held(a: Action) { return this.toggles[a as "sprint"] ? this.tog.has(a) : this.act.has(a); }
  hit(a: Action) { return this.once.has(a); }
  /** a bare key was pressed this frame */
  tap(code: string) { return this.fresh.has(code); }
  key(code: string) { return this.down.has(code); }
  get ctrl() { return this.down.has("ControlLeft") || this.down.has("ControlRight") || this.down.has("MetaLeft"); }
  get shift() { return this.down.has("ShiftLeft") || this.down.has("ShiftRight") || this.held("sprint"); }
  axis(): [number, number] { let x = (this.act.has("right") ? 1 : 0) - (this.act.has("left") ? 1 : 0) + this.stick.x, y = (this.act.has("fwd") ? 1 : 0) - (this.act.has("back") ? 1 : 0) + this.stick.y; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } return [x, y]; }
  poll(dt: number) {
    const g = [...(navigator.getGamepads?.() ?? [])].find((x) => x?.connected); if (!g) { this.padOn = false; return; } const z = (v: number) => (Math.abs(v) < 0.16 ? 0 : v), lx = z(g.axes[0] ?? 0), ly = z(g.axes[1] ?? 0), rx = z(g.axes[2] ?? 0), ry = z(g.axes[3] ?? 0), any = lx || ly || rx || ry || g.buttons.some((b) => b.pressed); if (any) this.padOn = true; if (!this.padOn) return;
    if (this.playing) { this.stick.x = lx; this.stick.y = -ly; this.dx += rx * Math.abs(rx) * 1500 * dt; this.dy += ry * Math.abs(ry) * 1100 * dt; } else if (this.nav) { const k = (n: number) => (g.buttons[n]?.pressed ? 1 : 0); this.nav.update(dt, lx + k(15) - k(14), ly + k(13) - k(12), ry); } g.buttons.forEach((b, i) => { const was = this.padBtn[i] ?? false; if (b.pressed === was) return; this.padBtn[i] = b.pressed; if (i === 9 && b.pressed) { this.onMenu(); return; } if (!this.playing) { if (b.pressed) { if (i === 0) this.nav?.press(); else if (i === 1) this.onMenu(); else if (i === 4 || i === 5) this.nav?.tab(i === 4 ? -1 : 1); } return; } if (i === 7 || i === 6) { const m = i === 7 ? 0 : 2; this.btn[m] = b.pressed; if (b.pressed) this.click[m] = true; else this.up[m] = true; } else if ((i === 4 || i === 5) && b.pressed) this.wheel += i === 4 ? -1 : 1; for (const a in PAD) if (PAD[a as Action] === i) if (b.pressed) this.press(a as Action); else this.release(a as Action); });
  }
  /** call at the end of a frame */
  flush() { this.once.clear(); this.fresh.clear(); this.rel.clear(); this.dx = this.dy = this.wheel = 0; this.click = [false, false, false]; this.up = [false, false, false]; }
  released(a: Action) { return this.rel.has(a); }
  dispose() { this.unlock(); for (const f of this.off) f(); }
}
