// Everything to look at: effects, big moments, the press photo, light, water, weather and the camera.
import { FLUME, KRAKEN, LUKAS, RIDES, SHIP, TOWER, carry, locked, mustSit, rideNumber, shipSlope, towerY, trainSpot } from "../../shared/rides";
import { SCOPES } from "../../shared/explore";
import { FLAG } from "../../shared/protocol";
import { fairOut, hoopOut, sportArm, sportIn, sportOut } from "../sportin";
import { placeOf } from "./sport";
import { WHEELS } from "../../shared/vehicles";
import { beatOf, Gull } from "./birds";
import { TOUCH } from "../../shared/errands";
import { isSnack } from "../../shared/things";
import * as THREE from "three";
import { ampOf, BOILER, crewOf, ITEMS, PART_IDS, listing, TIMING, CROWD, EMOTE_TIME, MOMENTS, PLAYER, type DuetId, type ItemId } from "../../shared/balance";
import { HALLS, HARBOUR, HOUSES, hallOf, hallY, inBoat, onSeat } from "../../shared/level";
import { dampness, newBody } from "../../shared/movement";
import { type ChoreState, type GameState, type ServerMessage } from "../../shared/protocol";
import { settings } from "../settings";
import { fancy } from "../graphics";
import { fmt, T } from "../i18n";
import { canWatch, pushCash, pushNote, walks, setUi, ui } from "../store";
import { picture } from "../album";
import { wallBetween } from "../ground";
import { NEWS } from "./hall";
import { PAL, U } from "./materials";
import { deckOf } from "./ship";
import { HALL_U } from "./hall";
import { Stage } from "./stage";
import { type TableView } from "./tables";
import { SECTION_THEME } from "./themes";
import { DT, Remote, lerp, lerpAngle, AIR, AIR_OF, RED, playingWater } from "./world-base";
import { WorldHands } from "./world-hands";

/** A short push in the hand: phone or controller, if it can. */
function buzz(k: number) { try { if (ui().touch) navigator.vibrate?.(Math.round(12 + k * 18)); else if (ui().pad) for (const p of navigator.getGamepads?.() ?? []) void p?.vibrationActuator?.playEffect?.("dual-rumble", { duration: 90, strongMagnitude: 0.5 * k, weakMagnitude: 0.8 * k }); } catch { /* not every device can */ } }
export abstract class WorldShows extends WorldHands {
  protected onFx(m: Extract<ServerMessage, { t: "fx" }>) {
    const you = m.pid === ui().you, at = this.tableOf(m.table) ?? (m.x !== undefined ? new THREE.Vector3(m.x, m.y, m.z) : this.posOf(m.pid)), r = m.pid ? this.remotes.get(m.pid) : undefined;
    if (m.fx === "teleport") {
      if (!you) return;
      Object.assign(this.body, newBody(m.x!, m.y!, m.z!)); this.off.set(0, 0, 0); this.prevPos.set(m.x!, m.y!, m.z!); this.eyeY = PLAYER.eye;
      this.input.yaw = this.kind === "harbour" && (inBoat(this.body.x, this.body.z) || onSeat(m.x!, m.y!, m.z!)) ? Math.PI : 0; this.input.pitch = 0;
      for (const h of this.hist) h.seq = -1;
      return;
    }
    if (m.fx === "aboard") { this.sound.play("seat", you ? null : at, { gain: 0.5 }); if (you && m.n !== undefined) { this.input.yaw = m.n / 100; this.input.pitch = -0.06; } return; }
    if (m.fx === "sit") {
      this.sound.play("seat", you ? null : at, { gain: 0.5 });
      if (you) { const d = this.level.decor[m.n ?? -1]; if (d) this.input.yaw = d.rot + Math.PI; this.myEmote = "sit"; this.myEmoteUntil = this.time + EMOTE_TIME.sit; if (!settings().hintsSeen.includes("sit")) { settings().set({ hintsSeen: [...settings().hintsSeen, "sit"] }); pushNote(T.prompts.sitHint, "info"); } }
      return;
    }
    if (m.fx === "cast" || m.fx === "bite" || m.fx === "reel") { this.onLine(m.fx, m.pid!); return; }
    if (m.fx === "gull_hat") {
      const bird = new Gull(this.assets, this.mat, 0.8); this.scene.add(bird.root);
      this.gulls.push({ bird, t: 0, at: new THREE.Vector3(m.x, m.y, m.z) }); this.sound.play("gull_hat", bird.root.position.set(m.x!, m.y! + 2, m.z!), { gain: 0.8 }); return;
    }
    if (m.fx.startsWith("ex_")) { this.onFind(m.fx, m, at, !!you); return; }
    if (m.fx === "ping") {
      this.fx.ring(at!, this.colorOf(m.pid)); this.sound.play("ping", null, { gain: 0.8 });
      return;
    }
    if (m.fx.startsWith("duet_") && m.pid && m.to) {
      this.duets = this.duets.filter((d) => ![d.a, d.b].some((x) => x === m.pid || x === m.to));
      this.duets.push({ a: m.pid, b: m.to, kind: m.fx.slice(5) as DuetId, t: 0, pair: m.pair, hit: false });
      if (you || m.to === ui().you) { this.myEmote = m.fx.slice(5); this.myEmoteUntil = this.time + EMOTE_TIME.both; }
      return;
    }
    if (m.fx === "tap") { // your own press was shown at once
      if (!you && m.table && m.to) { const p = this.play.other(m.table, m.to); if (p && r) r.avatar.reach(p); }
      return;
    }
    const tone = m.fx === "sing" && !m.n ? "sing_miss" : m.fx;
    if (this.sound.has(tone)) this.sound.play(tone, you && !m.table ? null : at);
    if (m.fx.startsWith("use_") && m.pid) this.showItem(m.fx.slice(4) as ItemId, m, you, r);
    switch (m.fx) {
      case "guest_say": if (m.to) this.guests.say(m.to, m.n ?? 0, this.time); break;
      case "cash": { const who = ui().state?.players.find((p) => p.id === m.pid); if (who && m.n) pushCash(who.id, who.name, m.n); break; }
      case "won": if (m.pid === ui().you) this.hands?.trigger("cheer"); if (at) this.fx.coins(at, (m.n ?? 0) >= (ui().state?.bill ?? 1) * MOMENTS.good ? 18 : 7); this.guests.react("cheer", at, (m.n ?? 0) >= (ui().state?.bill ?? 1) * MOMENTS.good ? 8 : 4.5, this.time, 1.6); this.great("win", m, (m.n ?? 0) >= (ui().state?.bill ?? 1) * MOMENTS.small); break;
      case "lose": this.great("loss", m, (m.n ?? 0) >= (ui().state?.bill ?? 1) * MOMENTS.small); break;
      case "bouncer": { const id = m.pid; this.guests.chase(() => (id === ui().you ? this.body : this.remotes.get(id ?? "") ?? null), this.time, CROWD.bouncerSeconds); break; }
      case "hat_off": if (at) this.fx.burst(at, 8, PAL.cream, 1.6); if (you) this.hands?.trigger("grab"); break;
      case "siren": { const v = m.table ? this.views.get(m.table) : undefined; if (v) this.sirens.push({ at: v.root.position, until: this.time + 2.6 }); break; }
      case "throw": r?.avatar.trigger("throw"); if (you) this.hands?.trigger("throw"); break;
      case "pickup": if (you) this.hands?.trigger("grab"); break;
      case "whack": if (at) this.stars(at, 1); if (r) r.avatar.trigger("bonk"); if (you) this.shake = 1; break;
      case "popcorn": if (at) for (const c of ["#FFF3C4", "#FFD766"]) this.fx.burst(at, m.n ? 3 : 14, c, m.n ? 1.4 : 3); if (you) this.hands?.trigger("grab"); break;
      case "squeak": { let best = 0.7, near = null as { bite?: number } | null; for (const p of this.props.values()) if (p.kind === "squeaky") { if (m.pid && p.held === m.pid) { near = p; break; } const d = m.x === undefined ? 9 : Math.hypot(p.x - m.x, p.y - (m.y ?? p.y), p.z - (m.z ?? p.z)); if (d < best) { best = d; near = p; } } if (near) near.bite = this.time; break; }
      case "eat": case "sip": { for (const p of this.props.values()) if (p.held === m.pid) p.bite = this.time; if (at && m.fx === "eat") this.fx.burst(at, 5, "#FFE9A8", 1.2); break; }
      case "pop": if (at) this.fx.burst(at, 6, PAL.cream, 1.8); break;
      case "push": case "bonk": if (m.n && at) this.stars(at, 0.6); if (r) r.avatar.trigger("bonk"); if (you) this.shake = 0.5; if (at) this.fx.burst(at, 6, PAL.cream, 2); break;
      case "tumble": this.moments.film("flight", this.nameOf(m.pid), 0, this.whereIs(m.pid), this.time); if (at) this.fx.burst(at, 10, PAL.brass, 2.4); if (you) this.shake = 1; break;
      case "coin": if (at) this.fx.coins(at, 8); break;
      case "wreck_coin": if (at) this.fx.coins(at, 6); break;
      case "wreck_hit": if (at) this.fx.burst(at, 8, PAL.brass, 2); if (you) this.shake = Math.max(this.shake, 0.6); break;
      case "wreck_crack": if (at) this.fx.burst(at, 6, "#8B7A5E", 1.4); break;
      case "wreck_bell": if (at) this.fx.coins(at, 14); if (you) { const old = Number(localStorage.getItem("pgl.absaufen.wreck")) || Infinity; if (m.n! < old) try { localStorage.setItem("pgl.absaufen.wreck", String(m.n)); } catch { /* private mode */ } } break;
      case "touch": {
        const n = m.n ?? 0, at = this.kind === "harbour" && TOUCH[n]; if (!at) break;
        if (n < 4) this.stage.touched[n] = 1; this.sound.play((["whack", "task", "item", "lever"] as const)[n] ?? "task", { x: at.x, y: 1, z: at.z });
        this.fx.burst(new THREE.Vector3(at.x, n === 3 ? 1.7 : 1.35, at.z), 14, [PAL.coral, PAL.brass, PAL.sea, PAL.cream][n % 4], n === 3 ? 1.1 : 2.2); break;
      }
      case "buy": this.stage.sold = 1; if (this.kind === "harbour") this.fx.coins(this.stage.crankAt.clone(), 10); break;
      case "boiler_burst": case "cannon_fire": if (at && at.distanceTo(this.camera.position) < 9) this.shake = Math.max(this.shake, 0.5); break;
      case "hush": this.hushUntil = this.time + MOMENTS.hushSeconds; this.sound.hush(MOMENTS.hushSeconds); break;
      case "bigwin": if (m.pid === ui().you) this.hands?.trigger("cheer"); if (at) this.fx.coins(at, 30); this.sound.play("crowd_cheer", at, { gain: 0.5 }); this.cheer(2.5); this.guests.react("cheer", at, 16, this.time, 3); this.press(m.table, m.n ?? 0); this.great("win", m, true); this.proclaim("win", m.pid); this.triumph(at ?? undefined, m.table); break;
      case "jackpot": if (m.pid === ui().you) this.hands?.trigger("cheer"); if (at) { this.fx.coins(at, 40); this.party = { at, until: this.time + 6.5, rain: 0 }; } this.sound.play("crowd_cheer", null, { gain: 0.8 }); this.cheer(6); this.guests.react("cheer", null, 99, this.time, 6); this.press(m.table, m.n ?? 0); this.great("win", m, true); this.proclaim("win", m.pid); this.triumph(at ?? undefined, m.table); break;
      case "bigloss": this.sound.play("crowd_groan", at, { gain: 0.6 }); this.guests.react("laugh", this.posOf(m.pid), 99, this.time, 3.6); this.moments.blame(this.whereIs(m.pid), this.time, 3.6); this.great("loss", m, true); this.proclaim("loss", m.pid); if (you) this.shake = 0.4; this.cough(at ?? undefined, m.table); break;
      case "bang": { this.views.get(m.table!)?.bump(); if (at) { this.sound.play("bang", at); this.fx.burst(at.setY(at.y + 1), 8, PAL.cream, 1.6); this.guests.react("laugh", at, 8, this.time, 1.4); } break; }
      case "broke": this.gloomUntil = this.time + 3.5; for (const r of this.remotes.values()) r.avatar.feel("sad", 6); break;
      case "flood1": case "flood2": this.shake = 1; break;
      case "paid": this.fx.coins(this.v.set(this.body.x, this.body.y + 2.4, this.body.z).clone(), 30); break;
      case "event_seagull": this.releaseGulls(); break;
      case "allin_lose": if (at) this.fx.splash(at, 60); break;
      case "victory": for (let i = 0; i < 3; i++) this.fx.coins(this.v.set(this.body.x + i - 1, this.body.y + 2.6, this.body.z).clone(), 20); break;
      case "photo": setUi({ flash: this.serverNow() }); if (you) this.takePhoto = m.n ?? 0; if (m.pid) this.gadgets.photo(this.who(m.pid), this.time, this.colorOf(m.pid)); break;
      case "part_off": if (this.kind === "harbour") this.stage.press = 1; if (at && m.n !== undefined) this.gadgets.part(PART_IDS[m.n], at.x, at.y - 1, at.z, this.time); if (at) this.fx.burst(at, 12, PAL.cream, 2.6); if (you) this.shake = 0.7; break;
      case "part_on": case "crate_open": case "reroll": if (at) this.fx.burst(at, 12, PAL.brass, 2.2); break;
      case "sport_tennis": case "sport_pingpong": case "sport_volley": case "sport_block": if (at) this.fx.burst(at, (m.n ?? 1) >= 2 ? 16 : 7, (m.n ?? 1) >= 2 ? "#FFD04A" : "#FFF6E0", (m.n ?? 1) >= 2 ? 2.2 : 1.3); if (you) { this.shake = Math.max(this.shake, (m.n ?? 1) >= 2 ? 0.22 : 0.1); buzz((m.n ?? 1) >= 2 ? 1 : 0.5); } break; // one feels the stroke
      case "lukas": { const n = m.n ?? 0; this.stage.strike(n, this.serverNow()); if (at) this.fx.burst(at.clone().setZ(at.z + 0.6).setY(0.6), 8, "#FFE08A", 1.6); if (n >= LUKAS.bell) window.setTimeout(() => { if (this.disposed) return; this.sound.play("lukas_bell", at); if (at) { this.fx.coins(at.clone().setY(4), 24); this.fx.burst(at.clone().setY(4.6), 20, "#FFD04A", 2.6); } }, 420); if (you) { this.shake = Math.max(this.shake, 0.5); buzz(1); const i = this.input, up = Math.max(i.pitch, 0.42), t0 = performance.now(), follow = () => { const k = Math.min(1, (performance.now() - t0) / 380); i.pitch += (up - i.pitch) * 0.18; if (k < 1 && !this.disposed) requestAnimationFrame(follow); }; requestAnimationFrame(follow); } break; } // the eyes follow the puck
      case "hoop": if (at) { this.fx.coins(at, 30); this.fx.burst(at, 24, "#FFD23F", 1.8); } break;
      case "zap": if (at) this.fx.burst(at, 18, "#FFE27A", 3); break;
      case "fizz": if (at) for (let i = 0; i < 12; i++) this.fx.bubble(at.clone()); break;
      case "mine_boom": case "tentacle": case "crossing_hit": if (at && at.distanceTo(this.camera.position) < 7) this.shake = Math.max(this.shake, 0.6); break;
      case "coin_lost": case "sink": this.shake = 1.2; break;
      case "duel_push": if (you) this.shake = Math.max(this.shake, (m.n ?? 0) / 260); break;
      case "duel_won": if (you) this.hands?.trigger("cheer"); break;
      case "last_won": for (let i = 0; i < 4; i++) this.fx.coins(new THREE.Vector3((i - 1.5) * 1.1, this.body.y + 4.3, 0.2), 24); this.shake = 0.5; break;
      case "last_lost": this.shake = 1; break;
      case "quest": this.fx.coins(this.v.set(this.body.x, this.body.y + 2.4, this.body.z).clone(), 16); break;
      case "sing": if (at && m.n) this.fx.burst(at.setY(at.y + 0.9), 2, "#FFD98A", 1.4); break;
      case "secret": if (at) this.fx.burst(at.setY(at.y + 1.2), 16, PAL.cream, 1.8); break;
      case "hoard": case "stow_caught": if (at) this.fx.coins(at.setY(at.y + 0.6), 14); break;
      case "sting": if (at) this.fx.burst(at, 12, "#FF9CC4", 2); if (you) this.shake = 0.4; break;
      case "moray_claps": if (at) this.fx.coins(at, 18); break;
      case "flood_warn": this.shake = Math.max(this.shake, 0.4); break;
      case "leak_at": this.shake = Math.max(this.shake, 0.6); break;
    }
  }
  /** A big win: the ground trembles a little for those near, and the guests come running. */
  protected triumph(at: THREE.Vector3 | undefined, table?: string) {
    if (!at) return;
    const near = at.distanceTo(this.camera.position) < 14; if (near && !settings().lessShake) this.shake = Math.max(this.shake, 0.3);
    if (table && this.views.has(table)) { this.fx.rain(at, 18); this.guests.rush(this.level, at.x, this.views.get(table)!.root.position.y, at.z, this.time, 4.5); }
  }
  /** A big loss: the machine coughs black smoke and the lights around it sag. */
  protected cough(at: THREE.Vector3 | undefined, table?: string) {
    if (!at) return;
    const v = table ? this.views.get(table) : undefined; v?.bump();
    if (v) for (let i = 0; i < 3; i++) this.fx.burst(this.v.copy(at).setY(at.y + 1.1 + i * 0.3).clone(), 9, "#3A3F45", 1.1 + i * 0.3);
    this.sound.play("job_miss", at, { gain: 0.8, rate: 0.45 });
    if (at.distanceTo(this.camera.position) < 16) this.gloomUntil = this.time + 2.2;
  }
  protected showItem(item: ItemId, m: { pid?: string; to?: string; table?: string; n?: number }, you: boolean, r?: Remote) {
    const table = this.tableOf(m.table), to = m.to;
    this.gadgets.use(item, this.who(m.pid!), { table, amp: m.n, to: to ? () => (to === ui().you ? this.body : this.remotes.get(to) ?? null) : undefined, hold: you ? (p) => this.hands?.reach(this.camera.worldToLocal(this.v2.copy(p)), true) : (p) => r?.avatar.reach(p) });
    if (item === "eel" && table) this.gadgets.word(`+${Math.round(ITEMS.eelBonus * ampOf(ui().state?.upgrades.amp) * 100)} %`, table.setY(table.y + 0.9), this.time);
    if (item === "lock") this.guests.react("laugh", null, 6, this.time, 1.6); else if (item === "hat" || item === "mic") this.guests.react("cheer", this.posOf(m.pid), 7, this.time, 2);
  }
  /** Somebody bets everything: a red lamp turns above the table. */
  protected updateSirens(dt: number) {
    this.sirens = this.sirens.filter((s) => {
      if (!s.lamp) { const g = new THREE.ConeGeometry(0.7, 2.6, 18, 1, true); g.translate(0, -1.3, 0); g.rotateX(-Math.PI / 2); s.lamp = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#FF4A38", transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false })); s.lamp.position.copy(s.at).setY(s.at.y + 2.3); this.scene.add(s.lamp); }
      s.lamp.rotation.y += dt * (settings().lessShake ? 1.6 : 5); if (s.until > this.time) return true;
      s.lamp.removeFromParent(); s.lamp.geometry.dispose(); (s.lamp.material as THREE.Material).dispose(); return false;
    });
  }
  /** Slow coloured beams and chips from the ceiling, never flashing. */
  protected updateParty(dt: number) {
    const p = this.party; if (!p) return;
    const left = p.until - this.time, k = Math.min(1, left, 6.5 - left);
    if (!this.beams.length) for (const c of ["#FFC65C", "#4FD0C4", "#F2694B", "#C99BFF"]) {
      const g = new THREE.CylinderGeometry(0.05, 0.75, 3.1, 14, 1, true); g.translate(0, -1.55, 0);
      const b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false })); b.renderOrder = 5; this.beams.push(b); this.scene.add(b);
    }
    this.beams.forEach((b, i) => { const a = this.time * 0.6 + (i * Math.PI) / 2; b.position.set(p.at.x + Math.cos(i * 1.57) * 0.9, p.at.y + 1.85, p.at.z + Math.sin(i * 1.57) * 0.9); b.rotation.set(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55); (b.material as THREE.MeshBasicMaterial).opacity = 0.17 * Math.max(0, k); });
    p.rain += dt * (left > 1.5 ? 22 : 0); while (p.rain > 1) { p.rain--; this.fx.rain(p.at, 1); }
    if (left <= 0) this.endParty();
  }
  protected endParty() { for (const b of this.beams) { b.removeFromParent(); b.geometry.dispose(); (b.material as THREE.Material).dispose(); } this.beams = []; this.party = null; }
  /** The screens on the walls and the little film of the round. */
  protected great(kind: "win" | "loss", m: { pid?: string; n?: number }, film: boolean) {
    if (!m.pid) return; // the machine itself rings; whose win it was comes with the pay
    const n = m.n ?? 0, old = NEWS[kind], name = this.nameOf(m.pid), hall = deckOf(this.camera.position.y - 1.2), p = this.whereIs(m.pid)(); if (kind === "win" || !old || n >= old.amount) NEWS[kind] = { name, amount: n, color: this.colorOf(m.pid) };
    if (film && p && deckOf(p.y) === hall) this.moments.film(kind, name, n, this.whereIs(m.pid), this.time);
  }
  /** The ship's loudspeaker comments on the big sums, a moment after the cheering has begun. */
  protected proclaimed = 0; protected speech: { at: number; run: () => void } | null = null;
  protected proclaim(kind: "win" | "loss", pid?: string) {
    if (!pid || this.time < this.proclaimed) return; this.proclaimed = this.time + 9;
    const lines = T.loud[kind], text = fmt(lines[Math.floor(Math.random() * lines.length)], { name: this.nameOf(pid) });
    this.speech = { at: this.time + 1.7, run: () => { this.sound.play("announce", null, { gain: 0.5 }); pushNote(text, kind === "win" ? "good" : "bad"); this.sound.babble(text.replace(/^[^:：]*[:：]/, ""), "speaker", null, 0.3); } };
  }
  protected press(table: string | undefined, amount: number) { const old = ui().picture; if (table && !(old && (old.own || old.amount >= amount)) && this.views.has(table)) this.shotOf = { table, amount }; }
  protected pressPhoto() {
    const j = this.shotOf!, v = this.views.get(j.table); this.shotOf = null; if (!v) return;
    const c = this.camera, pos = c.position.clone(), rot = c.quaternion.clone(), p = v.root.position, hands = this.hands?.root.visible;
    c.position.set(p.x + 1.9, p.y + 2.0, p.z + 3.7); c.lookAt(p.x, p.y + 0.95, p.z);
    const me = this.self?.root, seen = me?.visible; if (me) me.visible = true;
    if (this.hands) this.hands.root.visible = false;
    this.gl.render(this.scene, c); setUi({ picture: { src: picture(this.gl.domElement), round: ui().state?.round ?? 0, amount: j.amount, own: false } });
    if (this.hands) this.hands.root.visible = !!hands; if (me) me.visible = !!seen;
    c.position.copy(pos); c.quaternion.copy(rot);
  }

  /** "" = back to your own eyes. */
  watch(id: string) { if (id && !canWatch()) return; setUi({ watch: id, focus: null }); if (!id && walks()) this.input.lock(); this.watchYaw = this.remotes.get(id)?.yaw ?? 0; }
  /** The next person who is awake. */
  watchNext(step = 1) { const s = ui().state; if (!s) return; const l = s.players.filter((p) => p.id !== ui().you && !p.asleep).map((p) => p.id); if (l.length) this.watch(l[(l.indexOf(ui().watch) + step + l.length) % l.length]); }
  protected watchShot(dt: number): boolean {
    const r = ui().watch ? this.remotes.get(ui().watch) : undefined; if (!r || !r.snaps.length) return false;
    this.watchYaw = lerpAngle(this.watchYaw, r.yaw, Math.min(1, dt * 2.5));
    const c = this.camera, head = this.v2.set(r.x, r.y + 1.45, r.z), sx = Math.sin(this.watchYaw), sz = Math.cos(this.watchYaw); let d = 3.1;
    while (d > 0.9 && wallBetween(this.level, { x: head.x, y: r.y + 1.7, z: head.z }, { x: head.x + sx * d, y: r.y + 1.7, z: head.z + sz * d })) d -= 0.3;
    this.v.set(head.x + sx * d + sz * 0.45, r.y + 2.05, head.z + sz * d - sx * 0.45);
    if (c.position.distanceTo(this.v) > 7) c.position.copy(this.v); else c.position.lerp(this.v, Math.min(1, dt * 6));
    c.up.set(0, 1, 0); c.lookAt(head.x, head.y - 0.1, head.z); this.camY = -99; return true;
  }

  /** The part of the screen the lobby panel leaves free, looked up now and then: right edge and lower edge, 0 to 1. */
  private free = { x: 1, y: 1, at: 0 }; private crewAt = { x: 0, z: 0, d: 0 };
  /** The whole crew side by side in the free part of the picture, however many they are. */
  private crewShot(dt: number) {
    const c = this.camera, b = this.body, wide = c.aspect > 1, f = this.free, at = this.crewAt;
    if (this.time > f.at) {
      const r = document.querySelector(".ab-lobby .ab-crew")?.getBoundingClientRect(), all = this.gl.domElement.getBoundingClientRect();
      f.at = this.time + 0.5; f.x = r && wide ? Math.max(0.3, Math.min(1, (r.left - all.left) / all.width)) : 1; f.y = r && !wide ? Math.max(0.3, Math.min(1, (r.top - all.top) / all.height)) : 1;
    }
    let x0 = b.x, x1 = b.x, z = b.z;
    for (const r of this.remotes.values()) if (r.snaps.length && r.z > 1) { x0 = Math.min(x0, r.x); x1 = Math.max(x1, r.x); z = Math.min(z, r.z); }
    const tv = Math.tan((c.fov * Math.PI) / 360), th = tv * c.aspect;
    const d = Math.min(z + 4.2, Math.max(2.6, (x1 - x0 + 1.5) / (2 * th * f.x), 2.3 / (2 * tv * f.y))), x = (x0 + x1) / 2, k = at.d ? Math.min(1, dt * 3) : 1;
    at.x += (x - at.x) * k; at.z += (z - at.z) * k; at.d += (d - at.d) * k;
    const sway = Math.sin(this.orbit * 0.25) * 0.25, tx = at.x + (f.x - 1) * th * at.d, ty = b.y + 0.95 - (1 - f.y) * tv * at.d;
    c.position.set(Math.max(-5.4, Math.min(5.4, tx + sway)), b.y + 1.35, at.z - at.d); c.up.set(0, 1, 0); c.lookAt(tx, ty, at.z);
  }

  protected updateChores(s: GameState | null, now: number, dt: number) {
    this.flashMat.own.uFlash.value = 0.12 + 0.12 * Math.sin(this.time * 4);
    if (!s) return;
    for (const [id, c] of this.chores) {
      const st: ChoreState | undefined = s.chores.find((x) => x.id === id), ready = s.phase === "round" && !!st && st.readyAt <= now;
      c.mesh.material = ready ? this.flashMat : this.mat;
      if (c.kind === "leak" && ready) {
        c.spray += dt * (id === "event_leak" ? 34 : 9) * (st?.by ? 0.4 : 1);
        const out = c.pos.z < 0 ? 1 : -1;
        while (c.spray > 1) { c.spray--; if (c.pos.distanceTo(this.camera.position) < 16) this.fx.drop(this.v.set(c.pos.x + 0.1, c.pos.y + 1.0, c.pos.z + out * 0.3).clone(), 1.6); }
      }
      if (st?.by) {
        c.mesh.rotation.z = Math.sin(this.time * 22) * 0.02;
        if (Math.random() < dt * 4) this.sound.play("scrub", c.pos, { gain: st.by === ui().you ? 1 : 0.7 });
        if (Math.random() < dt * 8) this.fx.bubble(this.v.set(c.pos.x, c.pos.y + 1, c.pos.z - Math.sign(c.pos.z) * 0.3).clone());
      } else c.mesh.rotation.z = 0;
    }
    if (this.finaleLever) {
      this.finaleLever.visible = !(s?.last && !s.paidAt && s.phase === "payday"); // not in front of the wheel
      const arm = this.finaleLever.getObjectByName("arm")!, n = Object.keys(s.votes).length, pulled = s.phase === "finale" && n ? n / Math.max(1, crewOf(s.players).filter((p) => !p.asleep).length) : 0;
      arm.rotation.x += ((pulled ? 0.5 + pulled * 0.6 : -0.45) - arm.rotation.x) * Math.min(1, dt * 6);
    }
  }

  /** The last seconds of your own game: the band steps back, a heart beats, the lamps sink a little. */
  protected suspense(s: GameState | null, now: number) {
    const you = ui().you, tense = s?.phase === "round" && s.tables.some((t) => t.state === "running" && t.bets.some((b) => b.pid === you && b.paid === undefined && b.out === undefined)
      && (t.game === "boiler" ? now - t.startedAt > Math.log(3) / BOILER.growth : t.until - now > 0 && t.until - now < 2.5));
    if (tense !== this.tense) { this.tense = tense; this.sound.soft(tense); }
    if (tense && this.time > this.beat) { this.beat = this.time + 0.72; this.sound.play("heartbeat", null, { gain: 0.8 }); }
  }
  protected updateMood(s: GameState | null, now: number, dt: number) {
    const ev = s?.event && s.event.until > now ? s.event.id : null;
    // lamps
    this.suspense(s, now);
    const flicker = ev === "blackout" ? (Math.sin(this.time * 31) > 0.93 ? 0.35 : 0.03) : this.time < this.hushUntil ? 0.42 : this.time < this.gloomUntil ? 0.5 : this.tense ? 0.7 : 1;
    this.power += (flicker - this.power) * Math.min(1, dt * (ev === "blackout" ? 18 : 4));
    U.uLamp.value = this.power;
    const left = this.timeLeft(), last = s?.phase === "round" && !!s.rules.minutes && left > 0 && left < TIMING.lastMinute;
    U.uAlarm.value += ((last ? 1 : 0) - U.uAlarm.value) * Math.min(1, dt * 2);
    // water
    const hall = this.kind === "harbour" ? 0 : hallOf(this.body.y); // the mountain is high, but there are no halls on it
    let w = playingWater(s, left, hall, this.level.halls);
    if (s?.phase === "result" && s.ending === "sunk") w = Math.min(this.body.y + 2.6, this.body.y - 1.5 + (this.time - this.sinkAt) * 0.5);
    w = Stage.flood(s, now) ?? w;
    this.waterNow = w; U.uWater.value = w;
    const damp = s?.phase === "round" && this.kind === "run" ? dampness(left, s.roundSeconds, hall) : w > hallY(hall) - 0.02 ? 1 : 0; U.uDamp.value = damp;
    const sea = this.kind === "harbour"; // here the water is the open sea around the pontoons
    this.water.visible = sea || damp > 0; this.water.position.y = sea ? -0.42 : damp < 1 ? hallY(hall) + 0.02 : w; this.waterMat.uniforms.uWaves.value = damp < 1 && !sea ? 0 : 1; this.water.scale.setScalar(sea ? 4 : 1);
    const under = this.camera.position.y < w - 0.02 && !sea && this.water.visible;
    this.waterMat.uniforms.uEye.value = under ? 1 : 0; this.waterMat.uniforms.uSea.value = sea ? 1 : 0;
    if (under !== this.underwater) { this.underwater = under; this.sound.underwater(under); setUi({ underwater: under }); if (under) this.fx.splash(this.v.copy(this.camera.position).setY(w).clone(), 10); }
    const fog = this.scene.fog as THREE.Fog;
    const deck = deckOf(this.camera.position.y - 1.2), air = this.kind !== "run" ? AIR[this.kind] : deck < HALLS ? AIR_OF[deck] : AIR.captain;
    fog.color.set(under ? "#0F4F52" : this.power < 0.5 ? "#061C21" : air.fog); const high = this.kind === "harbour" && !under ? Math.max(0, this.camera.position.y - 3) : 0; /* from the mountain one sees far across the country */ fog.near = under ? 1.5 : air.near + high * 5; fog.far = under ? 17 : air.far + high * 12; const deep = Math.round(Math.max(120, fog.far + 20)); if (Math.abs(this.camera.far - deep) > 8 || (high === 0 && this.camera.far !== 120)) { this.camera.far = high ? deep : 120; this.camera.updateProjectionMatrix(); } HALL_U.uAlarm.value = U.uAlarm.value;
    this.hemi.color.set(air.sky); if (U.uAlarm.value > 0.02) this.hemi.color.lerp(RED, U.uAlarm.value * (settings().lessShake ? 0.35 : 0.4 + 0.3 * Math.sin(this.time * 3.2))); this.hemi.groundColor.set(air.ground);
    (this.scene.background as THREE.Color).copy(fog.color);
    if (under && Math.random() < dt * 5) this.fx.bubble(this.v.set(0, -0.1, -0.6).applyQuaternion(this.camera.quaternion).add(this.camera.position).clone());
    // one real light with shadows follows the lamp you stand under
    const near = this.ship?.nearestLamp(this.camera.position.x, this.camera.position.z);
    if (near) { this.lamp.lerp(this.v.set(near.x, near.y + 0.35, near.z), Math.min(1, dt * 3)); this.key.color.lerp(near.color, Math.min(1, dt * 3)); }
    this.key.position.copy(this.lamp); this.key.target.position.set(this.lamp.x, this.lamp.y - 3, this.lamp.z + 0.01);
    this.key.intensity = (fancy(this.quality) ? 30 : 34) * this.power;
    this.hemi.intensity = air.light * (fancy(this.quality) ? 1 : 1.3) * (0.3 + 0.7 * this.power);
    if (this.speech && this.time > this.speech.at) { const say = this.speech.run; this.speech = null; say(); }
    // music follows the water
    const phase = s?.phase;
    const here = SECTION_THEME[this.level.section] ?? "main", rush = phase === "round" && !!s?.rules.minutes && left <= 60 || ev === "band";
    if (!s || phase === "lobby") this.sound.music("main", 3);
    else if (phase === "harbour") this.sound.music(this.riding() ? "saved" : "harbour", 3, this.riding());
    else if (phase === "coin") this.sound.music("finale", -1); // silence before the result
    else if (phase === "sinking" || (phase === "result" && s.ending === "sunk")) this.sound.music("sunk", 3);
    else if (phase === "round") this.sound.music(here, 3, rush);
    else if (phase === "finale") this.sound.music("finale", 3);
    else if (phase === "result") this.sound.music(s.ending ?? "saved", 3);
    else this.sound.music(here, 1);
    // sounds and coins at the happy hour table
    if (s?.happyGame && s.happyUntil > now) { const v = this.views.get(s.happyGame); if (v) { v.sign.position.x = Math.sin(this.time * 5) * 0.05; if (Math.random() < dt * 5) this.fx.burst(this.v.copy(v.root.position).setY(v.root.position.y + 2.8).clone(), 2, PAL.brass, 1.6); } }
    // tilt
    if (phase === "round" && left < TIMING.lastMinute && left > 0 && s?.rules.minutes && this.time > this.sirenAt) { this.sirenAt = this.time + 13; this.sound.play("flood_warn", null, { gain: 0.5 }); }
    const tilt = phase === "round" && s?.rules.minutes && left < TIMING.lastMinute && left > 0 ? listing(now) * 0.075 * Math.min(1, (TIMING.lastMinute - left) / 8) : ev === "tilt" ? 0.085 : phase === "finale" ? 0.05 : 0;
    const calm = settings().lessShake;
    this.roll += ((calm ? tilt * 0.35 : tilt) + (calm ? 0 : Math.sin(this.time * 0.5) * 0.004) - this.roll) * Math.min(1, dt * 1.5);
    this.shake = Math.max(0, this.shake - dt * 1.6);
  }

  /** Something was found or touched in the wood, in town or on the mountain. */
  private onFind(fx: string, m: { n?: number; x?: number; y?: number; z?: number }, at: THREE.Vector3 | null, you: boolean) {
    this.wonders?.event(fx, m.n ?? 0, m.x ?? 0, m.z ?? 0); if (fx === "ex_stone") return; if (fx === "ex_fly" && you) { this.input.yaw = 0; this.input.pitch = 0; }
    this.sound.play(fx, you || !at || fx === "ex_open" ? null : at, { gain: 0.9 }); if (!at) return;
    if (fx === "ex_star" || fx === "ex_chest" || fx === "ex_song") this.fx.coins(at, fx === "ex_star" ? 14 : 30); else if (fx === "ex_dig" || fx === "ex_snow") this.fx.splash(at, 26); else if (fx === "ex_rune" || fx === "ex_fly" || fx === "ex_cat") this.fx.ring(at, fx === "ex_cat" ? "#FF9EB8" : "#8DF3E4");
  }
  private rideEye = { x: 0, y: 0, z: 0 }; private rideK = 0;
  private onCourt = ""; private gliding = false;
  private runs = new Map<string, number | boolean>(); private rideV = 0; private rideWas: THREE.Vector3 | null = null; private clickAt = 0; private screamAt = -9;
  /** Everything one hears and feels of the rides, aboard and next to them: bell, chain, wind, wheels, water, people. */
  private feelRides(dt: number) {
    const b = this.body, now = this.serverNow(), c = this.camera.position; fairOut.riding = false; if (this.kind !== "harbour" || c.z > -44 || ui().screen !== "game") { this.sound.riding(0, 0); this.rideWas = null; this.rideV = 0; return; }
    const on = b.grounded && (b.ride ?? -1) >= 0 && !this.mine() ? b.ride! : -1, kind = on >= 0 ? RIDES[on].kind : "", going = on >= 0 && locked(on, now), last = (k: string, v: number | boolean) => { const w = this.runs.get(k); this.runs.set(k, v); return w; }, people = (x: number, y: number, z: number, r: number) => Math.hypot(c.x - x, c.y - 1 - y, c.z - z) < r || [...this.remotes.values()].some((q) => Math.hypot(q.x - x, q.y - y, q.z - z) < r), scream = (x: number, y: number, z: number, r: number) => { if (now - this.screamAt > 2 && people(x, y, z, r)) { this.screamAt = now; this.sound.play("ride_scream", { x, y, z }, { gain: 0.8 }); } };
    // how fast one goes: from the own eyes, evened out
    if (going && this.rideWas && dt > 0) { const v = Math.min(22, this.rideWas.distanceTo(c) / dt); this.rideV += (v - this.rideV) * Math.min(1, dt * 7); } else this.rideV *= Math.max(0, 1 - dt * 5); this.rideWas = (this.rideWas ?? new THREE.Vector3()).copy(c);
    for (const [k, i, x, z] of [["tower", 8, TOWER.x, TOWER.z], ["coaster", 11, -23, -100], ["ship", rideNumber("ship"), SHIP.x, SHIP.z], ["kraken", rideNumber("kraken"), KRAKEN.x, KRAKEN.z]] as const) { const go = locked(i, now), w = last(k, go); if (w === false && go) this.sound.play("ride_go", { x, y: 2, z }); if (w === true && !go) this.sound.play("ride_brake", { x, y: 1, z }, { gain: 0.6 }); }
    { const y = towerY(now), w = last("towerY", y) as number | undefined; if (w !== undefined && w >= TOWER.top - 0.01 && y < TOWER.top - 0.01) scream(TOWER.x, y, TOWER.z, 2.6); if (w !== undefined && w - y > 0.05 && y < 9 && w >= 9) this.sound.play("ride_brake", { x: TOWER.x, y, z: TOWER.z }); }
    { const q = trainSpot(RIDES[11], now), down = q.dy < -0.35 * Math.hypot(q.dx, q.dz), w = last("drop", down); if (!w && down && locked(11, now)) scream(q.x, q.y, q.z, 9); const far = Math.hypot(q.x - c.x, q.y - c.y, q.z - c.z); this.clickAt -= dt; if (this.clickAt <= 0 && far < 22 && locked(11, now) && q.dy > 0.2 * Math.hypot(q.dx, q.dz) && q.x > -14 && q.z > -106) { this.clickAt = 0.16; this.sound.play("ride_click", q, { gain: 0.7 }); } last("near", far); }
    for (let n = 0; n < FLUME.boats; n++) { const i = rideNumber("flume", n), q = trainSpot(RIDES[i], now), w = last(`boat${n}`, q.y) as number | undefined, mine = on === i; if (w !== undefined && w > 1 && q.y <= 1 && q.z < -110) { const v = this.v2.set(q.x, 0.25, q.z + 1.2); for (let k = 0; k < 3; k++) this.fx.splash(v.clone().setX(q.x + (k - 1) * 1.1), mine ? 34 : 26); this.sound.play("splash", q, { gain: 1.3, rate: 0.7 }); scream(q.x, q.y, q.z, 2.5); if (mine) { this.shake = Math.max(this.shake, 0.6); setUi({ wetAt: performance.now() }); buzz(1); } } const go = locked(i, now), g = last(`go${n}`, go); if (g === false && go) this.sound.play("ride_go", { x: 21.4, y: 2, z: -102 }, { gain: 0.7 }); }
    const near = Number(this.runs.get("near") ?? 99), passing = locked(11, now) && near < 26 ? (1 - near / 26) ** 1.5 * 0.5 : 0, v = this.rideV; this.sound.riding(going ? Math.min(1, Math.max(0, v - 2.5) / 11) : 0, going && kind === "coaster" ? Math.min(1, 0.15 + v / 12) : going && kind === "flume" ? Math.min(0.8, 0.12 + v / 12) : Math.max(passing, going && kind !== "wheel" && kind !== "cable" ? Math.min(0.35, v / 22) : 0), kind === "flume" && going);
    if (going && mustSit(on)) { fairOut.riding = true; sportArm.kind = "ride"; const up = this.input.jump ? 1 : 0; sportArm.draw += (up - sportArm.draw) * Math.min(1, dt * 9); if (kind === "coaster" && v > 7 && !settings().lessShake) this.shake = Math.max(this.shake, Math.min(0.3, (v - 7) * 0.035)); }
  }
  protected updateCamera(dt: number, passenger: TableView["passenger"]) {
    const c = this.camera, s = ui().state, set = settings(), b = this.body, u = ui();
    if (this.scope >= 0 && (this.input.mx || this.input.mz || this.input.jump || this.kind !== "harbour" || Math.hypot(SCOPES[this.scope][0] - b.x, SCOPES[this.scope][1] - b.z) > 3.5)) { this.scope = -1; setUi({ scope: false }); }
    const fov = this.scope >= 0 ? 13 : u.screen === "game" && !this.isMenuView() ? set.fov : 52;
    const portrait = c.aspect < 1 ? Math.min(100, fov * 1.12) : fov;
    this.feelRides(dt); { const q = portrait * (this.court() ? sportOut.zoom : 1) + (fairOut.riding && !set.lessShake ? Math.min(15, Math.max(0, this.rideV - 5) * 1.5) : 0); // fast rides pull the view wide
       if (Math.abs(c.fov - q) > 0.1) { c.fov += (q - c.fov) * Math.min(1, dt * 8); c.updateProjectionMatrix(); } sportIn.slow = c.fov / portrait; if (this.hands) { const k = Math.tan((c.fov * Math.PI) / 360) / Math.tan((portrait * Math.PI) / 360); this.hands.root.scale.set(k, k, 1); } } // the own hands stay as they are while the view narrows
    if (this.hands) this.hands.root.visible = !(s?.phase === "payday" && s.last && !s.paidAt) && u.screen === "game" && !this.isMenuView() && !u.watch && passenger?.pid !== u.you && !this.mine();
    if (u.screen !== "game" || !s) { // title picture: slow drift past the tables
      const t = this.time * 0.05, hall = Math.floor(this.time / 14) % HALLS;
      c.position.set(Math.sin(t) * 3, hallY(hall) + 2.6 + Math.sin(this.time * 0.6) * 0.05, 11.2);
      c.rotation.set(0.02, Math.sin(t * 1.3) * 0.22, Math.sin(this.time * 0.6) * 0.012);
      return;
    }
    const shot = this.stage.shot(s, this.serverNow(), this.time, c.aspect);
    if (shot) { if (c.position.distanceTo(shot.from) > 6) c.position.copy(shot.from); else c.position.lerp(shot.from, Math.min(1, dt * 4)); c.up.set(0, 1, 0); c.lookAt(shot.at); this.camY = -99; return; }
    const court = this.court(), on = court && court.m.phase !== "over" ? `${court.m.sport}${court.m.seats[court.seat].pid}` : ""; if (on !== this.onCourt) { // the match begins: stand in the own place and look at the game
      this.onCourt = on; if (court && on) { const p = placeOf(court.m, court.seat, this.serverNow()); Object.assign(this.body, newBody(p.x, 0, p.z)); this.prevPos.set(p.x, 0, p.z); this.off.set(0, 0, 0); this.input.yaw = p.yaw; this.input.pitch = court.m.sport === "cans" ? -0.06 : court.m.sport === "bowling" ? -0.12 : court.m.sport === "basket" ? 0.12 : -0.05; } }
    { const b = this.body, i = this.input; sportIn.on = !!on; sportIn.x = b.x; sportIn.z = b.z; sportIn.y = b.y; sportIn.yaw = i.yaw; sportIn.pitch = i.pitch; hoopOut.yaw = i.yaw; }
    if (this.myFlags & FLAG.glide && u.overlay === "none") { // under the glider one sees oneself and the whole country below
      const i = this.input, k = this.acc / DT, x = lerp(this.prevPos.x, b.x, k) + this.off.x, y = lerp(this.prevPos.y, b.y, k) + this.off.y, z = lerp(this.prevPos.z, b.z, k) + this.off.z, sn = Math.sin(i.yaw), cs = Math.cos(i.yaw), p = Math.max(-0.6, Math.min(0.3, i.pitch)); if (this.hands) this.hands.root.visible = false;
      c.position.lerp(this.v.set(x + sn * 6.6, y + 3.1 - p * 2, z + cs * 6.6), this.gliding ? Math.min(1, dt * 7) : 1); this.gliding = true; c.up.set(0, 1, 0); c.lookAt(this.v.set(x - sn * 6, y + 0.7 + p * 7, z - cs * 6)); this.camY = -99; return;
    } this.gliding = false;
    if (this.scope >= 0) { const [x, z, y] = SCOPES[this.scope]; c.position.set(x - Math.sin(this.input.yaw) * 0.6, y + 1.62, z - Math.cos(this.input.yaw) * 0.6); c.rotation.set(this.input.pitch, this.input.yaw, 0); this.camY = -99; if (this.hands) this.hands.root.visible = false; return; }
    if (this.mirror()) { // seen from behind your back; the figure has turned round to face you
      const yaw = this.input.yaw, d = 3.3, side = c.aspect > 1.2 ? -d * Math.tan((c.fov * Math.PI) / 360) * c.aspect * (c.aspect > 2 ? 0.66 : 0.54) : 0, fx = Math.sin(yaw), fz = Math.cos(yaw), y = b.y + (this.stage.ride && inBoat(b.x, b.z) ? 0.2 : 0);
      c.position.lerp(this.v.set(b.x + fx * d + fz * side, y + 1.5, b.z + fz * d - fx * side), Math.min(1, dt * 7)); c.up.set(0, 1, 0); c.lookAt(this.v2.set(b.x + fz * side, y + 1.0, b.z - fx * side));
      return;
    }
    if (this.watchShot(dt)) return;
    if (this.isMenuView()) {
      this.orbit += dt;
      if (s.phase === "lobby") { this.crewShot(dt); return; }
      const wide = c.aspect > 1, a = Math.sin(this.orbit * 0.25) * 0.4, d = 4.2;
      c.position.set(b.x + Math.sin(a) * d, b.y + 1.9, b.z - Math.cos(a) * d);
      // on a portrait phone the panel covers the lower two thirds, so the figure moves up
      this.v.set(b.x, b.y + (wide ? 1.0 : 1.95 - Math.tan((c.fov * Math.PI) / 360) * d), b.z);
      if (wide) this.v.addScaledVector(this.v2.set(Math.cos(a), 0, Math.sin(a)), -1.1);
      c.up.set(0, 1, 0); c.lookAt(this.v);
      return;
    }
    if (passenger?.pid === u.you) { // you are the cannonball: watch yourself fly
      const v = [...this.views.values()].find((x) => x.passenger?.pid === u.you)?.root.position ?? this.camera.position;
      c.position.lerp(this.v.set(v.x + 0.6, v.y + 1.9, v.z + 3.9), Math.min(1, dt * 6)); c.rotation.set(-0.02, 0.12, 0);
      return;
    }
    const k = this.acc / DT, speed = Math.hypot(b.vx, b.vz), calm = set.lessShake;
    let px = lerp(this.prevPos.x, b.x, k) + this.off.x, py = lerp(this.prevPos.y, b.y, k) + this.off.y, pz = lerp(this.prevPos.z, b.z, k) + this.off.z;
    // on a ride the eyes are exactly where the ride is in this picture; getting on and off is a short, soft change
    const aboard = this.kind === "harbour" && b.z < 20 && b.grounded && (b.ride ?? -1) >= 0 && !this.mine(); if (aboard) { const q = this.rideEye; q.x = b.x; q.y = b.y; q.z = b.z; carry(b.ride!, b.at ?? this.serverNow(), this.serverNow(), q); }
    this.rideK = Math.max(0, Math.min(1, this.rideK + (aboard ? dt : -dt) * 4)); if (aboard) { const e = this.rideK * this.rideK * (3 - 2 * this.rideK), q = this.rideEye; px += (q.x - px) * e; py += (q.y - py) * e; pz += (q.z - pz) * e; }
    const cab = this.mine(), wantEye = cab ? WHEELS[cab.v.kind].eye : this.carried ? 0.75 : b.swimming ? 1.32 : this.mods.roll ? PLAYER.rollEye : b.crouching ? ((b.ride ?? -1) >= 0 && b.z < 20 && this.kind === "harbour" ? 1.14 : PLAYER.crouchEye) : this.tumbling ? 0.34 : this.myEmote === "sit" && this.time < this.myEmoteUntil ? 1.0 : PLAYER.eye;
    this.eyeY += (wantEye - this.eyeY) * Math.min(1, dt * 11);
    if (b.grounded && speed > 0.4) this.bob += dt * (3.4 + speed * 1.75);
    const amp = calm || cab ? 0 : Math.min(1, speed / 4) * (b.grounded ? 1 : 0);
    if (b.grounded && !this.wasGround) { this.sound.play("land", null, { gain: 0.5 }); if (!calm) this.shake = Math.max(this.shake, 0.18); }
    if (!b.grounded && this.wasGround && b.vy > 2) this.sound.play("jump", null, { gain: 0.6 });
    this.wasGround = b.grounded;
    if (this.kind === "harbour") this.toys(b);
    if (speed > 0.6 && (b.grounded || b.swimming)) {
      this.stepAt += speed * dt;
      if (this.stepAt > 1.55) { this.stepAt = 0; const wet = this.waterNow - b.y; this.sound.play(b.swimming ? "swim" : wet > 0.1 ? "wade" : `step_${this.ground(b.x, b.y, b.z)}`, null, { gain: 0.42 }); if (wet > 0.05 && wet < 1.3) this.fx.splash(this.v.set(px, this.waterNow, pz).clone(), 3); }
    }
    const sh = calm ? this.shake * 0.12 : this.shake;
    // smooth the camera height on stairs
    this.camY = (aboard && this.rideK === 1) || this.camY < -50 || Math.abs(this.camY - py) > 1.2 ? py : this.camY + (py - this.camY) * Math.min(1, dt * 16);
    // floating at the surface: keep the eyes clearly above (or below) the water, never exactly in it
    const depth = this.waterNow - this.camY, wantLift = b.swimming && depth < 1.62 && depth > 1 ? Math.max(0, depth + 0.2 - this.eyeY) : 0;
    this.swimLift += (wantLift - this.swimLift) * Math.min(1, dt * 7);
    c.position.set(px + Math.sin(this.time * 47) * 0.02 * sh, this.camY + this.swimLift + this.eyeY + Math.abs(Math.sin(this.bob * 0.5)) * 0.045 * amp - 0.02 * amp + (this.gadgets.hiccup > 0 ? Math.sin((0.25 - this.gadgets.hiccup) * 25) * 0.05 * (calm ? 0.3 : 1) : 0), pz + Math.cos(this.time * 41) * 0.02 * sh);
    { // the view sinks to the side and swings out softly
      const ft = this.time - this.fallAt, want = this.tumbling ? (calm ? 0.25 : 0.95) * (1 + (calm ? 0 : 0.35 * Math.exp(-ft * 2.2) * Math.cos(ft * 8))) : 0;
      this.fallRoll += (want - this.fallRoll) * Math.min(1, dt * (this.tumbling ? 9 : 5));
    }
    const fizz = this.mods.fizz ? (calm ? 0.3 : 1) : 0;
    const tumble = this.fallRoll + Math.sin(this.time * 1.7) * 0.16 * fizz + (this.carried && !calm ? 0.12 + Math.sin(this.time * 5) * 0.03 : 0);
    if (this.stage.ride && inBoat(b.x, b.z)) { c.position.z += this.stage.ride; c.position.y += this.stage.bob; }
    if (u.table) { // the view turns to the table and leaves room for the panel
      const v = this.views.get(u.table);
      if (v) {
        const p = v.root.position, f = v.aim, dx = p.x + f.x - px, dz = p.z + f.z - pz, wide = c.aspect > 1;
        let yaw = Math.atan2(-dx, -dz) - (wide ? 0.36 : 0); const pitch = Math.max(-0.75, Math.min(0.3, Math.atan2(p.y + f.y - (this.camY + this.eyeY), Math.hypot(dx, dz)) - (wide ? 0.04 : 0.42)));
        yaw = this.input.yaw + Math.atan2(Math.sin(yaw - this.input.yaw), Math.cos(yaw - this.input.yaw));
        this.input.yaw += (yaw - this.input.yaw) * Math.min(1, dt * 5); this.input.pitch += (pitch - this.input.pitch) * Math.min(1, dt * 5);
        const l = Math.max(0.01, Math.hypot(dx, dz)); const back = v.back + (wide ? 0 : v.wide); this.leanTo.set((-dx / l) * back, v.lift + (wide ? 0 : v.wide * 0.28), (-dz / l) * back);
      }
    } else this.leanTo.set(0, 0, 0);
    this.lean.lerp(this.leanTo, Math.min(1, dt * 5)); c.position.add(this.lean).add(this.play.lean);
    c.rotation.set(this.input.pitch + Math.sin(this.time * 2.3) * 0.05 * fizz + Math.sin(this.time * 39) * 0.012 * sh, this.input.yaw, this.roll + Math.sin(this.bob * 0.5) * 0.006 * amp + tumble + (b.swimming && !calm ? Math.sin(this.time * 1.3) * 0.012 : 0));
    if (aboard && !u.table) { // the eyes lean with the ship and into the bends of the track
      const now = this.serverNow(), i = b.ride!, kind = RIDES[i].kind, e = this.rideK; if (kind === "ship") { const a = shipSlope(i, now), d = this.input.yaw + Math.PI / 2; c.rotation.x += a * Math.cos(d) * 0.85 * e; c.rotation.z += a * Math.sin(d) * 0.85 * e; }
      else if (kind === "coaster") { const q = trainSpot(RIDES[i], now), d = this.input.yaw - Math.atan2(-q.dx, -q.dz); c.rotation.z -= q.roll * 0.8 * Math.cos(d) * e; }
    }
    this.play.frameShot(c);
    if (this.play.shotK > 0.25 && this.hands) this.hands.root.visible = false;
    this.hands?.update(dt, { item: u.hand.startsWith("i_") || isSnack(u.hand), sing: this.singing(), speed: b.grounded || b.swimming ? speed : 0, swimming: b.swimming, carrying: u.carrying && !this.load() && !isSnack(u.hand), hoist: !!this.load(), emote: this.time < this.myEmoteUntil && speed < 0.5 ? this.myEmote : "", calm, busy: !!this.holding, table: !!u.table, duet: this.duetOf(u.you)?.t });
  }
  protected updateHarbour(s: GameState | null, dt: number) {
    if (this.kind !== "harbour" || !s) { this.crank = 0; this.seated = false; return; }
    if (this.crank) {
      if (ui().focus?.kind !== "till") this.crank = 0;
      else { const was = this.crank; this.crank += dt / 1.1; if (Math.floor(was * 5) !== Math.floor(this.crank * 5)) this.sound.play("ratchet", null, { gain: 0.6, rate: 0.9 + this.crank * 0.4 }); this.hands?.reach(this.camera.worldToLocal(this.v2.copy(this.stage.crankAt)), true); if (this.crank >= 1) { this.crank = 0; this.net?.send({ t: "checkout" }); } }
    }
    this.stage.crank = this.crank;
    const sits = onSeat(this.body.x, this.body.y, this.body.z);
    if (sits !== this.seated) { this.seated = sits; setUi({ seated: sits }); if (sits && ui().overlay === "none") this.openWindow("press"); else if (!sits && ui().overlay === "press") { setUi({ overlay: "none" }); this.input.lock(); } }
  }
  /** A line goes out to the water off the quay; the float dips when something bites. */
  private onLine(what: "cast" | "bite" | "reel", pid: string) {
    const f = this.floats.get(pid);
    if (what === "bite") { if (f) { f.bite = true; this.fx.splash(f.group.position.clone(), 14); this.sound.play("bite", f.group.position); } return; }
    if (f) { if (what === "reel") this.sound.play("reel", f.group.position); this.fx.splash(f.group.position.clone(), 8); f.group.removeFromParent(); this.floats.delete(pid); }
    if (what !== "cast") return;
    const from = (pid === ui().you ? new THREE.Vector3(this.body.x, this.body.y, this.body.z) : this.posOf(pid)?.clone()) ?? new THREE.Vector3(HARBOUR.fishing.x, 0, HARBOUR.fishing.z);
    const at = new THREE.Vector3(from.x * 0.5 + HARBOUR.fishing.x * 0.5 + (this.floats.size % 3 - 1) * 0.7, -0.12, HARBOUR.half.z + 4.6), group = new THREE.Group();
    group.position.copy(at); from.y += 1.5;
    const red = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), new THREE.MeshBasicMaterial({ color: "#FF5A45" })), white = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: "#FFF8EA" })); white.position.y = 0.17;
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([from.clone().sub(at), new THREE.Vector3(0, 0.25, 0)]), new THREE.LineBasicMaterial({ color: "#FFF2DC" }));
    group.add(red, white, line); this.scene.add(group); this.floats.set(pid, { group, bite: false, from });
    this.sound.play("cast", at);
  }
  protected updateGulls(dt: number) {
    for (const [pid, f] of this.floats) {
      if (this.kind !== "harbour") { f.group.removeFromParent(); this.floats.delete(pid); continue; }
      f.group.position.y = -0.12 + Math.sin(this.time * (f.bite ? 17 : 2.4)) * (f.bite ? 0.13 : 0.035) - (f.bite ? 0.1 : 0);
    }
    for (const g of this.gulls.slice()) {
      g.t += dt;
      if (g.at) { // the hat thief: round the victim once or twice, then up and away
        const a = g.t * 2.6, r = 0.5 + g.t * 0.6, y = g.at.y + 2.1 + Math.max(0, g.t - 1.2) * 0.9;
        g.bird.fly(g.t, 1); g.bird.to(g.at.x + Math.cos(a) * r, y, g.at.z + Math.sin(a) * r, dt);
        if (g.t > 6) { g.bird.root.removeFromParent(); this.gulls.splice(this.gulls.indexOf(g), 1); }
        continue;
      }
      const i = this.gulls.indexOf(g), a = g.t * 1.5 + i * 1.6, r = 1.6 + g.t * 0.45, y = this.body.y + 2.1 + Math.sin(g.t * 5 + i) * 0.25 + Math.max(0, g.t - 6) * 0.6;
      g.bird.root.visible = g.t > 0; g.bird.fly(g.t, 0.5 + 0.5 * beatOf(g.t, i));
      g.bird.to(this.body.x + Math.cos(a) * r, y, this.body.z + Math.sin(a) * r, dt);
      if (g.t > 9) { g.bird.root.removeFromParent(); this.gulls.splice(i, 1); }
    }
  }

  private hops = 0; private lastVy = 0; private saw = 0; private sliding = false; private reached = { net: false, roof: false };
  /** Every toy of the quarter answers: the trampoline with stars, the slide with a splash, the two ways up with a little party. */
  private toys(b: { x: number; y: number; z: number; vy: number; grounded: boolean }) {
    const t = HARBOUR.trampoline, f = HARBOUR.frame, press = HOUSES[3];
    if (b.vy > 4 && this.lastVy <= 0.5 && b.x > t.x0 && b.x < t.x1 && b.z > t.z0 && b.z < t.z1) {
      this.hops++; this.fx.burst(this.v.set(b.x, t.y1, b.z).clone(), 6 + Math.min(this.hops, 8) * 3, this.hops % 2 ? PAL.cream : "#FFD23F", 1.4);
      this.sound.play("pop", null, { gain: 0.5, rate: 0.8 + Math.min(this.hops, 8) * 0.08 }); if (this.hops % 5 === 0) this.fx.coins(this.v.set(b.x, b.y + 1.4, b.z).clone(), 14);
    } else if (b.grounded && b.y < 0.1) this.hops = 0;
    this.lastVy = b.vy;
    // down the slide: it spits you out into a puddle
    const onSlide = this.level.ramps.some((r) => r.slide && b.x > r.x0 && b.x < r.x1 && b.z > r.z0 && b.z < r.z1 && b.y > 0.25);
    if (this.sliding && !onSlide && b.y < 0.6 && this.level.ramps.some((r) => b.x < r.x0 + 0.8 && b.z > r.z0 - 0.3 && b.z < r.z1 + 0.3)) { this.fx.splash(this.v.set(b.x, 0.1, b.z).clone(), 26); this.sound.play("splash", null, { gain: 0.6 }); }
    this.sliding = onSlide;
    // the seesaw creaks and kicks up dust whenever it tips to the other side
    const w = HARBOUR.seesaw, side = b.grounded && b.y > 0.2 && b.y < 0.9 && Math.abs(b.z - w.z) < 0.4 && Math.abs(b.x - w.x) < w.half ? Math.sign(b.x - w.x) : 0;
    if (side && side !== this.saw) { this.sound.play("seesaw", null, { gain: 0.5 }); this.fx.burst(this.v.set(w.x + side * w.half, 0.1, w.z).clone(), 7, PAL.cream, 0.8); }
    this.saw = side;
    const top = (key: "net" | "roof", there: boolean, note: "note.netTop" | "note.roofEnd") => {
      if (there && !this.reached[key]) { this.reached[key] = true; this.fx.coins(this.v.set(b.x, b.y + 1.8, b.z).clone(), 30); this.sound.play("feat", null, { gain: 0.6 }); pushNote(T.notes[note], "good"); }
      else if (b.grounded && b.y < 0.1) this.reached[key] = false;
    };
    top("net", b.grounded && b.y > 4 && Math.abs(b.x - f.x) < 1.3 && Math.abs(b.z - f.z) < 1.3, "note.netTop");
    top("roof", b.grounded && b.y > 3 && b.x > press.x0 + 1.5 && b.z < press.z1 && b.z > press.z0, "note.roofEnd");
  }
}
