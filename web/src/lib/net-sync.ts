// Small tools for the games that run live on two or more devices (3.213): how long a packet takes, whether the other side is
// still there, and hiding small corrections from the eye. No network code – everything here can be tested.

/** Travels with every fast message: own time, the newest time heard from the other side and how long ago that was. */
export interface Stamp { t: number; e: number; h: number }
export class NetClock {
  rtt = 60; private e = 0; private at = -1e9;
  stamp(now: number): Stamp { return { t: Math.round(now), e: this.e, h: Math.round(this.e ? now - this.at : 0) }; }
  hear(c: Stamp, now: number) {
    this.at = now; if (!c || typeof c.t !== "number") return;
    this.e = c.t;
    if (c.e > 0) { const r = now - c.e - c.h; if (r >= 0 && r < 3000) this.rtt += (r - this.rtt) * (r < this.rtt ? 0.3 : 0.1); }
  }
  /** Milliseconds since the last message. */
  quiet(now: number) { return now - this.at; }
  /** One way, in seconds, never more than `max`. */
  lag(max = 0.15) { return Math.min(max, this.rtt / 2000); }
}

/** A position that was corrected glides to the right place instead of jumping: keep the difference and let it shrink. */
export class Glide {
  x = 0; y = 0;
  /** `was`: where it was drawn, `is`: where it really is. Big jumps (a new serve) are shown at once. */
  fix(was: { x: number; y: number }, is: { x: number; y: number }, max = 30) { this.x = was.x - is.x; this.y = was.y - is.y; if (Math.hypot(this.x, this.y) > max) this.x = this.y = 0; }
  tick(dt: number, speed = 14) { const k = Math.exp(-dt * speed); this.x *= k; this.y *= k; }
  clear() { this.x = this.y = 0; }
}
