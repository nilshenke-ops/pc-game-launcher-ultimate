// Walking and physics: the own body runs ahead of the server and is put right quietly; things fly, roll and rest.
import { sportIn } from "../sportin";
import { fieldFor } from "../../shared/rally";
import type { GameState } from "../../shared/protocol";
import { aboard, parked, seatAt, WHEELS, type Vehicle } from "../../shared/vehicles";
import { partAt } from "../../shared/wreck";
import { baseOf, isSnack } from "../../shared/things";
import * as THREE from "three";
import { layDown, thingGeometry } from "./things";
import { type ItemId } from "../../shared/balance";
import { hallOf, inBoat } from "../../shared/level";
import { rideAt, ridePitch, rideYaw } from "../../shared/rides";
import { carriedAlong, stepBody, waterLevel } from "../../shared/movement";
import { FLAG, type PosRow, type PropRow } from "../../shared/protocol";
import { me as myself, setUi, ui } from "../store";
import { DT, HIST, Sent, lerp, lerpAngle, PROP_Y } from "./world-base";
import { WorldGuests } from "./world-guests";

import { crazyOf, DUEL_AT } from "../../shared/spice";

export abstract class WorldMotion extends WorldGuests {

  /** 0…1: how flat the rubber fish is after it was squeezed. */
  private squash(at?: number) { const t = at === undefined ? 1 : (this.time - at) / 0.32; return t >= 1 || t < 0 ? 0 : Math.sin(Math.PI * Math.sqrt(t)); }
  protected onPos(now: number, water: number, rows: PosRow[], props: PropRow[], all = true) {
    this.syncClock(now);
    this.waterNow = water;
    const you = ui().you;
    for (const q of rows) {
      if (q[0] === you) { this.reconcile(q, water); continue; }
      const r = this.remotes.get(q[0]);
      if (!r) continue;
      const last = r.snaps.at(-1);
      if (last && (Math.hypot(q[1] - last.x, q[3] - last.z) + Math.abs(q[2] - last.y) > 3.5 || Math.abs(q[2] - last.y) > 2.6)) r.snaps.length = 0; // teleport, no sliding through walls
      r.snaps.push({ t: now, x: q[1], y: q[2], z: q[3], yaw: q[4], pitch: q[5], flags: q[6], emote: q[7], vx: q[9], vy: q[10], vz: q[11] });
      if (r.snaps.length > 14) r.snaps.shift();
    }
    for (const o of props) {
      let p = this.props.get(o[0]);
      if (p && p.kind !== o[1] && (baseOf(p.kind)?.kind ?? p.kind) === baseOf(o[1])?.kind) { p.mesh.geometry = thingGeometry(this.assets, o[1]); p.kind = o[1]; } // one bite less
      if (!p || p.kind !== o[1]) {
        if (p) p.mesh.removeFromParent();
        const mesh = new THREE.Mesh(o[1] === "guest" ? new THREE.BufferGeometry() : thingGeometry(this.assets, o[1]), this.mat); mesh.castShadow = true; this.scene.add(mesh);
        p = { mesh, snaps: [], held: "", kind: o[1], x: o[2], y: o[3], z: o[4] }; this.props.set(o[0], p);
      }
      p.held = o[5];
      if (Math.abs((p.snaps.at(-1)?.y ?? o[3]) - o[3]) > 2.6) p.snaps.length = 0; // went along in the lift
      const rest = p.snaps.at(-1); if (rest && now - rest.t > 0.12) p.snaps.push({ ...rest, t: now - 0.05 }); // lay still until now
      p.snaps.push({ t: now, x: o[2], y: o[3], z: o[4] }); if (p.snaps.length > 8) p.snaps.shift();
    }
    if (all) for (const [id, p] of this.props) if (!props.some((o) => o[0] === id) && id !== "stow") { p.mesh.removeFromParent(); this.props.delete(id); }
    const held = (id: string) => { for (const p of this.props.values()) if (p.held === id) return p.kind; return ""; }, look = held(you), some = baseOf(look), hand = some && some.left ? some.kind : look, carrying = hand !== "" || !!this.load();
    if (carrying !== ui().carrying || hand !== ui().hand) setUi({ carrying, hand });
    for (const [id, r] of this.remotes) r.avatar.hold(held(id));
  }

  protected reconcile(q: PosRow, water: number) {
    this.mods.boots = (q[6] & FLAG.boots) > 0; this.mods.frozen = (q[6] & (FLAG.ragdoll | FLAG.carried)) > 0 || this.dueling(); this.mods.boat = this.riding(); this.mods.float = (q[6] & FLAG.float) > 0;
    this.myFlags = q[6]; this.mods.fizz = (q[6] & FLAG.fizz) > 0; this.mods.glide = (q[6] & FLAG.glide) > 0; this.mods.slow = (q[6] & FLAG.slow) > 0; this.mods.fast = (q[6] & FLAG.fast) > 0; const mine = myself(ui()); this.mods.roll = mine?.off.includes("legs") ? (mine.mild ? 2 : 1) : 0;
    const down = (q[6] & FLAG.ragdoll) > 0; if (down !== this.tumbling) { this.tumbling = down; setUi({ down }); if (down) this.fallAt = this.time; } this.carried = (q[6] & FLAG.carried) > 0;
    // a rebuilt picture starts counting at zero, the server does not: continue from its number, or it ignores every step
    if (q[8] > this.seq) { this.seq = q[8]; this.outbox.length = 0; }
    const seq = q[8], b = this.body, h = this.hist[seq % HIST];
    if (h.seq === seq && Math.abs(h.x - q[1]) + Math.abs(h.y - q[2]) + Math.abs(h.z - q[3]) < 0.09 && Math.abs(h.vx - q[9]) + Math.abs(h.vz - q[11]) < 0.6) return;
    if (h.seq === seq) this.corrections++;
    if ((this.mine()?.seat ?? 0) > 0 || this.court()?.m.phase === "over") return;
    const ox = b.x, oy = b.y, oz = b.z;
    b.x = q[1]; b.y = q[2]; b.z = q[3]; b.vx = q[9]; b.vy = q[10]; b.vz = q[11];
    b.grounded = (q[6] & FLAG.grounded) > 0; b.swimming = (q[6] & FLAG.swimming) > 0;
    if (h.seq === seq) { b.coyote = h.coyote; b.jumpBuffer = h.jb; h.x = b.x; h.y = b.y; h.z = b.z; h.vx = b.vx; h.vy = b.vy; h.vz = b.vz; }
    const sea = this.level.wreck; b.ride = sea && b.z > 20 && b.grounded && h.seq === seq ? partAt(h.at, sea, sea.tempo, b.x, b.y, b.z, 0.2) : this.level.rides && b.grounded && h.seq === seq ? rideAt(h.at, b.x, b.y, b.z, 0.2) : -1; b.at = h.at;
    this.mods.water = water;
    for (let s = seq + 1; s <= this.seq; s++) {
      const c = this.hist[s % HIST];
      if (c.seq !== s) continue;
      const i = this.inp; i.mx = c.mx; i.mz = c.mz; i.yaw = c.yaw; i.run = (c.bits & 1) > 0; i.jump = (c.bits & 2) > 0; i.crouch = (c.bits & 4) > 0; this.mods.t = c.at;
      stepBody(this.level, b, i, this.mods, DT);
      this.record(c);
    }
    const dx = ox - b.x, dy = oy - b.y, dz = oz - b.z;
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) < 2.5) { this.off.x += dx; this.off.y += dy; this.off.z += dz; } else this.off.set(0, 0, 0);
    if (Math.abs(dy) > 2.5) this.camY = -99; // the lift: every floor looks the same from inside
    this.prevPos.set(b.x, b.y, b.z);
  }
  protected record(c: Sent) { const b = this.body; c.x = b.x; c.y = b.y; c.z = b.z; c.vx = b.vx; c.vy = b.vy; c.vz = b.vz; c.coyote = b.coyote; c.jb = b.jumpBuffer; c.grounded = b.grounded; }

  /** The vehicle one is in, and the seat in it. */
  protected mine(): { v: Vehicle; seat: number } | null { const s = ui().state, v = s?.phase === "harbour" ? aboard(s.vehicles, ui().you) : undefined; return v ? { v, seat: v.crew.indexOf(ui().you) } : null; }
  private parkedOf = "?"; private wheelYaw: number | null = null;
  /** Vehicles are drawn where their drivers are; whoever drives sees the own one without delay. */
  protected updateWheels(s: GameState | null, dt: number) {
    const g = this.stage.garage; if (!g || this.kind !== "harbour") return; const you = ui().you, b = this.body, k = this.acc / DT;
    g.update(s?.vehicles, dt, (pid) => { if (pid === you) return { x: lerp(this.prevPos.x, b.x, k) + this.off.x, y: b.y, z: lerp(this.prevPos.z, b.z, k) + this.off.z, yaw: this.input.yaw }; const r = this.remotes.get(pid); return r ? { x: r.x, y: r.y, z: r.z, yaw: r.yaw } : null; });
  }
  /** A passenger is taken along by the driver: the place comes from what is drawn. */
  private takenAlong(): boolean {
    if (this.court()?.m.phase === "over") { this.body.vx = this.body.vz = 0; return true; }
    const m = this.mine(), d = m && m.seat > 0 ? this.remotes.get(m.v.crew[0]) : undefined; if (!m || !d) { this.wheelYaw = null; return false; }
    const at = seatAt(m.v.kind, m.seat, d.x, d.z, d.yaw), b = this.body; b.x = at.x; b.y = d.y; b.z = at.z; b.vx = b.vy = b.vz = 0; b.grounded = true; b.ride = -1; this.prevPos.set(b.x, b.y, b.z); this.off.set(0, 0, 0);
    if (this.wheelYaw !== null) this.input.yaw += Math.atan2(Math.sin(d.yaw - this.wheelYaw), Math.cos(d.yaw - this.wheelYaw)); this.wheelYaw = d.yaw; return true;
  }
  private rideOn = -1; private rideDir: number | null = null; private rideSteep: number | null = null;
  protected simulate(dt: number, still: boolean) {
    const i = this.input, b = this.body;
    this.acc += dt;
    if (this.dueling()) this.mods.frozen = true; { const s = ui().state; this.mods.moon = !!s && s.phase !== "harbour" && s.phase !== "lobby" && !!crazyOf(s).moon; } this.mods.water = this.waterForMe(); const seat = this.mine(), along = this.takenAlong(), at = ui().state; const play = this.court(); this.mods.keep = play && play.m.phase !== "over" ? fieldFor(play.m, play.seat) : undefined; this.mods.wheels = seat?.seat === 0 ? seat.v.kind : undefined;
    if (this.kind === "harbour") { const of = (at?.vehicles ?? []).map((v) => `${v.x},${v.z},${v.crew.length}`).join(); if (of !== this.parkedOf) { this.parkedOf = of; this.mods.parked = parked(at?.vehicles); } this.mods.parked ??= parked(at?.vehicles); } else this.mods.parked = undefined;
    if (seat?.seat === 0 && !still && i.mx) { const v = -this.body.vx * Math.sin(i.yaw) - this.body.vz * Math.cos(i.yaw); i.yaw -= i.mx * dt * WHEELS[seat.v.kind].turn * Math.max(-1, Math.min(1, v / 2.5)); }
    { // the seat turns and tilts, and the head with it: with every picture, not in steps
      const now = this.serverNow(), on = this.level.rides && b.z < 20 ? b.ride ?? -1 : -1, dir = on >= 0 ? rideYaw(on, now) : null; if (on !== this.rideOn) { this.rideDir = this.rideSteep = null; this.rideOn = on; } if (dir !== null && this.rideDir !== null) i.yaw += Math.atan2(Math.sin(dir - this.rideDir), Math.cos(dir - this.rideDir)); this.rideDir = dir;
      const steep = on >= 0 ? ridePitch(on, now) : null; if (steep !== null && this.rideSteep !== null) i.pitch = Math.max(-1.45, Math.min(1.45, i.pitch + (steep - this.rideSteep) * 0.9)); this.rideSteep = steep;
    }
    while (this.acc >= DT) {
      this.acc -= DT;
      const mx = still || seat ? 0 : i.mx, mz = still ? 0 : i.mz, bits = still ? 0 : (i.run ? 1 : 0) | (i.jump ? 2 : 0) | (i.crouch ? 4 : 0);
      this.prevPos.set(b.x, b.y, b.z);
      if ((mx || mz || bits & 2) && this.myEmoteUntil > this.time && !this.duetOf(ui().you)) this.myEmoteUntil = 0;
      if (this.tumbling && bits & 2 && !this.jumpWas) this.net?.send({ t: "getup" }); this.jumpWas = (bits & 2) > 0;
      const p = this.inp; p.mx = Math.round(mx * 100) / 100; p.mz = Math.round(mz * 100) / 100; p.yaw = Math.round(i.yaw * 1000) / 1000; p.run = (bits & 1) > 0; p.jump = (bits & 2) > 0; p.crouch = (bits & 4) > 0;
      this.mods.t = Math.round((this.serverNow() - this.acc) * 1000) / 1000; const sea = carriedAlong(this.level, b);
      const wasStill = !sea && Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vz) < 0.03 && b.grounded;
      if (!along) stepBody(this.level, b, p, this.mods, DT);
      const rest = wasStill && !mx && !mz && !bits && Math.abs(b.vx) + Math.abs(b.vz) + Math.abs(b.y - this.prevPos.y) < 0.03;
      const looked = Math.abs(p.yaw - this.lastYaw) + Math.abs(i.pitch - this.lastPitch) > 0.02;
      if (rest && !(looked && this.time - this.lookSent > 0.1)) { const h = this.hist[this.seq % HIST]; if (h.seq === this.seq) this.record(h); continue; }
      this.lookSent = this.time; this.lastYaw = p.yaw; this.lastPitch = i.pitch;
      const seq = ++this.seq, h = this.hist[seq % HIST], pitch = Math.round(i.pitch * 100) / 100;
      h.seq = seq; h.mx = p.mx; h.mz = p.mz; h.yaw = p.yaw; h.pitch = pitch; h.bits = bits; h.at = this.mods.t; this.record(h);
      this.outbox.push([seq, p.mx, p.mz, p.yaw, pitch, bits, h.at]);
      // two steps per message: half the traffic, 33 ms at most
      if (this.outbox.length >= 2 || rest) this.flush();
    }
    if (this.outbox.length && this.time - this.lookSent > 0.05) this.flush();
    this.off.multiplyScalar(Math.exp(-dt * 11));
  }
  /** Both hands are on the table of the duel: nobody walks away. */
  protected dueling() { const d = ui().state?.duel; return !!d?.b && d.phase !== "over" && d.phase !== "wait" && (d.a.pid === ui().you || d.b.pid === ui().you); }
  private duelWas = false;
  /** A duel begins: one looks at the table and the lamp. */
  protected faceDuel(s: GameState | null) { const on = this.dueling(); if (on && !this.duelWas) { const left = s!.duel!.a.pid === ui().you; this.input.yaw = left ? -Math.PI / 2 : Math.PI / 2; this.input.pitch = s!.duel!.kind === "quick" ? 0.1 : -0.18; } this.duelWas = on; }
  /** Close enough to look on. */
  nearDuel() { return this.kind === "harbour" && Math.hypot(this.body.x - DUEL_AT.x, this.body.z - DUEL_AT.z) < 5; }
  protected flush() { while (this.outbox.length) this.net?.send({ t: "q", q: this.outbox.splice(0, 4) }); }
  protected waterForMe() { const s = ui().state; return s?.phase === "round" ? waterLevel(this.timeLeft(), s.roundSeconds, hallOf(this.body.y), this.level.halls) : -1; }

  protected updateProps(t: number, dt: number) {
    for (const p of this.props.values()) {
      const q = p.snaps; if (!q.length) continue;
      while (q.length > 2 && q[1].t <= t) q.shift();
      const a = q[0], b = q[1] ?? a, k = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 1;
      const x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k), z = lerp(a.z, b.z, k), dx = x - p.x, dz = z - p.z;
      p.x = x; p.y = y; p.z = z; if (p.kind === "guest") { p.mesh.visible = false; continue; } // drawn with the others
      if (p.held === ui().you) { // carried in your own hands: no delay
        const f = this.v.set(0, -0.36, -0.75).applyQuaternion(this.camera.quaternion).add(this.camera.position);
        const item = p.kind.startsWith("i_");
        if (isSnack(p.kind) || baseOf(p.kind)) { p.mesh.position.copy(this.v.set(0.13, -0.33, -0.56).applyQuaternion(this.camera.quaternion).add(this.camera.position)); p.mesh.rotation.set(0, this.input.yaw, 0); p.mesh.scale.setScalar(0.55); } // held up so that you see what you eat
        else if (item) { const q = this.v.set(0.17, -0.4, -0.58).applyQuaternion(this.camera.quaternion).add(this.camera.position); p.mesh.position.copy(q); p.mesh.rotation.set(0, this.input.yaw + Math.PI + 0.25, 0); p.mesh.scale.setScalar(0.42); }
        else { p.mesh.position.copy(f); p.mesh.position.y += PROP_Y[p.kind] ?? -0.2; p.mesh.rotation.set(0, this.input.yaw, 0); p.mesh.scale.setScalar(0.62); }
        if (p.kind === "squeaky") { const k = this.squash(p.bite), z = 0.72; p.mesh.position.copy(this.v.set(0.13, -0.33 + k * 0.05, -0.62).applyQuaternion(this.camera.quaternion).add(this.camera.position)); p.mesh.rotation.set(0, this.input.yaw + 0.25, 0); p.mesh.scale.set(z * (1 + k * 0.35), z * (1 - k * 0.5), z * (1 + k * 0.2)); } // held up, so that you see it being squeezed
        const up = p.bite === undefined || p.kind === "squeaky" ? 0 : Math.sin(Math.PI * Math.min(1, (this.time - p.bite) / 0.5)); // up to the mouth and back
        if (up > 0) { p.mesh.position.lerp(this.v.set(0, -0.3, -0.42).applyQuaternion(this.camera.quaternion).add(this.camera.position), up); if (/^(soda|glass)/.test(p.kind)) p.mesh.rotateX(up * 0.7); }
        p.mesh.visible = !this.isMenuView() && !sportIn.on;
        if (item && this.gadgets.busy(p.kind.slice(2) as ItemId, true)) p.mesh.visible = false;
        continue;
      }
      p.mesh.scale.setScalar(1);
      p.mesh.visible = !p.held; // the figure shows it in its gloves
      if (p.held) continue;
      if (p.kind === "suitcase") { const run = Math.hypot(dx, dz) > 0.004; if (run) p.mesh.rotation.y = lerpAngle(p.mesh.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 10)); p.mesh.position.set(x, y + (run ? Math.abs(Math.sin(this.time * 11)) * 0.06 : 0), z); p.mesh.rotation.z = run ? Math.sin(this.time * 11) * 0.13 : 0; continue; }
      const aboard = this.stage.ride && inBoat(x, z), floor = y - 0.2 + (aboard ? this.stage.bob : 0) + (p.kind.startsWith("i_") ? 0.05 + Math.abs(Math.sin(this.time * 2 + p.x)) * 0.05 : 0);
      if (!p.kind.startsWith("helm") && p.kind !== "ball" && p.kind !== "die" && p.kind !== "squeaky" && Math.abs(dx) + Math.abs(dz) > 0.02) p.mesh.rotation.y += dt * 7;
      layDown(p.mesh, p.kind, x, floor, z + (aboard ? this.stage.ride : 0), dx, dz, dt);
      if (p.kind === "squeaky") { const k = this.squash(p.bite); p.mesh.scale.set(1 + k * 0.3, 1 - k * 0.4, 1 + k * 0.3); p.mesh.position.y = Math.max(floor, p.mesh.position.y - k * 0.09); }
      if (this.waterNow > y - 0.35 && !p.held && p.kind !== "ball" && p.kind !== "die" && p.kind !== "squeaky") p.mesh.rotation.z = Math.sin(this.time * 1.7 + p.x) * 0.16;
    }
  }
}
