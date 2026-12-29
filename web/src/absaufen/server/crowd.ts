// The guests on board, as far as they concern the server: robbed of their hats, picked up, thrown, pushed over.
// Where an untouched guest stands is worked out from seed and clock (shared/guests.ts), so nothing is stored for them.
import { CROWD, GUEST_HAT } from "../shared/balance";
import { guestAt, guestsOf, type Guest, type Place } from "../shared/guests";
import type { Player, Prop } from "./base";
import { RoomShip } from "./ship";

export abstract class RoomCrowd extends RoomShip {
  /** since when a guest lies or stands where somebody put it */
  protected freeSince = new Map<string, number>();
  private mischief = new Map<string, { n: number; at: number }>();
  private thrownOut: { pid: string; at: number }[] = [];
  protected abstract take(p: Player, o: Prop): void;
  protected clearCrowd() { this.freeSince.clear(); this.mischief.clear(); this.thrownOut = []; this.st.robbed = []; for (const p of this.players.values()) delete p.pub.topper; }

  private guest(id: string): Guest | undefined {
    const hall = Number(/^g(\d)n\d+$/.exec(id)?.[1] ?? -1); if (hall < 0 || hall >= this.level.halls || !this.level.tables.length) return;
    return guestsOf(this.level, hall, this.st.seed).find((g) => g.id === id);
  }
  /** The first touch takes the hat, the next one the whole guest. */
  protected onGuest(p: Player, id: string) {
    const g = this.guest(id); if (!g || this.st.phase !== "round" || this.props.some((o) => o.id === id)) return;
    const at = guestAt(g, this.now); if (!this.near(p, at.x, at.y, at.z, 3)) return;
    if (g.staff) { this.grumble(p, g.id); return; }
    if (g.hat && !this.st.robbed.includes(id)) { this.st.robbed.push(id); p.pub.topper = g.hat; if (p.conn && !this.opts.tour) this.opts.send(p.conn, { t: "unlock", kind: "top", i: GUEST_HAT + g.hat, keep: true }); this.fx("hat_off", { pid: p.id, to: id, x: at.x, y: at.y + 1, z: at.z }); this.grumble(p, id); this.dirty = true; return; }
    if (p.carrying) return;
    this.take(p, this.loosen(g, at)); this.grumble(p, id);
  }
  private loosen(g: Guest, at: Place): Prop { const o = this.prop("guest", at.x, at.y + 0.3, at.z, g.id); this.props.push(o); this.freeSince.set(g.id, this.now); return o; }
  /** Somebody shoves: the nearest guest in front tumbles over. */
  protected pushGuest(p: Player, fx: number, fz: number, reach: number, force: number, from: { x: number; y: number; z: number } = p.body): boolean {
    if (this.st.phase !== "round" || !this.level.tables.length) return false;
    const hall = Math.floor((from.y + 1.6) / 14); let best: Guest | null = null, spot: Place | null = null, close = reach;
    if (hall < 0 || hall >= this.level.halls) return false;
    for (const g of guestsOf(this.level, hall, this.st.seed)) {
      if (this.props.some((o) => o.id === g.id)) continue;
      const at = guestAt(g, this.now), dx = at.x - from.x, dz = at.z - from.z, d = Math.hypot(dx, dz);
      if (d < close && Math.abs(at.y - from.y) < 1.3 && (dx * fx + dz * fz) / (d || 1) > 0.4) { close = d; best = g; spot = at; }
    }
    if (!best || !spot) return false;
    if (!best.staff) { const o = this.loosen(best, spot); o.vx = fx * force * 0.75; o.vz = fz * force * 0.75; o.vy = force > 7 ? 5 : 3; }
    this.fx("push", { x: spot.x, y: spot.y + 1, z: spot.z }); this.grumble(p, best.id); return true;
  }
  protected guestThrown(p: Player, o: Prop) { this.freeSince.set(o.id, this.now); this.grumble(p, o.id); }
  /** They complain, and whoever overdoes it is thrown out by the two crabs at the door. */
  private grumble(p: Player, id: string) {
    this.fx("guest_say", { pid: p.id, to: id, n: this.rng.int(CROWD.lines) });
    const m = this.mischief.get(p.id) ?? { n: 0, at: this.now }; if (this.now - m.at > CROWD.calmSeconds) m.n = 0;
    m.n++; m.at = this.now; this.mischief.set(p.id, m);
    if (m.n < CROWD.patience || this.thrownOut.some((x) => x.pid === p.id)) return;
    m.n = 0; this.thrownOut.push({ pid: p.id, at: this.now + CROWD.bouncerSeconds }); this.fx("bouncer", { pid: p.id }); this.note("note.bouncer", { name: p.pub.name }, "info");
  }
  protected updateCrowd() {
    for (const o of [...this.props]) {
      if (o.kind !== "guest") continue;
      if (o.held) { this.freeSince.set(o.id, this.now); continue; }
      if (this.now - (this.freeSince.get(o.id) ?? 0) > CROWD.walkOn && Math.hypot(o.vx, o.vz) < 0.6) { this.props.splice(this.props.indexOf(o), 1); this.freeSince.delete(o.id); }
    }
    for (const x of [...this.thrownOut]) if (this.now >= x.at) {
      this.thrownOut.splice(this.thrownOut.indexOf(x), 1); const p = this.players.get(x.pid); if (!p || this.st.phase !== "round" || p.pub.asleep) continue;
      const dx = -p.body.x, dz = 9 - p.body.z, d = Math.hypot(dx, dz) || 1, v = Math.min(8, 3 + d * 0.4); this.knock(p, (dx / d) * v, 6.5, (dz / d) * v, true); this.fx("bonk", { pid: p.id });
    }
  }
}
