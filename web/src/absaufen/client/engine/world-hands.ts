// The own hands: what is in front of you, what a key does, items, jobs and singing.
import { locked, ridePose, RIDES, seatNear, seatSpot, blow, LUKAS } from "../../shared/rides";
import { BALLOONS, CATS, CAVE, CHESTS, DIGS, FRIENDS, MOUNT, RUNES, SCOPES, STARS, stoneAt, WOOD } from "../../shared/explore";
import { HOOPS } from "../../shared/hoops";
import { fairOut, hoopOut, sportArm, sportIn, sportOut } from "../sportin";
import { rallyOf, COURTS, SPORTS, type SportId } from "../../shared/sport";
import { aboard, DEALER, WHEEL_KINDS, WHEELS } from "../../shared/vehicles";
import { CARD_AT, DUEL_AT, pearlsOf } from "../../shared/spice";
import { hitDuel } from "../duel";
import { cartAt, CARTS } from "../../shared/traffic";
import { Gull } from "./birds";
import { placesOn } from "../../shared/guests";
import { BED, BEDS, bedStands, boardOf, CITY_HOUSES, cityHouse, counterOf, GOODS, type ShopId } from "../../shared/city";
import { bellOf, running } from "../../shared/errands";
import { HEALS, isSnack, snackFrom } from "../../shared/things";
import * as THREE from "three";
import { plainBill, crewOf, bonusPay, wageNow, EMOTE_TIME, EVENTS, isDuet, SONG, type ChoreId, type EmoteId } from "../../shared/balance";
import { CABIN, HARBOUR, RESIDENTS, inBoat, onSeat, inCabin, TABLE_SOLID } from "../../shared/level";
import { FLAG, type GameState, type ServerMessage } from "../../shared/protocol";
import { fmt, gameName, T, thing } from "../i18n";
import { isSimple, settings } from "../settings";
import { pushNote, setUi, ui, type Focus, type Overlay } from "../store";
import { repeatBet } from "../game";
import { type Net } from "../net";
import { type Action } from "./input";
import { deckOf, floorOf } from "./ship";
import { WorldMotion } from "./world-motion";

export abstract class WorldHands extends WorldMotion {
  abstract watchNext(step?: number): void;
  /** floats of everybody who is fishing, and how often each neighbour has been spoken to */
  protected floats = new Map<string, { group: THREE.Group; bite: boolean; from: THREE.Vector3 }>();
  private talked: number[] = [];
  protected releaseGulls() {
    for (let i = 0; i < 4; i++) { const bird = new Gull(this.assets, this.mat, 0.8, true); this.scene.add(bird.root); this.gulls.push({ bird, t: -i * 0.8 }); }
  }
  action(a: Action) {
    const u = ui(), s = u.state;
    if (u.screen !== "game" || !s) return;
    const send = (m: Parameters<Net["send"]>[0]) => this.net?.send(m);
    const hoop = this.hoops(); if (hoop && hoop.m.phase === "play" && u.overlay === "none" && a !== "menu" && a !== "chat" && a !== "talk" && a !== "talkEnd") { // on the court: one button for the shot and the steal, one for the pass
      const act = (what: "charge" | "shoot" | "pass" | "steal", x: object = {}) => send({ t: "sport", do: what, ...x });
      if (a === "use") { if (hoopOut.has) { hoopOut.since = this.serverNow(); hoopOut.jump = performance.now() + 110; act("charge"); } else { act("steal"); this.hands?.trigger("grab"); } }
      else if (a === "useEnd") { if (hoopOut.since) { sportArm.swing = performance.now(); act("shoot", { yaw: this.input.yaw, p: Math.max(0, Math.min(1, (this.serverNow() - hoopOut.since) / HOOPS.fill)) }); hoopOut.since = 0; } }
      else if (a === "push" || a === "throw" || a === "emotes" || a === "useHand") { if (hoopOut.has) { hoopOut.since = 0; sportArm.swing = performance.now(); act("pass", { at: this.input.yaw }); } }
      return;
    }
    if (this.dueling() && a !== "menu" && a !== "chat" && a !== "talk" && a !== "talkEnd" && a !== "emotes") { if (a === "use") hitDuel(); return; }
    if (fairOut.lukas) { // the hammer is up: the next press lets it fall
      if (a === "use") { const n = blow((performance.now() - fairOut.lukas) / 1000); fairOut.lukas = 0; sportArm.swing = performance.now(); window.setTimeout(() => this.net?.send({ t: "interact", target: `ex:lukas:${n}` }), 130); return; } if (a !== "menu" && a !== "chat" && a !== "talk" && a !== "talkEnd") return; fairOut.lukas = 0;
    }
    const court = this.court(); if (court && !hoop && court.m.phase !== "over" && u.overlay === "none" && a !== "menu" && a !== "chat" && a !== "talk" && a !== "talkEnd") { // rackets, balls and arrows: one looks where it should go and strikes or throws
      const rally = rallyOf(court.m), look = { yaw: this.input.yaw, pitch: Math.max(-2, Math.min(2, this.input.pitch)) };
      if (rally) { const alt = a !== "use" && a !== "useEnd"; if (a === "useEnd" || performance.now() - sportArm.swing < (sportOut.hit ? 380 : 800)) return; if (alt && a !== "push" && a !== "throw" && a !== "emotes" && a !== "useHand") return; if (court.m.phase !== "serve") sportArm.swing = performance.now(); sportOut.strike = this.serverNow(); sportOut.hit = sportOut.reach <= 1 || court.m.phase !== "play"; send({ t: "sport", do: "hit", alt, at: this.serverNow(), ...look }); }
      else if (a === "use") { if (sportOut.throwNow && !sportIn.since) { sportIn.since = this.serverNow(); sportIn.yaw0 = this.input.yaw; } }
      else if (a === "useEnd" && sportIn.since) { const held = this.serverNow() - sportIn.since, t = sportOut.throwNow?.(held); sportIn.since = 0; if (t && held > 0.12) { sportArm.swing = performance.now(); sportOut.from = [this.camera.position.x, this.camera.position.y, this.camera.position.z]; send({ t: "sport", do: "throw", ...t, yaw: court.m.sport === "bowling" ? sportIn.yaw0 : look.yaw }); } }
      return;
    }
    switch (a) {
      case "menu":
        if (u.table) { this.closeTable(); return; }
        if (u.overlay !== "none") { setUi({ overlay: "none" }); this.input.lock(); return; }
        this.input.unlock(); setUi({ overlay: "menu" }); return;
      case "chat": if (u.overlay === "none") { this.input.unlock(); setUi({ overlay: "chat", table: null }); } return;
      case "emotes":
        if (u.overlay === "emotes") { setUi({ overlay: "none" }); this.input.lock(); }
        else if (u.overlay === "none" && !u.table) { this.input.unlock(); setUi({ overlay: "emotes" }); }
        return;
      case "ping": { const p = this.aimPoint(); send({ t: "ping", x: p.x, y: p.y, z: p.z }); return; }
      case "talk": this.voice.talk(true); return;
      case "talkEnd": this.voice.talk(false); return;
      case "item1": case "item2": this.useItem(a === "item1" ? 0 : 1); return;
      case "useHand": if (u.hand.startsWith("i_")) this.useItem(2); else if (isSnack(u.hand) || u.hand === "squeaky") send({ t: "consume" }); else { this.action("use"); this.action("useEnd"); } return;
      case "hand1": case "hand2": send({ t: "hand", slot: a === "hand1" ? 0 : 1 }); return;
      case "stow": if (this.singing()) this.sing(); else if (u.hand.startsWith("i_")) send({ t: "stow" }); else if (isSnack(u.hand)) send({ t: "throw", yaw: this.input.yaw, pitch: this.input.pitch, soft: true }); return;
      case "repeat": { if (this.singing()) { this.sing(); return; } if (!u.table && !isSimple()) { this.play.key("a1"); return; } const id = u.table ?? (u.focus?.kind === "table" ? u.focus.id : null); if (id) repeatBet(id); return; }
      case "book": case "map": case "help": {
        const harbour = s.phase === "harbour" && a === "book", open = harbour ? "plan" : "book";
        if (u.overlay === "book" || u.overlay === "plan") { if (u.overlay === "book" && a !== "book" && u.folder !== a) setUi({ folder: a }); else { setUi({ overlay: "none" }); this.input.lock(); } }
        else if (u.overlay === "none" && !u.table) { this.input.unlock(); setUi({ overlay: open, ...(a === "book" ? {} : { folder: a }) }); }
        return;
      }
      case "tools": if (!s.rules.play || s.phase === "lobby") return; if (u.overlay === "tools") { setUi({ overlay: "none" }); this.input.lock(); } else if (u.overlay === "none") { this.input.unlock(); setUi({ overlay: "tools", table: null }); } return;
      case "throw": if (u.carrying) send({ t: "throw", yaw: this.input.yaw, pitch: this.input.pitch }); return;
      case "push":
        if (this.time - this.lastPush < 0.6) return;
        this.lastPush = this.time; this.hands?.trigger("push"); send({ t: "push", yaw: this.input.yaw });
        this.sound.play("throw", null, { gain: 0.35, rate: 1.3 });
        return;
      case "stopWork": this.stopWork(); return;
      case "useEnd": this.play.up(); if (!settings().toggles && !settings().easyJobs) this.crank = 0; if (this.holding && u.choreHold && !settings().toggles) { send({ t: "release" }); this.holding = ""; setUi({ choreHold: false }); } return;
      case "use": {
        if (this.holding && u.choreHold && settings().toggles) { send({ t: "release" }); this.holding = ""; setUi({ choreHold: false }); return; }
        if (u.watch) { this.watchNext(); return; }
        if (u.table) { this.closeTable(); return; }
        if (u.overlay !== "none") return;
        if (this.tumbling) { send({ t: "getup" }); return; }
        if (s.phase === "payday") { send({ t: "lever" }); return; }
        const f = u.focus;
        if (u.job) return;
        if (this.play.hot && f?.kind !== "eel") { this.play.down(); return; }
        if (!f) { if (isSnack(u.hand)) send({ t: "consume" }); else if (u.carrying) send({ t: "throw", yaw: this.input.yaw, pitch: this.input.pitch, soft: true }); return; }
        if (f.kind !== "table" && f.kind !== "window") this.hands?.trigger("grab");
        switch (f.kind) {
          case "table": if (isSimple()) this.openTable(f.id); else this.play.main(); return;
          case "drop": send({ t: "throw", yaw: this.input.yaw, pitch: this.input.pitch, soft: true }); return;
          case "horn": send({ t: "interact", target: "horn" }); return;
          case "sit": send({ t: "interact", target: `sit:${f.id}` }); return;
          case "errand": send({ t: "errand", id: f.id }); return;
          case "ride": send({ t: "interact", target: `take:${f.id}` }); return;
          case "wheels": case "cart": case "buy": case "bed": send({ t: "interact", target: `${f.kind}:${f.id}` }); return;
          case "touch": send({ t: "interact", target: `touch:${f.id}` }); return;
          case "lift": send({ t: "interact", target: "lift" }); return;
          case "secret": send({ t: "interact", target: `secret:${f.id}` }); return;
          case "prop": case "bell": case "guest": send({ t: "interact", target: `${f.kind}:${f.id}` }); return;
          case "popcorn": send({ t: "interact", target: `popcorn:${f.id}` }); return;
          case "player": case "give": send({ t: "interact", target: `player:${f.id}` }); return;
          case "shelf": send({ t: "shelf", i: Number(f.id) }); return;
          case "press": send({ t: "interact", target: "press" }); return;
          case "till": this.crank = 0.001; this.sound.play("ratchet", null, { gain: 0.6 }); return;
          case "eel": this.useItem(2); return;
          case "fish": send({ t: "interact", target: "fish" }); return;
          case "talk": { const i = Number(f.id), lines = T.quarter.lines[i]; const n = (this.talked[i] = (this.talked[i] ?? -1) + 1); pushNote(`${T.quarter.names[i]}: ${lines[n % lines.length]}`, "info"); return; }
          case "ex": if (f.id === "lukas:0") { fairOut.lukas = performance.now(); return; } this.onFindKey(f.id); return;
          case "sport": this.input.unlock(); send({ t: "sport", do: "join", sport: f.id as SportId }); setUi({ overlay: "sport", sport: f.id as SportId, table: null }); return;
          case "spice": this.openWindow(f.id as Overlay); return;
          case "window": this.openWindow(f.id as Overlay); return;
          case "boat": send({ t: "boat", on: f.id === "in" }); return;
          case "chore": if (!f.blocked) { this.holding = f.id; this.focusAt = this.time; const easy = settings().easyJobs; send({ t: "interact", target: `chore:${f.id}${easy ? ":hold" : ""}` }); if (easy) setUi({ choreHold: true }); }
        }
      }
    }
  }
  protected onJob(m: Extract<ServerMessage, { t: "job" }>) {
    const c = ui().state?.chores.find((x) => x.id === m.id);
    if (m.ok) this.sound.play("job_ok", null, { gain: 0.5 }); else if (m.step?.slip) { this.sound.play("job_miss", null, { gain: 0.6 }); this.shake = Math.max(this.shake, 0.15); }
    if (!m.step || !c) { this.holding = ""; setUi({ job: null, choreHold: false }); return; }
    this.holding = m.id; if (m.ok) this.hands?.trigger("grab");
    setUi({ job: { id: m.id, kind: c.kind, step: m.step }, focus: null });
  }
  /** One move: 0 left, 1 up, 2 right, 3 down, 4 press. The server decides whether it was right. */
  work(k: number) { if (ui().job && ui().overlay === "none") this.net?.send({ t: "work", k, at: Math.round(this.serverNow() * 1000) / 1000 }); }
  stopWork() { if (!ui().job) return; this.net?.send({ t: "release" }); this.holding = ""; setUi({ job: null }); }
  sing() { this.net?.send({ t: "sing", at: Math.round(this.serverNow() * 1000) / 1000 }); }
  protected playBeat() {
    const a = this.song(), n = a ? Math.floor((a.until - this.serverNow()) / SONG.beat) : -1;
    if (n >= 0 && n !== this.beatN) this.sound.play("beat");
    this.beatN = n;
  }
  /** 0 and 1 are the pockets, 2 is what you hold. The table in front of you goes along for the eel. */
  useItem(slot: 0 | 1 | 2) {
    const u = ui(), table = u.table ?? (u.focus?.kind === "table" || u.focus?.kind === "eel" ? u.focus.id : this.play.near || undefined);
    this.net?.send({ t: "use", slot, yaw: this.input.yaw, pitch: this.input.pitch, ...(table ? { table } : {}) });
  }
  openWindow(overlay: Overlay) { this.input.unlock(); setUi({ overlay, table: null }); }
  openTable(id: string) { this.input.unlock(); setUi({ table: id }); if (!settings().hintsSeen.includes("table")) settings().set({ hintsSeen: [...settings().hintsSeen, "table"] }); }
  closeTable() { setUi({ table: null }); this.input.lock(); }
  emote(e: EmoteId) { this.net?.send({ t: "emote", emote: e }); if (!this.duetOf(ui().you)) { this.myEmote = e; this.myEmoteUntil = this.time + (isDuet(e) ? EMOTE_TIME.wait : e === "sit" ? EMOTE_TIME.sit : EMOTE_TIME.one); this.emoteSound(e, null); if (isDuet(e)) pushNote(fmt(T.duet.wait, { what: T.emotes[e] }), "info"); } setUi({ overlay: "none" }); this.input.lock(); }

  protected aimPoint(): THREE.Vector3 {
    const c = this.camera, d = this.v.set(0, 0, -1).applyQuaternion(c.quaternion), floor = this.kind !== "run" ? 0 : floorOf(deckOf(this.body.y));
    let t = 12;
    if (d.y < -0.02) t = Math.min(t, (floor + 0.1 - c.position.y) / d.y);
    if (d.y > 0.02) t = Math.min(t, (floor + 3 - c.position.y) / d.y);
    return new THREE.Vector3().copy(c.position).addScaledVector(d, t);
  }

  /** The town: work on the boards, goods on the counters, bells that belong to a job, beds. */
  private townFocus(s: GameState, test: (x: number, y: number, z: number, range: number, hx: number, hz: number, weight: number, make: () => Focus) => void) {
    const W = T.wheels, own = aboard(s.vehicles, ui().you); if (own) return;
    if (!ui().state?.players.find((p) => p.id === ui().you)?.off.includes("legs")) {
      for (const k of WHEEL_KINDS) { const d = DEALER[k]; test(d.x, 0, d.z, 2.6, 0.6, 1, 1.2, () => ({ kind: "wheels", id: `buy-${k}`, label: fmt(T.prompts.shelf, { item: W.names[k], n: WHEELS[k].price }), hint: W.hint })); }
      for (const v of s.vehicles ?? []) { const d = v.crew[0] ? this.remotes.get(v.crew[0]) : undefined; if (v.crew.length >= WHEELS[v.kind].seats.length || (v.crew.length && !d)) continue; test(d?.x ?? v.x, 0, d?.z ?? v.z, 2.3, 0.4, 0.4, 1.15, () => ({ kind: "wheels", id: v.id, label: v.crew.length ? W.join : fmt(W.drive, { name: W.names[v.kind] }) })); }
    }
    if (this.body.z < -150) for (const k of SPORTS) { const b = COURTS[k].board; test(b.x, 0, b.z, 2.6, 0.5, 0.2, 1.3, () => ({ kind: "sport", id: k, label: fmt(T.sport.play, { name: T.sport.names[k] }), ...(s.sports?.some((m) => m.sport === k && m.phase !== "wait") ? { hint: T.sport.busy } : {}) })); }
    this.findFocus(s, test);
    const clock = this.serverNow(), mine = this.body.ride ?? -1; if (!this.body.crouching) RIDES.forEach((r, i) => { // a free seat close by
      if (r.kind === "cart" || (mine >= 0 && mine !== i) || locked(i, clock)) return; ridePose(i, clock, this.ridePlace); if (Math.hypot(this.ridePlace.x - this.body.x, this.ridePlace.z - this.body.z) > 3.4) return;
      const q = seatNear(i, clock, this.body.x, this.body.z, (k) => { const s = seatSpot(i, k, clock); return [...this.remotes.values()].some((o) => Math.hypot(o.x - s.x, o.z - s.z) < 0.25); }); if (q.k < 0) return; const s = seatSpot(i, q.k, clock), x = s.x, y = s.y, z = s.z; test(x, y, z, 2, 0.25, 0.25, 1.25, () => ({ kind: "ride", id: String(i), label: T.fair.sit, hint: T.fair.sitHint }));
    });
    const now = this.serverNow(); if ((this.body.ride ?? -1) < 0) for (const i of CARTS) { const c = cartAt(i, now); if (!c.go) test(c.x, 0, c.z, 2.4, 0.7, 0.7, 1.1, () => ({ kind: "cart", id: String(i), label: W.cart })); }
    if (!s.rules.play && !ui().tour) { const S = T.spice, D = s.duel, at = (id: "bets" | "duel") => counterOf(cityHouse(id)); if (s.crazy && s.rules.crazy === 1) test(CARD_AT.x, 0, CARD_AT.z, 2.5, 1.5, 0.4, 1.25, () => ({ kind: "spice", id: "cards", label: S.cards })); for (const id of ["bets", "duel"] as const) { const c = at(id); test(c.x, 0, c.z, 1.9, 1.5, 0.3, 1.2, () => ({ kind: "spice", id, label: T.city.places[id], hint: fmt(S.purse, { n: pearlsOf(s, ui().you) }) })); } if (!D?.b || D.phase === "over") test(DUEL_AT.x, 0, DUEL_AT.z, 2, 0.5, 0.5, 1.15, () => ({ kind: "spice", id: "duel", label: D?.phase === "wait" && D.a.pid !== ui().you ? fmt(S.duelJoin, { name: this.nameOf(D.a.pid), n: D.stake }) : T.city.places.duel })); }
    const e = s.errand, job = running(e), bells = e?.state === "run" && (job?.work === "tour" || job?.work === "recall"), crew = s.players.length;
    for (const h of CITY_HOUSES) {
      if (Math.abs(this.body.x - (h.x0 + h.x1) / 2) > 13 || Math.abs(this.body.z - (h.z0 + h.z1) / 2) > 9) continue;
      const c = counterOf(h), b = boardOf(h), offer = e?.state === "open" ? e.offers.find((o) => o.shop === h.id) : undefined, good = GOODS[h.id], ware = s.wares?.find((w) => w.shop === h.id);
      if (offer) test(b.x, 0, b.z, 1.9, 0.4, 0.2, 1.2, () => ({ kind: "errand", id: h.id, label: fmt(T.city.board, { shop: T.city.places[h.id] }) }));
      if (bells) { test(c.x + 1.05, 0, c.z, 1.9, 0.2, 0.3, 1.4, () => ({ kind: "touch", id: String(bellOf(h.id as ShopId)), label: T.prompts.touch[1] })); continue; }
      if (good) test(c.x, 0, c.z, 1.8, 1.5, 0.3, 1.1, () => ({ kind: "buy", id: h.id, label: fmt(T.prompts.shelf, { item: good.food ? T.city.foods[good.food] : T.city.ball, n: good.price }), ...(good.food ? { hint: fmt(T.city.heals, { n: HEALS[good.food] }) } : {}) }));
      else if (ware) { const w = ware.cloth; test(c.x, 0, c.z, 1.8, 1.5, 0.3, 1.1, () => ({ kind: "buy", id: h.id, label: fmt(T.prompts.shelf, { item: w ? T.clothes[w.kind][w.i] : thing(ware.item!)[0], n: ware.price }), hint: w ? (settings().clothes.includes(`${w.kind}:${w.i}`) ? T.city.owned : T.city.window) : thing(ware.item!)[1] })); }
    }
    if (!s.slept && this.myBed < 0) BEDS.forEach((b, i) => { if (bedStands(i, crew) && Math.abs(b.x - this.body.x) < 4) test(b.x, 0, b.z, 1.6, 0.5, 1, 1, () => ({ kind: "bed", id: String(i), label: T.city.sleep })); });
  }
  private ridePlace = { x: 0, y: 0, z: 0, on: true };
  /** Everything one can lay hands on in the wood, on the mountain and around the town. */
  private findFocus(s: GameState, test: (x: number, y: number, z: number, range: number, hx: number, hz: number, weight: number, make: () => Focus) => void) {
    const e = s.explore, t = T.ex, b = this.body, f = (id: string, label: string, hint?: string): Focus => ({ kind: "ex", id, label, ...(hint ? { hint } : {}) }); if (!e) return;
    if (b.z < -90 && b.z > -100) test(LUKAS.x, 0, LUKAS.z + 0.7, 2.2, 0.4, 0.2, 1.1, () => f("lukas:0", T.fair.lukas, T.fair.lukasHint));
    if (this.scope >= 0) { test(b.x - Math.sin(this.input.yaw) * 0.9, b.y, b.z - Math.cos(this.input.yaw) * 0.9, 3, 0, 0, 30, () => f(`scope:${this.scope}`, t.scopeOut)); return; }
    SCOPES.forEach(([x, z, y], i) => test(x, y, z, 1.7, 0.1, 0.1, 1.2, () => f(`scope:${i}`, t.scope))); BALLOONS.forEach(([x, z, y], i) => test(x, y, z, 2.2, 0.6, 0.6, 1.3, () => f(`balloon:${i}`, t.balloon, t.balloonHint)));
    CATS.forEach(([x, z], i) => test(x, 0, z, 1.6, 0.1, 0.1, 1, () => f(`cat:${i}`, t.cat))); for (const i of e.digs) { const d = DIGS[i]; test(d[0], 0, d[1], 1.8, 0.2, 0.2, 1.1, () => f(`dig:${i}`, t.dig)); } RUNES.forEach(([x, z], i) => { if (!e.runes.includes(i)) test(x, 0, z, 2, 0.4, 0.4, 1.2, () => f(`rune:${i}`, t.rune)); });
    CHESTS.forEach(([x, z], i) => { if (i !== 1 && !e.chests.includes(i)) test(x, 0, z, 1.9, 0.4, 0.4, 1.3, () => f(`chest:${i}`, t.chest)); }); FRIENDS.forEach(([k, x, z, y], i) => test(x, y, z, 2, 0.4, 0.4, 1, () => f(`poke:${i}`, t.pokes[k])));
    if (b.x > -40) return; const S = WOOD.stones, n = e.runes.length;
    if (!e.sung && !e.song) test(S.x, 0, S.z, 2, 0.6, 0.6, 1.2, () => f("altar:0", t.altar, t.altarHint)); for (let i = 0; i < 5; i++) { const [x, z] = stoneAt(i); test(x, 0, z, 1.8, 0.4, 0.3, 1.1, () => f(`stone:${i}`, t.stone)); }
    test(WOOD.owl.x, 0, WOOD.owl.z, 2, 0.3, 0.3, 1.1, () => f("owl:0", t.owl, t.owlHint)); test(WOOD.fire.x, 0, WOOD.fire.z, 1.7, 0.6, 0.6, 0.9, () => f("fire:0", e.fire ? t.fireOut : t.fire)); test(WOOD.pond.x, 0.3, WOOD.pond.z, 1.6, WOOD.pond.r * 0.9, WOOD.pond.r * 0.7, 0.7, () => f("duck:0", t.duck));
    if (!e.open) test(WOOD.cave.x, 0, CAVE.door.z, 2.4, 1, 0.3, 1.2, () => f("door:0", fmt(t.door, { n, m: RUNES.length }), t.doorHint)); else { test(CAVE.dragon[0], 0, CAVE.dragon[1], 1.9, 1.5, 1.1, 1, () => f("dragon:0", t.dragon)); if (!e.chests.includes(1)) test(CAVE.chest[0], 0, CAVE.chest[1], 1.8, 0.4, 0.3, 1.3, () => f("chest:1", t.chest)); }
    test(MOUNT.glide.x, MOUNT.glide.y, MOUNT.glide.z, 2.4, 0.8, 0.4, 1.2, () => f("glide:0", t.glide, t.glideHint)); test(MOUNT.snow.x, MOUNT.snow.y, MOUNT.snow.z, 1.8, 0.3, 0.3, 1, () => f("snow:0", t.snow)); test(MOUNT.goat.x, MOUNT.goat.y, MOUNT.goat.z, 1.9, 0.3, 0.5, 1, () => f("goat:0", t.goat));
  }
  private onFindKey(id: string) {
    const [what, n] = id.split(":"); if (what === "scope") { this.scope = this.scope >= 0 ? -1 : Number(n); setUi({ scope: this.scope >= 0 }); this.sound.play("click", null); return; }
    if (what === "balloon") { this.input.unlock(); setUi({ overlay: "book", folder: "map", flyFrom: Number(n) }); return; } if (what === "door") { this.sound.play("ex_wrong", null, { gain: 0.5 }); return; }
    if (what === "owl") { const e = ui().state?.explore, b = this.body; let best = -1, near = 1e9; STARS.forEach(([x, z], i) => { const d = Math.hypot(x - b.x, z - b.z); if (!e?.stars.includes(i) && d < near) { near = d; best = i; } }); this.sound.play("ex_owl", null); if (best < 0) { pushNote(T.ex.owlDone, "good"); return; } const [x, z, y] = STARS[best]; this.guide({ x, y, z }); pushNote(fmt(T.ex.owlSays, { n: Math.round(near) }), "info"); window.clearTimeout(this.owlTimer); this.owlTimer = window.setTimeout(() => this.guide(null), 90_000); return; }
    this.net?.send({ t: "interact", target: `ex:${what}:${n}` });
  }
  private owlTimer = 0; abstract guide(at: { x: number; y: number; z: number } | null): void;
  /** The bed you lie in, or -1. */
  protected get myBed() { return ui().state?.phase === "harbour" && this.body.y > 0.4 && this.body.y < 0.8 ? BEDS.findIndex((b) => Math.abs(b.x - this.body.x) < 0.3 && Math.abs(b.z + BED.feet - this.body.z) < 0.25) : -1; }

  protected updateFocus() {
    const u = ui(), s = u.state;
    if (this.holding && !u.job && !u.choreHold && this.time - this.focusAt > 1.2) this.holding = ""; // nobody answered
    if (!s || u.table || this.holding) return;
    if (u.watch) { if (u.focus) setUi({ focus: null }); return; }
    const x = this.body.x, y = this.body.y, z = this.body.z, fx = -Math.sin(this.input.yaw), fz = -Math.cos(this.input.yaw);
    let best: Focus | null = null, score = 0;
    const test = (px: number, py: number, pz: number, range: number, hx: number, hz: number, weight: number, make: () => Focus) => {
      if (Math.abs(py - y) > 1.6) return;
      const ex = Math.max(0, Math.abs(px - x) - hx), ez = Math.max(0, Math.abs(pz - z) - hz), d = Math.hypot(ex, ez);
      if (d > range) return;
      const l = Math.hypot(px - x, pz - z) || 1, dot = ((px - x) * fx + (pz - z) * fz) / l;
      if (dot < 0.35 && l > 0.7) return;
      const v = weight * (1.5 + dot) / (0.6 + d);
      if (v > score) { score = v; best = make(); }
    };
    const out = this.play.exit();
    if (out) { if (u.focus?.id !== out.table || u.focus.label !== out.label) setUi({ focus: { kind: "table", id: out.table, label: out.label } }); return; }
    const hot = this.play.hot;
    if (hot && u.hand !== "i_eel") { const label = this.play.label(hot); if (u.focus?.id !== hot.table || u.focus.label !== label) setUi({ focus: { kind: "table", id: hot.table, label } }); return; }
    const cab = aboard(s.phase === "harbour" ? s.vehicles : undefined, u.you); if (cab) { const label = T.wheels.out, hint = cab.crew[0] === u.you ? T.wheels.how : undefined; if (u.focus?.kind !== "wheels" || u.focus.id !== "out" || u.focus.hint !== hint) setUi({ focus: { kind: "wheels", id: "out", label, ...(hint ? { hint } : {}) } }); return; }
    const P = T.prompts, free = !u.carrying, load = this.load();
    if (s.phase === "round" && this.timeLeft() > 0) {
      for (const t of this.level.tables) {
        const st = s.tables.find((q) => q.id === t.id);
        if (!st || st.flooded) continue;
        const [hx, hz, dz] = TABLE_SOLID[t.game];
        if (u.hand === "i_eel" && t.game !== "allin") test(t.x, t.y, t.z + dz, 1.9, hx, hz, 1.4, () => ({ kind: "eel", id: t.id, label: P.eel, hint: gameName(t.game) }));
        else if (!load) test(t.x, t.y, t.z + dz, 1.9, hx, hz, 1.15, () => ({ kind: "table", id: t.id, label: fmt(P.table, { game: gameName(t.game) }) }));
      }
      const wage = wageNow(s), bonus = bonusPay(plainBill(s.bill, s.rules), s.round, s.rules.difficulty, crewOf(s.players).length);
      if (free) for (const [id, c] of this.chores) {
        const st = s.chores.find((q) => q.id === id);
        if (!st || st.readyAt > this.serverNow()) continue;
        const busy = !!st.by && st.by !== u.you;
        test(c.pos.x, c.pos.y, c.pos.z, 1.9, 0.2, 0.2, 1, () => ({ kind: "chore", id, label: T.chores[c.kind as ChoreId], hint: busy ? T.choreBusy : fmt(T.choreHint, { amount: id === "event_leak" ? bonus * 2 : id === "event_safe" ? bonus * EVENTS.safePay : wage }), hold: !busy && settings().easyJobs, blocked: busy }));
      }
      const b = this.level.bell, awake = crewOf(s.players).filter((p) => !p.asleep).length;
      if (free) test(b.x, b.y, b.z, 1.7, 0.2, 0.2, 0.9, () => ({ kind: "bell", id: "1", label: P.bell, hint: fmt(P.bellHint, { a: s.levers.length, b: awake }) }));
    }
    if (this.kind !== "lobby" && !(this.myEmote === "sit" && this.time < this.myEmoteUntil)) this.level.decor.forEach((d, i) => { // a chair somebody already sits on is not offered
      if (Math.abs(d.x - x) > 3 || Math.abs(d.z - z) > 3 || Math.abs(d.y - y) > 1.2) return;
      for (const q of placesOn(d)) if (!this.guests.sitsAt(q.x, q.z, q.y) && ![...this.remotes.values()].some((r) => Math.hypot(r.x - q.x, r.z - q.z) < 0.45)) test(q.x, d.y, q.z, 1.7, 0.25, 0.25, 0.75, () => ({ kind: "sit", id: String(i), label: P.sit }));
    });
    if (free) for (const [id, p] of this.props) if (!p.held) test(p.x, p.y - 0.3, p.z, 1.6, 0, 0, p.kind.startsWith("i_") ? 1.3 : 0.9, () => ({ kind: "prop", id, label: id === "parcel" ? fmt(P.pickup, { item: T.city.parcel }) : p.kind === "guest" ? P.guestLift : p.kind.startsWith("i_") ? fmt(P.pickup, { item: thing(p.kind.slice(2))[0] }) : P.toys[p.kind.split("_")[0]] ?? P.prop }));
    if (free && !u.hand) this.level.decor.forEach((d, i) => { const k = snackFrom(d.model); if (k) test(d.x, d.y, d.z, 1.9, 0.6, 0.3, 0.8, () => ({ kind: "popcorn", id: String(i), label: P.snack[k] })); });
    if (free && !u.hand && s.phase === "round") this.guests.each((id, gx, gy, gz, hat, staff) => { if (!staff) test(gx, gy, gz, 1.45, 0, 0, 0.8, () => ({ kind: "guest", id, label: hat ? P.guestHat : P.guestLift })); });
    if (load) { best = { kind: "drop", id: load.id, label: fmt(P.drop, { name: load.name }) }; score = 9; }
    else for (const [id, r] of this.remotes) {
      const q = s.players.find((x) => x.id === id), f = r.snaps.at(-1)?.flags ?? 0;
      if (!q) continue;
      if (u.hand.startsWith("i_")) test(r.x, r.y, r.z, 1.7, 0, 0, 1.25, () => ({ kind: "give", id, label: fmt(P.give, { item: thing(u.hand.slice(2))[0], name: q.name }) }));
      else if (free && this.heldBy(id)?.startsWith("i_") && !(f & FLAG.ragdoll) && !q.asleep) test(r.x, r.y, r.z, 1.9, 0, 0, 1.25, () => ({ kind: "give", id, label: fmt(P.take, { item: thing(this.heldBy(id)!.slice(2))[0] }) }));
      else if (q.pulledBy === u.you) test(r.x, r.y, r.z, 2.6, 0, 0, 0.9, () => ({ kind: "player", id: `${id}:hand`, label: fmt(P.letGo, { name: q.name }) }));
      else if (free && this.body.crouching && s.rules.grab && !q.asleep && !(f & (FLAG.ragdoll | FLAG.legless | FLAG.carried))) test(r.x, r.y, r.z, 1.7, 0, 0, 1.15, () => ({ kind: "player", id: `${id}:hand`, label: fmt(P.pull, { name: q.name }) }));
      else if (free && !this.riding() && !(q.bot && s.phase === "harbour") && (s.rules.grab || q.asleep || f & (FLAG.ragdoll | FLAG.legless | FLAG.carried)) && (q.carriedBy?.length ?? 0) < 2) test(r.x, r.y, r.z, q.bot ? 1.05 : 1.7, 0, 0, 1.1, () => ({ kind: "player", id, label: fmt(P.player, { name: q.name }) }));
    }
    if (s.phase === "lobby") test(0, 0, -4.4, 1.6, 0.3, 0.3, 1, () => ({ kind: "horn", id: "1", label: P.horn }));
    if (s.phase === "harbour") {
      const H = HARBOUR, win = (id: Overlay, x: number, z: number, hx: number, label: string) => test(x, 0, z, 1.8, hx, 0.5, 1.1, () => ({ kind: "window", id, label }));
      win("office", H.office.x, H.office.z, 1.3, P.office); if (!u.tour) { win("wardrobe", H.wardrobe.x, H.wardrobe.z, 1.1, P.wardrobe); for (const [dx, dz] of [[-1.7, 1.6], [2.4, 1.2], [2.4, 3], [2.5, -0.4]]) win("wardrobe", H.wardrobe.x + dx, H.wardrobe.z + dz, 0.4, P.wardrobe); /* mirror and dressed dummies as well */ } if (load ? Math.hypot(x - H.press.x, z - H.press.z) < 2.6 : !onSeat(x, y, z)) { if (load) best = { kind: "press", id: "put", label: fmt(P.pressPut, { name: load.name }) }; else test(H.press.x, 0, H.press.z, 1.9, 0.9, 0.5, 1.1, () => ({ kind: "press", id: "sit", label: P.press })); } win("board", H.board.x, H.board.z, 0.2, P.board);
      const cart = s.offers.filter((o) => o.state === "cart").reduce((n, o) => n + o.price, 0);
      test(H.till.x, 0, H.till.z, 1.7, 0.8, 0.5, 1.15, () => (cart ? { kind: "till", id: "1", label: fmt(P.till, { n: cart }) } : { kind: "window", id: "shop", label: P.tillEmpty }));
      s.offers.forEach((o, i) => { const at = H.shelf[i]; if (at && o.state !== "sold") test(at.x, 0, at.z, 2.1, 0.1, 0.5, 1.5, () => ({ kind: "shelf", id: String(i), label: o.state === "cart" ? fmt(P.shelfBack, { item: thing(o.id)[0] }) : fmt(P.shelf, { item: thing(o.id)[0], n: o.price }), hint: thing(o.id)[1] })); });
      H.touch.forEach((at, i) => i === 2 && !u.tour ? win("wardrobe", at.x, at.z, 0.35, P.wardrobe) /* the hats are for sale */ : test(at.x, 0, at.z, 1.7, 0.35, 0.35, 1.15, () => ({ kind: "touch", id: String(i), label: P.touch[i] })));
      this.townFocus(s, test);
      test(H.horn.x, 0, H.horn.z, 1.5, 0.2, 0.2, 0.9, () => ({ kind: "horn", id: "1", label: P.horn }));
      if (this.body.y < 1) RESIDENTS.forEach((r, i) => test(r.x, 0, r.z, i === 0 ? 3.3 : 1.9, 0.3, 0.3, 1.2, () => ({ kind: "talk", id: String(i), label: fmt(P.neighbour, { name: T.quarter.names[i] }) })));
      test(H.fishing.x, 0, H.fishing.z, 2.2, 1.2, 0.4, 1, () => ({ kind: "fish", id: "1", label: !this.floats.has(u.you) ? P.cast : this.floats.get(u.you)!.bite ? P.pullIn : P.waitFish }));
      if (inBoat(x, z)) { if (!this.riding()) { best = { kind: "boat", id: "out", label: P.outBoat }; } }
      else test((H.boat.x0 + H.boat.x1) / 2, 0, H.boat.z0, 1.9, 2.2, 0.1, 1.2, () => ({ kind: "boat", id: "in", label: P.boat }));
    }
    if (this.kind === "run" && s.lift && this.level.doors) {
      const l = s.lift, deck = deckOf(y), now = this.serverNow(), moving = l.closeAt !== undefined && now >= l.closeAt;
      if (inCabin(x, y, z, deck)) { if (!moving) { const n = this.level.halls, to = n < 2 ? 0 : l.to === undefined || l.closeAt === undefined ? (l.deck + 1) % n : [1, 2].map((i) => (l.to! + i) % n).find((d) => d !== l.deck) ?? l.deck; best = { kind: "lift", id: "in", label: fmt(P.lift, { hall: T.decks[to] }) }; } }
      else if (deck < this.level.halls && (moving || l.closeAt !== undefined || l.deck !== deck) && l.to !== deck && l.next !== deck) test(1.55, y, CABIN.z0 - 0.02, 1.8, 0.1, 0, 1, () => ({ kind: "lift", id: "call", label: P.liftCall }));
      const c = this.level.secret;
      if (c && s.secret && free && c.deck === deck) {
        if (!s.secret.by) test(c.clue.x, c.clue.y, c.clue.z, 1.7, 0.4, 0, 1, () => ({ kind: "secret", id: "wall", label: P.secretWall, hint: P.secretHint }));
        else if (!s.secret.took && s.phase === "round") test(c.chest.x, c.chest.y, c.chest.z, 1.7, 0.3, 0.2, 1.3, () => ({ kind: "secret", id: "chest", label: P.secretChest }));
      }
    }
    const b = best as Focus | null, o = u.focus;
    if (b?.kind !== o?.kind || b?.label !== o?.label || b?.id !== o?.id || b?.hint !== o?.hint || b?.blocked !== o?.blocked) setUi({ focus: b });
  }
}
