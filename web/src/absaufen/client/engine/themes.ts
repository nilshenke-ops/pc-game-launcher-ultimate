// The sheet music of the ship's band. All themes are written for this game.
// Melodies: "note:beats", r = rest, ^ = slides into the note, | = end of a bar. Eighths swing where `swing` says so.
// Rhythms: one character per eighth, x = plays, X = accent.
export type ThemeId = "main" | "harbour" | "engine" | "ballroom" | "deep" | "finale" | "saved" | "rich" | "sunk" | "secret";
export type Tune = "trumpet" | "muted" | "clarinet" | "accordion" | "glass" | "musicbox" | "brass";
export type Chordal = "vibes" | "accordion" | "piano" | "brass" | "strings" | "celesta" | "musicbox";
export type Drum = "kick" | "swish" | "tap" | "ride" | "clank" | "shaker" | "timp" | "snare" | "wood" | "cymbal" | "hat" | "brush" | "tom";
export interface Theme {
  bpm: number; beats: 3 | 4; swing: number;
  chords: string;
  bass: { inst: "pluck" | "tuba" | "drone"; style: "walk" | "oom" | "waltz" | "hold" | "riff"; riff?: string };
  drums: Partial<Record<Drum, string>>;
  comp: { inst: Chordal; hits: string; roll?: boolean };
  lead: { inst: Tune; notes: string }; second?: { inst: Tune; notes: string };
  /** has the tune the second time round */ solo?: Tune | "piano" | "vibes" | "celesta" | "strings"; /** what the drums do at the end of eight bars */ fill?: "brush" | "tom";
  /** What comes on top in the last sixty seconds. */
  rush: { drums: Partial<Record<Drum, string>>; hits: string; tempo: number };
  mix?: { bass?: number; drums?: number; comp?: number; lead?: number };
  /** a soft carpet of long chords under everything */ pad?: number;
  /** begins with the tune of the ship, eight bars, the second voice joins in at once */ hook?: true;
}

// The tune of the ship: one cheeky hook that belongs to every hall, each time in other clothes. In steps of the scale:
// 5 = fifth, 8 = octave, "4#"/"3b" = half a step beside it, "-7" = an octave lower, ^ = slides into the note.
const HOOK = "5:.5 6:.5 8:1 r:.5 5:.5 3:1 | 4:.5 4#:.5 5:2 r:1 | 5:.5 6:.5 8:1 r:.5 6:.5 5:1 | 2:.5 3b:.5 3:2 r:1 | 5:.5 6:.5 8:1 r:.5 9:.5 ^10:1 | 8:.5 6:.5 4:1 ^6:2 | 5:1 3:.5 5:.5 4:1 2:1 | 1:.5 r:.5 1:.5 r:.5 ^8:2";
const BELOW = "3:.5 4:.5 5:1 r:.5 3:.5 1:1 | r:1 2:2 r:1 | 3:.5 4:.5 5:1 r:.5 4:.5 3:1 | r:1 1:2 r:1 | 3:.5 4:.5 5:1 r:.5 5:.5 ^8:1 | 6:.5 4:.5 1:1 4:2 | 2:1 -7:.5 2:.5 2:1 -7:1 | -5:.5 r:.5 -5:.5 r:.5 3:2";
const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"], MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 11];
function sung(steps: string, tonic: number, minor: boolean): string {
  return steps.replace(/(-?)(\d+)([#b]?):/g, (_, low: string, d: string, by: string) => {
    const n = Number(d) - 1, scale = minor ? MINOR : MAJOR, m = tonic + scale[n % 7] + 12 * Math.floor(n / 7) - (low ? 12 : 0) + (by === "#" ? 1 : by === "b" ? -1 : 0);
    return `${NAMES[m % 12]}${Math.floor(m / 12) - 1}:`;
  });
}
/** Puts the hook in front of a theme of its own. */
function withHook(t: Theme, tonic: number, minor: boolean, chords: string, second: Tune): Theme {
  const rest = t.lead.notes.split("|").map(() => `r:${t.beats}`).join(" | ");
  return { ...t, hook: true, chords: `${chords} ${t.chords}`, lead: { ...t.lead, notes: `${sung(HOOK, tonic, minor)} | ${t.lead.notes}` }, second: { inst: second, notes: `${sung(BELOW, tonic, minor)} | ${t.second?.notes ?? rest}` } };
}

export const THEMES: Record<ThemeId, Theme> = {
  main: withHook({
    bpm: 112, beats: 4, swing: 1,
    chords: "Dm6 Dm6 A7 Dm6 Gm6 Dm6 E7 A7 Dm6 D7 Gm6 C7 F6 Bb7 A7 Dm6",
    bass: { inst: "pluck", style: "walk" },
    drums: { kick: "x...x...", swish: "x.x.x.x.", brush: "..x...x.", ride: "x.xxx.xx", hat: "..x...x." },
    comp: { inst: "vibes", hits: ".x..x...|...x...x", roll: true },
    lead: { inst: "trumpet", notes: `^A4:.5 G#4:.5 A4:1.5 F4:.5 D4:1 | r:1.5 E4:.5 F4:.5 ^A4:1.5 | Bb4:.5 A4:.5 G4:1.5 E4:.5 C#4:1 | r:.5 D4:.5 D4:1 A3:.5 ^D4:1.5 |
      ^D5:1.5 C5:.5 Bb4:1.5 G4:.5 | A4:2 F4:.5 D4:1.5 | G#4:.5 B4:.5 ^D5:1.5 B4:.5 G#4:1 | ^A4:3 C#4:.5 E4:.5 | ^A4:.5 G#4:.5 A4:1.5 D5:.5 ^F5:1 | r:.5 ^F#5:.5 D5:1.5 C5:.5 A4:1 |
      Bb4:.5 D5:.5 ^G5:2 E5:1 | r:.5 E5:.5 D5:.5 C5:.5 Bb4:.5 G4:1.5 | A4:2 C5:.5 ^F5:1.5 | D5:.5 C5:.5 ^G#4:3 | A4:.5 A4:.5 C#5:.5 ^E5:1.5 ^G5:1 | F5:.5 D5:.5 A4:.5 D4:1.5 ^D4:1` },
    rush: { drums: { ride: "xxxxxxxx", kick: "x.x.x.x.", snare: ".x.x.xXx" }, hits: ".x.xx..x", tempo: 1.18 },
    solo: "clarinet", fill: "brush", pad: 0.5,
  }, 65, false, "F6 C7 F6 F6 F7 Bb6 C7 F6", "clarinet"),
  harbour: {
    bpm: 156, beats: 3, swing: 0,
    chords: "G G C G Em Am D7 D7 G G C Cm G D7 G D7",
    bass: { inst: "tuba", style: "waltz" },
    drums: { kick: "x.....", swish: "..x.x.", wood: "....x." },
    comp: { inst: "accordion", hits: "..x.x." },
    lead: { inst: "clarinet", notes: `B4:1.5 A4:.5 G4:1 | D5:2 B4:1 | C5:1.5 B4:.5 C5:1 | B4:2 r:1 | E5:1.5 D5:.5 B4:1 | C5:1 A4:1 E5:1 | D5:1 F#4:1 A4:1 | D5:3 |
      B4:1.5 A4:.5 G4:1 | D5:1 ^G5:2 | E5:1.5 F#5:.5 G5:1 | ^Eb5:2 C5:1 | D5:1 B4:1 G4:1 | A4:1 C5:1 F#4:1 | G4:3 | r:1 D4:.5 E4:.5 F#4:.5 A4:.5` },
    rush: { drums: { shaker: "xxxxxx" }, hits: "..xxxx", tempo: 1.1 },
    solo: "accordion", pad: 0.5,
  },
  engine: withHook({
    bpm: 98, beats: 4, swing: 0.35,
    chords: "Em Em Em Em Am Am Em Em B7 Am Em B7",
    bass: { inst: "pluck", style: "riff", riff: "0:1 0:.5 3:.5 5:.5 6:.5 5:.5 3:.5" },
    drums: { kick: "x..xx...", snare: "..x...x.", clank: "......x.", shaker: "xxxxxxxx" },
    comp: { inst: "brass", hits: "...x...X" },
    lead: { inst: "muted", notes: `E4:1.5 G4:.5 A4:.5 ^Bb4:.5 A4:1 | G4:.5 E4:1.5 r:2 | E4:.5 G4:.5 A4:.5 B4:1 D5:.5 B4:1 | r:4 | A4:1.5 C5:.5 D5:.5 ^Eb5:.5 D5:1 | C5:.5 A4:1.5 r:2 |
      B4:.5 G4:.5 E4:1 G4:.5 A4:.5 ^Bb4:1 | A4:.5 G4:.5 E4:2 r:1 | F#4:1 D#4:.5 F#4:.5 A4:1 B4:1 | C5:1 A4:.5 C5:.5 ^E5:1 D5:1 | B4:.5 G4:.5 E4:1 r:.5 D4:.5 E4:1 | D#4:1 F#4:1 ^B3:2` },
    rush: { drums: { kick: "x.x.x.x.", shaker: "xxxxxxxx", clank: "..x..xxx", timp: "x......x" }, hits: ".x.x.x.X", tempo: 1.22 }, mix: { bass: 1.2, comp: 0.8 },
    solo: "trumpet", fill: "tom", pad: 0.4,
  }, 64, true, "Em B7 Em Em Em Am B7 Em", "brass"),
  ballroom: withHook({
    bpm: 154, beats: 4, swing: 0.8,
    chords: "F6 Dm7 Gm7 C7 F6 D7 Gm7 C7 Cm7 F7 Bb6 Bbm6 F6 D7 G7 C7",
    bass: { inst: "pluck", style: "oom" },
    drums: { kick: "x...x...", brush: "..x...x.", ride: "x.xxx.xx", hat: "..x...x." },
    comp: { inst: "piano", hits: "..x...x." },
    lead: { inst: "clarinet", notes: `C5:.5 A4:.5 C5:1 r:.5 D5:.5 C5:1 | A4:1.5 F4:.5 A4:2 | Bb4:.5 G4:.5 Bb4:1 r:.5 C5:.5 Bb4:1 | G4:1.5 E4:.5 G4:2 | C5:.5 A4:.5 C5:1 r:.5 F5:.5 E5:1 | D5:1 C5:.5 A4:.5 ^F#4:2 |
      G4:.5 Bb4:.5 D5:1 F5:1 D5:1 | E5:1.5 D5:.5 C5:2 | Eb5:1.5 D5:.5 C5:1 Bb4:1 | A4:1 C5:1 ^Eb5:2 | D5:.5 Eb5:.5 D5:1 Bb4:1 F4:1 | ^Db5:1.5 C5:.5 Bb4:1 G4:1 | A4:.5 C5:.5 ^F5:1 r:.5 C5:.5 A4:1 |
      F#4:.5 A4:.5 C5:1 D5:2 | B4:.5 D5:.5 F5:1 D5:1 B4:1 | C5:.5 r:.5 C5:.5 D5:.5 ^E5:2` },
    second: { inst: "brass", notes: `r:4 | r:2 F4:.5 A4:.5 D5:1 | r:4 | r:2 E4:.5 G4:.5 C5:1 | r:4 | r:2 C5:.5 A4:.5 F#4:1 | r:4 | r:2 E5:.5 C5:.5 Bb4:1 | r:4 | r:2 F4:.5 A4:.5 C5:1 | r:4 | r:2 Bb4:.5 Db5:.5 G4:1 | r:4 | r:2 C5:.5 F#4:.5 A4:1 | r:4 | r:2 G4:.5 Bb4:.5 C5:1` },
    rush: { drums: { ride: "xxxxxxxx", kick: "x.x.x.x.", snare: "..xx..xX" }, hits: "x.x.x.x.", tempo: 1.12 },
    solo: "piano", fill: "brush", pad: 0.4,
  }, 58, false, "Bb6 F7 Bb6 Bb6 Bb7 Eb6 F7 Bb6", "trumpet"),
  deep: withHook({
    bpm: 74, beats: 4, swing: 0,
    chords: "Cm Cm Abmaj7 Abmaj7 Fm6 Fm6 Dbmaj7 G7 Cm Ebmaj7 Abmaj7 Bb6 Fm6 Dbmaj7 G7 Cm",
    bass: { inst: "drone", style: "hold" },
    drums: { timp: "x.......", shaker: "...x...x" },
    comp: { inst: "celesta", hits: "arp" },
    lead: { inst: "glass", notes: `r:2 G4:2 | ^Eb5:3 D5:1 | C5:4 | r:2 G4:1 Ab4:1 | ^C5:3 Bb4:1 | Ab4:2 F4:2 | ^Ab4:3 F4:1 | D4:2 ^B4:2 | r:1 G4:1 C5:2 | D5:1 Eb5:3 | ^G5:3 Eb5:1 | F5:2 D5:2 | ^F5:3 C5:1 | Ab4:4 | B4:2 D5:2 | ^C5:3 r:1` },
    rush: { drums: { kick: "xx..xx..", timp: "x.....xx", shaker: "xxxxxxxx" }, hits: "arp2", tempo: 1.3 }, mix: { bass: 1.1 },
    solo: "strings", pad: 0.75,
  }, 60, true, "Cm G7 Cm Cm Cm Fm6 G7 Cm", "musicbox"),
  finale: {
    bpm: 132, beats: 4, swing: 0,
    chords: "Dm Dm Gm A7 Dm Bb Gm A7 F C Gm Dm Bb Gm A7 A7",
    bass: { inst: "tuba", style: "oom" },
    drums: { timp: "X...x.xx", snare: "x.xxx.xx", kick: "x...x..." },
    comp: { inst: "strings", hits: "x.xxx.xx" },
    lead: { inst: "trumpet", notes: `D4:.5 r:.5 D4:.5 E4:.5 F4:1 A4:1 | ^D5:2 A4:1 F4:1 | G4:.5 r:.5 G4:.5 A4:.5 Bb4:1 D5:1 | ^C#5:2 A4:2 | D5:.5 r:.5 D5:.5 E5:.5 F5:1 D5:1 | Bb4:1 D5:1 ^F5:2 | E5:.5 D5:.5 Bb4:1 G4:1 E4:1 | A4:3 r:1 |
      A4:1.5 C5:.5 ^F5:2 | E5:1 C5:1 G4:2 | Bb4:1.5 D5:.5 ^G5:2 | F5:1 D5:1 A4:2 | D5:1 F5:1 ^Bb5:2 | A5:1 G5:1 D5:2 | E5:.5 r:.5 E5:.5 F5:.5 E5:1 C#5:1 | A4:.5 r:.5 A4:.5 r:.5 ^A4:2` },
    rush: { drums: { snare: "xxxxxxXx", cymbal: "x......." }, hits: "xxxxxxxx", tempo: 1.1 },
    solo: "strings", fill: "tom", pad: 0.6,
  },
  saved: {
    bpm: 136, beats: 4, swing: 0.7,
    chords: "D D7 G G D A7 D A7 Bm F#7 Bm E7 G Gm D A7",
    bass: { inst: "tuba", style: "oom" },
    drums: { kick: "x...x...", snare: "..x...x.", ride: "x.xxx.xx", hat: "..x...x." },
    comp: { inst: "piano", hits: "x..x..x." },
    lead: { inst: "trumpet", notes: `F#4:.5 A4:.5 ^D5:1 B4:.5 A4:1.5 | F#4:.5 A4:.5 ^C5:1 B4:.5 A4:1.5 | B4:.5 D5:.5 ^G5:1 F#5:.5 E5:1.5 | D5:1 B4:1 G4:2 | A4:.5 D5:.5 ^F#5:1 E5:.5 D5:1.5 | C#5:.5 E5:.5 ^A5:1 G5:.5 E5:1.5 | D5:1 r:.5 A4:.5 D5:2 | r:1 A4:.5 B4:.5 C#5:1 E5:1 |
      D5:1.5 C#5:.5 B4:2 | C#5:1.5 B4:.5 A#4:2 | B4:.5 C#5:.5 D5:1 ^F#5:2 | E5:1 D5:1 G#4:2 | B4:.5 D5:.5 ^G5:1 r:.5 G5:.5 F#5:1 | D5:.5 Bb4:.5 G4:1 Bb4:2 | A4:1 D5:1 F#5:1 D5:1 | E5:1 C#5:1 A4:2` },
    second: { inst: "clarinet", notes: `r:4 | r:2 F#5:.5 E5:.5 C5:1 | r:4 | r:2 D5:.5 E5:.5 B4:1 | r:4 | r:2 E5:.5 G5:.5 C#5:1 | r:4 | r:4 | r:2 F#5:.5 D5:.5 B4:1 | r:2 E5:.5 C#5:.5 A#4:1 | r:2 D5:.5 F#5:.5 B4:1 | r:2 E5:.5 D5:.5 B4:1 | r:4 | r:2 G5:.5 D5:.5 Bb4:1 | r:4 | r:2 A5:.5 G5:.5 E5:1` },
    rush: { drums: {}, hits: "x..x..x.", tempo: 1 },
    solo: "clarinet", fill: "brush", pad: 0.5,
  },
  rich: {
    bpm: 102, beats: 4, swing: 1,
    chords: "Bb6 G7 C7 F7 Bb6 Bb7 Eb6 Ebm6 Bb6 G7 C7 F7 Bb6 Eb6 Bb6 F7",
    bass: { inst: "pluck", style: "walk" },
    drums: { kick: "x..xx...", tap: "..X...X.", ride: "x.xxx.xx", swish: "x.x.x.x." },
    comp: { inst: "brass", hits: ".x..x...|...x..X." },
    lead: { inst: "muted", notes: `r:.5 F4:.5 Bb4:1 ^D5:.5 Bb4:1.5 | r:.5 F4:.5 B4:1 ^D5:.5 B4:1.5 | r:.5 G4:.5 C5:.5 ^E5:1 C5:.5 Bb4:1 | A4:2 F4:1 r:1 | r:.5 F4:.5 Bb4:1 D5:.5 ^F5:1.5 | ^Ab5:1.5 F5:.5 D5:2 | G5:1 Eb5:1 C5:.5 ^Eb5:1.5 | ^Gb5:1 Eb5:1 Bb4:2 |
      F5:.5 D5:.5 Bb4:1 F5:.5 D5:1.5 | B4:.5 D5:.5 ^F5:1 D5:2 | E5:.5 C5:.5 G4:1 Bb4:.5 C5:1.5 | A4:.5 C5:.5 ^Eb5:1 C5:1 A4:1 | Bb4:2 r:.5 Bb4:.5 C5:.5 D5:.5 | ^Eb5:1 C5:1 G4:2 | F4:.5 Bb4:.5 ^D5:1 C5:.5 Bb4:1.5 | r:2 C4:.5 Eb4:.5 F4:1` },
    rush: { drums: {}, hits: ".x..x...", tempo: 1 },
    solo: "trumpet", fill: "brush", pad: 0.4,
  },
  sunk: {
    bpm: 100, beats: 3, swing: 0,
    chords: "Dm Dm Gm Gm A7 A7 Dm Dm Bb F Gm Dm E7 A7 Dm A7",
    bass: { inst: "tuba", style: "waltz" },
    drums: { swish: "..x.x.", kick: "x....." },
    comp: { inst: "strings", hits: "..x.x." },
    lead: { inst: "accordion", notes: `A4:2 F4:1 | D4:3 | ^Bb4:2 G4:1 | D4:3 | C#4:1 E4:1 G4:1 | ^Bb4:2 A4:1 | F4:2 E4:1 | D4:3 | ^D5:2 Bb4:1 | C5:2 A4:1 | Bb4:1 A4:1 G4:1 | A4:3 | G#4:1 B4:1 D5:1 | ^C#5:2 A4:1 | D5:3 | A4:1 G4:1 E4:1` },
    rush: { drums: {}, hits: "..x.x.", tempo: 1 },
    solo: "clarinet", pad: 0.5,
  },
  secret: {
    bpm: 108, beats: 3, swing: 0,
    chords: "E C#m A B7 E G#m A B7 C#m A F#m B7 E A B7 E",
    bass: { inst: "drone", style: "hold" },
    drums: { shaker: "..x.x." },
    comp: { inst: "vibes", hits: "arp" },
    lead: { inst: "musicbox", notes: `G#5:1 B5:1 E5:1 | C#5:2 E5:1 | A5:1 G#5:1 F#5:1 | D#5:3 | G#5:1 B5:1 E6:1 | D#6:2 B5:1 | C#6:1 B5:1 A5:1 | F#5:3 | E5:1 G#5:1 C#6:1 | B5:1 A5:2 | F#5:1 A5:1 C#6:1 | B5:1 A5:1 D#5:1 | E5:1 G#5:1 B5:1 | C#6:2 A5:1 | G#5:1 F#5:1 D#5:1 | E5:3` },
    rush: { drums: {}, hits: "arp", tempo: 1 },
    solo: "celesta", pad: 0.6,
  },
};

const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pc = (s: string) => STEP[s[0]] + (s[1] === "#" ? 1 : s[1] === "b" ? -1 : 0);
export const midi = (s: string) => pc(s) + 12 * (Number(s.at(-1)) + 1);
const QUALITY: Record<string, number[]> = { "": [0, 4, 7], m: [0, 3, 7], "6": [0, 4, 7, 9], m6: [0, 3, 7, 9], "7": [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] };
export interface Chord { root: number; third: number; tones: number[] }
/** Root in the bass range, tones close together around middle C so that the voices hardly jump. */
export function chord(name: string): Chord {
  const n = /^[A-G][#b]?/.exec(name)![0], q = QUALITY[name.slice(n.length)];
  if (!q) throw new Error(`chord ${name}`);
  const p = (pc(n) + 12) % 12, root = 28 + ((p - 4 + 12) % 12);
  return { root, third: q[1], tones: q.map((i) => 53 + ((p + i - 5 + 24) % 12)).sort((a, b) => a - b) };
}
export interface Note { at: number; m: number; len: number; slide: boolean }
/** One list per bar; throws when a bar does not add up, so a wrong note value cannot slip in. */
export function melody(text: string, beats: number): Note[][] {
  return text.split("|").map((bar, i) => {
    let at = 0; const out: Note[] = [];
    for (const w of bar.trim().split(/\s+/)) {
      const [n, l] = w.split(":"), len = Number(l);
      if (!(len > 0)) throw new Error(`bar ${i + 1}: ${w}`);
      if (n !== "r") out.push({ at, m: midi(n.replace("^", "")), len, slide: n[0] === "^" });
      at += len;
    }
    if (Math.abs(at - beats) > 1e-6) throw new Error(`bar ${i + 1} has ${at} beats`);
    return out;
  });
}
/** Which theme plays where. */
export const SECTION_THEME: ThemeId[] = ["main", "engine", "ballroom", "deep"];
