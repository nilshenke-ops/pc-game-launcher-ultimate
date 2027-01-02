// What the things from the shop do. Every effect is decided here, never on a device.
import { plainBill, BIG_ITEMS, crewOf, harpoonPay, ITEMS, JOB_TIME, KEEP_ITEMS, partBill, PART_IDS, SONG, type ItemId, type PartId } from "../shared/balance";
import type { Player } from "./base";
import { RoomDeck } from "./deck";

export abstract class RoomItems extends RoomDeck {
  protected freePart(p: Player): PartId | undefined { return (["mouth", "eye", "legs"] as PartId[]).find((x) => !p.pub.off.includes(x)); }

  /** slot 0/1 = pockets, 2 = what is in the hands */
  protected onUse(p: Player, slot: number, yaw: number, table?: string) {
    const st = this.st, held = this.heldItem(p), item = slot === 2 ? held?.item : p.pub.items[slot];
    if (!item || p.ragdollUntil > this.now) return;
    const here = st.phase === "round" || st.phase === "briefing" || (st.phase === "payday" && item === "harpoon") || ((st.phase === "harbour" || st.phase === "lobby") && ["paddle", "crate", "jelly", "rat"].includes(item));
    if (!here) return this.tell(p, "err.notNow");
    const amp = this.amp, name = p.pub.name; this.usedOn = {};
    switch (item) {
      case "grate": {
        const back = Math.min(p.lastLoss, Math.floor(st.bill * ITEMS.grateMaxRatio * amp));
        if (back <= 0) return this.tell(p, "err.noLoss");
        this.book(p.id, "grate", back); p.lastLoss = 0;
        this.note("note.grate", { name, amount: back }, "good");
        break;
      }
      case "pump":
        if (st.pumpUsed || st.phase !== "round") return this.tell(p, "err.oncePerRound");
        st.pumpUsed = true; { const s = Math.round(ITEMS.pumpSeconds * amp); st.timeLeft += s; this.tideTo += s; }
        break;
      case "police": if (p.police) return this.tell(p, "err.active"); p.police = true; p.usedAt.police = this.now; break;
      case "hook": if (p.hook) return this.tell(p, "err.active"); p.hook = true; p.usedAt.hook = this.now; break;
      case "lock": st.lockUntil = this.now + ITEMS.lockSeconds * amp; break;
      case "whistle": this.broadcast({ t: "fx", fx: "ping", x: p.body.x, y: p.body.y + 2, z: p.body.z, pid: p.id }); break;
      case "megaphone": p.megaUntil = this.now + ITEMS.megaphoneSeconds * amp; break;
      case "glove": {
        const q = this.aimTarget(p, yaw, ITEMS.gloveRange * amp);
        if (q) { this.usedOn.to = q.id; const dx = p.body.x - q.body.x, dz = p.body.z - q.body.z, d = Math.hypot(dx, dz) || 1; this.knock(q, (dx / d) * 11, 4, (dz / d) * 11, false); }
        else {
          const o = this.props.find((x) => !x.held && Math.hypot(x.x - p.body.x, x.z - p.body.z) < ITEMS.gloveRange * amp && Math.abs(x.y - p.body.y) < 2);
          if (!o || p.carrying) return this.tell(p, "err.noTarget");
          this.take(p, o);
        }
        break;
      }
      case "boots": p.bootsUntil = this.now + ITEMS.bootsSeconds * amp; break;
      case "bell": {
        const spot = this.level.tables.filter((t) => !this.dry(t) && this.near(p, t.x, t.y, t.z, 6)).sort((a, b) => Math.hypot(a.x - p.body.x, a.z - p.body.z) - Math.hypot(b.x - p.body.x, b.z - p.body.z))[0];
        if (!spot) return this.tell(p, "err.noTable");
        this.usedOn.table = spot.id; this.bellUntil.set(spot.id, this.now + ITEMS.bellSeconds * amp);
        break;
      }
      case "bubble": {
        const q = this.aimTarget(p, yaw, 8);
        if (!q) return this.tell(p, "err.noTarget");
        this.usedOn.to = q.id; q.floatUntil = this.now + ITEMS.bubbleSeconds * amp; this.fx("bubble", { pid: q.id });
        break;
      }
      case "hat": this.note("note.announce", { name }, "info"); this.fx("salute"); break;
      case "tooth": {
        const w = p.lastWin;
        if (w <= 0) return this.tell(p, "err.noWin");
        p.lastWin = 0;
        if (this.rng.float() < ITEMS.toothChance) { const more = Math.floor(w * 2 * amp); this.book(p.id, "tooth", more); this.note("note.toothWon", { name, amount: more }, "good"); this.fx("jackpot", { pid: p.id }); }
        else { const lost = Math.min(w, this.ledger.money); this.book(p.id, "tooth", -lost); this.note("note.toothLost", { name, amount: lost }, "bad"); this.fx("lose", { pid: p.id }); }
        break;
      }
      case "oyster": if (p.free) return this.tell(p, "err.active"); p.free = true; break;
      case "crate": this.openCrate(p); return; // replaces itself by its content
      case "eel": {
        const spot = this.level.tables.find((t) => (table ? t.id === table : true) && this.near(p, t.x, t.y, t.z, 3.6)), t = spot && this.tables.find((x) => x.s.id === spot.id);
        if (!t || st.rules.noLimit) return this.tell(p, st.rules.noLimit ? "err.noLimitRule" : "err.noTable");
        if (t.s.boosts >= ITEMS.eelMax) return this.tell(p, "err.eelMax");
        this.usedOn.table = t.s.id; t.s.boosts++; t.s.limit = this.limitOf(t); this.fx("zap", { pid: p.id, table: t.s.id });
        break;
      }
      case "fizz": if (p.pub.off.includes("mouth")) return this.tell(p, "err.noMouth"); if (p.fizzUntil > this.now) return this.tell(p, "err.active"); p.fizzUntil = this.now + ITEMS.fizzSeconds * amp; p.usedAt.fizz = this.now; this.fx("fizz", { pid: p.id }); break;
      case "harpoon": {
        if (st.phase !== "round" && st.phase !== "payday") return this.tell(p, "err.notNow");
        if (this.ledger.money >= st.bill) return this.tell(p, "err.billPaid");
        const q = this.aimTarget(p, yaw, 6) ?? p, part = this.freePart(q);
        if (!part) return this.tell(p, "err.noPart");
        if (st.ask) return this.tell(p, "err.active");
        st.ask = { to: q.id, from: p.id, part, until: this.now + 12 }; this.dirty = true; this.fx("ask", { pid: q.id });
        return; // used up only after the answer
      }
      case "camera": if (p.cameraUntil > this.now) return this.tell(p, "err.active"); p.cameraUntil = this.now + ITEMS.cameraSeconds * amp; p.usedAt.camera = this.now; this.fx("camera", { pid: p.id }); break;
      case "mic": case "figure": {
        if (st.auras.some((a) => a.pid === p.id && a.kind === item)) return this.tell(p, "err.active");
        st.auras.push({ pid: p.id, kind: item, until: this.now + (item === "mic" ? ITEMS.micSeconds : ITEMS.figureSeconds) * amp, ...(item === "figure" ? { at: { x: p.body.x, y: p.body.y, z: p.body.z } } : {}) });
        if (item === "mic") p.singHit = this.now;
        this.fx(item === "mic" ? "song" : "figure", { pid: p.id });
        break;
      }
      case "hourglass": if (!this.rewind(p)) return; break;
      case "paddle": this.swing(p, yaw, ITEMS.paddlePush); break;
      case "jelly": case "rat": if (p.pub.pets.includes(item)) return this.tell(p, "err.active"); p.pub.pets.push(item); p.ratAt = this.now + ITEMS.ratSeconds; break;
    }
    if (KEEP_ITEMS.includes(item)) { this.showUse(p, item); return; }
    this.consume(p, slot, item);
  }

  /** On whom or on which table the last item was used: only for the picture. */
  private usedOn: { to?: string; table?: string } = {};
  private showUse(p: Player, item: ItemId) { this.fx(`use_${item}`, { pid: p.id, n: this.amp, ...this.usedOn }); this.usedOn = {}; }
  private consume(p: Player, slot: number, item: ItemId) {
    if (slot === 2) { const o = this.heldItem(p); if (o?.item === item) { this.props.splice(this.props.indexOf(o), 1); p.carrying = ""; } }
    else p.pub.items.splice(slot, 1);
    if (this.st.phase === "round" || this.st.phase === "briefing") { this.itemsUsed += 1; this.spyItem(p); this.task("items", this.itemsUsed, true); }
    this.note("note.used", { name: p.pub.name, item }, "info");
    this.showUse(p, item);
    this.dirty = true;
  }

  private openCrate(p: Player) {
    const o = this.heldItem(p);
    if (o?.item !== "crate") return;
    const item = this.fromCrate();
    this.props.splice(this.props.indexOf(o), 1); p.carrying = "";
    this.take(p, this.itemProp(item, p.body.x, p.body.y + 1, p.body.z));
    this.note("note.crate", { name: p.pub.name, item }, "good"); this.fx("crate_open", { pid: p.id });
  }

  // ───────────────────────── the hourglass ─────────────────────────
  protected remember() {
    const last = this.history.at(-1);
    if (last && this.elapsed - last.at < 1) return;
    this.history.push({ at: this.elapsed, money: this.ledger.exact + BigInt(this.openStakes()), timeLeft: this.st.timeLeft, used: this.tables.filter((t) => t.s.used).map((t) => t.s.id), boosts: Object.fromEntries(this.tables.map((t) => [t.s.id, t.s.boosts])), chips: [] });
    if (this.history.length > 200) this.history.shift();
  }
  private rewind(p: Player): boolean {
    const st = this.st;
    if (st.rewound || st.phase !== "round") { this.tell(p, "err.oncePerRound"); return false; }
    const target = this.elapsed - ITEMS.hourglassSeconds, s = this.history.reduce((a, b) => (Math.abs(b.at - target) < Math.abs(a.at - target) ? b : a), this.history[0]);
    if (!s) return false;
    // money that lies on the tables goes with them; the till then gets exactly the old amount
    const now = this.ledger.exact;
    this.clearTables();
    if (s.money !== now) this.book("", "rewind", s.money - now);
    st.timeLeft = Math.max(st.timeLeft, s.timeLeft); this.tideTo = Math.max(this.tideTo, s.timeLeft);
    for (const t of this.tables) { t.s.used = s.used.includes(t.s.id); t.s.boosts = s.boosts[t.s.id] ?? 0; t.s.limit = this.limitOf(t); }
    // nothing from the lost minute can be used a second time
    for (const q of this.players.values()) { q.lastLoss = q.lastWin = 0; }
    st.rewound = true; this.history = []; st.levers = []; this.closed = false;
    this.fx("rewind"); this.note("note.rewind", { name: p.pub.name, amount: Number(s.money) }, "info");
    return true;
  }

  // ───────────────────────── harpoon ─────────────────────────
  protected onConsent(p: Player, yes: boolean) {
    const st = this.st, a = st.ask;
    if (!a || a.to !== p.id) return;
    delete st.ask; this.dirty = true;
    const from = this.players.get(a.from);
    if (!yes || !from || p.pub.off.includes(a.part)) { this.note("note.askNo", { name: p.pub.name }, "info"); return; }
    const slot = this.heldItem(from)?.item === "harpoon" ? 2 : from.pub.items.indexOf("harpoon");
    if (slot < 0 || (st.phase !== "round" && st.phase !== "payday")) return;
    const pay = harpoonPay({ ...st, money: this.ledger.money });
    if (pay <= 0) return this.tell(from, "err.billPaid");
    this.takePart(p, a.part);
    this.book(p.id, "harpoon", pay);
    this.note("note.harpoon", { name: p.pub.name, amount: pay }, "good");
    this.usedOn = { to: p.id }; this.consume(from, slot, "harpoon");
  }
  protected takePart(p: Player, part: PartId) {
    p.pub.off.push(part);
    if (part === "legs") this.drop(p);
    if (crewOf([...this.players.values()].map((x) => x.pub)).every((x) => x.off.length === 3)) this.feat("pawnCrew");
    this.fx("part_off", { pid: p.id, n: PART_IDS.indexOf(part) }); this.dirty = true;
  }
  /** On payday a missing sum can be covered with parts of the suit. */
  protected pawnForBill(p: Player, part: PartId) {
    const st = this.st, missing = st.bill - this.ledger.money;
    if (missing <= 0) return this.tell(p, "err.billPaid");
    this.takePart(p, part);
    const pay = Math.min(missing, Math.round(plainBill(st.bill, st.rules) * partBill(part, st.players.length)));
    this.book(p.id, "pawn", pay); this.note("note.pawnBill", { name: p.pub.name, amount: pay }, "good");
  }

  // ───────────────────────── pockets, songs, pets ─────────────────────────
  protected onStow(p: Player) {
    const o = this.heldItem(p);
    if (!o?.item) return;
    if (BIG_ITEMS.includes(o.item)) return this.tell(p, "err.tooBig");
    if (p.pub.items.length >= ITEMS.slots) return this.tell(p, "err.pocketsFull");
    p.pub.items.push(o.item); this.props.splice(this.props.indexOf(o), 1); p.carrying = ""; this.fx("pickup", { pid: p.id });
  }
  protected onHand(p: Player, slot: number) {
    const item = p.pub.items[slot];
    if (!item || p.carrying) return;
    p.pub.items.splice(slot, 1);
    this.take(p, this.itemProp(item, p.body.x, p.body.y + 1, p.body.z));
  }
  /** One key in time with the beat. The screen plays and shows the same beat. */
  protected onSing(p: Player, at = this.now) {
    const a = this.st.auras.find((x) => x.pid === p.id && x.kind === "mic");
    if (!a) return;
    const beat = SONG.beat, when = Math.max(this.now - JOB_TIME.grace, Math.min(this.now + 0.05, at)), off = (a.until - when) % beat, miss = Math.min(off, beat - off);
    if (miss < SONG.miss) { p.singHit = this.now; this.fx("sing", { pid: p.id, n: 1 }); } else this.fx("sing", { pid: p.id, n: 0 });
  }
  protected updateItems() {
    const st = this.st, n = st.auras.length;
    if (n) { st.auras = st.auras.filter((a) => a.until > this.now && this.players.has(a.pid)); if (st.auras.length !== n) this.dirty = true; }
    if (st.ask && (st.ask.until < this.now || !this.players.has(st.ask.to))) { delete st.ask; this.dirty = true; }
    if (st.phase !== "round") return;
    for (const p of this.players.values()) if (p.pub.pets.includes("rat") && p.conn && !p.idle && this.now >= p.ratAt) {
      p.ratAt = this.now + ITEMS.ratSeconds;
      const pay = Math.max(2, Math.round(st.bill * ITEMS.ratShare));
      this.book(p.id, "rat", pay); this.fx("coin", { pid: p.id }); this.note("note.rat", { name: p.pub.name, amount: pay }, "good");
    }
  }
  protected syncArmed() {
    for (const p of this.players.values()) {
      const a: string[] = [];
      if (p.police) a.push("police"); if (p.hook) a.push("hook"); if (p.free) a.push("oyster"); if (p.fizzUntil > this.now) a.push("fizz"); if (p.cameraUntil > this.now) a.push("camera");
      if (p.bootsUntil > this.now) a.push("boots"); if (p.lastWin > 0) a.push("win"); if (p.lastLoss > 0) a.push("loss");
      p.pub.armed = a;
    }
  }
}
