// The wood, the mountain and everything there is to find. What is found belongs to the whole crew and stays with the trip; mounds,
// chests and the singing stones are new every day.
import { LUKAS } from "../shared/rides";
import { BALLOONS, BEAT, CATS, CAVE, DIGS, DIGS_A_DAY, CHESTS, CHEST_MARKS, FRIENDS, MOUNT, PLACES, RUNES, SONG, STARS, stoneAt, WOOD, type Explore } from "../shared/explore";
import { type Player } from "./base";
import { RoomSport } from "./sport";

const FOODS = ["croissant", "cone", "bowl", "fishbun"] as const;
export abstract class RoomExplore extends RoomSport {
  private gliders = new Map<string, number>(); private lastLook = 0; private quiet = new Map<string, number>(); private flewAt = new Map<string, number>();
  protected get finds(): Explore { return (this.st.explore ??= { stars: [], seen: [], runes: [], fly: [], digs: [], chests: [] }); }
  /** A new day in the harbour. */
  protected freshExplore() { const e = this.finds; e.chests = []; delete e.rang; delete e.sung; delete e.song; delete e.fire; const all = DIGS.map((_, i) => i); e.digs = []; while (e.digs.length < DIGS_A_DAY) e.digs.push(all.splice(this.rng.int(all.length), 1)[0]); this.gliders.clear(); this.quiet.clear(); this.door(); }
  /** Rebuilt levels start with the door shut. */
  private door() { if (this.level.cave) this.level.cave.off = !!this.st.explore?.open; }
  protected gliding(p: Player) { return this.gliders.has(p.id); }
  private here(p: Player, x: number, y: number, z: number, r: number) { return this.near(p, x, y, z, r); }
  /** The same thing not again at once, by nobody. */
  private calm(key: string, seconds: number) { if (this.now < (this.quiet.get(key) ?? 0)) return false; this.quiet.set(key, this.now + seconds); return true; }

  protected onExplore(p: Player, what: string, n: number) {
    if (this.st.phase !== "harbour" || this.riding() || p.pub.bot || this.atSport(p)) return; const e = this.finds, s = WOOD.stones, sound = (fx: string, x: number, y: number, z: number, i?: number) => this.fx(fx, { pid: p.id, x, y, z, ...(i !== undefined ? { n: i } : {}) });
    switch (what) {
      case "altar": if (!this.here(p, s.x, 0, s.z, 2.8) || (e.song && this.now < e.song.at + e.song.seq.length * BEAT)) return; if (e.sung) { sound("ex_wrong", s.x, 1, s.z); return; } this.sing(0); return;
      case "stone": return this.stone(p, n);
      case "rune": { const at = RUNES[n]; if (!at || e.runes.includes(n) || !this.here(p, at[0], 0, at[1], 2.6)) return; e.runes.push(n); sound("ex_rune", at[0], 1.4, at[1], n); this.note("ex.rune", { name: p.pub.name, n: e.runes.length, m: RUNES.length }, "good"); this.dirty = true; if (e.runes.length >= RUNES.length) { e.open = true; this.door(); this.fx("ex_open", { x: WOOD.cave.x, y: 1.5, z: CAVE.door.z }); this.note("ex.open", {}, "good"); this.keepSoon(); } return; }
      case "chest": { const at = CHESTS[n]; if (!at || e.chests.includes(n) || !this.here(p, at[0], 0, at[1], 2.5) || (n === 1 && !e.open)) return; e.chests.push(n); const marks = CHEST_MARKS[n]; this.addMarks(marks); sound("ex_chest", at[0], 0.6, at[1], n); this.note("ex.chest", { name: p.pub.name, n: marks }, "good"); this.keepSoon(); return; }
      case "dig": { const at = DIGS[n]; if (!at || !e.digs.includes(n) || !this.here(p, at[0], 0, at[1], 2.4)) return; e.digs = e.digs.filter((x) => x !== n); sound("ex_dig", at[0], 0.2, at[1], n); const r = this.rng.float(); if (r < 0.4) { this.addMarks(1); this.note("ex.digMark", { name: p.pub.name }, "good"); } else if (r < 0.8) { this.serve(p, FOODS[this.rng.int(FOODS.length)]); this.note("ex.digFood", { name: p.pub.name }, "good"); } else this.note("ex.digBoot", { name: p.pub.name }, "info"); this.dirty = true; return; }
      case "cat": { const at = CATS[n]; if (at && this.here(p, at[0], 0, at[1], 2.3) && this.calm(`cat${n}`, 1.2)) sound("ex_cat", at[0], 0.6, at[1], n); return; }
      case "poke": { const at = FRIENDS[n]; if (at && this.here(p, at[1], at[3], at[2], 2.7) && this.calm(`poke${n}`, 1)) sound(`ex_${at[0]}`, at[1], at[3] + 1, at[2], n); return; }
      case "goat": if (this.here(p, MOUNT.goat.x, MOUNT.goat.y, MOUNT.goat.z, 2.4) && this.calm("goat", 1)) sound("ex_goat", MOUNT.goat.x, MOUNT.goat.y + 1, MOUNT.goat.z); return;
      case "snow": if (this.here(p, MOUNT.snow.x, MOUNT.snow.y, MOUNT.snow.z, 2.4) && this.calm("snow", 1)) sound("ex_snow", MOUNT.snow.x, MOUNT.snow.y + 1.4, MOUNT.snow.z); return;
      case "dragon": if (e.open && this.here(p, CAVE.dragon[0], 0, CAVE.dragon[1], 3.6) && this.calm("dragon", 3)) sound("ex_dragon", CAVE.dragon[0], 1, CAVE.dragon[1] + 1.2); return;
      case "duck": if (this.here(p, WOOD.pond.x, 0.3, WOOD.pond.z, WOOD.pond.r + 2.4) && this.calm("duck", 2)) sound("ex_duck", p.body.x, 0.2, p.body.z); return;
      case "fire": if (!this.here(p, WOOD.fire.x, 0, WOOD.fire.z, 2.4) || !this.calm("fire", 0.8)) return; if (e.fire) delete e.fire; else e.fire = true; sound("ex_fire", WOOD.fire.x, 0.5, WOOD.fire.z, e.fire ? 1 : 0); this.dirty = true; return;
      case "lukas": { const at = Math.max(0, Math.min(100, Math.round(Number.isFinite(n) ? n : 0))); if (!this.here(p, LUKAS.x, 0, LUKAS.z + 1.2, 2.6) || !this.calm("lukas", 1.6)) return; sound("lukas", LUKAS.x, 1, LUKAS.z, at); if (!e.lukas || at > e.lukas.n) e.lukas = { n: at, name: p.pub.name }; if (at >= LUKAS.bell && !e.rang) { e.rang = true; this.addMarks(1); this.note("ex.bell", { name: p.pub.name }, "good"); } this.dirty = true; return; }
      case "glide": if (!this.here(p, MOUNT.glide.x, MOUNT.glide.y, MOUNT.glide.z, 3.4) || p.carriedBy.length || p.pub.off.includes("legs")) return; this.drop(p); this.letGo(p); Object.assign(p.body, { vx: -Math.sin(p.yaw) * 8, vz: -Math.cos(p.yaw) * 8, vy: 6.5, grounded: false }); this.gliders.set(p.id, this.now); sound("ex_glide", p.body.x, p.body.y, p.body.z); return;
      case "fly": { const to = BALLOONS[n]; if (!to || !e.fly.includes(n) || this.now < (this.flewAt.get(p.id) ?? 0) || !BALLOONS.some(([x, z, y], i) => i !== n && this.here(p, x, y, z, 3.2)) || p.carriedBy.length) return; this.flewAt.set(p.id, this.now + 2); this.drop(p); this.letGo(p); this.put(p, to[0], to[2], to[1] + 2); this.fx("ex_fly", { pid: p.id, x: to[0], y: to[2] + 1, z: to[1] }); return; }
    }
  }
  private sing(round: number) { const e = this.finds, seq: number[] = []; while (seq.length < SONG[round]) { const k = this.rng.int(5); if (k !== seq[seq.length - 1]) seq.push(k); } e.song = { seq, at: this.now + 0.7, step: 0, round }; this.dirty = true; }
  private stone(p: Player, n: number) {
    const e = this.finds, at = n >= 0 && n < 5 ? stoneAt(Math.floor(n)) : null; if (!at || !this.here(p, at[0], 0, at[1], 2.5) || !this.calm(`stone${n}`, 0.25)) return; const g = e.song; if (g && this.now < g.at + g.seq.length * BEAT - 0.2) return; this.fx("ex_stone", { pid: p.id, x: at[0], y: 1.2, z: at[1], n }); if (!g || e.sung) return;
    if (g.seq[g.step] !== n) { delete e.song; this.fx("ex_wrong", { x: WOOD.stones.x, y: 1, z: WOOD.stones.z }); this.note("ex.wrong", {}, "info"); this.dirty = true; return; }
    g.step++; this.dirty = true; if (g.step < g.seq.length) return; if (g.round + 1 < SONG.length) { this.sing(g.round + 1); e.song!.at = this.now + 1.5; return; }
    delete e.song; e.sung = true; this.addMarks(2); this.fx("ex_song", { x: WOOD.stones.x, y: 1.5, z: WOOD.stones.z }); this.note("ex.song", {}, "good"); this.keepSoon();
  }
  protected updateExplore() {
    for (const [id, since] of this.gliders) { const p = this.players.get(id); if (!p || ((p.body.grounded || p.body.swimming) && this.now - since > 0.4) || p.ragdollUntil > this.now || this.now - since > 60) this.gliders.delete(id); }
    if (this.now - this.lastLook < 0.12) return; this.lastLook = this.now; const e = this.finds; this.door();
    for (const p of this.players.values()) {
      if (p.pub.bot || p.pub.asleep) continue; const { x, y, z } = p.body;
      STARS.forEach(([a, b, h], i) => { if (e.stars.includes(i) || Math.abs(y - h) > 1.4 || Math.hypot(x - a, z - b) > 1.15) return; e.stars.push(i); this.fx("ex_star", { pid: p.id, x: a, y: h + 1, z: b, n: i }); this.note("ex.star", { name: p.pub.name, n: e.stars.length, m: STARS.length }, "good"); if (e.stars.length === STARS.length) { this.addMarks(5); this.note("ex.all", {}, "good"); } else if (e.stars.length % 6 === 0) this.addMarks(2); this.dirty = true; this.keepSoon(); });
      PLACES.forEach((q, i) => { if (e.seen.includes(i) || Math.abs(y - q.at[2]) > 2 || Math.hypot(x - q.at[0], z - q.at[1]) > q.r) return; e.seen.push(i); this.fx("ex_place", { pid: p.id, n: i }); this.note("ex.place", { place: q.id, n: e.seen.length, m: PLACES.length }, "good"); this.dirty = true; });
      BALLOONS.forEach(([a, b, h], i) => { if (!e.fly.includes(i) && Math.abs(y - h) < 2 && Math.hypot(x - a, z - b) < 5) { e.fly.push(i); this.dirty = true; } });
    }
  }
}
