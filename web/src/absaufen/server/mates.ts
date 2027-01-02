// Up to five shipmates for people who sail alone. They are figures like everybody else, but the server moves them: during a
// round they go from table to table and play by themselves; called with the "over here" key they come, stake, carry and fetch.
import { MIN_BET, PLAYER, type EmoteId, type GameId } from "../shared/balance";
import { COURTS } from "../shared/sport";
import { DUEL_AT } from "../shared/spice";
import { hallOf, inBoat } from "../shared/level";
import { leastOf } from "../shared/spots";
import { carriedAlong, newBody, stepBody, type Input } from "../shared/movement";
import { lookOf, type PlayerState } from "../shared/protocol";
import { DT, type Player } from "./base";
import type { Table } from "./games/types";

import { RoomExplore } from "./explore";

type Want = { k: "follow" } | { k: "bet"; table: string; /** went there by itself */ own?: boolean; done?: number } | { k: "fetch"; prop: string } | { k: "lift"; x: number; z: number; has?: boolean } | { k: "go"; x: number; y: number; z: number };
interface Mind { want: Want; until: number; /** where they were half a second ago */ x: number; z: number; look: number; stuck: number; side: number; sideUntil: number; jump: boolean; seq: number; moodAt: number; /** near the person the last time */ near: number; /** when it looks for a table by itself */ playAt: number }
/** Names and clothes; they are not translated, like the names of people. */
const CREW = [{ name: "Kalle", look: { color: 1, helmet: 4, back: 1, pattern: 2 } }, { name: "Jette", look: { color: 5, helmet: 5, back: 3, pattern: 4 } }, { name: "Fiete", look: { color: 2, helmet: 1, back: 2, pattern: 1 } }, { name: "Momo", look: { color: 6, helmet: 3, back: 4, pattern: 3 } }, { name: "Smilla", look: { color: 3, helmet: 6, back: 5, pattern: 5 } }];
export const MATES_MAX = CREW.length;
/** Games that run to the end by themselves: a mate never sits there and waits for a decision. */
const EASY: GameId[] = ["roulette", "crabs", "dice", "helm", "slots", "baccarat", "plinko", "keno", "cannon"];
/** Share of the bill they stake at most. */
export const MATE_STAKE = 0.02;

export abstract class RoomMates extends RoomExplore {
  private minds = new Map<string, Mind>();
  protected abstract blankPlayer(id: string, token: string, order: number, device?: string): Omit<Player, "pub" | "body">;
  /** Somebody asked for company, or wants to be alone. More than one real person: nobody needs them. */
  protected onMates(on: boolean, n = 2) {
    const many = Math.min(MATES_MAX, n), want = on && many > 0 && this.crew === 1 && !this.opts.tour;
    if ((want ? many : 0) === this.minds.size) return;
    if (this.minds.size) { for (const id of this.minds.keys()) { const p = this.players.get(id); if (p) { this.release(p); this.drop(p); this.players.delete(id); } } this.minds.clear(); this.dirty = true; }
    if (!want) return;
    const lead = this.lead(); if (!lead) return;
    CREW.slice(0, many).forEach((m, i) => {
      const id = `m${i + 1}`, pub: PlayerState = { id, name: m.name, host: false, ready: true, asleep: false, bot: true, items: [], voice: false, hat: true, ...lookOf(m.look), off: [], mild: false, pets: [], armed: [] };
      const p: Player = { ...this.blankPlayer(id, `mate${i}`, 90 + i), pub, body: newBody(this.st.phase === "lobby" ? this.level.spawn.x + this.gap() : lead.body.x + (i % 2 ? 0.9 : -0.9), lead.body.y, this.st.phase === "lobby" ? this.level.spawn.z : lead.body.z + 0.4 + (i >> 1) * 0.7) };
      this.players.set(id, p); this.minds.set(id, { want: { k: "follow" }, until: 0, x: p.body.x, z: p.body.z, look: 0, stuck: 0, side: i % 2 ? 1 : -1, sideUntil: 0, jump: false, seq: 0, moodAt: 0, near: this.now, playAt: this.now + 4 + i * 3 });
    });
    this.dirty = true;
  }
  private lead(): Player | undefined { return this.awakePlayers()[0]; }
  private show(p: Player, e: EmoteId, sec = 2.2) { if (p.ragdollUntil > this.now || p.carriedBy.length) return; p.emote = e; p.emoteUntil = this.now + sec; }

  /** The "over here" key: a table = stake there, a thing = bring it, elsewhere = come along. Without legs one is carried there. */
  protected call(from: Player, x: number, y: number, z: number) {
    if (!this.minds.size) return;
    const mates = [...this.minds.keys()].map((id) => this.players.get(id)!), t = this.st.phase === "round" ? this.level.tables.filter((q) => Math.abs(q.y - y) < 3 && Math.hypot(q.x - x, q.z - z) < 2).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] : undefined;
    const o = this.props.filter((q) => !q.held && q.kind !== "guest" && Math.hypot(q.x - x, q.y - y, q.z - z) < 0.9)[0], first = [...mates].sort((a, b) => this.dist(a, from) - this.dist(b, from))[0];
    const set = (m: Player, want: Want, sec: number) => { Object.assign(this.minds.get(m.id)!, { want, until: this.now + sec, stuck: 0, playAt: this.now + sec + 4 }); this.show(m, "thumbs", 1.1); };
    if (this.weak(from) && Math.hypot(from.body.x - x, from.body.z - z) > 2) return set(first, { k: "lift", x, z }, 25);
    if (o) return set(first, { k: "fetch", prop: o.id }, 20);
    if (t) { if (!EASY.includes(t.game)) { mates.forEach((m) => this.show(m, "shrug")); return this.tell(from, "note.mateNo", "info", { name: mates[0].pub.name }); } mates.forEach((m) => { if (Math.abs(m.body.y - t.y) > 2.2) Object.assign(m.body, newBody(from.body.x, from.body.y + 0.05, from.body.z)); set(m, { k: "bet", table: t.id }, 18); }); return; } // the other floor: no long way over the stairs
    mates.forEach((m, i) => set(m, { k: "go", x: x + (i % 2 ? 0.7 : -0.7), y, z: z + (i >> 1) * 0.7 }, 14));
  }
  /** Waving calls them back. */
  protected callBack() { for (const [id, m] of this.minds) { m.want = { k: "follow" }; const p = this.players.get(id)!; this.drop(p); this.show(p, "wave", 1.2); } }

  protected override fx(fx: string, extra?: Parameters<RoomExplore["fx"]>[1]) {
    super.fx(fx, extra);
    const mood: EmoteId | "" = !this.minds?.size ? "" : ["bigwin", "jackpot", "paid"].includes(fx) ? "cheer" : fx === "won" ? "clap" : fx === "bigloss" ? "facepalm" : fx === "tumble" && extra?.pid && !this.minds.has(extra.pid) ? "laugh" : "";
    if (mood) for (const [id, m] of this.minds) if (this.now > m.moodAt) { m.moodAt = this.now + 4; this.show(this.players.get(id)!, mood); }
  }

  protected updateMates() {
    if (!this.minds.size) return;
    if (this.crew !== 1) return this.onMates(false);
    const lead = this.lead();
    let i = 0;
    for (const [id, m] of this.minds) {
      const p = this.players.get(id)!, b = p.body, n = i++;
      p.lastMsgAt = this.now; p.lastInputAt = this.now;
      if (this.atSport(p)) { m.near = this.now; m.stuck = 0; m.want = { k: "follow" }; continue; } // plays along: the match moves them
      if (this.fighting(id)) { m.near = this.now; m.stuck = 0; p.emote = ""; continue; } // both claws on the table
      if (lead && this.fighting(lead.id)) { if (Math.hypot(b.x - DUEL_AT.x, b.z - DUEL_AT.z) < 2.1) this.put(p, DUEL_AT.x + 2.3 + n * 0.45, 0.06, DUEL_AT.z + 0.9 - n * 0.9); p.yaw = Math.PI / 2; m.near = this.now; continue; } // the others look on from a little way off
      if (p.pub.out || (this.st.nightUntil && p.emote === "sleep")) continue;
      if (this.st.phase === "lobby") { p.yaw = 0; continue; } // they stand in line and look into the picture
      if (p.carriedBy.length) { if (this.now - p.carriedSince > 3.2) { this.release(p); b.vy = 3; } continue; }
      const input: Input = { seq: ++m.seq, mx: 0, mz: 0, yaw: p.yaw, run: false, jump: false, crouch: false };
      if (lead) this.stroll(m, lead, n);
      const goal = lead && p.ragdollUntil <= this.now ? this.goal(p, m, lead, n) : null;
      if (goal) {
        const dx = goal.x - b.x, dz = goal.z - b.z, d = Math.hypot(dx, dz);
        if (d > goal.r) {
          let yaw = Math.atan2(-dx, -dz); if (this.now < m.sideUntil) yaw += m.side * 1.25;
          let turn = yaw - p.yaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); p.yaw += Math.max(-0.35, Math.min(0.35, turn));
          input.mz = Math.min(1, 0.45 + d * 0.3); input.run = d > 4; input.jump = m.jump; p.emote = ""; m.jump = false;
          if (this.now > m.look) {
            const moved = Math.hypot(b.x - m.x, b.z - m.z); m.look = this.now + 0.5; m.x = b.x; m.z = b.z;
            if (moved < 0.35) { m.stuck++; m.jump = m.stuck % 2 === 1; m.side = m.stuck % 4 < 2 ? 1 : -1; m.sideUntil = this.now + 0.55; } else m.stuck = Math.max(0, m.stuck - 1);
          }
        } else { m.stuck = 0; const look = goal.look ?? lead!.body, turn = Math.atan2(-(look.x - b.x), -(look.z - b.z)) - p.yaw, t = Math.atan2(Math.sin(turn), Math.cos(turn)); if (Math.abs(t) > 0.25) p.yaw += Math.max(-0.12, Math.min(0.12, t)); this.arrive(p, m, lead!); }
      }
      input.yaw = p.yaw; p.input = input;
      stepBody(this.level, b, input, this.mods(p), DT);
      if (!lead || m.want.k !== "follow" || (Math.hypot(b.x - lead.body.x, b.z - lead.body.z) < 5.5 && Math.abs(b.y - lead.body.y) < 2.2)) m.near = this.now;
      // stairs, lifts and walls: whoever cannot follow turns up beside the person, as shipmates do
      if (lead && !lead.carriedBy.length && !this.atSport(lead) && !(this.st.phase === "harbour" && carriedAlong(this.level, lead.body) && !inBoat(lead.body.x, lead.body.z)) && (m.stuck > 6 || this.now - m.near > 5 || hallOf(b.y) !== hallOf(lead.body.y) || (m.want.k === "follow" && Math.hypot(b.x - lead.body.x, b.z - lead.body.z) > 24) || (this.riding() && !inBoat(b.x, b.z)))) {
        m.stuck = 0; m.near = this.now; if (m.want.k !== "follow") this.drop(p); m.want = { k: "follow" }; Object.assign(b, newBody(lead.body.x, lead.body.y + 0.05, lead.body.z));
      }
    }
  }
  /** Nothing to do in a round: off to a table nobody needs help at, never the one the person plays at. */
  private anchor = { x: 0, z: 0 };
  private stroll(m: Mind, lead: Player, n: number) {
    // as long as the person is on the way they come along; once that person has settled somewhere they look for a table
    if (Math.hypot(lead.body.x - this.anchor.x, lead.body.z - this.anchor.z) > 5) { this.anchor = { x: lead.body.x, z: lead.body.z }; let i = 0; for (const q of this.minds.values()) { q.playAt = this.now + 9.5 + 2 * i++; if (q.want.k === "bet" && q.want.own) q.want = { k: "follow" }; } }
    if (m.want.k !== "follow" || this.now < m.playAt || this.st.phase !== "round" || this.weak(lead) || this.st.timeLeft < 25) return;
    m.playAt = this.now + 6 + this.rng.int(8);
    if (this.ledger.money < this.stake() * 12) return; // the till is nearly empty: they leave the rest to you
    const hall = hallOf(lead.body.y), taken = new Set([...this.minds.values()].map((q) => (q.want.k === "bet" ? q.want.table : "")));
    const list = this.level.tables.filter((t) => EASY.includes(t.game) && hallOf(t.y) === hall && !this.dry(t) && !taken.has(t.id) && Math.hypot(t.x - lead.body.x, t.z - lead.body.z) > 3.2);
    const t = list[(this.rng.int(list.length || 1) + n) % (list.length || 1)]; if (t) { m.want = { k: "bet", table: t.id, own: true }; m.until = this.now + 40; m.stuck = 0; }
  }
  private stake(t?: Table) { return Math.max(t ? leastOf(this.limitOf(t), t.s.vip, t.s.hall) : MIN_BET, Math.round((this.st.bill * MATE_STAKE) / 10) * 10); }
  private goal(p: Player, m: Mind, lead: Player, n: number): { x: number; z: number; r: number; look?: { x: number; z: number } } | null {
    const w = m.want, back = () => { m.want = { k: "follow" }; return null; };
    if (this.st.phase === "harbour" && carriedAlong(this.level, lead.body) && !inBoat(lead.body.x, lead.body.z)) return lead.body.z > 20.2 ? { x: 2 + n * 1.3, z: 18.6, r: 0.5, look: lead.body } : { x: p.body.x, z: p.body.z, r: 0.5, look: lead.body }; // they wait at the quay and watch the course
    if (this.atSport(lead)) { const c = COURTS[this.matchOf(lead.id)!.sport].board; return { x: c.x + [-1.3, 1.3, -2.3, 2.3, 0][n], z: c.z + 1.6, r: 0.4, look: { x: c.x, z: c.z - 6 } }; } // they watch from the board, never on the court
    if (w.k !== "follow" && this.now > m.until) { this.drop(p); return back(); }
    if (w.k === "bet") { const t = this.level.tables.find((x) => x.id === w.table), s = this.find(w.table); if (!t || !s || this.st.phase !== "round") return back(); const a = t.rot, side = [-1.7, 1.7, -1, 1, -2.4][n]; return { x: t.x + Math.sin(a) * 1.8 + Math.cos(a) * side, z: t.z + Math.cos(a) * 1.8 - Math.sin(a) * side, r: 0.6, look: t }; }
    if (w.k === "fetch") { const o = this.props.find((x) => x.id === w.prop); if (!o || (o.held && o.held !== p.id)) return back(); return o.held ? { x: lead.body.x, z: lead.body.z, r: 1.5 } : { x: o.x, z: o.z, r: 1.1 }; }
    if (w.k === "lift") return w.has ? { x: w.x, z: w.z, r: 0.8 } : { x: lead.body.x, z: lead.body.z, r: 1.2 };
    if (w.k === "go") return { x: w.x, z: w.z, r: 0.4, look: lead.body };
    const a = lead.yaw + [-2.4, 2.4, Math.PI, -1.9, 1.9][n], far = n < 2 ? 1.7 : 2.5, d = Math.hypot(p.body.x - lead.body.x, p.body.z - lead.body.z);
    return { x: lead.body.x - Math.sin(a) * far, z: lead.body.z - Math.cos(a) * far, r: d < far + 1.7 ? 1.5 : 0.7 }; // half behind, never in the picture
  }
  private arrive(p: Player, m: Mind, lead: Player) {
    const w = m.want;
    if (w.k === "bet") {
      const t = this.find(w.table)!;
      if (w.done) { if (this.now > w.done && t.s.state !== "running") { m.want = { k: "follow" }; m.playAt = this.now + 2 + this.rng.int(5); } return; } // stays and watches how it ends
      if (t.s.state !== "idle" && t.s.state !== "betting") return; // wait until the wheel stands still
      const wish = this.stake(t); let ok = false;
      for (let k = 0; k < 14 && !ok; k++) ok = this.onBet(p, w.table, wish, false, this.rng.int(t.s.game === "roulette" ? 6 : 4), t.s.game === "keno" ? this.shells() : undefined);
      if (ok && t.s.state === "betting") t.s.until = Math.min(t.s.until, this.now + 3.5);
      if (ok) this.show(p, "point", 1.4); if (ok && w.own) w.done = this.now + 5; else m.want = { k: "follow" };
    } else if (w.k === "fetch") {
      const o = this.props.find((x) => x.id === w.prop); if (!o) return;
      if (!o.held) { if (!p.carrying) { this.take(p, o); m.until = this.now + 20; } return; }
      if (o.item) this.passItem(p, lead, o); if (p.carrying) { this.drop(p); this.show(p, "bow", 1.2); } m.want = { k: "follow" };
    } else if (w.k === "lift") {
      if (!w.has) { if (!lead.carriedBy.length) { lead.carriedSince = this.now; lead.wriggles = 0; lead.carriedBy.push(p.id); lead.pub.carriedBy = lead.carriedBy; this.fx("pickup", { pid: p.id }); this.dirty = true; } w.has = true; m.until = this.now + 25; }
      else { this.release(lead); lead.safeUntil = this.now + PLAYER.safe; m.want = { k: "follow" }; }
    } else if (w.k === "go") { const z = m.until - 4; if (this.now > z) m.want = { k: "follow" }; }
  }
  private shells() { const out: number[] = []; while (out.length < 5) { const x = 1 + this.rng.int(20); if (!out.includes(x)) out.push(x); } return out; }
}
