// The floating harbour: orders, shop, wardrobe, pawn press, boat.
import { CLOTHES, CREW_ITEMS, ERRAND, ITEM_IDS, ITEMS, MARKS, PARTS, PRICES, REDEEM_EXTRA, TIMING, UPGRADE_IDS, isUpgrade, sectionOf, type ClothKind, type OfferId, type PartId } from "../shared/balance";
import { ERRAND_IDS, ERRANDS, PARCEL, type Errand, type ErrandId } from "../shared/errands";
import { buildLevel } from "../shared/halls";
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

  // ───────────────────────── the harbour job ─────────────────────────
  protected errandsSeen: string[] = [];
  /** A fresh choice every day, none of it from the day before. */
  protected newErrands() {
    const pool = ERRAND_IDS.filter((id) => !this.errandsSeen.includes(id)), options: ErrandId[] = [];
    while (options.length < ERRAND.options && pool.length) options.push(pool.splice(this.rng.int(pool.length), 1)[0]);
    this.errandsSeen = options;
    this.st.errand = { options, state: "open", until: 0, step: 0, reward: MARKS.quest[sectionOf(this.st.round)][0] };
  }
  protected onErrand(p: Player, id: string) {
    const e = this.st.errand, pick = e?.options.find((o) => o === id);
    if (this.st.phase !== "harbour" || !e || e.state !== "open" || !pick || this.riding()) return;
    e.id = pick; e.state = "run"; e.until = this.now + ERRAND.seconds; e.step = 0;
    const x: Errand = ERRANDS[pick];
    if (x.kind === "carry") this.props.push(this.prop("crate", x.from.x, 0.5, x.from.z, PARCEL));
    this.fx("stamp", { pid: p.id }); this.keepSoon(0.4); this.dirty = true;
  }
  private endErrand(won: boolean) {
    const e = this.st.errand!;
    e.state = won ? "done" : "failed";
    const parcel = this.props.find((o) => o.id === PARCEL);
    if (parcel) { if (parcel.held) { const p = this.players.get(parcel.held); if (p) p.carrying = ""; } this.props.splice(this.props.indexOf(parcel), 1); this.fullAt = 0; }
    if (won) { this.st.marks += e.reward; this.fx("buy"); }
    this.keepSoon(0.4); this.dirty = true;
  }
  /** Somebody laid hands on a thing in a house: in a tour the wrong one spoils the only try. */
  protected errandTouch(n: number) {
    const e = this.st.errand, x: Errand | undefined = e?.id ? ERRANDS[e.id] : undefined;
    if (!e || e.state !== "run" || x?.kind !== "tour") return;
    if (x.order[e.step] !== n) return this.endErrand(false);
    e.step++; this.dirty = true;
    if (e.step >= x.order.length) this.endErrand(true);
  }
  protected updateErrand() {
    const e = this.st.errand;
    if (e?.state !== "run" || !e.id) return;
    const x: Errand = ERRANDS[e.id];
    if (x.kind === "carry") { const o = this.props.find((q) => q.id === PARCEL); if (o && Math.hypot(o.x - x.to.x, o.z - x.to.z) <= ERRAND.reach && o.y < 2.6) return this.endErrand(true); }
    if (this.now >= e.until) this.endErrand(false);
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
