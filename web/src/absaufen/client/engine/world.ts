import { fairOut, sportArm } from "../sportin";
import { LUKAS } from "../../shared/rides";
import { CITY } from "../../shared/city";
import { LAND_TREES, WORLD } from "../../shared/lands";
import { OAKS } from "../../shared/explore";
import { FLAG } from "../../shared/protocol";
// The running game in 3D: receives snapshots, predicts your own movement, interpolates everybody else
// and draws the ship. Called once per frame by React Three Fiber; never causes React renders itself.
import { Wonders } from "./explore";
import { placeName } from "../places";
import type { CrazyId } from "../../shared/spice";
import type { SportId } from "../../shared/sport";
import { rideGround } from "../../shared/rides";
import { groundAt as groundBelow } from "../../shared/movement";
import { wreckGround } from "../../shared/wreck";
import { Feet, TownShade } from "./shade";
import * as THREE from "three";
import { INTERP_MS, MOMENTS, sectionOf, type ChoreId } from "../../shared/balance";
import { buildLevel } from "../../shared/halls";
import { harbourLevel, inCabin, lobbyLevel, makeBeds, setGates, type Level } from "../../shared/level";
import { lookOf, type GameState, type ServerMessage } from "../../shared/protocol";
import type { FeatId } from "../../shared/quests";
import { fmt, gameName, happyBonus, pickName, T, taskText, thing } from "../i18n";
import { addRound, settings, withReward } from "../settings";
import { fancy, finish } from "../graphics";
import { canWatch, me as myself, pushNote, walks, setUi, ui } from "../store";
import { keep, picture } from "../album";
import { savedSession } from "../net";
import { Extras } from "./extras";
import { NEWS } from "./hall";
import { U } from "./materials";
import { CHORE_MODEL, deckOf, Ship } from "./ship";
import { HALL_U } from "./hall";
import { type StageKind } from "./stage";
import { makeView, type TableView, type ViewCtx } from "./tables";
import { Sheets } from "./tableview";
import { HARBOUR_CLOSE } from "./world-base";
import { WorldShows } from "./world-shows";

export class World extends WorldShows {
  /** Resolution, shadows, particles and brightness as set; these change at once, without a new picture. */
  protected finish() {
    const c = settings(), f = finish(this.quality, c, devicePixelRatio), size = f.shadows === "fine" ? 1024 : 512, on = f.shadows !== "off";
    this.dpr = f.dpr; this.slow = 0; this.setDpr(f.dpr);
    this.gl.toneMappingExposure = 1.3 * c.bright;
    this.gl.shadowMap.enabled = this.key.castShadow = on;
    if (this.key.shadow.mapSize.x !== size) { this.key.shadow.mapSize.setScalar(size); this.key.shadow.map?.dispose(); this.key.shadow.map = null; }
    this.fx.amount(f.density, f.pool);
  }
  /** The rooms of the later sections come after the start. Whoever is faster than them sees the ship without its floors for a moment. */
  protected lateRooms() {
    void this.assets.extra(import.meta.env.BASE_URL, "park").then(() => { if (!this.disposed) { this.ship?.addPark(); this.ship?.addSport(); this.ship?.addWood(); this.stage.addPark(); } }, () => undefined);
    void this.assets.extra(import.meta.env.BASE_URL, "wood").then(() => { if (!this.disposed) this.addWonders(); }, () => undefined);
    void this.assets.extra(import.meta.env.BASE_URL, "lands").then(() => { if (!this.disposed) { this.ship?.addLands(); this.wonders?.lands(); } }, () => undefined);
    void this.assets.extra(import.meta.env.BASE_URL, "sport").then(() => { if (!this.disposed) this.ship?.addSport(); }, () => undefined);
    void this.assets.extra(import.meta.env.BASE_URL, "arcade").then(() => { if (!this.disposed) this.redress(); }, () => undefined);
    void this.assets.extra(import.meta.env.BASE_URL, "inside").then(() => { if (!this.disposed) this.ship?.addRooms(); }, () => undefined);
    this.assets.extra(import.meta.env.BASE_URL, "rooms2").then(() => {
      if (this.disposed || !this.ship?.incomplete || !this.level) return;
      const key = this.levelKey; this.levelKey = ""; this.setLevel(key, this.level, this.kind);
    }, () => { if (!this.disposed) this.roomTry = window.setTimeout(() => this.lateRooms(), 3000); });
  }

  /** A small light tent for the brass, rendered once. */
  protected environment(): THREE.Texture {
    const s = new THREE.Scene(), p = new THREE.PMREMGenerator(this.gl);
    const box = (c: string, i: number, x: number, y: number, z: number, w: number, h: number, d: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); };
    s.background = new THREE.Color("#17454B");
    box("#FFD9A0", 7, 0, 5, 0, 3, 0.4, 3); box("#FFC27A", 3.5, 5, 2, 2, 0.4, 2, 2); box("#7FD3CF", 2.2, -5, 2, -2, 0.4, 3, 4); box("#2A1C14", 1, 0, -4, 0, 12, 0.4, 12);
    const t = p.fromScene(s, 0.03).texture;
    p.dispose();
    s.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
    return t;
  }

  protected setLevel(key: string, level: Level, kind: StageKind) {
    if (key === this.levelKey) return;
    this.levelKey = key; this.level = level; this.kind = kind;
    this.shade?.dispose(); this.shade = null; for (const q of this.shades?.splice(0) ?? []) q.dispose(); this.ship?.dispose(); this.extras?.dispose(); this.extras = null;
    for (const c of this.chores.values()) c.mesh.removeFromParent(); this.chores.clear();
    this.finaleLever?.removeFromParent(); this.finaleLever = null;
    this.stage.setLevel(kind, fancy(this.quality));
    this.ship = new Ship(this.assets, level, kind, this.lampMat, this.halo, fancy(this.quality), key === "attract" ? 0 : level.section);
    this.scene.add(this.ship.root);
    if (kind === "lobby" && key !== "attract") Ship.warm(() => !this.disposed && this.kind === "lobby");
    if (kind === "run") { this.extras = new Extras(this.assets, level, this.mat, this.flashMat); this.scene.add(this.extras.root); }
    this.placeTables();
    for (const c of level.chores) this.addChore(c.id, c.kind, c.x, c.y, c.z, c.rot);
    if (kind === "run") {
      const g = new THREE.Group(), base = new THREE.Mesh(this.assets.geometry("lever_big"), this.mat), arm = new THREE.Mesh(this.assets.geometry("lever_arm"), this.flashMat);
      arm.position.y = 0.45; arm.name = "arm"; g.add(base, arm); g.position.set(level.lever.x, level.lever.y, level.lever.z); g.scale.setScalar(1.3);
      this.finaleLever = g; this.scene.add(g);
    }
  }
  /** Builds all tables of the level, also anew when the language changes: their signs and cloths carry words. */
  placeTables() {
    if (!this.level) return;
    for (const v of this.views.values()) v.dispose(); this.views.clear();
    this.sheets.dispose(); this.sheets = new Sheets();
    const ctx: ViewCtx = { assets: this.assets, mat: this.mat, fx: this.fx, sound: (n, a, o) => this.sound.play(n, a, o), sheets: this.sheets,
      name: (id) => ui().state?.players.find((p) => p.id === id)?.name ?? "", color: (id) => ui().state?.players.find((p) => p.id === id)?.color ?? 0 };
    for (const t of this.level.tables) { const v = makeView(ctx, t); this.views.set(t.id, v); this.scene.add(v.root); }
    this.play.build(ctx);
  }
  protected addChore(id: string, kind: string, x: number, y: number, z: number, rot?: number) {
    if (this.chores.has(id)) return;
    const mesh = new THREE.Mesh(this.assets.geometry(CHORE_MODEL[kind as keyof typeof CHORE_MODEL]), this.flashMat);
    mesh.position.set(x, y + (kind === "porthole" ? 0.38 : 0), z);
    mesh.rotation.y = (rot ?? 0) + (["coal", "glasses", "pipes", "freight"].includes(kind) ? Math.PI : 0); mesh.castShadow = true; // the front looks into the room
    this.scene.add(mesh);
    this.chores.set(id, { mesh, pos: new THREE.Vector3(x, y, z), kind, spray: 0 });
  }

  private signAt = new THREE.Vector3();
  /** Words that float over a table stay whole inside the picture and below the display at the top. */
  private keepInView(sprite: THREE.Sprite) {
    if (!sprite.visible || !sprite.parent) return;
    const c = this.camera, tan = Math.tan((c.fov * Math.PI) / 360), high = window.innerHeight;
    sprite.getWorldPosition(this.signAt).applyMatrix4(c.matrixWorldInverse);
    const depth = -this.signAt.z; if (depth < 0.6 || depth > 14) return;
    const sx = depth * tan * c.aspect, sy = depth * tan, x = this.signAt.x / sx, y = this.signAt.y / sy, w = sprite.scale.x / 2 / sx, h = sprite.scale.y / 2 / sy;
    if (Math.abs(x) - w > 1 || y < -1.2 || y > 2) return; // not looking there at all
    const top = 1 - (2 * (high < 560 ? 92 : 112)) / high, nx = w > 0.97 ? 0 : Math.max(-0.97 + w, Math.min(0.97 - w, x)), ny = Math.min(y, top - h);
    if (nx === x && ny === y) return;
    sprite.userData.at = sprite.position.clone();
    sprite.position.copy(sprite.parent.worldToLocal(this.signAt.set(nx * sx, ny * sy, -depth).applyMatrix4(c.matrixWorld)));
  }
  /** Only a few names at a time: those looked at and the nearest, whole inside the picture and never one on another. */
  private sortSigns() {
    const c = this.camera, tan = Math.tan((c.fov * Math.PI) / 360), list: { sign: THREE.Sprite; x: number; y: number; w: number; h: number; rank: number }[] = [];
    c.updateMatrixWorld();
    for (const v of this.views.values()) {
      const sign = v.sign; if (!sign.visible) continue;
      sign.visible = false;
      sign.getWorldPosition(this.signAt).applyMatrix4(c.matrixWorldInverse); const depth = -this.signAt.z; if (depth < 1) continue;
      const x = this.signAt.x / (depth * tan * c.aspect), y = this.signAt.y / (depth * tan), w = sign.scale.x / 2 / (depth * tan * c.aspect), h = sign.scale.y / 2 / (depth * tan);
      if (Math.abs(x) + w > 0.98 || y + h > 0.7 || y - h < -0.9) continue; // never cut off, never under the display at the top
      list.push({ sign, x, y, w, h, rank: Math.abs(x) * 14 + depth });
    }
    list.sort((a, b) => a.rank - b.rank);
    const shown: typeof list = [];
    for (const a of list) {
      if (shown.length >= 2) break; // more names at once only clutter the hall
      if (shown.some((b) => Math.abs(a.x - b.x) < a.w + b.w + 0.03 && Math.abs(a.y - b.y) < a.h + b.h + 0.03)) continue;
      a.sign.visible = true; shown.push(a);
    }
  }

  message(m: ServerMessage) {
    switch (m.t) {
      case "welcome":
        setUi({ you: m.you, code: m.code, screen: "game", net: "ok", tries: 0, error: "" });
        this.lifeSent = false; this.seq = 0; this.offset = null; this.outbox.length = 0; for (const h of this.hist) h.seq = -1;
        setUi({ watch: "" });
        if (this.voice.on) this.net?.send({ t: "voice", on: true });
        break;
      case "state": this.onState(m.s); break;
      case "pos": this.onPos(m.now, m.water, m.p, m.o, !!m.all); if (m.h) this.sports.rows(ui().state?.sports?.find((x) => x.sport === "hoops"), m.now, m.h); break;
      case "note": this.onNote(m.n.key, m.n.p ?? {}, m.kind ?? "info"); break;
      case "chat": {
        pushNote(`${m.from}: ${m.text}`, "chat");
        for (const p of ui().state?.players ?? []) if (p.name === m.from) { const r = this.remotes.get(p.id); if (r) { r.avatar.bubble.set(m.text.length > 34 ? m.text.slice(0, 33) + "…" : m.text); r.avatar.bubble.visible = true; r.bubbleUntil = this.time + 6; } if (!p.voice) this.blubber(p.id, m.text, p.id === ui().you ? null : r ?? null); }
        break;
      }
      case "mine": setUi({ mine: m.m }); break;
      case "fx": this.onFx(m); break;
      case "feat": this.gotFeat(m.id); break;
      case "job": this.onJob(m); break;
      case "unlock": { const k = `${m.kind}:${m.i}`; if (!settings().clothes.includes(k)) { settings().set({ clothes: [...settings().clothes, k] }); if (m.keep) pushNote(fmt(T.medals.hatKept, { name: T.clothes[m.kind][m.i] }), "good"); } if (!m.keep) settings().set({ look: { ...lookOf(myself(ui()) ?? {}), ...settings().look, [m.kind]: m.i } }); break; }
      case "rtc": void this.voice.signal(m.from, m.data); break;
    }
  }
  protected gotFeat(id: FeatId) {
    if (settings().feats[id]) return;
    settings().set({ feats: { ...settings().feats, [id]: Date.now() }, ...withReward(id) });
    setUi({ feats: [...ui().feats, id] }); this.sound.play("feat");
  }
  /** Adds what the crew has won since the last look to the total of this device and tells the server the total once. */
  protected countLife(won: number) {
    if (ui().state?.rules.play) return;
    const token = savedSession()?.token ?? "", { life, lifeTrip: t } = settings();
    if (t.token !== token) settings().set({ lifeTrip: { token, won } }); // what was won before you came aboard is not yours
    else if (won !== t.won) settings().set({ life: Math.min(9e15, life + won - (won > t.won ? t.won : 0)), lifeTrip: { token, won } });
    if (!this.lifeSent) { this.lifeSent = true; this.net?.send({ t: "life", won: Math.floor(settings().life) }); }
  }

  /** Soft shadows on the ground: the town in one picture, and a spot below everybody. */
  private shade: TownShade | null = null; private shades: TownShade[] = []; private feet = new Feet();
  private updateFeet(now: number) {
    const f = this.feet, w = this.level.wreck; if (!f.mesh.parent) this.scene.add(f.mesh);
    if (this.kind === "harbour" && !this.shade) { const rich = fancy(this.quality); this.shade = new TownShade(this.level, rich); this.shades = [[-WORLD.x, -CITY.x, WORLD.north, WORLD.south], [CITY.x, WORLD.x, WORLD.north, WORLD.south], [-CITY.x, CITY.x, WORLD.north, CITY.north]].map(([x0, x1, z0, z1]) => new TownShade(this.level, rich, { x0, x1, z0, z1, sharp: rich ? 7 : 3 }, [...LAND_TREES, ...OAKS])); for (const q of [this.shade, ...this.shades]) this.scene.add(q.mesh); }
    this.shade?.update(this.stage.dawn.value); for (const q of this.shades) q.update(this.stage.dawn.value); f.start();
    const under = (x: number, y: number, z: number) => Math.max(groundBelow(this.level, x, z, y + 0.1), w && z > 20 ? wreckGround(now, w, w.tempo, x, z, y + 0.5) : this.level.rides ? rideGround(now, x, z, y + 0.5) : -100);
    if (!this.body.swimming && !this.isMenuView()) f.add(this.body.x, under(this.body.x, this.body.y, this.body.z), this.body.y, this.body.z);
    for (const r of this.remotes.values()) if (r.avatar.root.visible && Math.abs(r.y - this.body.y) < 12) f.add(r.x, under(r.x, r.y, r.z), r.y, r.z);
    if (this.kind === "harbour") this.stage.town?.shadows((x, y, z, a, b) => f.add(x, 0, y, z, a, b));
    f.end();
  }
  protected onState(s: GameState) {
    if (s.wreck && this.level?.wreck) { this.level.wreck.fell = s.wreck.fell; this.level.wreck.bridge = s.wreck.bridge; }
    this.syncClock(s.now);
    if (!ui().tour) this.countLife(s.stats.won);
    if (!ui().tour && !s.rules.play && s.day && s.phase !== "round" && s.phase !== "lobby") { const c = settings().career, n = addRound(c, `${savedSession()?.token ?? ""}:${s.day.round}:${Math.round(s.day.from ?? 0)}`, s.day.rows[ui().you]); if (n !== c) settings().set({ career: n }); }
    const old = ui().state, you = ui().you;
    const place = sectionOf(s.round);
    if (s.phase === "lobby") this.setLevel("lobby", lobbyLevel(), "lobby"); else if (s.phase === "harbour") this.setLevel(`harbour-${place}`, harbourLevel(place), "harbour"); else this.setLevel(`run-${s.seed}-${place}`, buildLevel(s.seed, place), "run");
    if (s.phase === "harbour") makeBeds(this.level, s.players.length);
    // chores that only exist during an event
    for (const c of s.chores) if (c.at) this.addChore(c.id, c.kind, ...c.at);
    for (const [id, c] of this.chores) if (id.startsWith("event_") && !s.chores.some((x) => x.id === id)) { c.mesh.removeFromParent(); this.chores.delete(id); }
    this.level.chores = this.level.chores.filter((c) => !c.id.startsWith("event_"));
    const patch: Parameters<typeof setUi>[0] = { state: s };
    if (old && old.phase !== s.phase) {
      patch.table = null; patch.choreHold = false; patch.job = null; this.holding = "";
      if (s.phase === "lobby") patch.explore = false;
      if (HARBOUR_CLOSE.includes(ui().overlay)) patch.overlay = "none";
      if (!["round", "briefing", "harbour"].includes(s.phase)) this.input.unlock();
      patch.tucked = true;
      if (s.phase === "result" && s.rules.endless && !s.rules.play) { const list = [...settings().endless, { round: s.round, money: s.stats.earned, at: Date.now() }].sort((a, b) => b.round - a.round || b.money - a.money).slice(0, 5); settings().set({ endless: list }); }
      if (s.phase === "result") this.sinkAt = this.time;
    }
    const t = ui().table && s.tables.find((x) => x.id === ui().table);
    if (t && t.flooded && t.state === "idle" && ui().table) patch.table = null;
    if (!s.rules.play && s.bestHoops > settings().bestHoops) settings().set({ bestHoops: s.bestHoops });
    if (s.ask?.to === ui().you && !old?.ask) this.input.unlock();
    if (ui().watch && (!canWatch({ ...ui(), state: s }) || !s.players.some((p) => p.id === ui().watch && !p.asleep))) patch.watch = "";
    if (old && old.phase !== s.phase && s.phase === "round") patch.picture = null;
    if (old && old.seed === s.seed) for (const t of s.tables) {
      const o = old.tables.find((x) => x.id === t.id); if (!o || o.state === t.state) continue;
      const at = this.tableOf(t.id), near = at && at.distanceTo(this.camera.position) < 18 ? at : null; if (!near) continue;
      if (t.state === "running") this.sound.play(`start_${t.game}`, near, { gain: 0.7 });
      if (t.state === "show" && t.bets.length && at) { const net = t.bets.reduce((n, b) => n + (b.paid ?? 0) - b.amount, 0); if (net) this.guests.react(net > 0 ? "cheer" : "laugh", at, 5.5, this.time, 1.8); }
      if (t.state === "show" && t.bets.some((b) => (b.paid ?? 0) > b.amount)) this.sound.play(`win_${t.game}`, near, { gain: 0.8 });
    }
    setGates(this.level, s.lift, !!s.secret?.by, this.serverNow());
    setUi(patch);
    this.syncPlayers(s.players);
    if (old) for (const p of s.players) { const d = (s.sums[p.id] ?? 0) - (old.sums[p.id] ?? 0); if (d && old.phase === s.phase) (p.id === you ? this.self : this.remotes.get(p.id)?.avatar)?.feel(d > 0 ? "happy" : "sad", 4); }
    if (ui().solo && !ui().tour && !old) this.net?.send({ t: "mates", on: settings().bots > 0, n: settings().bots });
    this.voice.sync(s.players.filter((p) => p.voice && p.id !== ui().you && !p.asleep).map((p) => p.id));
    if (this.holding && !s.chores.some((c) => c.by === ui().you)) { if (this.time - this.focusAt > 0.6) { this.holding = ""; setUi({ choreHold: false, job: null }); } }
  }

  protected onNote(key: string, p: Record<string, string | number>, kind: "good" | "bad" | "info") {
    let text = T.notes[key] ?? "";
    const q: Record<string, string | number> = { ...p };
    if (p.game) q.game = gameName(String(p.game));
    if (p.deck) q.hall = T.decks[Number(p.deck) - 1] ?? "";
    if (p.place) q.place = placeName(String(p.place));
    if (p.sport) q.sport = T.sport.names[p.sport as SportId] ?? "";
    if (p.crazy) q.crazy = T.spice.rules[p.crazy as CrazyId]?.[0] ?? "";
    if (p.item) q.item = thing(String(p.item))[0];
    if (p.chore) q.chore = T.chores[p.chore as ChoreId] ?? "";
    if (p.task) { const t = ui().state?.tasks.find((x) => x.id === p.task); q.task = taskText(t ?? { id: p.task as never }); }
    if (key === "event.happy") q.happy = happyBonus();
    if (key === "note.bet" && typeof p.pick === "number") { const pick = pickName(p.game as never, p.pick); if (pick) { text = T.notes["note.betPick"]; q.pick = pick; } }
    if (text) pushNote(fmt(text, q), kind);
    if (key === "note.won") {
      const s = ui().state;
      if (typeof p.amount === "number" && s && p.amount < s.bill * MOMENTS.win) this.sound.play("win", null, { gain: 0.35 });
    }
  }

  update(rawDt: number) {
    if (this.disposed) return;
    const dt = Math.max(0, Math.min(rawDt, 0.1)); this.tick(dt);
    this.time += dt;
    U.uTime.value = this.time;
    const u = ui(), s = u.state, playing = u.screen === "game" && s !== null;
    this.input.poll(dt);
    const now = this.serverNow();
    if (this.kind === "run") setGates(this.level, s?.lift ?? { deck: this.level.section }, !!s?.secret?.by, now);
    if (u.job && u.overlay !== "none") this.stopWork();
    if (s?.lift?.closeAt !== undefined && now > s.lift.closeAt && now < (s.lift.openAt ?? 0) && this.kind === "run" && [0, 1, 2, 3].some((d) => inCabin(this.body.x, this.body.y, this.body.z, d))) this.shake = Math.max(this.shake, 0.16);
    let passenger: TableView["passenger"] = null;
    for (const v of this.views.values()) passenger ??= v.passenger;
    this.updateDuets(dt); this.playBeat();
    if (playing) {
      if (u.watch && walks(u) && (this.input.mx || this.input.mz || this.input.jump)) this.watch("");
      this.simulate(Math.min(rawDt, 0.5), passenger?.pid === u.you || this.isMenuView() || !!u.watch);
    }
    this.updateRemotes(dt, now - INTERP_MS / 1000, passenger);
    this.updateProps(now - INTERP_MS / 1000, dt);
    if (s) for (const t of s.tables) {
      const v = this.views.get(t.id); if (!v) continue;
      for (const x of [v.big, v.who]) if (x.userData.at) { x.position.copy(x.userData.at as THREE.Vector3); delete x.userData.at; }
      v.tick(t, now, dt);
      // the sign helps to find a table; next to it the button already says the name
      if (ui().table === t.id) v.who.visible = false;
      const far = Math.hypot(v.root.position.x - this.camera.position.x, v.root.position.z - this.camera.position.z);
      v.root.visible = this.kind === "run" && Math.abs(v.root.position.y - this.camera.position.y) < 7; // only the tables of this hall
      v.sign.visible = v.root.visible && ui().table !== t.id && far > 4.2; v.signSize(Math.max(1, Math.min(1.5, far / 12))); // readable across the hall
    }
    this.sortSigns();
    for (const v of this.views.values()) if (v.root.visible) for (const x of [v.who, v.big]) this.keepInView(x);
    this.updateGuests(s, now, dt);
    this.stage.update(s, now, dt, this.time, this.people(), (pid) => this.posOf(pid) && this.feetOf(pid), this.level.wreck?.tempo); this.updateFeet(now); this.stage.spice?.update(s, now, dt, this.time, this.kind === "harbour" ? this.camera.position : null); this.faceDuel(s);
    this.updateChores(s, now, dt);
    this.extras?.update(s, now, dt, this.time, deckOf(this.camera.position.y - 1.2), s?.phase === "round" && this.timeLeft() < 45 && this.timeLeft() > 0 ? s.bill - s.money : 0, this.camera.position, this.body.swimming ? this.waterNow - 1.1 : this.body.y);
    this.updateMood(s, now, dt); this.updateParty(dt);
    if (this.level.cave) this.level.cave.off = !!s?.explore?.open; if (this.wonders) { this.wonders.root.visible = this.kind === "harbour"; if (this.kind === "harbour") this.wonders.update(s?.explore, now, this.time, dt, this.camera.position, this.feetNow()); }
    this.sports.update(this.kind === "harbour" ? s?.sports ?? [] : undefined, now, dt, u.you, this.camera, (pid) => (pid === u.you ? this.self : this.remotes.get(pid)?.avatar ?? null));
    if (fairOut.lukas && (this.kind !== "harbour" || Math.hypot(this.body.x - LUKAS.x, this.body.z - LUKAS.z - 0.9) > 2.6)) fairOut.lukas = 0; if (fairOut.lukas || (performance.now() - sportArm.swing < 500 && Math.hypot(this.body.x - LUKAS.x, this.body.z - LUKAS.z) < 3)) { sportArm.kind = "hammer"; sportArm.ball = false; sportArm.draw = fairOut.lukas ? 1 : 0; }
    this.updateCamera(dt, passenger); this.updateWheels(s, dt);
    this.play.update(dt, playing && this.kind === "run" && walks(u) && u.overlay === "none" && !u.table && !u.watch && !u.job && !this.tumbling && !this.carried && !u.carrying);
    this.updateGulls(dt); this.updateSirens(dt); this.updateHarbour(s, dt);
    this.gadgets.update(this.time, dt, this.camera); if (this.gadgets.thud) { if (!settings().lessShake) this.shake = Math.max(this.shake, this.gadgets.thud); this.gadgets.thud = 0; }
    if (s?.auras.some((a) => a.kind === "mic" && a.until > now && this.near(a.pid))) HALL_U.uWin.value = Math.max(HALL_U.uWin.value, 0.95 * Math.max(0, 1 - this.beatAge() * 2.2)); // the hall sings along
    this.fx.update(dt, this.camera);
    if (this.guideAt && this.guideMark) this.guideMark.position.set(this.guideAt.x, this.guideAt.y + 2.1 + (settings().lessShake ? 0 : Math.sin(this.time * 3.5) * 0.12), this.guideAt.z);
    if (playing && this.time - this.focusTick > 0.12) { this.focusTick = this.time; this.updateFocus(); }
    if (s?.lift?.to !== undefined && this.kind === "run" && s.lift.deck === deckOf(this.body.y)) this.ship?.prepare(s.lift.to); // the next hall is ready when the doors open
    this.ship?.update(this.camera, this.time, dt, s);
    if (this.takePhoto >= 0) {
      const amount = this.takePhoto, old = ui().picture; this.takePhoto = -1; this.shotOf = null; /* the own photo beats the automatic one of the same win */ if (this.hands) this.hands.root.visible = false;
      this.gl.render(this.scene, this.camera); const src = picture(this.gl.domElement); keep(src);
      if (src && !(old?.own && old.amount > amount)) setUi({ picture: { src, round: ui().state?.round ?? 0, amount, own: true } });
    } else if (this.shotOf) this.pressPhoto();
    else if (!this.isMenuView() && this.slow < 3) this.moments.shoot(this.gl, this.time, (on) => { if (on) this.handsOn = !!this.hands?.root.visible; if (this.self) this.self.root.visible = on; if (this.hands) this.hands.root.visible = !on && this.handsOn; });
    if (this.time - this.voiceTick > 0.1) { this.voiceTick = this.time; this.voice.tick(this.time); }
    this.sound.listener(this.camera.position.x, this.camera.position.y, this.camera.position.z, this.camera.rotation.y);
    this.measure(rawDt);
  }
  map() { return this.level; }
  /** Things that lie around and can be picked up. */
  things() { return [...this.props.values()].filter((p) => !p.held && !p.kind.startsWith("i_")).map((p) => ({ x: p.x, y: p.y, z: p.z })); }
  private addWonders() { if (!this.wonders && this.assets.has("w_star")) this.wonders = new Wonders(this.assets, this.mat, this.scene, (n, x, y, z, gain, rate) => this.sound.play(n, { x, y, z }, { gain, rate }), this.quality === "high"); this.ship?.addWood(); this.ship?.addLands(); }
  private feetNow() { const l = [...this.remotes.values()].map((r) => ({ x: r.x, y: r.y, z: r.z, yaw: r.yaw, glide: ((r.snaps.at(-1)?.flags ?? 0) & FLAG.glide) > 0 })), b = this.body; l.push({ x: b.x, y: b.y, z: b.z, yaw: this.input.yaw, glide: (this.myFlags & FLAG.glide) > 0 }); return l; }
  guide(at: { x: number; y: number; z: number } | null) {
    this.guideAt = at;
    if (at && !this.guideMark) {
      this.guideMark = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 5), new THREE.MeshBasicMaterial({ color: "#F2694B", toneMapped: false, fog: false, depthTest: false, transparent: true }));
      this.guideMark.rotation.x = Math.PI; this.guideMark.renderOrder = 20;
    }
    if (this.guideMark) { if (at) this.scene.add(this.guideMark); else this.guideMark.removeFromParent(); }
  }
  /** Where the arrow leads to, for the map. */
  goal() { return this.guideAt; }
  /** Direction on the screen (0 = straight ahead) and distance. */
  guided(): { turn: number; far: number; floor: number } | null {
    const g = this.guideAt; if (!g) return null;
    const dx = g.x - this.body.x, dz = g.z - this.body.z;
    return { turn: this.input.yaw - Math.atan2(-dx, -dz), far: Math.hypot(dx, dz), floor: Math.abs(g.y - this.body.y) < 2 ? 0 : Math.sign(g.y - this.body.y) };
  }
  /** Everybody on board with place and view, for the map. */
  crew(): { id: string; name: string; color: number; x: number; y: number; z: number; yaw: number }[] {
    const you = ui().you;
    return (ui().state?.players ?? []).flatMap((p) => { const r = p.id === you ? { ...this.position(), yaw: this.input.yaw } : this.remotes.get(p.id); return r ? [{ id: p.id, name: p.name, color: p.color, x: r.x, y: r.y, z: r.z, yaw: r.yaw }] : []; });
  }
  /** Tests and spectators of a finished game */
  look(yaw: number, pitch = 0) { this.input.yaw = yaw; this.input.pitch = pitch; }

  leave() {
    this.shade?.dispose(); for (const q of this.shades?.splice(0) ?? []) q.dispose(); this.sports.dispose(); this.wonders?.dispose(); this.feet.dispose(); this.voice.dispose(); this.input.unlock();
    this.net = null; // the line belongs to `game`: it survives a rebuilt picture
    for (const r of this.remotes.values()) r.avatar.dispose(); this.remotes.clear();
    this.self?.dispose(); this.self = null; this.hands?.dispose(); this.hands = null;
    for (const p of this.props.values()) p.mesh.removeFromParent(); this.props.clear();
    for (const g of this.gulls) g.bird.root.removeFromParent(); this.gulls = [];
    this.moments.reset(); this.gadgets.clear(); NEWS.win = NEWS.loss = undefined; NEWS.call = false; setUi({ clips: [], cash: [] });
    this.endParty(); this.hushUntil = this.gloomUntil = this.cheerUntil = 0; this.shotOf = null; this.takePhoto = -1;
    this.duets = []; this.trying = null; this.tumbling = false; this.offset = null; this.holding = ""; this.camY = -99; this.power = 1; U.uAlarm.value = 0;
    this.setLevel("attract", buildLevel(4, 3), "run");
  }
  dispose() {
    this.guests.dispose(); this.moments.dispose(); this.gadgets.dispose();
    if (this.voice.on) { this.voice.disable(); pushNote(T.gfx.voice, "info"); }
    this.leave(); this.unwatch(); clearTimeout(this.roomTry);
    this.disposed = true;
    this.input.dispose(); this.fx.dispose(); this.ship?.dispose(); this.stage.dispose(); this.sheets.dispose();
    this.play.dispose(); for (const v of this.views.values()) v.dispose();
    this.water.geometry.dispose(); this.waterMat.dispose(); this.halo.dispose(); this.mat.dispose(); this.lampMat.dispose(); this.flashMat.dispose();
    this.scene.environment?.dispose(); this.scene.environment = null; this.key.dispose(); this.scene.clear();
    U.uNear.value = null;
    delete (window as unknown as { __absaufen?: unknown }).__absaufen;
  }
}
