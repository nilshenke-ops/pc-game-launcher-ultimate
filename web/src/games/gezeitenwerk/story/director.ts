// Tells the story: radio, cut scenes, first steps, the end.
import * as THREE from "three";
import { RADIO } from "../data/story";
import type { SimEvent } from "../sim/types";
import { getLang, t } from "../ui/i18n";
import { Fleet } from "../render/fleet";
import type { Game } from "../game";
import { TUTORIAL } from "./tutorial";
interface Shot { a: number[]; b?: number[]; la: number[]; lb?: number[]; d: number; cap?: string; fov?: number; at?: () => void }
interface Cut { shots: Shot[]; end?: () => void }
export class Director {
  cut: Cut | null = null; private i = 0; private s = 0; private q: { id: string; who: string; text: string; left: number }[] = []; private pause = 1; final = false; fleet: Fleet | null = null; private forced: string | undefined; private day0 = 0; private wait: (() => void)[] = []; private done = 0;
  constructor(private g: Game) {}
  reset() { this.g.audio.hush(); this.cut = null; this.q = []; this.final = false; this.pause = 1; this.wait = []; this.fleet = new Fleet(this.g.sim); this.g.ui.subtitle(null); }
  /** the fleet belongs to a world: a corrected one needs its own */
  refit(t: number) { this.fleet = new Fleet(this.g.sim); this.fleet.t = t; }
  stop() { this.reset(); this.g.ui.cinema(false); }
  // ---- radio ----
  say(id: string, front = false) { const r = RADIO.find((m) => m.id === id), text = t(`radio.${id}`), x = { id, who: r?.who ?? "jorun", text, left: 2.2 + text.length * 0.062 }; if (front) this.q.unshift(x); else this.q.push(x); }
  get speaking() { return this.q[0] && this.pause <= 0 ? this.q[0] : null; }
  private radio(dt: number) { const m = this.q[0]; if (!m) return; if (this.pause > 0) { this.pause -= dt; if (this.pause <= 0) { this.g.ui.subtitle(m.who, m.text); this.g.audio.talk(m.who, m.text, m.id, this.g.settings.lang, (s) => (m.left = Math.max(m.left, s))); } return; } m.left -= dt; if (m.left <= 0) { this.q.shift(); this.g.ui.subtitle(null); this.pause = 1.2; } }
  skipRadio() { if (!this.speaking) return; this.q.shift(); this.g.ui.subtitle(null); this.g.audio.hush(); this.pause = 0.6; }
  // ---- events of the simulation ----
  event(e: SimEvent) {
    const u = this.g.ui; switch (e.e) {
      case "radio": this.say(e.key!); break; case "tower": this.wait.push(() => this.towerCut(e.n ?? this.g.sim.g.prog.towers.lastIndexOf(true))); break; case "stage": if (e.n! < 8) u.banner(t("ui.stagex", e.n!), t(`stage.${e.n}`)); break; case "region": u.banner(t("ui.region"), t(`region.${["bank", "rippen", "salz", "korallen", "hang", "graben", "krone"][e.n!]}`), t(`regiond.${["bank", "rippen", "salz", "korallen", "hang", "graben", "krone"][e.n!]}`)); break; case "finale": this.finale(); break; }
  }
  // ---- cut scenes ----
  private play(c: Cut) { this.cut = c; this.i = 0; this.s = 0; this.g.tool.stop(); this.g.release(); this.g.ui.closeAll(true); this.g.ui.cinema(true); this.shot(); }
  private shot() { const s = this.cut!.shots[this.i]; s.at?.(); this.g.ui.caption(s.cap ? t(s.cap) : ""); if (this.i === 0 || Math.hypot(s.a[0] - this.g.view.cam.position.x, s.a[2] - this.g.view.cam.position.z) > 60) this.g.view.jump = true; }
  skip() { if (!this.cut) return; const c = this.cut; for (let k = this.i + 1; k < c.shots.length; k++) c.shots[k].at?.(); this.finish(); }
  private finish() { const c = this.cut!; this.cut = null; this.g.ui.cinema(false); this.g.ui.caption(""); this.g.view.jump = true; c.end?.(); if (!this.g.ui.panel) this.g.grab(); }
  camera(cam: THREE.PerspectiveCamera, dt: number) { const c = this.cut; if (!c) return; if (this.final) this.g.sim.tide = { ...this.g.sim.tide, level: Math.max(1.6, this.g.sim.tide.level) }; /* picture only: the next step works the tide out anew */ const rb = this.g.harbour?.rebuild; if (rb) rb.t = Math.min(1, rb.t + dt / 14.6); let s = c.shots[this.i]; this.s += dt; if (this.s >= s.d) { this.i++; this.s = 0; if (this.i >= c.shots.length) { this.finish(); return; } this.shot(); s = c.shots[this.i]; } const f = this.s / s.d, e = f * f * (3 - 2 * f), m = (a: number[], b?: number[]) => (b ? a.map((v, k) => v + (b[k] - v) * e) : a), p = m(s.a, s.b), l = m(s.la, s.lb); cam.position.set(p[0], Math.max(p[1], this.g.sim.groundAt(p[0], p[2]) + 0.8), p[2]); cam.up.set(0, 1, 0); cam.lookAt(l[0], l[1], l[2]); cam.fov = s.fov ?? 58; cam.updateProjectionMatrix(); this.g.view.showHand = false; }
  intro() {
    const s = this.g.world.geo.sites, tw = s.towers[0], cr = s.crash, sp = this.g.sim.g.player; if (this.g.sim.free) { this.g.ui.banner("", t("mode.frei"), t("ui.freehint")); return; }
    this.play({ shots: [{ a: [120, 60, 1250], b: [70, 34, 1010], la: [0, 20, 600], lb: [10, 14, 640], d: 7, cap: "cut.intro1" }, { a: [tw.x + 52, tw.y + 12, tw.z + 40], b: [tw.x + 34, tw.y + 9, tw.z + 46], la: [tw.x, tw.y + 12, tw.z], d: 6, cap: "cut.intro2" }, { a: [cr.x + 13, cr.y + 7, cr.z - 11], b: [cr.x + 9, cr.y + 4, cr.z - 12], la: [cr.x, cr.y + 2, cr.z], d: 6, cap: "cut.intro3" }, { a: [cr.x + 6, cr.y + 4, cr.z - 12], b: [sp.x, sp.y + 1.7, sp.z], la: [cr.x, cr.y + 2, cr.z], lb: [sp.x - Math.sin(this.g.yaw) * 10, sp.y + 1.7, sp.z - Math.cos(this.g.yaw) * 10], d: 3.5, cap: "cut.intro4" }] });
  }
  /** the tower rebuilds itself before your eyes: parts circle up, the wall grows, at dusk the lamp takes over the land */
  private towerCut(i: number) {
    const g = this.g, sim = g.sim, w = g.world.geo.sites.towers[i]; if (!w) return; const at = (a: number, r: number, h: number) => [w.x + Math.cos(a) * r, w.y + h, w.z + Math.sin(a) * r], a0 = [0.4, 2.4, 0.9, 0.2, 1.2][i], day0 = sim.g.day0, sky = sim.g.weather.forced; g.harbour!.rebuild = { i, t: 0 }; sim.g.weather.forced = "klar"; sim.refresh(); g.audio.play("gate", w, 1);
    this.play({ shots: [{ a: at(a0, 25, 2.5), b: at(a0 + 0.35, 29, 7), la: [w.x, w.y + 3, w.z], lb: [w.x, w.y + 8, w.z], d: 5.5, cap: `cut.tower${i}c` }, { a: at(a0 + 0.35, 36, 9), b: at(a0 + 2.1, 44, 27), la: [w.x, w.y + 10, w.z], lb: [w.x, w.y + 18, w.z], d: 9.5, cap: `cut.tower${i}a`, at: () => g.audio.play("steam", w, 1) }, { a: at(a0 + 2.1, 58, 30), b: at(a0 + 3.0, 104, 38), la: [w.x, w.y + 22, w.z], lb: [w.x, w.y + 14, w.z], d: 9, cap: `cut.tower${i}b`, at: () => { g.harbour!.rebuild = null; g.view.flora.reset(); sim.g.day0 = (((0.785 - sim.sec / 2400) % 1) + 1) % 1; sim.refresh(); g.view.jump = true; g.audio.play("horn", undefined, 0.8); g.audio.ui("tower"); } }], end: () => { g.harbour!.rebuild = null; sim.g.day0 = day0; sim.g.weather.forced = sky; sim.refresh(); g.ui.toast(t("msg.harbour"), "ok"); if (i === 4) g.ui.open("finale"); } });
  }
  private finale() {
    const g = this.g, sim = g.sim, w = g.world.geo.sites.towers, t0 = w[0], t4 = w[4], col = sim.g.prog.finale!; this.final = true; this.forced = sim.g.weather.forced; this.day0 = sim.g.day0; sim.g.weather.forced = "klar"; sim.g.day0 = (((0.79 - sim.sec / 2400) % 1) + 1) % 1; sim.refresh(); this.fleet!.t = 0; const old = g.animals.summon(-260, 1130), horn = ["horn", "whale", "chime", "tower"][col.sound] ?? "horn"; g.audio.play(horn);
    this.play({ shots: [{ a: [t4.x + 70, t4.y + 30, t4.z + 50], b: [t4.x + 46, t4.y + 34, t4.z + 70], la: [t4.x, t4.y + 20, t4.z], d: 8, cap: "cut.final1" }, { a: [t4.x - 60, t4.y + 60, t4.z + 120], b: [0, 190, -200], la: [0, 40, 700], d: 9, cap: "cut.final2", at: () => g.audio.play(horn) }, { a: [t0.x + 30, t0.y + 15, t0.z + 10], b: [t0.x + 60, t0.y + 13, t0.z + 60], la: [20, 6, 1200], d: 10, cap: "cut.final3" }, { a: [80, 7, 1010], b: [40, 9, 990], la: [20, 6, 1300], lb: [10, 9, 1120], d: 11, cap: "cut.final4", at: () => g.audio.play("horn") }, { a: [-90, 16, 990], b: [-60, 22, 980], la: [-260, 3, 1130], lb: [-120, 3, 1140], d: 11, cap: "cut.final5", at: () => { old.wait = 0; g.audio.play("whale"); } }, { a: [12, 14, 640], b: [12, 26, 610], la: [12, 9, 700], lb: [12, 10, 1000], d: 9, cap: "cut.final6" }], end: () => { this.final = false; this.fleet!.t = -1; sim.g.weather.forced = this.forced; sim.g.day0 = this.day0; g.animals.l = g.animals.l.filter((a) => a.kind !== "alter"); g.ui.open("credits"); } });
  }
  // ---- first steps ----
  get step() { const p = this.g.sim.g.prog; return this.g.sim.free || this.g.guest || p.tutorial < 0 || p.tutorial >= TUTORIAL.length ? null : TUTORIAL[p.tutorial]; }
  skipTutorial() { this.g.sim.g.prog.tutorial = -1; }
  update(dt: number) { if (this.g.paused) return; if (this.fleet && this.fleet.t >= 0) { this.fleet.t += dt; const giant = this.g.animals.l.find((a) => a.hy); if (giant) { giant.hx += dt * 5.5; giant.rot = Math.PI / 2; } } if (!this.cut) this.radio(dt); if (!this.cut && this.wait.length && !this.g.ui.panel) this.wait.shift()!(); this.done -= dt; if (this.done > 0) return; this.done = 0.4; const st = this.step; if (st && st.ok(this.g)) { this.g.sim.g.prog.tutorial++; this.g.audio.ui("page"); } }
  get lang() { return getLang(); }
}
