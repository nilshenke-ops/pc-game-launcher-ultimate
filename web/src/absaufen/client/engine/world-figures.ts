// The people: how the others walk, look, wave, fall and hold each other, and what they wear.
import type { HoopMatch } from "../../shared/hoops";
import { hoopsOf, wonBy, type Match } from "../../shared/sport";
import { placeOf, playing } from "./sport";
import { aboard, WHEELS } from "../../shared/vehicles";
import * as THREE from "three";
import { INTERP_MS, TIMING, EMOTE_TIME, EMOTES, isDuet, type EmoteId } from "../../shared/balance";
import { FINALE_Y, hallOf, inBoat } from "../../shared/level";
import { FLAG, lookOf, type Look, type PlayerState } from "../../shared/protocol";
import { fmt, T } from "../i18n";
import { settings } from "../settings";
import { pushNote, ui } from "../store";
import { wallBetween } from "../ground";
import { Avatar, Hands } from "./avatar";
import { PAL } from "./materials";
import { Stage } from "./stage";
import { type TableView } from "./tables";
import { DT, lerp, lerpAngle } from "./world-base";
import { rideAt, ridePose } from "../../shared/rides";
import type { Pose } from "../../shared/wreck";
import { WorldBase } from "./world-base";
import { inCabin } from "../../shared/level";
import { deckOf } from "./ship";
import type { Room } from "./voice";

const WAS: Pose = { x: 0, y: 0, z: 0, on: true }, IS: Pose = { x: 0, y: 0, z: 0, on: true };
/** The rhythm and the mood of a gesture in the bubble language: one vowel = one blub, ! = excited, ? = rising. */
const EMOTE_WORDS: Partial<Record<string, string>> = { wave: "a-a!", cheer: "a a-a!", no: "a a.", shrug: "a a a?", beg: "a-a a-a a-a?", salute: "a-a!", point: "a a-a!", thumbs: "a-a!", highfive: "a a?", hug: "a a!", trumpet: "a-a-a!", bow: "a a-a." };

export abstract class WorldFigures extends WorldBase {
  /** Puts the late clothes on everybody. */
  protected redress() { const s = ui().state; if (s) this.syncPlayers(s.players); }
  /** Shows clothes on your own figure without buying them; null = what you really wear. */
  tryOn(l: Partial<Look> | null) { this.trying = l; this.redress(); }

  /** The match one is playing right now, and the seat in it. */
  protected court(): { m: Match; seat: number } | null { const s = ui().state, m = this.kind === "harbour" && s?.phase === "harbour" ? s.sports?.find((x) => playing(x) && x.seats.some((q) => q.pid === ui().you)) : undefined; return m ? { m, seat: m.seats.findIndex((q) => q.pid === ui().you) } : null; }
  /** On the big court one walks with the own legs. */
  protected hoops(): { m: HoopMatch; seat: number } | null { const c = this.court(); return c && hoopsOf(c.m) ? { m: c.m, seat: c.seat } : null; }
  protected syncPlayers(list: PlayerState[]) {
    const you = ui().you;
    for (const p of list) {
      if (p.id === you) {
        if (!this.self) {
          this.self = new Avatar(this.assets, this.quality, p, ""); this.scene.add(this.self.root);
          this.hands = new Hands(this.assets, this.quality, p); this.camera.add(this.hands.root); this.scene.add(this.camera);
          const l = settings().look; if (l) this.net?.send({ t: "look", ...lookOf(l) });
          if (settings().mild) this.net?.send({ t: "mild", on: true });
        }
        const d = this.trying ? { ...p, ...this.trying } : p; this.self.rebuild(d); this.self.hatOn = p.hat; this.hands!.look(d);
        continue;
      }
      let r = this.remotes.get(p.id);
      if (!r) {
        r = { snaps: [], avatar: new Avatar(this.assets, this.quality, p, p.name), x: 0, y: -50, z: 0, yaw: 0, step: 0, grounded: true, bubbleUntil: 0, voiceAt: 0, emote: "", blubs: 0 };
        r.avatar.root.visible = false;
        this.remotes.set(p.id, r); this.scene.add(r.avatar.root);
      }
      r.avatar.rebuild(p); r.avatar.hatOn = p.hat; r.avatar.label.set(p.asleep ? `${p.name} (${T.hud.asleep})` : p.name, p.asleep ? "#9FB8B8" : PAL.cream);
    }
    for (const [id, r] of this.remotes) if (!list.some((p) => p.id === id)) { r.avatar.dispose(); this.remotes.delete(id); }
  }

  /** Stars and a loud word: that one hit home. */
  protected stars(at: THREE.Vector3, k: number) { const p = at.clone(); p.y += 0.7; this.fx.burst(p, 16 * k, "#FFD766", 3.4); this.fx.burst(p, 8 * k, "#FFF8EA", 2.4); this.gadgets.halo(p, "#FFD766", 0.9 * k); this.gadgets.word(["BONK!", "ZACK!", "PENG!", "DONG!"][Math.floor(Math.random() * 4)], p, this.time); }
  /** What somebody looks at: the nearest face, else the game in front of them. */
  protected gazeOf(id: string, x: number, y: number, z: number, yaw: number) {
    let best: { x: number; y: number; z: number } | null = null, d0 = 7;
    const see = (px: number, py: number, pz: number, range: number) => { const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz); if (d < Math.min(d0, range) && d > 0.4 && Math.abs(py - y) < 4 && (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / d > -0.2) { d0 = d; best = { x: px, y: py, z: pz }; } };
    see(this.body.x, this.body.y + 1.5, this.body.z, 7); for (const [o, r] of this.remotes) if (o !== id) see(r.x, r.y + 1.4, r.z, 7);
    if (!best) for (const t of this.level.tables) if (hallOf(t.y) === hallOf(y)) see(t.x, t.y + 1.1, t.z, 4);
    return best;
  }
  /** Hand in hand: both arms reach for the middle between the two. */
  protected grips() {
    const you = ui().you;
    for (const q of ui().state?.players ?? []) {
      if (!q.pulledBy) continue;
      const spot = (id: string) => (id === you ? this.body : this.remotes.get(id)), a = spot(q.pulledBy), b = spot(q.id); if (!a || !b) continue;
      const mid = this.v2.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.95, (a.z + b.z) / 2);
      for (const id of [q.id, q.pulledBy]) if (id === you) this.hands?.reach(this.camera.worldToLocal(mid.clone()), true); else this.remotes.get(id)?.avatar.grip(mid);
    }
  }
  /** What the place where somebody speaks does to the voice: the wetter or narrower end of the line counts. */
  protected roomOf(x: number, y: number, z: number): Room {
    if (this.kind === "run" && this.waterNow - y > 1.5 || this.underwater) return "water";
    if (this.kind !== "run") return "open";
    const deck = deckOf(y), mine = this.body; return inCabin(x, y, z, deck) || inCabin(mine.x, mine.y, mine.z, deckOf(mine.y)) ? "lift" : "hall";
  }
  protected emoteSound(e: string, at: { x: number; y: number; z: number } | null, id = ui().you) {
    if (this.sound.has(`e_${e}`)) this.sound.play(`e_${e}`, at, { gain: 0.7 });
    if (EMOTE_WORDS[e] && !ui().state?.players.find((p) => p.id === id)?.voice) this.blubber(id, EMOTE_WORDS[e], at);
  }
  /** Somebody without a microphone says something in the bubble language; the mouth moves along. */
  protected blubber(id: string, text: string, at: { x: number; y: number; z: number } | null) { const long = this.sound.babble(text, id, at, at ? 0.6 : 0.35), r = this.remotes.get(id); if (r) r.blubs = this.time + long; }
  protected duetOf(id: string) { return this.duets.find((d) => d.a === id || d.b === id); }
  protected updateDuets(dt: number) {
    if (!this.duets.length) return;
    const you = ui().you, name = (id: string) => ui().state?.players.find((p) => p.id === id)?.name ?? "";
    for (const d of this.duets) {
      d.t += dt;
      const mine = d.a === you || d.b === you, a = this.feetOf(d.a), b = this.feetOf(d.b);
      if (!a || !b) { d.t = 99; continue; }
      if (mine) { const o = d.a === you ? b : a, yaw = Math.atan2(-(o.x - this.body.x), -(o.z - this.body.z)); this.input.yaw = lerpAngle(this.input.yaw, yaw, Math.min(1, dt * 7)); this.input.pitch += (-0.05 - this.input.pitch) * Math.min(1, dt * 5); }
      if (d.hit || d.t < (d.kind === "highfive" ? 0.6 : d.kind === "hug" ? 0.4 : 1.35)) continue;
      d.hit = true;
      const mid = new THREE.Vector3((a.x + b.x) / 2, (a.y + b.y) / 2 + 1.45, (a.z + b.z) / 2);
      this.sound.play(d.kind, mine ? null : mid);
      if (d.kind === "highfive") this.fx.burst(mid, 14, PAL.brass, 2.4);
      if (d.kind === "hug") for (let i = 0; i < 8; i++) this.fx.bubble(mid.clone());
      if (d.kind === "rps" && d.pair) {
        const [x, y] = d.pair;
        for (const [id, n] of [[d.a, x], [d.b, y]] as const) { const r = this.remotes.get(id); if (r) { r.avatar.bubble.set(T.duet.signs[n]); r.avatar.bubble.visible = true; r.bubbleUntil = this.time + 3; } }
        if (mine) { const [me, other, who] = d.a === you ? [x, y, d.b] : [y, x, d.a], k = (me - other + 3) % 3; pushNote(fmt(T.duet.results[k], { mine: T.duet.signs[me], theirs: T.duet.signs[other], name: name(who) }), k === 1 ? "good" : "info"); }
      }
    }
    this.duets = this.duets.filter((d) => d.t < EMOTE_TIME.both);
  }
  /** Both step together for the common gesture: only in the picture, nobody is really moved. */
  protected duetPose(id: string, root: THREE.Object3D): number | undefined {
    const d = this.duetOf(id); if (!d) return undefined;
    const other = d.a === id ? d.b : d.a, me = this.feetOf(id), o = this.feetOf(other); if (!me || !o) return undefined;
    const ease = (k: number) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); }, k = ease(d.t / 0.35) * ease((EMOTE_TIME.both - d.t) / 0.45);
    const dx = o.x - me.x, dz = o.z - me.z, dist = Math.hypot(dx, dz) || 1, gap = (d.kind === "hug" ? 0.62 : d.kind === "highfive" ? 0.95 : 1.15) + (other === ui().you ? 0.25 : 0), share = other === ui().you && !this.isMenuView() ? 1 : 0.5;
    const step = ((dist - gap) * share * k) / dist;
    root.position.x += dx * step; root.position.z += dz * step; root.rotation.y = lerpAngle(root.rotation.y, Math.atan2(dx, dz), Math.max(k, 0.001));
    return d.t;
  }

  protected updateRemotes(dt: number, t: number, passenger: TableView["passenger"]) {
    this.grips();
    const hoisting = new Set<string>(); for (const p of ui().state?.players ?? []) for (const c of p.carriedBy ?? []) hoisting.add(c);
    for (const [id, r] of this.remotes) {
      const q = r.snaps, a = r.avatar;
      if (!q.length) continue;
      a.root.visible = true;
      while (q.length > 2 && q[1].t <= t) q.shift();
      const p0 = q[0], p1 = q[1] ?? q[0], k = p1.t > p0.t ? Math.max(0, Math.min(1.25, (t - p0.t) / (p1.t - p0.t))) : 0;
      r.x = lerp(p0.x, p1.x, k); r.y = lerp(p0.y, p1.y, k); r.z = lerp(p0.z, p1.z, k); r.yaw = lerpAngle(p0.yaw, p1.yaw, Math.min(1, k));
      if (this.kind === "harbour") { const i = rideAt(t, r.x, r.y, r.z, 0.5); if (i >= 0) { const now = t + INTERP_MS / 1000; ridePose(i, t, WAS); ridePose(i, now, IS); r.x += IS.x - WAS.x; r.y += IS.y - WAS.y; r.z += IS.z - WAS.z; } } // the ride is drawn where it is now: so are its passengers
      const court = this.kind === "harbour" ? ui().state?.sports?.find((m) => playing(m) && !hoopsOf(m) && m.seats.some((q) => q.pid === id)) : undefined, spot = court ? placeOf(court, court.seats.findIndex((q) => q.pid === id), t + INTERP_MS / 1000) : null; if (spot) { r.x = spot.x; r.y = spot.y; r.z = spot.z; r.yaw = spot.yaw; }
      const cab = aboard(ui().state?.phase === "harbour" ? ui().state?.vehicles : undefined, id); if (cab) r.y += WHEELS[cab.kind].lift[cab.crew.indexOf(id)] ?? 0;
      const speed = spot ? spot.speed : cab ? 0 : Math.hypot(p1.vx, p1.vz), ps = passenger?.pid === id ? passenger : null;
      if (ps) { a.root.position.copy(ps.pos); a.root.rotation.set(0, Math.PI, ps.spin); }
      else { const ride = this.stage.ride && inBoat(r.x, r.z) ? this.stage.ride : 0; a.root.position.set(r.x, r.y + (ride ? this.stage.bob : 0), r.z + ride); a.root.rotation.set(0, r.yaw + Math.PI, 0); }
      this.sceneSpot(a.root, id);
      const duet = this.duetPose(id, a.root); if (p1.emote !== r.emote) { r.emote = p1.emote; if (p1.emote) this.emoteSound(p1.emote, r, id); if (isDuet(p1.emote) && !this.duetOf(id) && this.myEmote !== p1.emote && Math.hypot(r.x - this.body.x, r.z - this.body.z) < 6) pushNote(fmt(T.duet.offer, { name: ui().state?.players.find((q) => q.id === id)?.name ?? "", what: T.emotes[p1.emote] }), "info"); }
      a.updatePets(this.scene, dt, a.root.visible);
      const near = this.v.set(r.x, r.y + 1, r.z).distanceTo(this.camera.position);
      a.update(dt, { gaze: near < 14 ? this.gazeOf(id, r.x, r.y, r.z, r.yaw) : null, speed: ps ? 0 : speed, flags: ps ? FLAG.float : p1.flags, emote: cab ? "sit" : p1.emote || (this.time < this.cheerUntil && speed < 0.5 && !(p1.flags & FLAG.asleep) ? "cheer" : ""), pitch: p1.pitch, vy: spot ? 0 : p1.vy, vx: spot ? spot.vx : p1.vx, vz: spot ? 0 : p1.vz, level: this.level, water: this.waterNow, hoist: hoisting.has(id), duet, talk: this.time < r.blubs ? 0.3 + 0.3 * Math.abs(Math.sin(this.time * 17)) : this.voice.level(id), drowned: this.waterNow - r.y > 1.5 });
      a.label.visible = near < 16 && near > 1.1;
      const ls = Math.max(0.06, Math.min(0.42, near * 0.045)); a.label.scale.multiplyScalar(ls / a.label.scale.y);
      if (a.bubble.visible && this.time > r.bubbleUntil) a.bubble.visible = false;
      this.footsteps(r, speed, p1.flags, dt);
      if (this.voice.on && this.time - r.voiceAt > 0.1) { r.voiceAt = this.time; 
        const c = this.camera, yaw = Math.atan2(c.matrixWorld.elements[8], c.matrixWorld.elements[10]), dx = r.x - c.position.x, dz = r.z - c.position.z, flat = Math.hypot(dx, dz) || 1;
        this.voice.place(id, { distance: near, side: ((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / flat) * Math.min(1, flat / 1.5), everywhere: (p1.flags & FLAG.talking) > 0, room: this.roomOf(r.x, r.y, r.z), muffled: this.waterNow - r.y > 1.5 || this.underwater || wallBetween(this.level, { x: c.position.x, y: c.position.y, z: c.position.z }, { x: r.x, y: r.y + 1.5, z: r.z }) });
      }
    }
    const me = this.self;
    if (me) {
      const mine = passenger?.pid === ui().you ? passenger : null, third = this.isMenuView() || !!ui().watch;
      const hoop = this.hoops(), court = hoop ? null : this.court(), spot = court ? placeOf(court.m, court.seat, this.serverNow()) : null; me.root.visible = third || !!mine || !!spot || !!hoop || (this.myFlags & FLAG.glide) > 0;
      if (spot) { me.root.position.set(spot.x, spot.y, spot.z); me.root.rotation.set(0, spot.yaw + Math.PI, 0); me.label.visible = false; me.update(dt, { speed: spot.speed, flags: FLAG.grounded, emote: court!.m.phase === "over" ? (wonBy(court!.m, court!.seat) ? "cheer" : "cry") : "", pitch: 0, vy: 0, vx: spot.vx, vz: 0 }); }
      else if (hoop) { const k = this.acc / DT, b = this.body, won = (hoop.m.points[0] > hoop.m.points[1]) === (hoop.m.seats[hoop.seat].team === 0); me.root.position.set(lerp(this.prevPos.x, b.x, k) + this.off.x, lerp(this.prevPos.y, b.y, k) + this.off.y, lerp(this.prevPos.z, b.z, k) + this.off.z); me.root.rotation.set(0, this.input.yaw + Math.PI, 0); me.label.visible = false; me.update(dt, { speed: Math.hypot(b.vx, b.vz), flags: b.grounded ? FLAG.grounded : 0, emote: hoop.m.phase === "over" ? (won ? "cheer" : "cry") : "", pitch: 0, vy: b.vy, vx: b.vx, vz: b.vz }); }
      else if (mine) { me.root.position.copy(mine.pos); me.root.rotation.set(0, Math.PI, mine.spin); }
      else { me.root.position.set(this.body.x, this.body.y, this.body.z); me.root.rotation.set(0, this.mirror() ? this.input.yaw + Math.sin(this.time * 0.7) * 0.5 : (this.isMenuView() ? this.previewYaw : this.input.yaw) + Math.PI, 0); }
      if (this.isMenuView()) this.sceneSpot(me.root, ui().you);
      me.updatePets(this.scene, dt, true);
      if (!me.root.visible && this.moments.filming) me.update(dt, { speed: Math.hypot(this.body.vx, this.body.vz), flags: this.myFlags, emote: this.time < this.myEmoteUntil ? this.myEmote : "", pitch: 0, vy: this.body.vy, vx: this.body.vx, vz: this.body.vz, level: this.level, water: this.waterNow });
      if (this.myFlags & FLAG.glide && !hoop) { const k = this.acc / DT; me.root.position.set(lerp(this.prevPos.x, this.body.x, k) + this.off.x, lerp(this.prevPos.y, this.body.y, k) + this.off.y, lerp(this.prevPos.z, this.body.z, k) + this.off.z); me.label.visible = false; }
      if (me.root.visible && !spot && !hoop) me.update(dt, { speed: 0, flags: mine ? FLAG.float : FLAG.grounded, emote: this.time < this.myEmoteUntil ? this.myEmote : ui().state?.phase === "result" ? (ui().state?.ending === "sunk" ? "cry" : "cheer") : ui().state?.phase === "sinking" ? "beg" : "", pitch: 0, vy: 0 });
    }
  }
  /** In the special scenes the crew stands where the picture needs it, wherever the figures really are. */
  protected sceneSpot(o: THREE.Object3D, id: string) {
    const s = ui().state;
    if (s?.phase !== "sinking" && s?.phase !== "coin") return;
    const i = Math.max(0, s.players.findIndex((p) => p.id === id)), n = s.players.length, side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    if (s.phase === "sinking") { // through the trapdoor, and up again with the water
      const w = Stage.flood(s, this.serverNow()) ?? FINALE_Y, since = this.serverNow() - (s.phaseUntil - TIMING.sinking), fall = Math.sin(Math.PI * Math.min(1, Math.max(0, since - 0.25) / 1.3)) * 1.7; o.position.set((i - (n - 1) / 2) * 1.05 + 0.6, w - 0.72 + Math.sin(this.time * 1.8 + i) * 0.07 - fall, 1.5 + (i % 2) * 0.5); o.rotation.set(0, Math.PI + (i - n / 2) * 0.12, Math.sin(this.time * 1.4 + i) * 0.06); }
    else { o.position.set(side * (2.3 + k * 1.05), FINALE_Y, -2.2 + k * 0.5); o.rotation.set(0, -side * 1.15, 0); }
  }
  preview(e: EmoteId | null) { this.myEmote = e ?? EMOTES[Math.floor(Math.random() * EMOTES.length)]; this.myEmoteUntil = this.time + 1.6; }
  protected footsteps(r: { step: number; grounded: boolean; x: number; y: number; z: number }, speed: number, flags: number, dt: number) {
    const g = (flags & FLAG.grounded) > 0, at = { x: r.x, y: r.y, z: r.z };
    if (g && !r.grounded) this.sound.play("land", at, { gain: 0.6 });
    r.grounded = g;
    if (speed < 0.6 || (!g && !(flags & FLAG.swimming))) return;
    r.step += speed * dt;
    if (r.step < 1.5) return;
    r.step = 0;
    const wet = this.waterNow - r.y;
    this.sound.play(flags & FLAG.swimming ? "swim" : wet > 0.1 ? "wade" : `step_${this.ground(r.x, r.y, r.z)}`, at, { gain: 0.55 });
    if (wet > 0.05 && wet < 1.4) this.fx.splash(this.v.set(r.x, this.waterNow, r.z).clone(), 3);
  }
}
