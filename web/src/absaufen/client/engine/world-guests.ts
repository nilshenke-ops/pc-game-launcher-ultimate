// Guests and staff of the hall, and Mrs Moray's screens and calls around them.
import { deskAt, hallY, TABLE_SOLID } from "../../shared/level";
import { type GameState } from "../../shared/protocol";
import { settings } from "../settings";
import { ui } from "../store";
import { NEWS } from "./hall";
import { deckOf } from "./ship";
import { WorldFigures } from "./world-figures";

export abstract class WorldGuests extends WorldFigures {
  protected cheer(seconds: number) { this.cheerUntil = this.time + seconds; for (const r of this.remotes.values()) r.avatar.feel("happy", seconds + 2); }
  protected updateGuests(s: GameState | null, now: number, dt: number) {
    const on = this.kind === "run" && !!s && this.level.tables.length > 0, hall = deckOf(this.camera.position.y - 1.2);
    this.guests.root.visible = on; if (!on || !s) return;
    this.loose.clear(); for (const [id, p] of this.props) if (p.kind === "guest") this.loose.set(id, { x: p.x, y: p.y, z: p.z, held: p.held, mine: false });
    for (const g of this.loose.values()) if (g.held === ui().you) { const f = this.v.set(0, 0, -1.05).applyQuaternion(this.camera.quaternion).add(this.camera.position); g.x = f.x; g.z = f.z; g.y = this.camera.position.y - 1.25; } else if (g.held) g.y -= 0.35;
    this.seats.length = 0; this.seats.push(this.body); for (const r of this.remotes.values()) this.seats.push(r);
    const busy: Record<string, number> = {}; for (const t of s.tables) if (t.state === "running") busy[t.id] = 1;
    const left = this.timeLeft(), at = this.play.near ? this.level.tables.find((t) => t.id === this.play.near) : undefined; let clear = null;
    if (at) { const [, hz, dz] = TABLE_SOLID[at.game], desk = at.x + deskAt(at.game)[0], me = this.body; clear = { y: at.y, left: Math.min(me.x - 1.25, desk - 1.25, at.x - TABLE_SOLID[at.game][0] - 1.1), right: Math.max(me.x, desk) + 1.1, back: at.z + dz + hz - 0.2, front: Math.max(me.z, at.z + dz + hz) + 0.5 }; if (this.play.shotK > 0.3) clear = { y: at.y, left: at.x - 2.7, right: Math.max(desk + 1.1, at.x + 2.7), back: clear.back, front: Math.max(clear.front, this.camera.position.z + 0.8) }; }
    this.moments.update(this.time); NEWS.call = s.phase === "round" && left < 78 && left > 62 && s.money < s.bill; this.guests.update(this.level, Math.min(hall, this.level.halls - 1), s.seed, now + this.gadgets.shift, this.time, dt, { most: this.quality === "safe" ? 5 : this.slow > 2 ? 8 : 20, loose: this.loose, robbed: s.robbed, people: this.seats, panic: s.phase === "round" && left < 38, wet: s.phase === "round" ? this.waterNow - hallY(hall) : -1, camera: this.camera, busy, calm: settings().lessShake, clear });
  }
}
