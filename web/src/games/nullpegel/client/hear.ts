// What is to be heard, made visible: captions with an arrow and marks around the crosshair. Only sounds that the speakers would play as well,
// with the same reach, so nobody learns more from it than from listening.
export interface SoundKind { id: string; de: string; en: string; col: string; /** shape on the ring, so colour is not needed to tell them apart */ shape: "bar" | "dot" | "tri" | "box" }
const K = (id: string, de: string, en: string, col: string, shape: SoundKind["shape"]): SoundKind => ({ id, de, en, col, shape });
const STEP = K("step", "Schritte", "Footsteps", "#ffffff", "dot"), SHOT = K("shot", "Schüsse", "Gunfire", "#ff8a5c", "tri"), HANDS = K("hands", "Waffe wird geladen", "Weapon being loaded", "#d9c9a0", "bar"), BOJE = K("nade", "Boje", "Grenade", "#f2c230", "box");
const POP: Record<string, [string, string]> = { nebel: ["Nebelboje geht auf", "Smoke opens"], blitz: ["Blitzboje", "Flash"], spreng: ["Sprengboje", "Explosion"], brand: ["Brandboje", "Fire grenade"], koeder: ["Köderboje", "Decoy"] };
const TABLE: Record<string, SoundKind> = {
  step: STEP, shot: SHOT, magout: HANDS, magin: HANDS, bolt: HANDS, cock: HANDS, jump: K("land", "Landung", "Landing", "#ffffff", "dot"), throw: K("throw", "Wurf", "Throw", "#f2c230", "box"), bounce: K("bounce", "Boje prallt auf", "Grenade bounces", "#f2c230", "box"),
  door: K("door", "Tür", "Door", "#c9a13a", "bar"), glass: K("glass", "Glas bricht", "Glass breaks", "#bfe6f2", "bar"), cover: K("cover", "Deckung bricht", "Cover breaks", "#c9a13a", "bar"), fire: K("fire", "Feuer", "Fire", "#ff6a3a", "box"),
  pin: K("pin", "Boje wird scharf", "Pin pulled", "#f2c230", "box"), arm: K("arm", "Arbeit am Resonator", "Work on the resonator", "#5fd6ff", "box"), scope: K("scope", "Zielfernrohr", "Telescope", "#d9c9a0", "bar"),
  beep: K("beep", "Resonator tickt", "Resonator ticking", "#5fd6ff", "box"), boom: K("boom", "Resonator löst aus", "Resonator goes off", "#5fd6ff", "box"), swish: K("knife", "Messer", "Knife", "#ffffff", "bar"), stab: K("knife", "Messer", "Knife", "#ffffff", "bar"), scrape: K("knife", "Messer", "Knife", "#ffffff", "bar"),
};
/** Which caption a sound gets; impacts, balls and sprays get none. */
export function soundKind(key: string): SoundKind | null { const [a, b] = key.split(":"); if (a === "pop") { const p = POP[b]; return p ? K(`pop:${b}`, p[0], p[1], BOJE.col, "box") : null; } return Object.hasOwn(TABLE, a) ? TABLE[a] : null; }
/** Loudness at the ear, the same curve as the 3D sound of the browser uses. */
export const atEar = (vol: number, d: number, walls: boolean) => vol * 2.5 / (2.5 + 1.2 * Math.max(0, d - 2.5)) * (walls ? 0.6 : 1);
const FAINT = 0.06, turnIn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export interface Heard { n: number; t: number; first: number; kind: SoundKind; x: number; y: number; z: number; loud: number }
export interface Caption { n: number; de: string; en: string; /** 0 ahead, 2 right, 4 behind, 6 left; -1 without direction */ dir: number; level: -1 | 0 | 1; who?: string }

export class Hearing {
  list: Heard[] = []; private speech: { n: number; t: number; who: string; text: string }[] = []; private n = 0;
  add(t: number, key: string, at: { x: number; y: number; z: number }, me: { x: number; y: number; z: number }, vol: number, walls: boolean) {
    const kind = soundKind(key), d = Math.hypot(at.x - me.x, at.z - me.z), loud = atEar(vol, d, walls); if (!kind || loud < FAINT) return;
    const way = Math.atan2(at.x - me.x, at.z - me.z), old = this.list.find((h) => h.kind.id === kind.id && t - h.t < 1.5 && Math.abs(turnIn(Math.atan2(h.x - me.x, h.z - me.z) - way)) < 0.6);
    if (old) { old.t = t; old.x = at.x; old.y = at.y; old.z = at.z; old.loud = loud; return; }
    this.list.push({ n: ++this.n, t, first: t, kind, x: at.x, y: at.y, z: at.z, loud }); if (this.list.length > 14) this.list.shift();
  }
  say(t: number, who: string, text: string) { this.speech.push({ n: ++this.n, t, who, text }); if (this.speech.length > 3) this.speech.shift(); }
  clear() { this.list = []; this.speech = []; }
  /** The loudest and newest lines, with the arrow as seen from the present view. */
  captions(t: number, me: { x: number; y: number; z: number }, yaw: number, most = 4): Caption[] {
    this.list = this.list.filter((h) => t - h.t < 2 && h.t <= t + 0.1); this.speech = this.speech.filter((s) => t - s.t < 4.5 && s.t <= t + 0.1);
    const talk = this.speech.map((s) => ({ n: s.n, de: s.text, en: s.text, dir: -1, level: 0 as const, who: s.who }));
    const loud = [...this.list].sort((a, b) => b.loud - a.loud).slice(0, Math.max(1, most - talk.length)).sort((a, b) => a.n - b.n);
    return [...loud.map((h) => { const dy = h.y - me.y; return { n: h.n, de: h.kind.de, en: h.kind.en, dir: eighth(bearing(me, h, yaw)), level: (dy > 2.4 ? 1 : dy < -2.4 ? -1 : 0) as -1 | 0 | 1 }; }), ...talk];
  }
}
/** Angle from the view to the place, clockwise: 0 ahead, a quarter turn = right. */
export const bearing = (me: { x: number; z: number }, at: { x: number; z: number }, yaw: number) => turnIn(yaw - Math.atan2(-(at.x - me.x), -(at.z - me.z)));
export const eighth = (a: number) => ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
