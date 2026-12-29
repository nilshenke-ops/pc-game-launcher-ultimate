// Radio messages from ready-made pieces: a message is cut into the longest known pieces, each piece is one short recording.
// The recordings are made by tools/nullpegel/voice.py with free computer voices, one voice per team and language.
import { CALLS, SAY } from "../sim/chatter";
import { BOT_NAMES } from "../sim/game";
import { MAPS } from "../sim/map";
import type { MapId } from "../sim/map";

export type Tongue = "de" | "en";
const DE = ["Folgt mir!", "Haltet A!", "Haltet B!", "Haltet die Station!", "Werft Nebel!", "Macht euer Ding.", "Nebel kommt.", "Zu weit weg für Nebel.", "Kein Nebel mehr.", "Verstanden.", "Ich habe den Resonator.", "Bin hinter dir.", "Verstanden, wir halten A.", "Verstanden, wir halten B.", "Verstanden, wir halten die Station.",
  "Verstanden, unterwegs:", "Verstanden, bin unterwegs.", "Zwei bei", "Drei bei", "Viele bei", "Resonator liegt bei", "Resonator liegt am Boden.", "ist gefallen – Gegner bei", "ist gefallen – Gegner in der Nähe.", "Mitspieler", "Resonator aufgenommen.", "Nebel raus!", "Blitz!", "Sprengboje!", "Brandöl!", "Köder liegt.",
  "Resonator sitzt an A!", "Resonator sitzt an B!", "Ich schalte ab – deckt mich!", "Ich nehme die Geisel auf – deckt mich!", "Ich mache für", "weiter.", "Ich höre den Resonator bei A!", "Ich höre den Resonator bei B!", "Ich komme nach A!", "Ich komme nach B!",
  "Alle ausgeschaltet.", "Zeit abgelaufen – die Deichwacht hält.", "Zeit abgelaufen – der Turm gehört uns.", "Zeit abgelaufen – die Geiseln bleiben hier.", "Geisel in Sicherheit!", "Resonator ausgelöst!", "Resonator abgeschaltet!"];
const EN = ["Follow me!", "Hold A!", "Hold B!", "Hold the station!", "Throw a smoke!", "Do your own thing.", "Smoke on its way.", "Too far for a smoke.", "No smokes left.", "Copy.", "I've got the resonator.", "Right behind you.", "Copy, holding A.", "Copy, holding B.", "Copy, holding the station.",
  "Copy, moving to", "Copy, moving there.", "2 at", "3 at", "4 at", "5 at", "Resonator is down at", "Resonator is down.", "is down – enemy at", "is down – enemy close.", "Teammate", "Picked up the resonator.", "Smoke out!", "Flash out!", "Frag out!", "Fire out!", "Decoy out.",
  "Resonator planted at A!", "Resonator planted at B!", "Shutting it down – cover me!", "Picking up the hostage – cover me!", "I go on for", "I can hear the resonator at A!", "I can hear the resonator at B!", "Rotating to A!", "Rotating to B!",
  "All down.", "Time's up – the wardens hold.", "Time's up – the tower is ours.", "Time's up – the hostages stay.", "Hostage is safe!", "Resonator triggered!", "Resonator shut down!"];
export const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}']+/gu, " ").trim();
/** Everything that can be said on every map. */
export const basics = (l: Tongue) => { const i = l === "de" ? 0 : 1; return [...(i ? EN : DE), ...Object.values(SAY).map((s) => s[i]), ...CALLS.map((c) => c[i]), ...BOT_NAMES]; };
export const places = (m: MapId, l: Tongue) => [...new Set(MAPS[m]().zones.map((z) => (l === "de" ? z.name : z.en)))];
/** Cuts a message into known pieces. What is not known (the name of a person) becomes "Mitspieler"; null when nothing fits. */
export function cut(text: string, known: (piece: string) => boolean, l: Tongue): string[] | null {
  const w = norm(text).split(" "), out: string[] = []; let odd = 0;
  for (let i = 0; i < w.length;) { let n = w.length - i; while (n > 0 && !known(w.slice(i, i + n).join(" "))) n--; if (n) { out.push(w.slice(i, i + n).join(" ")); i += n; } else { if (!out.length || !odd) out.push(l === "de" ? "mitspieler" : "teammate"); odd++; i++; } }
  return odd > 3 || odd >= w.length ? null : out;
}
export const VOICES = { de: ["thorsten", "tief"], en: ["joe", "kristin"] } as const;
