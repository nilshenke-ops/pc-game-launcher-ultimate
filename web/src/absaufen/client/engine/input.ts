// Keyboard, mouse, touch and gamepad become one small intention record that the world reads.
import { JOBS } from "../../shared/balance";
import { actOf, keyOf, padOf, type Act } from "../keys";
import { settings } from "../settings";
import { hoopOut, sportIn } from "../sportin";
import { inPanel, setUi, ui, walks } from "../store";

export type Action = "use" | "throw" | "push" | "emotes" | "ping" | "chat" | "menu" | "item1" | "item2" | "hand1" | "hand2" | "useHand" | "stow" | "repeat" | "book" | "map" | "help" | "tools" | "talk" | "talkEnd" | "useEnd" | "stopWork";
/** 0 left, 1 up, 2 right, 3 down: the keys for walking and for looking around */
const WORK_KEYS: Partial<Record<Act, number>> = { left: 0, lookLeft: 0, fwd: 1, lookUp: 1, right: 2, lookRight: 2, back: 3, lookDown: 3 };
/** What a single press does. Everything that is held is read once per frame. */
const PRESS: Partial<Record<Act, Action>> = { push: "push", emotes: "emotes", ping: "ping", talk: "talk", stow: "stow", throw: "throw", hand: "useHand", item1: "item1", item2: "item2", book: "book", map: "map", help: "help", repeat: "repeat" };
/** The table you stand at: keys, wheel, cross and fingers go there first. Each answers whether it had a use for it. */
export interface AtTable { near: string; key(id: string): boolean; jump(dir: number): boolean; touch(x: number, y: number, w: number, h: number): boolean }
const ARROWS: Partial<Record<Act, number>> = { lookLeft: 0, lookUp: 1, lookRight: 2, lookDown: 3 };
export class InputManager {
  table: AtTable | null = null;
  mx = 0; mz = 0; run = false; jump = false; crouch = false;
  yaw = 0; pitch = 0;
  stickX = 0; stickY = 0; // written by the touch joystick
  touchRun = false; touchJump = false; touchCrouch = false;
  private keys = new Set<string>();
  private pad: boolean[] = [];
  private padWait = false; // the press that closed a panel must not make the figure jump
  private off: (() => void)[] = [];
  private useHeld = false;
  constructor(private canvas: HTMLElement, private act: (a: Action) => void, private work: (k: number) => void) {
    const on = <K extends keyof WindowEventMap>(t: EventTarget, k: K | string, f: (e: never) => void, o?: AddEventListenerOptions) => { t.addEventListener(k, f as EventListener, o); this.off.push(() => t.removeEventListener(k, f as EventListener, o)); };
    on(window, "keydown", (e: KeyboardEvent) => this.key(e, true));
    on(window, "keyup", (e: KeyboardEvent) => this.key(e, false));
    on(window, "blur", () => { this.keys.clear(); this.endUse(); this.act("talkEnd"); });
    // A thumb that opens a table is still down when the window appears. Without this the browser would report the release as a click on the button below it.
    let pressed: Element | null = null;
    on(window, "pointerdown", (e: PointerEvent) => { const t = e.target as Element | null; pressed = t?.closest?.("button, a, label, input") ?? t; }, { capture: true });
    on(window, "click", (e: MouseEvent) => { if (e.detail > 0 && pressed && !pressed.isConnected) { e.preventDefault(); e.stopImmediatePropagation(); } pressed = null; }, { capture: true });
    on(document, "pointerlockchange", () => {
      const locked = document.pointerLockElement === this.canvas;
      // the browser grants the lock a moment later: whoever opened a window in the meantime needs the mouse there
      if (locked && !this.wanted) { this.unlock(); return; }
      const lost = ui().locked && !locked;
      setUi({ locked });
      // Esc leaves the lock; the browser swallows that key, so losing the lock opens the menu
      if (lost && ui().overlay === "none" && !ui().table && ui().screen === "game" && document.hasFocus() && !this.releasing) setUi({ overlay: "menu" });
      this.releasing = false;
    });
    on(document, "mousemove", (e: MouseEvent) => {
      if (document.pointerLockElement !== this.canvas) return;
      // some browsers report a single huge jump right after locking
      if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return;
      this.turn(e.movementX, e.movementY, 0.0022 * settings().mouse);
    });
    on(canvas, "pointerdown", (e: PointerEvent) => {
      if (e.pointerType === "touch") return this.touchStart(e);
      if (document.pointerLockElement !== canvas) { if (this.playing()) this.lock(); return; }
      if (ui().job) { if (e.button === 0) this.work(4); else this.act("stopWork"); return; }
      if (e.button === 0) { if (ui().hand.startsWith("i_") && !sportIn.on) this.act("useHand"); else this.startUse(); } else if (e.button === 2) this.act("throw"); else if (e.button === 1) { e.preventDefault(); this.act("emotes"); }
    });
    on(window, "pointerup", (e: PointerEvent) => { if (e.pointerType === "touch") this.touchEnd(e); else if (e.button === 0) this.endUse(); });
    on(window, "pointercancel", (e: PointerEvent) => { this.touches.delete(e.pointerId); });
    on(canvas, "pointermove", (e: PointerEvent) => this.touchMove(e));
    on(canvas, "wheel", (e: WheelEvent) => { if (this.wheel(e)) return; if (document.pointerLockElement === canvas && Math.abs(e.deltaY) > 8 && performance.now() - this.wheeled > 500) { this.wheeled = performance.now(); this.act("emotes"); } }, { passive: true });
    on(canvas, "contextmenu", (e: Event) => e.preventDefault());
  }
  /** the last wish: mouse caught or free */ private wanted = false; private releasing = false; private wheeled = 0;
  private walking(u = ui()) { const p = u.state?.phase; return p === "round" || p === "briefing" || p === "harbour" || (p === "lobby" && u.explore); }
  private playing() { const u = ui(); return u.screen === "game" && u.overlay === "none" && !u.table && u.net === "ok"; }
  lock() {
    (document.activeElement as HTMLElement | null)?.blur?.(); // or Enter and Space would press the last button again
    if (ui().touch || ui().pad || !walks() || document.pointerLockElement === this.canvas) return; // in the lobby and at the lever the mouse belongs to the buttons
    this.wanted = true;
    try { const r = this.canvas.requestPointerLock() as unknown as Promise<void> | undefined; r?.catch?.(() => undefined); } catch { /* not available */ }
  }
  unlock() { this.keys.clear(); this.wanted = false; if (document.pointerLockElement === this.canvas) { this.releasing = true; document.exitPointerLock(); } }
  private turn(dx: number, dy: number, k: number) {
    k *= sportIn.slow; this.yaw -= dx * k;
    this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch - dy * k * (settings().invert ? -1 : 1)));
  }
  startUse() { if (!this.useHeld) { this.useHeld = true; this.act("use"); } }
  endUse() { if (this.useHeld) { this.useHeld = false; this.act("useEnd"); } }

  /** At a job the keys belong to the handiwork. */
  private jobKey(k: string, act: Act | undefined): boolean {
    const j = ui().job;
    if (!j || ui().overlay !== "none") return false;
    const dir = act && WORK_KEYS[act], beat = JOBS[j.kind].way === "beat";
    if (dir !== undefined) this.work(dir);
    else if (act === "stow" || (act === "use" && !beat)) this.act("stopWork");
    else if (act === "use" || act === "jump" || k === "Enter") this.work(4);
    else return false;
    return true;
  }
  private rolled = 0;
  /** At a table the wheel changes the stake, a notch at a time. */
  private wheel(e: WheelEvent): boolean {
    if (!this.table?.near || !this.playing()) return false;
    this.wheeled = performance.now(); this.rolled += (e.deltaMode ? e.deltaY * 30 : e.deltaY) * settings().wheel;
    let used = false; while (Math.abs(this.rolled) >= 60) { used = this.table.key(this.rolled < 0 ? "dup" : "ddown") || used; this.rolled -= Math.sign(this.rolled) * 60; }
    return used || !!this.table.near;
  }
  private atTable(k: string, act: Act | undefined, e: KeyboardEvent): boolean {
    if (!this.table?.near || !this.playing() || ui().job) return false;
    const digit = /^(?:Digit|Numpad)(\d)$/.exec(k)?.[1];
    if (digit && !e.shiftKey) return this.table.key(`d${digit}`);
    if (k === "Backspace" || k === "Delete") return this.table.key("dc");
    if (k === "NumpadAdd" || k === "NumpadSubtract") return this.table.key(k === "NumpadAdd" ? "dup" : "ddown");
    const dir = act && ARROWS[act]; return dir !== undefined && this.table.jump(dir);
  }
  private lean = -1;
  /** Running and ducking can stay on after one press. */
  private stay = { run: false, crouch: false };
  private held(a: Act) { return this.keys.has(keyOf(a)) || (a === "run" && this.keys.has("ShiftRight") && actOf("ShiftRight") === "run") || (a === "crouch" && this.keys.has("ControlLeft") && actOf("ControlLeft") === "crouch"); }

  private key(e: KeyboardEvent, down: boolean) {
    const typing = (e.target as HTMLElement | null)?.matches?.("input, textarea, select");
    if (typing && down) { if (e.code !== "Escape" || e.repeat || ui().screen !== "game") return; (e.target as HTMLElement).blur(); this.act("menu"); return; } // a key let go counts wherever the focus is
    const u = ui();
    if (u.screen !== "game" || (u.catching && down)) return;
    const k = e.code, act = actOf(k), walking = this.playing() && this.walking(u);
    if (!down) {
      this.keys.delete(k);
      if (act === "use") this.endUse();
      if (act === "talk") this.act("talkEnd");
      return;
    }
    if (e.metaKey || (e.ctrlKey && k !== "ControlLeft" && k !== "ControlRight" && !(act && ["fwd", "back", "left", "right"].includes(act)))) return;
    // a focused button keeps Enter and Space, everything else belongs to the game while walking
    if (walking && u.overlay === "none" && !u.table && act && k !== "Enter") e.preventDefault();
    if (e.ctrlKey && document.pointerLockElement) e.preventDefault();
    if (e.repeat) return;
    if (this.atTable(k, act, e)) { e.preventDefault(); return; }
    this.keys.add(k);
    if (this.jobKey(k, act)) { e.preventDefault(); return; }
    if (walking && e.target !== document.body) (e.target as HTMLElement | null)?.blur?.();
    if (k === "Escape") { this.act("menu"); return; }
    if (!act) return;
    // the folder opens and closes with its own keys; at a table Tab moves the focus as everywhere
    const folder = act === "book" || act === "map" || act === "help";
    if (folder && (u.overlay === "book" || u.overlay === "plan" || (u.overlay === "none" && !u.table && this.walking(u)))) { if (k === "Tab" && u.overlay !== "none") return; e.preventDefault(); this.act(act as Action); return; }
    if (act === "repeat") { this.act("repeat"); return; }
    if (u.overlay !== "none" && u.overlay !== "emotes") return;
    if (act === "use") this.startUse();
    else if (act === "chat") { if (!document.activeElement?.closest?.("button")) { e.preventDefault(); this.act("chat"); } }
    else if ((act === "run" || act === "crouch") && settings().toggles) this.stay[act] = !this.stay[act];
    else if (act === "item1" || act === "item2") this.act(e.shiftKey && !(this.table?.near && this.playing()) ? (act === "item1" ? "hand1" : "hand2") : act); // at a table the bare digits belong to the console, there Shift uses the thing
    else if (PRESS[act] && !folder) this.act(PRESS[act]!);
  }

  // touch: the right part of the picture turns the view
  private touches = new Map<number, { x: number; y: number; way: number; at: number }>();
  /** A short tap that did not turn the view is a press on whatever lies under the finger. */
  private touchEnd(e: PointerEvent) {
    const t = this.touches.get(e.pointerId); this.touches.delete(e.pointerId); if (!t || t.way > 14 || e.timeStamp - t.at > 450 || e.type !== "pointerup") return;
    this.tapAt(e.clientX, e.clientY);
  }
  /** Also called for a tap in the corner where the stick appears. */
  tapAt(x: number, y: number) {
    if (!this.playing()) return;
    const r = this.canvas.getBoundingClientRect(); this.table?.touch(x - r.left, y - r.top, r.width, r.height);
  }
  private touchStart(e: PointerEvent) {
    // laptops with a touch screen: while the mouse is caught, the browser reports the same place for every finger
    if (document.pointerLockElement) return this.unlock();
    this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY, way: 0, at: e.timeStamp }); // the finger's own clock: a slow page must not turn a tap into a long press
  }
  private touchMove(e: PointerEvent) {
    const t = this.touches.get(e.pointerId);
    if (!t) return;
    this.turn(e.clientX - t.x, e.clientY - t.y, 0.0052 * settings().mouse);
    t.way += Math.hypot(e.clientX - t.x, e.clientY - t.y); t.x = e.clientX; t.y = e.clientY;
  }

  /** Once per frame. */
  poll(dt: number) {
    const on = (a: Act) => (this.held(a) ? 1 : 0), blocked = !["none", "emotes"].includes(ui().overlay), toggles = settings().toggles;
    let x = on("right") - on("left") + this.stickX, z = on("fwd") - on("back") + this.stickY;
    let run = (toggles ? this.stay.run : !!on("run")) || this.touchRun, jump = !!on("jump") || this.touchJump, crouch = (toggles ? this.stay.crouch : !!on("crouch")) || this.touchCrouch;
    if (!x && !z) this.stay.run = false; // standing still ends the run
    if (!blocked && !ui().job && !ui().table) this.turn((on("lookRight") - on("lookLeft")) * dt * 620, (on("lookDown") - on("lookUp")) * dt * 420, 0.003 * settings().mouse);
    const pads = navigator.getGamepads?.() ?? [];
    for (const p of pads) {
      if (!p || !p.connected || p.mapping !== "standard") continue;
      const dz = (v: number) => (Math.abs(v) < 0.16 ? 0 : v), start = p.buttons[9]?.pressed && !this.pad[9];
      if (inPanel()) {
        this.endUse(); this.padWait = true;
        this.pad = p.buttons.map((q) => q.pressed);
        if (start) this.act("menu");
        break;
      }
      if (ui().job) {
        const b = p.buttons.map((q) => q.pressed), hit = (i: number) => b[i] && !this.pad[i], [ax, ay] = p.axes;
        const lean = Math.max(Math.abs(ax), Math.abs(ay)) < 0.55 ? -1 : Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? 0 : 2) : ay < 0 ? 1 : 3;
        const dir = hit(14) ? 0 : hit(12) ? 1 : hit(15) ? 2 : hit(13) ? 3 : lean !== this.lean ? lean : -1;
        const beat = hit(0) || hit(2), stop = hit(1), menu = hit(9); // read before the state of the buttons moves on
        this.endUse(); this.lean = lean; this.pad = b; this.padWait = true;
        if (dir >= 0) this.work(dir); else if (beat) this.work(4); else if (stop) this.act("stopWork"); else if (menu) this.act("menu");
        break;
      }
      if (this.padWait) { if (p.buttons.some((q) => q.pressed)) { this.pad = p.buttons.map((q) => q.pressed); break; } this.padWait = false; }
      x += dz(p.axes[0]); z -= dz(p.axes[1]);
      if (!blocked) this.turn(dz(p.axes[2]) * dt * 900, dz(p.axes[3]) * dt * 700, 0.003 * settings().mouse);
      const b = p.buttons.map((q) => q.pressed), hit = (i: number) => b[i] && !this.pad[i], up = (i: number) => !b[i] && this.pad[i];
      if (this.table?.near && !blocked) for (const [i, d] of [[14, 0], [12, 1], [15, 2], [13, 3]] as const) if (hit(i)) { this.table.jump(d); this.pad[i] = true; } // the cross belongs to the table
      const is = (a: Act) => !!b[padOf(a)!], press = (a: Act) => hit(padOf(a)!), let_ = (a: Act) => up(padOf(a)!);
      jump ||= is("jump");
      if (toggles) { for (const a of ["run", "crouch"] as const) if (press(a)) this.stay[a] = !this.stay[a]; } else { run ||= is("run"); crouch ||= is("crouch"); }
      if (press("use")) this.startUse(); if (let_("use")) this.endUse();
      for (const a of ["hand", "stow", "repeat", "book", "throw", "push", "emotes", "ping", "item1", "item2"] as const) if (press(a)) this.act(PRESS[a]!);
      if (press("talk")) this.act("talk"); if (let_("talk")) this.act("talkEnd"); if (hit(9)) { if (ui().explore && ui().state?.phase === "lobby") setUi({ explore: false }); else this.act("menu"); }
      this.pad = b;
      break;
    }
    if (performance.now() < hoopOut.jump) jump = true;
    if (blocked || ui().job) { x = z = 0; run = jump = crouch = false; }
    this.mx = Math.max(-1, Math.min(1, x)); this.mz = Math.max(-1, Math.min(1, z));
    this.run = run; this.jump = jump; this.crouch = crouch;
  }
  dispose() { this.unlock(); for (const f of this.off) f(); this.off = []; }
}
