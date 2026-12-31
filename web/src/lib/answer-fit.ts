// Answers cut to the question: which part of a found text answers it, what kind of answer it wants, and no wrapping around it.
// The PC shortens its help texts by the same rule (KnowledgeBase.Focus).
import { tokens } from "./knowledge";
import { intent } from "./retrieve";

/** Sentences of a text; "z. B.", "ca. 5", "3. Generation" and "20.000" do not end one. */
export function sentences(text: string): string[] {
  return text.replace(/\s+/g, " ").trim().split(/(?<=[.!?…]["“”)]?)(?<!\b(?:z|B|d|h|u|a|o|ca|bzw|usw|etc|Nr|St|Dr|inkl|max|min|evtl|ggf|vgl|\d{1,3})\.)\s+(?=[A-ZÄÖÜ„"(0-9])/).filter(Boolean);
}
const MUCH = /\bwie ?viele?\b|\bwie (?:hoch|gro(?:ß|ss)|lang\w*|schwer|alt|weit|tief|teuer|schnell|breit)\b/i, WHEN = /^\s*(?:ab |seit |bis )?wann\b/i, HOW = /^\s*(?:wie|wo|womit)\b/i;

/** The sentences that answer the question, in their order; a short text stays as it is. */
export function focusText(question: string, text: string, max = 420): string {
  if (text.length <= 160 || (text.length <= 1500 && /(?:^|\n)\s*1\. /.test(text) && /\n\s*2\. /.test(text))) return text;   // steps belong together
  const list = sentences(text), q = [...new Set(tokens(question))];
  if (list.length < 2 || !q.length) return text.length <= max ? text : list[0].slice(0, max);
  const words = list.map((s) => tokens(s)), has = (w: string[], t: string) => w.some((x) => x === t || (x.length >= 4 && t.length >= 4 && (x.startsWith(t) || t.startsWith(x))));
  // A word in every sentence (the topic itself) says nothing about which sentence it is.
  const weight = new Map(q.map((t) => [t, Math.log((list.length + 1) / (words.filter((w) => has(w, t)).length + 0.5))]));
  const score = list.map((s, i) => q.reduce((n, t) => n + (has(words[i], t) ? weight.get(t)! : 0), 0) + Math.min(intent(question, s), 2) * 0.5
    + (MUCH.test(question) && /\d/.test(s) ? 0.6 : 0) + (WHEN.test(question) && /\b(?:19|20)\d\d\b/.test(s) ? 0.8 : 0) + (HOW.test(question) && /→/.test(s) ? 0.6 : 0) + (i === 0 ? 0.3 : 0));
  const order = list.map((_, i) => i).sort((a, b) => score[b] - score[a]), pick: number[] = [];
  let left = max;
  for (const i of order) {
    if (pick.length >= 3 || (pick.length && (score[i] < score[order[0]] * 0.55 || list[i].length > left))) break;
    pick.push(i); left -= list[i].length;
  }
  return pick.sort((a, b) => a - b).map((i) => list[i]).join(" ");
}

/** What kind of answer the question wants – said to the AI right before the question. "" = nothing clear. */
export function answerHint(question: string): string {
  const q = question.trim(), l = q.toLowerCase(), out: string[] = [];
  if (/\b(?:was|welche\w*|wer) ist (?:besser|stärker|schneller|günstiger)\b|\bbesser\b.*\boder\b|\bunterschied\b|\bvergleich/i.test(q)) out.push("Entscheide dich oder nenne den wichtigsten Unterschied zuerst, dann knapp die Gründe");
  else if (/\b(?:lohnt|empfiehl|empfehl\w*|beste\w*|welche\w* .*(?:kaufen|nehmen|spielen))\b/i.test(q)) out.push("Eine klare Empfehlung zuerst, dann der Grund in einem Satz");
  else if (/\bwie ?viele\b/i.test(q)) out.push("Die Anzahl im ersten Satz");
  else if (MUCH.test(q)) out.push("Die Zahl mit Einheit im ersten Satz");
  else if (WHEN.test(q)) out.push("Das Datum oder die Zeit im ersten Satz");
  else if (/^(?:und )?(?:wer|wem|wen|wessen)\b/i.test(q)) out.push("Den Namen im ersten Satz");
  else if (/^(?:warum|wieso|weshalb|woran)\b/i.test(q)) out.push("Den Grund oder die wahrscheinlichste Ursache im ersten Satz");
  else if (/^(?:wie|womit)\b/i.test(q)) out.push("Das konkrete Vorgehen in kurzen Schritten, ohne Vorrede");
  else if (/^wo(?:hin|her)?\b/i.test(q)) out.push("Den Ort im ersten Satz");
  else if (/^(?:ist|sind|war|hat|haben|kann|kannst|können|könnte|gibt|geht|läuft|darf|muss|soll|sollte|wird|lässt|braucht|brauche|funktioniert|macht|kommt|stimmt)\b/i.test(l)) out.push("Ja oder Nein zuerst, dann die Begründung in einem Satz");
  if (out.length && /\bund (?:wer|wie|wann|wo|was|warum|welche\w*|wie ?viele?)\b/i.test(q)) out.push("Beantworte alle Teile der Frage");
  return out.length ? `[Gefragt ist: ${out.join(". ")}. Nichts dazu, was nicht gefragt wurde.]` : "";
}

/** Takes away what is wrapped around an answer: praise for the question, "laut den Quellen", source numbers. A named source ("Laut Nintendo") stays. */
export function tidyAnswer(raw: string): string {
  let s = raw.replace(/\s?\[\d{1,2}\](?=[\s.,;:!?)\]\[]|$)/g, "").trim();
  if (((s.match(/\*\*/g) ?? []).length) % 2) s = s.replace(/^\*\*(?=\S)/, "");   // opened, never closed
  for (let i = 0; i < 3; i++) {
    const n = s.replace(/^(?:(?:das ist )?(?:eine )?(?:sehr )?gute frage|gerne?|klar|natürlich|sicher|selbstverständlich|okay)\s*[!.,:–-]+\s+(?=\S)/i, "").trim()
      .replace(/^hier (?:ist|sind|kommt|kommen) (?:die |deine |eine |meine )?(?:kurze )?(?:antwort(?:en)?|infos?|informationen)\s*:\s*/i, "")
      .replace(/^(?:basierend auf|auf (?:grundlage|basis)(?: von)?|laut|gemäß|nach|aus|in) (?:den |der |deinen |diesen )?(?:vorliegenden |bereitgestellten |gegebenen |genannten |offenen )?(?:text(?:auszügen|auszug|en)?|auszügen|quellen?|daten|informationen|suchergebnissen)(?: \([^)]*\))?\s*[,:]?\s+/i, "");
    if (n === s || !n) break; s = n;
  }
  return s === raw.trim() ? s : s.charAt(0).toUpperCase() + s.slice(1);
}
