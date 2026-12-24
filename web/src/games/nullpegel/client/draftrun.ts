// Runs the choice of the map on the device that leads: clock, bots, and what happens when nobody decides.
import { autoStep, newDraft, pickMap, pickSide, turn } from "../sim/draft";
import type { Draft } from "../sim/draft";
import type { MapId } from "../sim/map";
import type { Side } from "../sim/game";

export const DRAFT_TIME = { pick: 20, bot: 2, lot: 3, go: 3 } as const;
export class DraftRun {
  d: Draft; left: number; private id: ReturnType<typeof setInterval>; private wait = 0; private over = false;
  /** `people(team)` = somebody sits there; `show` gets every change, `done` the finished choice. */
  constructor(private people: (team: 0 | 1) => boolean, private show: (d: Draft, left: number) => void, private done: (d: Draft) => void, private r: () => number = Math.random) {
    this.d = newDraft(r); this.left = DRAFT_TIME.pick; this.id = setInterval(() => this.tick(), 1000); this.show(this.d, this.left);
  }
  private set(d: Draft | null) { if (!d) return; const drawn = d.drawn >= 0 && this.d.drawn < 0; this.d = d; this.wait = 0; this.left = turn(d) < 0 ? DRAFT_TIME.go : DRAFT_TIME.pick + (drawn ? DRAFT_TIME.lot : 0); this.show(d, this.left); }
  map(team: number, m: MapId) { this.set(pickMap(this.d, team, m, this.r)); }
  side(team: number, s: Side) { this.set(pickSide(this.d, team, s)); }
  tick() {
    if (this.over) return; const t = turn(this.d); this.left--; this.wait++;
    if (t === -1) { if (this.left <= 0) { this.stop(); this.done(this.d); } return; }
    if (this.left <= 0 || (!this.people(t) && this.wait >= DRAFT_TIME.bot + (this.d.drawn >= 0 ? DRAFT_TIME.lot : 0))) this.set(autoStep(this.d, this.r)); else this.show(this.d, this.left);
  }
  stop() { this.over = true; clearInterval(this.id); }
}
