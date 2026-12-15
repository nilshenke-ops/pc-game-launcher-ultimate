// When JARVIS has no answer he should not repeat the same stiff sentence every time. A few short, friendly variants (picked by the question,
// never the same one twice in a row) that stay honest – nothing is invented – and say what helps: another wording, a game name, the PC.
import { t } from "./i18n";

const VARIANTS = [
  "Dazu finde ich gerade nichts Verlässliches. Magst du es anders formulieren oder das Spiel dazusagen?",
  "Da muss ich passen – dazu habe ich nichts Belastbares. Mit einer genaueren Frage versuche ich es gern noch mal.",
  "Hm, dazu habe ich nichts Passendes gefunden. Sag mir mehr dazu (Spiel, Version, was genau), dann suche ich gezielter.",
  "Das weiß ich nicht sicher, und raten will ich nicht. Ein anderes Stichwort hilft oft.",
  "Dazu steht in meinen Quellen nichts. Frag mich gern etwas genauer – oder anders herum.",
];
const WITH_PC = "Mit verbundenem PC kann ich zusätzlich im Web suchen.";
let last = -1;
const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

export const noAnswerVariants = () => VARIANTS.length;
/** A varied "no answer" text. `needsPc` adds the hint that a connected PC can search the web. */
export function noAnswerText(question: string, needsPc = false): string {
  let i = hash(question.toLowerCase().trim()) % VARIANTS.length;
  if (i === last) i = (i + 1) % VARIANTS.length;
  last = i;
  return t(VARIANTS[i]) + (needsPc ? " " + t(WITH_PC) : "");
}
export const resetNoAnswer = () => { last = -1; };
export const NO_ANSWER_TEXTS = [...VARIANTS, WITH_PC];
