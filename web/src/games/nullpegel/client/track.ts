// What the match says about the own player: who got me, medals, last one standing, daily tasks.
import { WEAPONS } from "../sim/data";
import type { WeaponId } from "../sim/data";
import type { Ev, Game, Player } from "../sim/game";
import { count } from "./tasks";
import type { Metric } from "./tasks";

export interface Recap { t: number; name: string; side: 0 | 1 | -1; w: string; head: boolean; dist: number; hp: number; got: number; gotN: number; gave: number; gaveN: number }
export interface Medal { t: number; de: string; en: string; xp: number }
const SOLO: [string, string][] = [["", ""], ["", ""], ["Doppeltreffer", "Double"], ["Dreifachtreffer", "Triple"], ["Vierfachtreffer", "Quadruple"], ["Alle fünf!", "All five!"]];
export class Track {
  recap: Recap | null = null; medals: Medal[] = []; alone = 0;
  private got = new Map<number, [number, number]>(); private gave = new Map<number, [number, number]>(); private chain = 0; private chainT = -9; private wasAlone = false;
  /** `pay` books XP, `tell` shows a line across the screen. */
  constructor(private pay: (xp: number) => void, private tell: (de: string, en: string) => void) {}
  private medal(t: number, de: string, en: string, xp: number) { this.medals.push({ t, de, en, xp }); if (this.medals.length > 4) this.medals.shift(); this.pay(xp); }
  private task(t: number, id: Metric) { for (const x of count(id)) this.medal(t, `${x.week ? "Wochenauftrag" : "Aufgabe"} erledigt: ${x.de}`, `${x.week ? "Weekly task" : "Task"} done: ${x.en}`, x.xp); }
  on(e: Ev, g: Game, me: Player) {
    const now = g.time;
    if (e.t === "spawn" && e.id === me.id) { this.got.clear(); this.gave.clear(); this.recap = null; if (!g.arena) { this.chain = 0; this.wasAlone = false; this.alone = 0; } return; }
    if (e.t === "hit") {
      const add = (m: Map<number, [number, number]>, id: number) => { const o = m.get(id) ?? [0, 0]; m.set(id, [o[0] + e.dmg, o[1] + 1]); };
      if (e.victim === me.id && e.attacker !== me.id) add(this.got, e.attacker); if (e.attacker === me.id && e.victim !== me.id) add(this.gave, e.victim); return;
    }
    if (e.t === "plant" && e.id === me.id) this.task(now, "plant"); if (e.t === "defused" && e.id === me.id) this.task(now, "defuse");
    if (e.t === "round") { if (e.winner === me.squad) { this.task(now, "round"); if (this.wasAlone && me.alive) this.medal(now, this.alone > 1 ? `Allein gegen ${this.alone} gewonnen` : "Letztes Duell gewonnen", this.alone > 1 ? `Won alone against ${this.alone}` : "Won the last duel", 20 + this.alone * 15); } this.wasAlone = false; return; }
    if (e.t === "matchEnd") { if (g.won(me)) this.task(now, "win"); return; }
    if (e.t !== "kill") return;
    const k = g.byId(e.killer), v = g.byId(e.victim); if (!v) return;
    if (v === me) {
      const o = this.got.get(e.killer) ?? [0, 0], x = this.gave.get(e.killer) ?? [0, 0]; if (g.arena) this.chain = 0;
      this.recap = { t: now, name: k && k !== me ? k.name : "", side: k ? g.side(k) : -1, w: e.w, head: e.head, dist: k ? Math.hypot(k.x - me.x, k.z - me.z) : 0, hp: k && k.alive ? Math.max(0, Math.round(k.hp)) : 0, got: Math.round(o[0]), gotN: o[1], gave: Math.round(x[0]), gaveN: x[1] };
    } else if (k === me && g.enemies(me, v) && !v.dummy) {
      const kind = e.w in WEAPONS ? WEAPONS[e.w as WeaponId].kind : null, far = Math.hypot(v.x - me.x, v.z - me.z);
      this.chain = g.arena && now - this.chainT > 6 ? 1 : this.chain + 1; this.chainT = now; this.task(now, "kill"); if (e.head) this.task(now, "head"); if (kind === "pistol") this.task(now, "pistol"); if (kind === "knife") this.task(now, "knife"); if (!kind) this.task(now, "nade"); if (far > 30) this.task(now, "far"); if (this.chain === 2) this.task(now, "multi");
      const s = SOLO[Math.min(5, this.chain)]; if (this.chain >= 2) this.medal(now, s[0], s[1], this.chain * 5);
      if (kind === "knife") this.medal(now, "Messertreffer", "Knife hit", 15); else if (e.wall) this.medal(now, "Durch die Wand", "Through the wall", 10); else if (e.head && far > 30) this.medal(now, `Kopftreffer aus ${Math.round(far)} m`, `Headshot from ${Math.round(far)} m`, 10);
    } else if (e.assist === me.id) this.task(now, "assist");
    if (!g.arena && me.alive && !this.wasAlone && (g.phase === "live" || g.phase === "planted") && !g.players.some((p) => p !== me && p.alive && p.squad === me.squad)) {
      const n = g.players.filter((p) => p.alive && p.squad !== me.squad).length; if (n) { this.wasAlone = true; this.alone = n; this.tell(n > 1 ? `Du allein gegen ${n}` : "Nur noch ihr zwei", n > 1 ? `You alone against ${n}` : "One against one"); }
    }
  }
}
