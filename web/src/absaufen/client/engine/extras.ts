// Everything on the ship that moves by itself: the lift, the loose wall, the swarm and the visitor.
import * as THREE from "three";
import { EVENTS } from "../../shared/balance";
import { jellies } from "../../shared/jobs";
import { groundAt } from "../../shared/movement";
import { CABIN, FINALE_Y, hallY, TABLE_SOLID, type Level } from "../../shared/level";
import type { GameState } from "../../shared/protocol";
import type { Assets } from "./assets";
import { TextSprite, type SolidMaterial } from "./materials";
import { fmt, money, T } from "../i18n";

/** What hangs crooked on the loose wall, by section. */
const CLUE = ["lifebuoy", "valve_wheel", "mirror", "ship_wheel"];
const ease = (k: number) => k * k * (3 - 2 * k);

export class Extras {
  root = new THREE.Group();
  private decks: { group: THREE.Group; leaves: THREE.Mesh[]; needle: THREE.Mesh; call: THREE.Mesh }[] = [];
  private open = [0, 0, 0, 0];
  private panel: THREE.Group | null = null; private slide = 0; private chest: THREE.Mesh | null = null;
  private swarm: THREE.Mesh[] = []; private guest: THREE.Mesh; private guestK = 0; private boss: THREE.Mesh; private bossK = 0; private placed = false; private spot = new THREE.Vector3(99, 0, 99); private words = new TextSprite({ size: 0.3, back: "#F6E7C8", color: "#17303C" });

  constructor(private assets: Assets, private level: Level, private mat: SolidMaterial, private flash: SolidMaterial) {
    const mesh = (name: string, x = 0, y = 0, z = 0, rot = 0) => { const m = new THREE.Mesh(assets.geometry(name), mat); m.position.set(x, y, z); m.rotation.y = rot; return m; };
    if (level.doors) for (let d = 0; d < level.doors.length; d++) {
      const group = new THREE.Group(), leaves = [-1, 1].map((s) => mesh("lift_door", s * 0.56, 0, CABIN.z0 + 0.2, Math.PI)), needle = mesh("lift_needle", 0, 2.82, CABIN.z0 - 0.06, Math.PI), call = mesh("lift_call", 1.55, 0, CABIN.z0 - 0.02, Math.PI);
      group.position.y = hallY(d); group.add(mesh("lift_cabin", 0, 0, (CABIN.z0 + CABIN.z1) / 2, Math.PI), ...leaves, needle, call);
      this.root.add(group); this.decks.push({ group, leaves, needle, call });
    }
    const s = level.secret;
    if (s) {
      const p = this.panel = new THREE.Group(), clue = mesh(CLUE[level.section], 0, 0, 0.2);
      for (const x of [-0.4, 0.4]) { const w = mesh("partition", x, 0, 0, Math.PI / 2); w.scale.set(0.5, 1, 0.8); p.add(w); }
      clue.rotation.z = 0.09; p.add(clue); p.position.set(s.clue.x, s.clue.y, -11.2); this.root.add(p);
      this.chest = mesh("secret_chest", s.chest.x, s.chest.y, s.chest.z); this.root.add(this.chest);
    }
    this.guest = mesh("moray_guest"); this.guest.visible = false; this.root.add(this.guest);
    this.boss = mesh("moray_guest"); this.boss.visible = this.words.visible = false; this.root.add(this.boss, this.words);
    this.root.traverse((o) => { o.castShadow = true; });
  }

  /** Shortly before the end she comes in person, if there is money missing. */
  private visit(due: number, eye: THREE.Vector3, feet: number, dt: number, time: number) {
    const wanted = due > 0 && feet < FINALE_Y - 2, g = this.boss.position;
    // she walks straight up to you and stops where there is floor and no wall between you
    if (wanted && (this.bossK < 0.75 || Math.hypot(this.spot.x - eye.x, this.spot.z - eye.z) > 4.5)) for (let i = 0; i < 12; i++) {
      const a = Math.atan2(-eye.x, 11 - eye.z) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.55, x = eye.x + Math.sin(a) * 2.3, z = eye.z + Math.cos(a) * 2.3, y = groundAt(this.level, x, z, feet + 0.6);
      if (Math.abs(x) < 19 && Math.abs(z) < 14 && y > feet - 2.6 && !this.level.walls.some((w) => !w.off && w.y1 > y + 0.3 && w.y0 < y + 1.6 && x > w.x0 - 0.4 && x < w.x1 + 0.4 && z > w.z0 - 0.4 && z < w.z1 + 0.4)) { if (this.bossK === 0) g.set(x * 0.4, y, Math.min(11.5, z + 5)); this.spot.set(x, y, z); this.placed = true; break; }
    }
    this.bossK = Math.max(0, Math.min(1, this.bossK + (wanted && this.placed ? dt / 2.6 : -dt))); const on = this.boss.visible = this.words.visible = this.bossK > 0; if (!on) { this.placed = false; return; }
    const dx = this.spot.x - g.x, dz = this.spot.z - g.z, d = Math.hypot(dx, dz), go = Math.min(d, dt * 4);
    if (d > 0.05) { g.x += (dx / d) * go; g.z += (dz / d) * go; } g.y += (this.spot.y + (d > 0.1 ? Math.abs(Math.sin(time * 8)) * 0.07 : 0) - g.y) * Math.min(1, dt * 5);
    this.boss.scale.setScalar(1.12); this.boss.rotation.set(d > 0.1 ? 0 : Math.sin(time * 5) * 0.03, Math.atan2(eye.x - g.x, eye.z - g.z), Math.sin(time * 1.7) * 0.04);
    this.words.position.set(g.x, g.y + 2.72, g.z); this.words.set(fmt(T.guests.due[Math.floor(time / 5) % T.guests.due.length], { n: money(due) }));
  }

  update(s: GameState | null, now: number, dt: number, time: number, deck: number, due: number, eye: THREE.Vector3, feet: number) {
    this.visit(due, eye, feet, dt, time);
    const lift = s?.lift ?? { deck: this.level.section };
    // the dial moves evenly between two floors, although the cabin itself is only ever somewhere
    let at = lift.deck;
    if (lift.to !== undefined && lift.closeAt !== undefined && lift.openAt !== undefined) {
      const k = Math.max(0, Math.min(1, (now - lift.closeAt) / (lift.openAt - lift.closeAt)));
      if (lift.deck !== lift.to) this.rideFrom = lift.deck;
      at = this.rideFrom + (lift.to - this.rideFrom) * ease(k);
    } else this.rideFrom = lift.deck;
    this.decks.forEach((d, i) => {
      d.group.visible = i === deck; if (i !== deck) return;
      const open = this.level.doors![i].off ? 1 : 0;
      this.open[i] += Math.max(-dt * 1.7, Math.min(dt * 1.7, open - this.open[i]));
      const w = 1 - 0.9 * ease(this.open[i]);
      d.leaves.forEach((l, k) => { l.scale.x = w; l.position.x = (k ? 1 : -1) * (1.12 - 0.56 * w); });
      d.needle.rotation.z = (at - 1.5) * 0.7;
      d.call.material = i !== lift.deck || lift.closeAt !== undefined ? this.flash : this.mat;
    });
    const sec = this.level.secret;
    if (sec && this.panel) {
      this.slide += ((s?.secret?.by ? 1 : 0) - this.slide) * Math.min(1, dt * 2.2);
      this.panel.position.x = sec.clue.x + this.slide * 1.62 * sec.side; this.panel.position.z = -11.2 + Math.min(1, this.slide * 4) * 0.24;
      this.panel.visible = deck === sec.deck; this.chest!.visible = deck === sec.deck; this.chest!.material = s?.secret?.by && !s.secret.took ? this.flash : this.mat;
    }
    const ev = s?.event && s.event.until > now ? s.event : null;
    if (ev?.id === "jellies") {
      while (this.swarm.length < EVENTS.jellyCount) { const m = new THREE.Mesh(this.assets.pivoted("glow_jelly", 0, 1.4, 0), this.mat); this.root.add(m); this.swarm.push(m); }
      const k = Math.min(1, (now - ev.from) / 1.2, (ev.until - now) / 1.2);
      jellies(ev.from, ev.deck!, EVENTS.jellyCount, now).forEach((j, i) => { const m = this.swarm[i], p = Math.sin(time * 2.6 + i); m.position.set(j.x, j.y, j.z); m.scale.set(k * (1 + p * 0.07), k * (1 - p * 0.1), k * (1 + p * 0.07)); m.rotation.y = i + time * 0.2; m.visible = ev.deck === deck; });
    } else if (this.swarm.length) { for (const m of this.swarm) m.removeFromParent(); this.swarm = []; }
    const t = ev?.id === "moray" ? this.level.tables.find((x) => x.id === ev.table) : undefined;
    this.guestK += ((t ? 1 : 0) - this.guestK) * Math.min(1, dt * 4);
    if (t) this.guest.position.set(t.x + TABLE_SOLID[t.game][0] + 0.55, t.y, t.z - 0.3);
    this.guest.visible = this.guestK > 0.02; this.guest.scale.set(1, Math.max(0.01, this.guestK), 1); this.guest.rotation.set(0, Math.sin(time * 0.8) * 0.35, Math.sin(time * 1.6) * 0.03);
  }
  private rideFrom = 0;
  dispose() { this.words.dispose(); this.root.removeFromParent(); }
}
