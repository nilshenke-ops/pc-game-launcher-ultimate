// Watching a YouTube video together in the voice channel: one short message says what runs, where it is and whether it plays; the newest one counts.
export interface Watch { /** "" = nobody watches any more */ id: string; p: boolean; /** seconds */ t: number; /** counts up with every press */ n: number; /** when this device learned it (ms) */ at: number }
export const validWatch = (x: unknown): x is Omit<Watch, "at"> => { const w = x as Watch; return !!w && typeof w.id === "string" && /^([A-Za-z0-9_-]{11})?$/.test(w.id) && typeof w.p === "boolean" && Number.isFinite(w.t) && w.t >= 0 && w.t < 360_000 && Number.isInteger(w.n) && w.n > 0 && w.n < 1e6; };
export const placeNow = (w: Watch, now = Date.now()) => (w.p ? w.t + Math.max(0, now - w.at) / 1000 : w.t);
/** Small differences are not worth a jump. */
export const shouldSeek = (mine: number, theirs: number, playing: boolean) => Math.abs(mine - theirs) > (playing ? 1.6 : 0.4);
export const newer = (have: { n: number; t: number } | null, got: { n: number; t: number }) => !have || got.n > have.n || (got.n === have.n && got.t > have.t);
