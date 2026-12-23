// Keyboard, mouse, touch and gamepad become one small intention record that the world reads.
import { settings } from "../settings";
import { inPanel, setUi, ui } from "../store";

export type Action = "use" | "throw" | "push" | "emotes" | "ping" | "chat" | "menu" | "item1" | "item2" | "hand1" | "hand2" | "useHand" | "stow" | "repeat" | "book" | "talk" | "talkEnd" | "useEnd";
export class InputManager {
  mx = 0; mz = 0; run = false; jump = false; crouch = false;
  yaw = 0; pitch = 0;
  stickX = 0; stickY = 0; // written by the touch joystick
  touchRun = false; touchJump = false; touchCrouch = false;
  private keys = new Set<string>();
  private pad: boolean[] = [];
  private padWait = false; // the press that closed a panel must not make the figure jump
  private off: (() => void)[] = [];
  private useHeld = false;
  constructor(private canvas: HTMLElement, private act: (a: Action) => void) {
    const on = <K extends keyof WindowEventMap>(t: EventTarget, k: K | string, f: (e: never) => void, o?: AddEventListenerOptions) => { t.addEventListener(k, f as EventListener, o); this.off.push(() => t.removeEventListener(k, f as EventListener, o)); };
    on(window, "keydown", (e: KeyboardEvent) => this.key(e, true));
    on(window, "keyup", (e: KeyboardEvent) => this.key(e, false));
    on(window, "blur", () => { this.keys.clear(); this.endUse(); this.act("talkEnd"); });
    on(document, "pointerlockchange", () => {
      const locked = document.pointerLockElement === this.canvas;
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
      if (e.button === 0) { if (ui().hand.startsWith("i_")) this.act("useHand"); else this.startUse(); } else if (e.button === 2) this.act("throw"); else if (e.button === 1) { e.preventDefault(); this.act("emotes"); }
    });
    on(window, "pointerup", (e: PointerEvent) => { if (e.pointerType === "touch") this.touches.delete(e.pointerId); else if (e.button === 0) this.endUse(); });
    on(window, "pointercancel", (e: PointerEvent) => { this.touches.delete(e.pointerId); });
    on(canvas, "pointermove", (e: PointerEvent) => this.touchMove(e));
    on(canvas, "wheel", (e: WheelEvent) => { if (document.pointerLockElement === canvas && Math.abs(e.deltaY) > 8 && performance.now() - this.wheeled > 500) { this.wheeled = performance.now(); this.act("emotes"); } }, { passive: true });
    on(canvas, "contextmenu", (e: Event) => e.preventDefault());
  }
  private releasing = false; private wheeled = 0;
  private walking(u = ui()) { const p = u.state?.phase; return p === "round" || p === "briefing" || p === "harbour" || (p === "lobby" && u.explore); }
  private playing() { const u = ui(); return u.screen === "game" && u.overlay === "none" && !u.table && u.net === "ok"; }
  lock() {
    (document.activeElement as HTMLElement | null)?.blur?.(); // or Enter and Space would press the last button again
    if (ui().touch || ui().pad || document.pointerLockElement === this.canvas) return;
    try { const r = this.canvas.requestPointerLock() as unknown as Promise<void> | undefined; r?.catch?.(() => undefined); } catch { /* not available */ }
  }
  unlock() { this.keys.clear(); if (document.pointerLockElement === this.canvas) { this.releasing = true; document.exitPointerLock(); } }
  private turn(dx: number, dy: number, k: number) {
    this.yaw -= dx * k;
    this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch - dy * k * (settings().invert ? -1 : 1)));
  }
  startUse() { if (!this.useHeld) { this.useHeld = true; this.act("use"); } }
  endUse() { if (this.useHeld) { this.useHeld = false; this.act("useEnd"); } }

  private key(e: KeyboardEvent, down: boolean) {
    const typing = (e.target as HTMLElement | null)?.matches?.("input, textarea, select");
    if (typing) return;
    const u = ui();
    if (u.screen !== "game") return;
    const k = e.code;
    if (!down) {
      this.keys.delete(k);
      if (k === "KeyE") this.endUse();
      if (k === "KeyV") this.act("talkEnd");
      return;
    }
    if (e.metaKey || (e.ctrlKey && k !== "ControlLeft" && k !== "ControlRight" && !["KeyW", "KeyA", "KeyS", "KeyD"].includes(k))) return;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(k) && u.overlay === "none" && !u.table && (this.playing() && this.walking(u))) e.preventDefault();
    if (e.ctrlKey && document.pointerLockElement) e.preventDefault();
    if (e.repeat) return;
    this.keys.add(k);
    if (this.playing() && this.walking(u) && e.target !== document.body) (e.target as HTMLElement | null)?.blur?.();
    if (k === "Escape") { this.act("menu"); return; }
    if (k === "Tab" && (u.overlay === "book" || u.overlay === "plan" || (u.overlay === "none" && !u.table && this.walking(u)))) { e.preventDefault(); this.act("book"); return; }
    if (k === "KeyR") { this.act("repeat"); return; }
    if (u.overlay !== "none" && u.overlay !== "emotes") return;
    const shift = e.shiftKey;
    switch (k) {
      case "KeyE": this.startUse(); break;
      case "KeyF": this.act("push"); break;
      case "KeyQ": this.act("emotes"); break;
      case "KeyG": this.act("ping"); break;
      case "KeyV": this.act("talk"); break;
      case "Enter": if (!document.activeElement?.closest?.("button")) { e.preventDefault(); this.act("chat"); } break;
      case "KeyX": this.act("stow"); break;
      case "Digit1": this.act(shift ? "hand1" : "item1"); break;
      case "Digit2": this.act(shift ? "hand2" : "item2"); break;
    }
  }

  // touch: the right part of the picture turns the view
  private touches = new Map<number, { x: number; y: number }>();
  private touchStart(e: PointerEvent) { this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); }
  private touchMove(e: PointerEvent) {
    const t = this.touches.get(e.pointerId);
    if (!t) return;
    this.turn(e.clientX - t.x, e.clientY - t.y, 0.0052 * settings().mouse);
    t.x = e.clientX; t.y = e.clientY;
  }

  /** Once per frame. */
  poll(dt: number) {
    const K = this.keys, blocked = !["none", "emotes"].includes(ui().overlay);
    let x = (K.has("KeyD") || K.has("ArrowRight") ? 1 : 0) - (K.has("KeyA") || K.has("ArrowLeft") ? 1 : 0) + this.stickX;
    let z = (K.has("KeyW") || K.has("ArrowUp") ? 1 : 0) - (K.has("KeyS") || K.has("ArrowDown") ? 1 : 0) + this.stickY;
    let run = K.has("ShiftLeft") || K.has("ShiftRight") || this.touchRun, jump = K.has("Space") || this.touchJump;
    let crouch = K.has("ControlLeft") || K.has("ControlRight") || K.has("KeyC") || this.touchCrouch;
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
      if (this.padWait) { if (p.buttons.some((q) => q.pressed)) { this.pad = p.buttons.map((q) => q.pressed); break; } this.padWait = false; }
      x += dz(p.axes[0]); z -= dz(p.axes[1]);
      if (!blocked) this.turn(dz(p.axes[2]) * dt * 900, dz(p.axes[3]) * dt * 700, 0.003 * settings().mouse);
      const b = p.buttons.map((q) => q.pressed), hit = (i: number) => b[i] && !this.pad[i], up = (i: number) => !b[i] && this.pad[i];
      jump ||= b[0]; run ||= b[10]; crouch ||= b[11];
      if (hit(2)) this.startUse(); if (up(2)) this.endUse();
      if (hit(7)) this.act("useHand"); if (hit(3)) this.act("stow"); if (hit(5)) this.act("repeat"); if (hit(8)) this.act("book");
      if (hit(6)) this.act("throw"); if (hit(1)) this.act("push");
      if (hit(12)) this.act("emotes"); if (hit(13)) this.act("ping"); if (hit(14)) this.act("item1"); if (hit(15)) this.act("item2");
      if (hit(4)) this.act("talk"); if (up(4)) this.act("talkEnd"); if (hit(9)) { if (ui().explore && ui().state?.phase === "lobby") setUi({ explore: false }); else this.act("menu"); }
      this.pad = b;
      break;
    }
    if (blocked) { x = z = 0; run = jump = crouch = false; }
    this.mx = Math.max(-1, Math.min(1, x)); this.mz = Math.max(-1, Math.min(1, z));
    this.run = run; this.jump = jump; this.crouch = crouch;
  }
  dispose() { this.unlock(); for (const f of this.off) f(); this.off = []; }
}
