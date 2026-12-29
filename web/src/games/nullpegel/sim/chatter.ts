// What bots say over the radio besides their reports: short, seldom, and only what the speaker can know. No dice are thrown here, so a match runs the same with or without it.
import type { Game, Player } from "./game";

/** Short calls for people, in the order of the number keys. */
export const CALLS: [string, string][] = [["Danke!", "Thanks!"], ["Ja.", "Yes."], ["Nein.", "No."], ["Brauche Hilfe!", "Need backup!"], ["Schnell vor!", "Go, go!"], ["Langsam und leise.", "Slow and quiet."], ["Tut mir leid.", "Sorry."], ["Starke Runde!", "Great round!"]];
export const SAY = {
  reload: ["Ich lade nach!", "Reloading!"], blind: ["Ich sehe nichts!", "I'm blind!"], hurt: ["Bin schwer verletzt!", "I'm badly hurt!"], alone: ["Nur noch ich.", "Just me left."], one: ["Nur noch einer!", "One left!"], two: ["Noch zwei.", "Two left."],
  pistol: ["Erste Runde, bleibt zusammen.", "First round, stay together."], eco: ["Wir sparen diese Runde.", "We save this round."], full: ["Volle Ausrüstung, los!", "Full kit, let's go!"], point: ["Diese Runde noch, dann haben wir es!", "One more round and we have it!"], last: ["Wir müssen diese Runde holen!", "We have to take this round!"],
  goA: ["Wir gehen nach A.", "We're going A."], goB: ["Wir gehen nach B.", "We're going B."], fastA: ["Schnell nach A!", "Fast to A!"], fastB: ["Schnell nach B!", "Fast to B!"], split: ["Wir teilen uns auf.", "We split up."],
  planting: ["Ich bringe an, deckt mich!", "Planting, cover me!"], guard: ["Jetzt halten!", "Hold it now!"], clock: ["Die Zeit läuft ab!", "Time is running out!"], late: ["Zu spät, weg hier!", "Too late, get out!"], noKit: ["Ich habe kein Werkzeug.", "I have no tool kit."],
  sniper: ["Vorsicht, Scharfschütze!", "Careful, sniper!"], carrier: ["Ich sehe den Resonator!", "I see the resonator!"], down: ["Einer weniger.", "One less."], good: ["Gute Runde!", "Good round!"], bad: ["Kopf hoch, nächste Runde.", "Heads up, next round."], quiet: ["Hier ist alles ruhig.", "All quiet here."],
} as const satisfies Record<string, readonly [string, string]>;
type Key = keyof typeof SAY;
const GAP = 3.5, /** the same sentence again, per team */ SAME = 25;

interface Eyes { alive: boolean; hp: number; reloading: boolean; blind: number; planting: number; kills: number }
export class Chatter {
  private was = new Map<number, Eyes>(); private next: [number, number] = [0, 0]; private told = new Map<string, number>(); private once = new Set<string>(); private round = -1; private phase = "";
  constructor(private g: Game) {}
  private say(p: Player | undefined, k: Key, urgent = false) {
    const g = this.g, id = `${p?.squad}${k}`; if (!p || !p.alive || (!urgent && g.time < this.next[p.squad]) || g.time < (this.told.get(id) ?? -99) + SAME) return; this.next[p.squad] = g.time + GAP; this.told.set(id, g.time); g.radio(p, SAY[k][0], SAY[k][1]);
  }
  private sayOnce(p: Player | undefined, k: Key, tag: string = k) { const id = `${p?.squad}${tag}`; if (!p || this.once.has(id)) return; this.once.add(id); this.say(p, k, true); }
  /** `sees`: enemies this bot has in view right now. */
  update(sees: (p: Player) => Player[], plan: string) {
    const g = this.g; if (g.arena || g.storm || g.cfg.mode === "train" || g.tick % 8) return;
    if (g.round !== this.round) { this.round = g.round; this.once.clear(); this.told.clear(); }
    const bots = (q: 0 | 1) => g.players.filter((p) => p.squad === q && p.bot && p.alive && !p.dummy), fresh = g.phase !== this.phase; this.phase = g.phase;
    for (const q of [0, 1] as const) {
      const l = bots(q); if (!l.length) continue; const goer = g.side(l[0]) === g.goer, team = g.players.filter((p) => p.squad === q && !p.dummy), mine = team.filter((p) => p.alive).length, foes = g.players.filter((p) => p.squad !== q && !p.dummy && p.alive).length, a = l[g.round % l.length], b = l[(g.round + 1) % l.length];
      if (g.phase === "buy" && g.time - g.roundStart > 3 && !g.rescue) { const need = g.rules.target - 1; if (g.score[q] === need) this.sayOnce(a, "point", "buy"); else if (g.score[1 - q] === need) this.sayOnce(a, "last", "buy"); else if (g.round === 1) this.sayOnce(a, "pistol", "buy"); else if (l.filter((p) => !p.primary).length >= 3) this.sayOnce(a, "eco", "buy"); else if (l.every((p) => p.primary && p.armor)) this.sayOnce(a, "full", "buy"); }
      if (g.phase === "live" && fresh && goer && !g.rescue) this.sayOnce(b, plan.startsWith("split") ? "split" : plan.startsWith("rush") ? (plan.endsWith("A") ? "fastA" : "fastB") : plan.endsWith("A") ? "goA" : "goB", "plan");
      if (g.phase === "live") { const left = g.phaseEnd - g.time; if (goer && left < 25) this.sayOnce(a, "clock"); if (!goer && g.time - g.roundStart > g.rules.buy + 28 && mine === team.length && foes >= 4) this.sayOnce(l.find((p) => !sees(p).length && p.hp === 100), "quiet"); }
      if (g.phase === "planted") { if (fresh && goer) this.sayOnce(l.find((p) => p.id !== g.res.plantedBy), "guard"); const left = g.res.fuseEnd - g.time; if (!goer && left < 4.5 && !team.some((p) => p.defusing > 0)) this.sayOnce(a, "late"); if (!goer && !team.some((p) => p.alive && p.kit) && left < 30) this.sayOnce(l.find((p) => Math.hypot(p.x - g.res.x, p.z - g.res.z) < 12), "noKit"); }
      if (g.phase === "end" && fresh && g.lastRound) this.sayOnce(b, g.lastRound.winner === q ? "good" : "bad", "end");
      if (g.phase === "live" || g.phase === "planted") { if (foes === 1 && team.length > 1) this.sayOnce(a, "one"); else if (foes === 2 && team.length > 2) this.sayOnce(a, "two"); if (mine === 1 && team.length > 1 && foes) this.sayOnce(a, "alone"); }
      for (const p of l) {
        const o = this.was.get(p.id), v = sees(p); if (o?.alive && (g.phase === "live" || g.phase === "planted")) {
          if (p.planting && !o.planting) this.say(p, "planting", true); else if (p.flashEnd > g.time + 0.8 && o.blind < g.time) this.say(p, "blind"); else if (p.hp < 35 && o.hp >= 35) this.say(p, "hurt");
          else if (v.some((e) => e.resonator)) this.say(p, "carrier"); else if (v.some((e) => e.zoom > 0)) this.say(p, "sniper"); else if (p.roundKills > o.kills) this.say(p, "down"); else if (p.reloading && !o.reloading && v.length) this.say(p, "reload");
        }
      }
    }
    for (const p of g.players) this.was.set(p.id, { alive: p.alive, hp: p.hp, reloading: p.reloading, blind: p.flashEnd, planting: p.planting, kills: p.roundKills });
  }
}
