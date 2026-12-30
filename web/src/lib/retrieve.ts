// Finding the right place, not just the right page: which words of a question to search for, and which paragraphs of a page answer it.
// Used by grounding.ts and more-sources.ts; the PC does the same in companion/…/Retrieve.cs.

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");
/** Words that say how somebody asks, not what about. */
const FILLER = new Set(("der die das den dem des ein eine einen einem einer eines und oder aber auch als am an auf aus bei beim bis da dann dabei dafur damit daran darin davon dazu dass doch dort durch er es sie ihr ihn ihm ihre fur gegen hat habe haben hatte ich im in ins ist sind war waren wird werden wurde wurden kann kannst konnen konnte soll sollte muss muss man mehr mein meine meinen meinem meiner mich mir mit nach nicht noch nur ob ohne schon sehr sich so trotz tun um uns unter vom von vor was welche welcher welches welchen welchem wenn wer wie wieviel wieso weshalb warum wann wo woher wohin wir zu zum zur zwischen " +
  "bitte mal gerade jetzt heute gestern morgen aktuell aktuelle aktuellen aktueller derzeit momentan neu neue neuen neues neueste neuesten neuste neusten news nachrichten nachste nachsten letzte letzten passiert passieren eigentlich genau immer uberhaupt " +
  "finde finden findet bekomme bekommen bekommt mache machen macht gehe gehen geht komme kommen kommt raus rein lauft laufen brauche brauchen braucht benotige nutze nutzen benutzen besiege besiegen besiegt schaffe schaffen erklar erklare erklaren sag sage zeig zeige gib gibt hilf hilfe helfen empfiehlst empfehlen " +
  "schnell schneller schnellsten einfach einfachsten leicht am besten gut guter gute besser beste bester bestes besten serie serien folge folgen staffel episode spiel spiele spielen zocken gewonnen gewinnt gewinnen heisst bedeutet bedeutung unterschied " +
  "alt hoch gross lang breit schwer weit tief teuer viel viele wenig dauert dauer kostet kosten heiss " +
  "the a an of in on for to is are was how what why when where who which do does i my me can best way get find use").split(" "));

/** The words that matter, most telling first kept in their order: names, things, numbers. */
export function terms(q: string, max = 4): string[] {
  const all = q.replace(/[?!.,;:()"„“”»«/]/g, (c, i: number) => (/[.,]/.test(c) && /\d/.test(q[i - 1] ?? "") && /\d/.test(q[i + 1] ?? "") ? c : " ")).split(/\s+/).filter(Boolean);
  const good = all.filter((w) => !FILLER.has(norm(w)));
  if (good.length <= max) return good.length ? good : all.slice(0, max);
  // Too many: names (capital letter), numbers and long words tell more than the rest.
  const weight = (w: string) => (/^[A-ZÄÖÜ0-9]/.test(w) ? 3 : 0) + (/\d/.test(w) ? 2 : 0) + Math.min(w.length, 12) / 6;
  const keep = new Set([...good].sort((a, b) => weight(b) - weight(a)).slice(0, max));
  return good.filter((w) => keep.has(w)).slice(0, max);
}
/** Searches to try one after the other: all words, then fewer. */
export function tries(t: string[]): string[] {
  const long = [...t].sort((a, b) => b.length - a.length);
  return [...new Set([t.join(" "), t.length > 2 ? t.filter((w) => long.slice(0, 2).includes(w)).join(" ") : "", t.length > 1 ? long[0] : ""])].filter((x) => x.length > 1);
}
/** 1 when a title is exactly the thing asked about ("Axolotl"), less the more it adds. */
export const exact = (title: string, t: string[]) => { const n = norm(title.replace(/\s*\(.*?\)$/, "").replace(/^\w+:/, "")); return t.some((w) => n === norm(w) || stem(n) === stem(w)) || n === norm(t.join(" ")) ? 1 : 0; };
const stem = (w: string) => { const n = norm(w); return n.length > 6 ? n.slice(0, -2) : n.length > 4 ? n.slice(0, -1) : n; };
/** Share of the words that a text contains, 0–1 (beginnings count: "Diamant" is in "Diamanterz"). */
export function matches(text: string, t: string[]): number { if (!t.length) return 0; const n = norm(text); return t.filter((w) => n.includes(stem(w))).length / t.length; }

/** What somebody wants to do, and the words with which a page writes about it. */
const INTENT: [RegExp, RegExp][] = [
  [/\b(wo|find\w*|bekomm\w*|farm\w*|where|abbau\w*)\b/i, /vorkommen|gewinnung|fundort|h[äa]ufigsten|ebene|schicht|y[ -=]|spawn|locations?|found (in|at|on|near)|obtain|drops?|erh[äa]lt/i],
  [/\b(besieg\w*|t[öo]te\w*|boss\w*|schaff\w*|beat|kill|defeat)\b/i, /strateg|weak|schw[äa]ch|resist|phase|dodge|avoid|tactic|taktik|damage|angriff|attack/i],
  [/\b(werkzeug\w*|abbau\w*|tool)\b/i, /spitzhacke|pickaxe|werkzeug|abgebaut|tool|mined?/i],
  [/\b(bau\w*|herstell\w*|craft\w*|rezept\w*)\b/i, /rezept|recipe|craft|herstell|ingredient|zutat|materials?/i],
  [/\b(wann|erschein\w*|release|kommt)\b/i, /erschein|ver[öo]ffentlich|release|launch|termin/i],
  [/\b(wer|aktuell\w*|gerade|derzeit)\b/i, /amtierend|derzeit|aktuell|incumbent|current|seit dem/i],
  [/\b(alt|lebenserwartung)\b/i, /lebenserwartung|jahre alt|alter|lifespan/i],
];
export const intent = (question: string, text: string): number => INTENT.reduce((n, [q, x]) => n + (q.test(question) && x.test(text) ? 1 : 0), 0);

/** The paragraphs of a page that fit the question best, in the order of the page, with the start of the page as context. */
export function bestParts(text: string, question: string, t: string[], max = 900): string {
  const parts: string[] = []; let head = "";
  for (const raw of text.split(/\n+/)) {
    const line = raw.replace(/\s+/g, " ").trim(); if (!line) continue;
    const h = /^=+\s*(.+?)\s*=+$/.exec(line); if (h) { head = h[1]; continue; }
    const s = head ? `${head}: ${line}` : line; head = "";
    if (parts.length && parts[parts.length - 1].length + s.length < 420) parts[parts.length - 1] += " " + s; else for (let i = 0; i < s.length; i += 700) parts.push(s.slice(i, i + 700));
  }
  if (!parts.length) return "";
  // What is asked for beyond the topic: "schnellsten", "Werkzeug", "besiegen" – and for "wann" a date, for "wie viel" a number.
  const extra = question.split(/[^\p{L}\d]+/u).filter((w) => w.length > 4 && !t.includes(w) && !FILLER.has(norm(w))), when = /^\s*(ab |seit |bis )?wann\b|erschein|release/i.test(question), much = /wie ?viel|wie (hoch|gro|lang|schwer|alt|weit|tief)/i.test(question);
  const score = (p: string, i: number) => matches(p, t) * 3 + matches(p, extra) * 2 + (when && /\b(19|20)\d\d\b/.test(p) ? 1 : 0) + (much && /\d/.test(p) ? 0.6 : 0) + Math.min(intent(question, p), 2) * 1.2 + (i === 0 ? 1.4 : 0);
  const top = parts.map((p, i) => ({ p, i, s: score(p, i) })).sort((a, b) => b.s - a.s).slice(0, 3); const out: typeof top = []; let left = max;
  for (const x of top) { if (left < 80) break; if (x.s <= 1.4 && out.length) continue; out.push({ ...x, p: x.p.slice(0, left) }); left -= x.p.length; }
  return out.sort((a, b) => a.i - b.i).map((x) => x.p).join(" … ");
}
/** Plain text of a rendered wiki page (for wikis that have no text service): tables, scripts and notes are left out. */
export function plainHtml(html: string): string {
  return html.replace(/<(style|script|table|sup|figure|noscript)\b[\s\S]*?<\/\1>/gi, " ").replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, _n, x: string) => `\n== ${x.replace(/<[^>]*>/g, "").trim()} ==\n`).replace(/<\/(p|li|div|dd|dt)>/gi, "\n").replace(/<[^>]*>/g, "")
    .replace(/&nbsp;|&#160;/g, " ").replace(/&quot;|&#34;/g, "\"").replace(/&#39;|&#039;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\[edit\]|\[Bearbeiten[^\]]*\]/gi, "");
}
