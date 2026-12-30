// The floating harbour: orders, shop, wardrobe, pawn press, boat.
import { beamHits, DRUM, newWreck, partAt, WRECK, WRECK_COINS, WRECK_END, WRECK_PARTS } from "../shared/wreck";
import { CLOTHES, CREW_ITEMS, ERRAND, HEALTH, ITEM_IDS, ITEMS, MARKS, PARTS, PRICES, REDEEM_EXTRA, TIMING, UPGRADE_IDS, isUpgrade, sectionOf, type ClothKind, type OfferId, type PartId } from "../shared/balance";
import { BED, BEDS, bedStands, CITY_HOUSES, counterOf, GOODS, shopAt, type ShopId } from "../shared/city";
import { bellOf, dealJobs, dealWares, HIDES, PARCEL, PLACES, running, type JobOffer, type Reward } from "../shared/errands";
import { buildLevel } from "../shared/halls";
import { cartHits } from "../shared/traffic";
import { HARBOUR, inBoat, onSeat } from "../shared/level";
import { QUESTS, questById } from "../shared/quests";
import type { Offer } from "../shared/protocol";
import type { Player } from "./base";
import { RoomItems } from "./items";

export abstract class RoomHarbour extends RoomItems {
  protected questsSeen: string[] = [];
  protected crewSize() { return Math.max(1, this.awake().length); }

  protected newOffers(keep: Offer[] = []): Offer[] {
    const section = sectionOf(this.st.round), solo = this.crewSize() === 1, taken = keep.map((o) => o.id);
    const pool = ([...ITEM_IDS, ...UPGRADE_IDS] as OfferId[]).filter((id) => PRICES[id][section] > 0 && !taken.includes(id) && !(solo && !isUpgrade(id) && CREW_ITEMS.includes(id)) && !(id === "eel" && this.st.rules.noLimit) && !(id === "pump" && !this.st.rules.minutes));
    const out: Offer[] = [];
    while (out.length < ITEMS.shopOffers - keep.length && pool.length) {
      const id = pool.splice(this.rng.int(pool.length), 1)[0];
      if (isUpgrade(id) && [...out, ...keep].filter((o) => isUpgrade(o.id)).length >= 2) continue;
      out.push({ id, price: PRICES[id][section], state: "shelf" });
    }
    return out;
  }

  protected onShelf(p: Player, i: number) {
    const o = this.st.offers[i];
    if (this.st.phase !== "harbour" || !o || o.state === "sold") return;
    
    if (o.state === "shelf") { o.state = "cart"; o.pid = p.id; } else { o.state = "shelf"; delete o.pid; }
    this.fx("pickup", { pid: p.id });
  }
  protected onCheckout(p: Player) {
    const st = this.st, cart = st.offers.filter((o) => o.state === "cart"), sum = cart.reduce((n, o) => n + o.price, 0);
    if (st.phase !== "harbour" || !cart.length) return;
    if (st.marks < sum) return this.tell(p, "err.marks");
    st.marks -= sum;
    for (const o of cart) {
      o.state = "sold";
      if (isUpgrade(o.id)) { st.upgrades[o.id] = (st.upgrades[o.id] ?? 0) + 1; } else st.orders.push(o.id);
      this.note("note.bought", { name: p.pub.name, item: o.id }, "info");
    }
    this.fx("buy", { pid: p.id }); this.keepSoon();
  }
  protected onReroll(p: Player, what: "shop" | "quest") {
    const st = this.st;
    if (st.phase !== "harbour") return;
    this.keepSoon();
    if (what === "shop") {
      const cost = MARKS.reroll + st.rerolls * MARKS.rerollStep;
      if (st.marks < cost) return this.tell(p, "err.marks");
      st.marks -= cost; st.rerolls++;
      const sold = st.offers.filter((o) => o.state === "sold");
      const fresh = this.newOffers(sold); st.offers = st.offers.map((o) => (o.state === "sold" ? o : fresh.shift()!)).filter(Boolean);
      this.fx("reroll", { pid: p.id });
    } else {
      const cost = MARKS.questReroll[sectionOf(st.round)];
      if (!st.quest || st.quest.taken) return;
      if (st.marks < cost) return this.tell(p, "err.marks");
      st.marks -= cost; st.questRerolls++; this.newQuest(); this.fx("reroll", { pid: p.id });
    }
  }

  /** Only orders whose table really stands in the coming round. */
  protected newQuest() {
    const st = this.st, section = sectionOf(st.round), games = new Set(buildLevel(st.seed, section).tables.map((t) => t.game));
    const fits = QUESTS.filter((q) => q.section === section && q.id !== st.quest?.id && (!q.games || q.games.some((g) => games.has(g))));
    const fresh = fits.filter((q) => !this.questsSeen.includes(q.id)), pool = fresh.length ? fresh : fits;
    const q = pool[this.rng.int(pool.length)];
    this.questsSeen = [...this.questsSeen, q.id].slice(-30);
    st.quest = { id: q.id, progress: 0, done: false, reward: MARKS.quest[section][q.level], taken: false };
  }
  protected onQuest(p: Player, take: boolean) {
    const st = this.st;
    if (st.phase !== "harbour" || !st.quest || st.quest.taken) return;
    this.keepSoon();
    if (take) { st.quest.taken = true; this.note("note.questTaken", { name: p.pub.name }, "info"); this.fx("stamp", { pid: p.id }); }
    else { delete st.quest; this.note("note.questNo", { name: p.pub.name }, "info"); }
  }
  protected questGoal() { return this.st.quest ? questById(this.st.quest.id)!.goal : 0; }

  // ───────────────────────── wardrobe and press ─────────────────────────
  protected onWardrobe(p: Player, kind: ClothKind, i: number) {
    const st = this.st, price = (CLOTHES[kind] as [string, number][])[i]?.[1];
    if (st.phase !== "harbour" || !price || price < 0 || this.opts.tour) return;
    if (st.marks < price) return this.tell(p, "err.marks");
    st.marks -= price; p.pub[kind] = i;
    this.keepSoon();
    if (p.conn) this.opts.send(p.conn, { t: "unlock", kind, i });
    this.fx("buy", { pid: p.id });
  }
  /** Sit down in the press, or put the person you carry into it. What happens there is decided by whoever sits in it. */
  protected onSeat(p: Player) {
    if (this.st.phase !== "harbour" || !this.near(p, HARBOUR.seat.x, 0, HARBOUR.seat.z, 3.2)) return;
    const q = [...this.players.values()].find((x) => x.carriedBy.includes(p.id)) ?? p, at = HARBOUR.seat;
    if (q === p && p.carriedBy.length) return;
    if ([...this.players.values()].some((x) => x !== q && onSeat(x.body.x, x.body.y, x.body.z))) return this.tell(p, "err.seat");
    if (q !== p) { this.release(q); q.ragdollUntil = 0; }
    this.put(q, at.x, at.y, at.z); this.fx("seat", { pid: q.id });
  }
  protected onPawn(p: Player, part: PartId) {
    const st = this.st;
    if (p.pub.off.includes(part)) return;
    if (st.phase === "payday") return this.pawnForBill(p, part);
    if (st.phase !== "harbour") return;
    this.takePart(p, part); this.addMarks(PARTS[part].marks); this.keepSoon();
    this.note("note.pawn", { name: p.pub.name, marks: PARTS[part].marks }, "info");
  }
  protected onRedeem(p: Player, pid: string, part: PartId) {
    const st = this.st, q = this.players.get(pid), cost = PARTS[part].marks + REDEEM_EXTRA;
    if (st.phase !== "harbour" || !q || !q.pub.off.includes(part)) return;
    if (st.marks < cost) return this.tell(p, "err.marks");
    st.marks -= cost; this.keepSoon(); q.pub.off = q.pub.off.filter((x) => x !== part);
    if (part === "legs") this.release(q);
    this.note("note.redeem", { name: q.pub.name, other: p.pub.name }, "good"); this.fx("part_on", { pid: q.id });
  }

  // ───────────────────────── the town: work on the boards of the shops ─────────────────────────
  protected errandsSeen: string[] = [];
  /** Other shops every day than the day before, and another piece in the windows. */
  protected newErrands() {
    const section = sectionOf(this.st.round), int = (n: number) => this.rng.int(n), offers = dealJobs(section, this.errandsSeen as ShopId[], int);
    this.dropParcel(); this.errandsSeen = offers.map((o) => o.shop);
    this.st.errand = { offers, state: "open", until: 0, from: 0, step: 0, left: [] };
    this.st.wares = dealWares(section, int);
  }
  protected onErrand(p: Player, id: string) {
    const e = this.st.errand, job = e?.offers.find((o) => o.shop === id);
    if (this.st.phase !== "harbour" || !e || e.state !== "open" || !job || this.riding() || this.st.nightUntil) return;
    if (shopAt(p.body.x, p.body.z)?.id !== id) return;
    e.id = job.shop; e.state = "run"; e.from = this.now; e.until = this.now + job.seconds; e.step = 0; e.left = [...job.hides]; this.lifted = false;
    if (["carry", "round", "fragile"].includes(job.work)) { const at = PLACES[job.shop]; this.props.push(this.prop("crate", at.x, 0.5, at.z, PARCEL)); }
    this.fx("stamp", { pid: p.id }); this.keepSoon(0.4); this.dirty = true;
  }
  /** Has the fragile parcel been picked up already? From then on it must stay in somebody's hands. */
  private lifted = false;
  private dropParcel() {
    const parcel = this.props.find((o) => o.id === PARCEL); if (!parcel) return;
    if (parcel.held) { const p = this.players.get(parcel.held); if (p) p.carrying = ""; } this.props.splice(this.props.indexOf(parcel), 1); this.fullAt = 0;
  }
  private endErrand(won: boolean) {
    const e = this.st.errand!, job = running(e)!;
    e.state = won ? "done" : "failed"; this.dropParcel();
    if (won) { for (const r of job.pay) this.payOut(r); this.fx("buy"); }
    this.keepSoon(0.4); this.dirty = true;
  }
  /** Marks for all, clothes into everybody's chest, items to the ship, a meal into every hand. */
  private payOut(r: Reward) {
    if (r.k === "marks") this.addMarks(r.n);
    else if (r.k === "items") this.st.orders.push(...r.ids);
    else for (const p of this.awakePlayers()) if (!p.pub.bot) { if (r.k === "food") this.serve(p, r.food); else this.wardrobe(p, r); }
  }
  private wardrobe(p: Player, c: { kind: ClothKind; i: number }) { if (p.conn && !this.opts.tour) this.opts.send(p.conn, { t: "unlock", kind: c.kind, i: c.i, keep: true }); }
  /** Somebody rang a bell: in a job with an order the wrong one spoils the only try. */
  protected errandTouch(n: number) {
    const e = this.st.errand, job = running(e);
    if (!e || e.state !== "run" || (job?.work !== "tour" && job?.work !== "recall")) return;
    if (bellOf(job.places[e.step] as ShopId) !== n) return n < 4 ? undefined : this.endErrand(false);
    this.errandStep(job);
  }
  private errandStep(job: JobOffer) { const e = this.st.errand!; e.step++; this.dirty = true; if (e.step >= job.places.length) this.endErrand(true); else this.fx("task"); }
  protected updateErrand() {
    const e = this.st.errand, job = running(e);
    if (!e || e.state !== "run" || !job) return;
    const at = PLACES[job.places[e.step]], people = [...this.players.values()].filter((p) => !p.pub.bot && !p.pub.asleep);
    if (job.work === "carry" || job.work === "round" || job.work === "fragile") {
      const o = this.props.find((q) => q.id === PARCEL);
      if (job.work === "fragile" && o) { if (o.held) this.lifted = true; else if (this.lifted) { this.note("note.broken", {}, "bad"); return this.endErrand(false); } }
      if (o && Math.hypot(o.x - at.x, o.z - at.z) <= ERRAND.reach && o.y < 2.6) return this.errandStep(job);
    } else if (job.work === "run") { if (people.some((p) => p.body.y < 2 && Math.hypot(p.body.x - at.x, p.body.z - at.z) <= ERRAND.reach)) return this.errandStep(job); }
    else if (job.work === "find") for (const n of e.left) {
      const h = HIDES[n], p = people.find((q) => q.body.y < 2 && Math.hypot(q.body.x - h.x, q.body.z - h.z) <= 1.2); if (!p) continue;
      e.left = e.left.filter((x) => x !== n); this.fx("pickup", { pid: p.id }); this.dirty = true;
      if (!e.left.length) return this.endErrand(true); break;
    }
    if (this.now >= e.until) this.endErrand(false);
  }
  /** Over the counter: a meal, a ball, or today's piece from the window. */
  protected onBuy(p: Player, id: string) {
    const st = this.st, h = CITY_HOUSES.find((x) => x.id === id); if (st.phase !== "harbour" || !h || this.riding()) return;
    const c = counterOf(h), good = GOODS[h.id], ware = st.wares?.find((w) => w.shop === id), price = good?.price ?? ware?.price;
    if (price === undefined || !this.near(p, c.x, 0, c.z, 3)) return;
    this.dropEmpty(p); if (good?.what === "food" && p.carrying) return this.tell(p, "err.hands");
    if (st.marks < price) return this.tell(p, "err.marks");
    if (good?.what === "ball" && this.props.filter((o) => o.kind === "ball").length >= 8) return this.tell(p, "err.balls");
    st.marks -= price;
    if (good?.what === "food") this.serve(p, good.food!); else if (good) this.props.push(this.prop("ball", p.body.x, 1.6, p.body.z + 0.7));
    else if (ware?.cloth) this.wardrobe(p, ware.cloth); else if (ware?.item) { st.orders.push(ware.item); st.wares = st.wares!.filter((w) => w !== ware); this.note("note.bought", { name: p.pub.name, item: ware.item }, "info"); }
    this.fx("buy", { pid: p.id }); this.keepSoon(); this.dirty = true;
  }

  /** A cart rings and nobody gets hurt: whoever stands in the way hops aside. */
  private rung = new Map<string, number>();
  protected updateTraffic() {
    for (const p of this.players.values()) {
      const b = p.body; if (b.z > -20 || b.z < -41 || b.y > 1.2 || p.carriedBy.length || p.emote === "sleep") continue;
      const to = cartHits(this.now, b.x, b.z, 0.35); if (!to) continue;
      b.vx = to.x * 5; b.vz = to.z * 5; b.vy = Math.max(b.vy, 2.6); b.grounded = false;
      if ((this.rung.get(p.id) ?? 0) < this.now) { this.rung.set(p.id, this.now + 1.5); this.fx("ding", { pid: p.id }); }
    }
  }

  // ───────────────────────── the wreck course ─────────────────────────
  /** A new day: planks nailed on again, coins hung up, the best time stays. */
  protected freshWreck() { this.st.wreck = newWreck(this.st.wreck?.best); this.wreckPaid = 0; }
  private wreckPaid = 0;
  protected updateWreck() {
    const w = this.st.wreck, l = this.level.wreck; if (!w || !l) return;
    l.fell = w.fell; l.bridge = w.bridge;
    for (const [i, at] of Object.entries(w.fell)) if (this.now > at + WRECK.back) { delete w.fell[i]; this.dirty = true; }
    for (const id of Object.keys(w.run)) if (!this.players.has(id)) { delete w.run[id]; this.dirty = true; }
    let foot = false;
    for (const p of this.players.values()) {
      const b = p.body; if (b.z < 20.2 || inBoat(b.x, b.z) || p.pub.bot) { if (w.run[p.id]) { delete w.run[p.id]; this.dirty = true; } continue; }
      const run = w.run[p.id];
      if (b.y < WRECK.sea) { // into the water and back to the last wreck
        const cp = WRECK_PARTS.find((q) => q.cp === (run?.cp ?? 0))!; this.release(p); this.drop(p); this.fx("splash", { x: b.x, y: 0, z: b.z, pid: p.id });
        this.put(p, cp.x + ((p.order % 3) - 1) * 0.5, cp.y, cp.z + (p.order % 2) * 0.4); p.ragdollUntil = 0; p.safeUntil = this.now + 1; continue;
      }
      const i = b.grounded ? partAt(this.now, l, l.tempo, b.x, b.y, b.z, 0.3) : -1, part = WRECK_PARTS[i];
      if (!run) { if (i > 0 && i < 4) { w.run[p.id] = { at: this.now, cp: 0 }; this.dirty = true; } }
      else if (i === 0) { delete w.run[p.id]; this.dirty = true; }
      else if (part?.cp && part.cp > run.cp && part.cp <= run.cp + 1) { run.cp = part.cp; this.dirty = true; this.fx("wreck_cp", { pid: p.id, n: part.cp }); }
      if (part?.kind === "rotten" && w.fell[i] === undefined) { w.fell[i] = this.now; this.dirty = true; this.fx("wreck_crack", { x: part.x, y: part.y, z: part.z }); }
      if (Math.abs(b.y - WRECK_PARTS[DRUM].y) < 0.5 && Math.hypot(b.x - WRECK.plate.x, b.z - WRECK.plate.z) < WRECK.plate.r) foot = true;
      const hit = p.safeUntil < this.now ? beamHits(this.now, l.tempo, b) : null;
      if (hit) { b.vx = hit.x * 4.2; b.vz = hit.z * 4.2; b.vy = 2.8; b.grounded = false; p.safeUntil = this.now + 0.7; this.fx("wreck_hit", { pid: p.id }); }
      WRECK_COINS.forEach((c, k) => { if (!w.coins.includes(k) && Math.hypot(b.x - c.x, b.z - c.z) < 0.8 && c.y > b.y - 0.2 && c.y < b.y + 2) { w.coins.push(k); this.dirty = true; this.fx("wreck_coin", { pid: p.id, x: c.x, y: c.y, z: c.z, n: w.coins.length }); if (w.coins.length % WRECK.coins === 0) { this.addMarks(1); this.keepSoon(); } } });
      if (run && run.cp >= 4 && i === WRECK_END && Math.hypot(b.x - WRECK.bell.x, b.z - WRECK.bell.z) < WRECK.bell.r) this.rang(p, run.at);
    }
    if (foot && w.bridge < this.now + WRECK.bridge - 0.5) { if (w.bridge < this.now) this.fx("wreck_bridge", { x: 1.6, y: 4.3, z: 36 }); w.bridge = this.now + WRECK.bridge; this.dirty = true; }
  }
  private rang(p: Player, at: number) {
    const w = this.st.wreck!, s = Math.round((this.now - at) * 10) / 10, old = w.done.find((d) => d.pid === p.id); delete w.run[p.id];
    if (old) old.s = Math.min(old.s, s); else {
      w.done.push({ pid: p.id, s }); const n = Math.min(w.done.length === 1 ? WRECK.first : WRECK.more, WRECK.most - this.wreckPaid);
      if (n > 0) { this.wreckPaid += n; this.addMarks(n); }
    }
    if (!w.best || s < w.best.s) w.best = { name: p.pub.name, s };
    this.fx("wreck_bell", { pid: p.id, n: s }); this.note("note.wreck", { name: p.pub.name, s }, "good"); this.keepSoon(); this.dirty = true;
  }

  // ───────────────────────── beds: when everybody sleeps, a new day begins ─────────────────────────
  protected onBed(p: Player, i: number) {
    const b = BEDS[i], st = this.st; if (st.phase !== "harbour" || !b || !bedStands(i, this.players.size) || p.carriedBy.length || this.riding() || !this.near(p, b.x, 0, b.z, 2.6)) return;
    if (st.slept) return this.tell(p, "err.slept", "info");
    if (st.errand?.state === "run") return this.tell(p, "err.work", "info");
    if (this.inBed(i, p)) return this.tell(p, "err.seat");
    this.drop(p); this.lie(p, i); this.fx("sit", { pid: p.id });
  }
  private inBed(i: number, not?: Player) { return [...this.players.values()].some((q) => q !== not && q.emote === "sleep" && Math.hypot(q.body.x - BEDS[i].x, q.body.z - BEDS[i].z) < 1); }
  private lie(p: Player, i: number) { this.put(p, BEDS[i].x, BED.y, BEDS[i].z + BED.feet); p.yaw = Math.PI; p.emote = "sleep"; p.emoteUntil = this.now + 1e6; }
  protected updateNight() {
    const st = this.st, people = this.awakePlayers().filter((p) => !p.pub.bot), all = people.length > 0 && !st.slept && people.every((p) => p.emote === "sleep");
    if (!all) { if (st.nightUntil) { delete st.nightUntil; this.dirty = true; } return; }
    if (!st.nightUntil) {
      const own = BEDS.findIndex((b) => Math.hypot(b.x - people[0].body.x, b.z - people[0].body.z) < 1), house = own < 6 ? 0 : 6;
      for (const p of this.players.values()) if (p.pub.bot) { const i = [0, 1, 2, 3, 4, 5].map((k) => house + k).find((k) => bedStands(k, this.players.size) && !this.inBed(k, p)); if (i !== undefined) this.lie(p, i); }
      st.nightUntil = this.now + HEALTH.night; this.fx("night"); this.dirty = true; return;
    }
    if (this.now < st.nightUntil) return;
    delete st.nightUntil; st.slept = true; st.offers = this.newOffers(); st.rerolls = 0; this.newErrands();
    for (const p of this.players.values()) { p.emote = ""; this.health(p, HEALTH.full); }
    this.fx("morning"); this.note("note.morning", {}, "good"); this.keepSoon(0.4); this.dirty = true;
  }

  // ───────────────────────── the boat ─────────────────────────
  protected onBoat(p: Player, on: boolean) {
    if (this.st.phase !== "harbour" || this.riding() || p.carriedBy.length) return;
    const b = HARBOUR.boat;
    if (on) { const i = (p.order - 1) % 6; this.put(p, i % 2 ? b.x1 - 0.65 : b.x0 + 0.65, 0.05, b.z0 + 0.95 + (i >> 1) * 1.3); }
    else this.put(p, (b.x0 + b.x1) / 2, 0, b.z0 - 1.6);
  }
  protected cast = false;
  /** Returns true when the crew has arrived on the ship. */
  protected updateBoat(): boolean {
    const st = this.st, aboard = [...this.players.values()].filter((p) => inBoat(p.body.x, p.body.z)).map((p) => p.id);
    if (aboard.join() !== st.levers.join()) { st.levers = aboard; this.dirty = true; }
    if (this.riding()) { if (!this.cast) { this.cast = true; this.fx("depart"); this.dirty = true; } return this.now >= st.departAt!; }
    const all = this.everybody(aboard);
    if (all && !st.departAt) { st.departAt = this.now + TIMING.cast + TIMING.ride; this.dirty = true; }
    else if (!all && st.departAt) { delete st.departAt; this.dirty = true; }
    return !!this.phaseUntil && this.now >= this.phaseUntil;
  }
}
