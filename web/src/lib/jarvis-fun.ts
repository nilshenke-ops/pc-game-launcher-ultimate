// More everyday helpers for the JARVIS chat, all on this device (no key, no PC, no AI): a joke or a fun fact on request, a strong random
// password (made here with the browser's secure random generator – it is never sent anywhere or stored) and small date calculations
// ("Welcher Wochentag ist der 24.12.2027?", "Was ist in 100 Tagen?", "Wie viele Tage bis 01.03.?").
import { t } from "./i18n";
import type { AssistantReply } from "./assistant";

const reply = (text: string, sources: string[] = []): AssistantReply => ({ text, actions: [], sources, suggestions: [], mode: "device" });

export const JOKES = [
  "Warum können Geister so schlecht lügen? Weil man durch sie hindurchsehen kann.",
  "Was macht ein Pirat am Computer? Er drückt die Enter-Taste.",
  "Wie nennt man einen Bumerang, der nicht zurückkommt? Stock.",
  "Warum nehmen Programmierer immer eine Leiter mit? Damit sie auf höhere Ebenen kommen.",
  "Was sagt der große Stift zum kleinen Stift? Wachs-mal-stift!",
  "Warum ging der Gamer zum Arzt? Er hatte zu viele Lags im Bein.",
  "Treffen sich zwei Magnete. Sagt der eine: „Ich weiß gar nicht, was ich anziehen soll.“",
  "Was ist grün und klopft an die Tür? Ein Klopfsalat.",
  "Warum ist der Schachspieler so entspannt? Er hat alles im Griff – und immer einen Zug Vorsprung.",
  "Was sagt ein Creeper, wenn er jemanden mag? „Du bist die Sprengkraft meines Lebens.“",
  "Warum ist der Computer nie hungrig? Er hat genug Bytes.",
  "Was ist der Lieblingssport von Zahlen? Mathe-Ball.",
  "Wie heißt ein Spanier ohne Auto? Carlos.",
  "Warum wurde der Server so müde? Er hatte zu viele Anfragen und keinen Neustart.",
];
export const FACTS = [
  "Minecraft ist eines der meistverkauften Videospiele aller Zeiten – mit weit über 300 Millionen verkauften Exemplaren.",
  "Nintendo wurde 1889 gegründet – damals als Hersteller von Spielkarten.",
  "Super Mario hieß in der Entwicklung zuerst „Jumpman“.",
  "Tetris wurde 1984 von Alexei Paschitnow entwickelt.",
  "Das Wort „Schach“ kommt vom persischen „Schah“ für König.",
  "Nach nur drei Zügen pro Seite gibt es im Schach schon über neun Millionen mögliche Stellungen.",
  "Die erste Computermaus von Douglas Engelbart (1964) war aus Holz.",
  "Ein Tag auf der Venus dauert länger als ein Venusjahr.",
  "Oktopusse haben drei Herzen.",
  "Honig verdirbt praktisch nie – man hat essbaren Honig in uralten Gräbern gefunden.",
  "Bananen sind botanisch gesehen Beeren, Erdbeeren dagegen nicht.",
  "Haie gibt es schon länger als Bäume.",
  "„Pong“ erschien 1972 und gilt als eines der ersten erfolgreichen Videospiele.",
];
const order = (n: number) => Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
const bag: Record<string, number[]> = {};
/** Every entry once before any repeats. */
function pick(key: string, list: string[]): string {
  if (!bag[key]?.length) bag[key] = order(list.length);
  return list[bag[key].pop()!];
}

export const asksJoke = (q: string) => /\b(witz|witze|scherz)\b/i.test(q) && /\b(erz[äa]hl|sag|kennst|gib|mach|bring|noch|lustig|zeig)\w*|\bein\b/i.test(q) || /\bbring mich zum lachen\b/i.test(q);
export const asksFact = (q: string) => /\b(fun\s*fact|wusstest du|zufallsfakt\w*|interessante\w* fakt\w*|erz[äa]hl mir (?:was|etwas) (?:interessantes|spannendes))\b/i.test(q) || /\b(fakt|fakten)\b/i.test(q) && /\b(zuf[äa]llig\w*|interessant\w*|lustig\w*|nenn|erz[äa]hl|gib)\w*/i.test(q);

export type PasswordOpts = { length: number; symbols: boolean };
export function passwordIntent(raw: string): PasswordOpts | null {
  const q = raw.toLowerCase();
  if (!/\b(passwort|kennwort|password)\b/.test(q) || !/\b(erstell|generier|gib|mach|zufall|sicher|neu|erzeug|bau|schlag)\w*/.test(q) || /\b(vergessen|ändern|aendern|zurücksetzen|merk|speicher|zeig mein)\w*/.test(q)) return null;
  const m = /(\d{1,3})\s*(?:zeichen|stellen|buchstaben)/.exec(q);
  return { length: Math.max(8, Math.min(64, m ? +m[1] : 16)), symbols: !/\bohne\s+sonderzeichen\b/.test(q) };
}
const LOWER = "abcdefghijkmnopqrstuvwxyz", UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ", DIGIT = "23456789", SYM = "!#$%&*+-=?@_";   // look-alike characters (l, I, 1, O, 0) left out
function rnd(n: number): number {
  const lim = Math.floor(0x100000000 / n) * n; const a = new Uint32Array(1);
  do { crypto.getRandomValues(a); } while (a[0] >= lim);
  return a[0] % n;
}
export function makePassword(o: PasswordOpts): string {
  const sets = [LOWER, UPPER, DIGIT, ...(o.symbols ? [SYM] : [])], all = sets.join("");
  const out = sets.map((s) => s[rnd(s.length)]);                    // at least one of each kind
  while (out.length < o.length) out.push(all[rnd(all.length)]);
  for (let i = out.length - 1; i > 0; i--) { const j = rnd(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out.join("");
}

// ---------------------------------------------------------------- dates
const day = (d: Date) => d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
/** "24.12.2027", "24.12." (this or next year), "1. März 2027" → Date at noon, or null. */
export function parseDate(s: string, now: Date): Date | null {
  const M: Record<string, number> = { januar: 0, februar: 1, märz: 2, maerz: 2, april: 3, mai: 4, juni: 5, juli: 6, august: 7, september: 8, oktober: 9, november: 10, dezember: 11 };
  let d: number, mo: number, y: number | null;
  let m = /(\d{1,2})\.\s*(\d{1,2})\.(?:\s*(\d{2,4}))?/.exec(s);
  if (m) { d = +m[1]; mo = +m[2] - 1; y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : null; }
  else {
    m = new RegExp(`(\\d{1,2})\\.?\\s*(${Object.keys(M).join("|")})(?:\\s+(\\d{4}))?`, "i").exec(s);
    if (!m) return null;
    d = +m[1]; mo = M[m[2].toLowerCase()]; y = m[3] ? +m[3] : null;
  }
  if (d < 1 || d > 31 || mo < 0 || mo > 11) return null;
  const mk = (yy: number) => { const x = new Date(yy, mo, d, 12); return x.getMonth() === mo && x.getDate() === d ? x : null; };
  if (y !== null) return mk(y);
  const a = mk(now.getFullYear());
  return a && a.getTime() >= new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0).getTime() ? a : mk(now.getFullYear() + 1);
}
export function dateAnswer(q: string, now = new Date()): string | null {
  const s = q.toLowerCase().replace(/[?!]+$/, "");
  const rel = /\b(?:in|vor)\s+(\d{1,5})\s+(tag(?:en)?|wochen?|monat(?:en)?)\b/.exec(s);
  if (rel && /\b(was|welcher|welches|welchen|datum|wann|wochentag)\b/.test(s)) {
    const n = +rel[1] * (rel[2].startsWith("woche") ? 7 : 1), past = rel[0].startsWith("vor");
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    if (rel[2].startsWith("monat")) d.setMonth(d.getMonth() + (past ? -1 : 1) * +rel[1]); else d.setDate(d.getDate() + (past ? -n : n));
    return t("{p} {n} {u} ist {d}.", { p: past ? t("Vor") : t("In"), n: rel[1], u: rel[2], d: day(d) });
  }
  if (/\b(welcher|welchen)\s+wochentag\b|\bwas\s+f[üu]r\s+ein\s+wochentag\b|\bwochentag\b/.test(s)) {
    const d = parseDate(s, now); if (!d) return null;
    return t("Der {d} ist ein {w}.", { d: d.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }), w: d.toLocaleDateString("de-DE", { weekday: "long" }) });
  }
  if (/\bwie\s+(?:viele|lange)\s+(?:tage?|wochen)\b.*\b(?:bis|seit)\b/.test(s) && /\d\.\s*\d|\d\.?\s*(?:januar|februar|märz|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)/.test(s)) {
    const d = parseDate(s, now); if (!d) return null;
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    const n = Math.round((d.getTime() - today.getTime()) / 86_400_000);
    if (n === 0) return t("Das ist heute!");
    return n > 0 ? t("Bis zum {d} sind es {n} Tage (etwa {w} Wochen).", { d: day(d), n, w: (n / 7).toFixed(1).replace(".", ",") }) : t("Der {d} ist {n} Tage her.", { d: day(d), n: -n });
  }
  return null;
}

/**
 * Greetings, thanks and "how are you" are answered on the spot, on this device – never through an AI service that may be busy or need a wait.
 * Only a message that is nothing but the greeting counts ("Hallo, starte Steam" goes on to the normal routing).
 */
export function smallTalk(q: string, now = new Date()): string | null {
  const s = q.toLowerCase().replace(/[!?.,;:…\u{1F300}-\u{1FAFF}\u2600-\u27BF]+/gu, " ").replace(/\s+/g, " ").trim();
  if (!s || s.length > 40) return null;
  const h = now.getHours(), day = h < 5 ? t("Gute Nacht") : h < 11 ? t("Guten Morgen") : h < 18 ? t("Guten Tag") : t("Guten Abend");
  const name = "(?:\\s+(?:jarvis|jarvi|computer))?";
  if (new RegExp(`^(?:hallo|hi|hey|hej|huhu|servus|moin|moin moin|na|tach|grüß dich|gruß dich|hallo zusammen|hello|yo|jo|hi there)${name}(?:\\s+(?:du|da))?$`).test(s)) return `${t("Hallo! 👋")} ${day} – ${t("ich bin JARVIS. Sag mir z. B. „Starte Steam“, „Was kann ich heute spielen?“ oder stell mir irgendeine Frage.")}`;
  if (/^(?:guten (?:morgen|tag|abend)|gute nacht|morgen|abend|mahlzeit)(?: jarvis)?$/.test(s)) return `${day}! 👋 ${t("Was kann ich für dich tun?")}`;
  if (/^(?:danke|dankeschön|danke schön|vielen dank|dankee?|thx|thanks|thank you|super danke|danke dir|danke jarvis|cool danke|(?:danke )?(?:jarvis )?du bist (?:super|toll|cool|der beste|klasse|genial)|gut gemacht|danke für (?:die|deine) hilfe)$/.test(s)) return t("Gern geschehen! 😊");
  if (/^(?:wie geht(?:'| i|’)?s(?: dir)?|wie geht es dir|alles gut|alles klar|was geht|was geht ab|na wie geht(?:'| i|’)?s)(?: jarvis| so)?$/.test(s)) return t("Mir geht es gut, danke! 😊 Und dir? Sag mir, was du spielen oder wissen willst.");
  if (/^(?:was kannst du(?: alles)?|was kannst du so|hilfe|hilf mir|help|was geht hier|was machst du|was kann ich dich fragen|was kann ich sagen)(?: jarvis)?$/.test(s)) return t("Ich kann zum Beispiel: Spiele und Apps starten, Profile aktivieren, Sounds abspielen, Timer und Listen führen, Spielepreise und Zeiten nennen, Tipps zu Spielen geben, Schach analysieren, Texte übersetzen und allgemeine Fragen beantworten. Einiges davon braucht den verbundenen PC. Frag einfach drauflos.");
  if (/^(?:mir ist langweilig|ich langweile mich|langweilig|bin gelangweilt)$/.test(s)) return t("Dann los! Frag mich „Was kann ich heute spielen?“, lass dir einen Witz oder Fun-Fakt erzählen („Erzähl einen Witz“) oder starte eine Runde Schach.");
  if (/^(?:wer bist du|was bist du|wie heißt du|wie heisst du|stell dich vor)$/.test(s)) return t("Ich bin JARVIS, der Assistent deiner Spielezentrale: Ich starte Spiele und Apps, beantworte Fragen, gebe Tipps und steuere deinen PC – sobald er verbunden ist.");
  if (/^(?:tschüss|tschüs|tschau|ciao|bye|bis später|bis dann|auf wiedersehen|gute nacht jarvis|bis bald)$/.test(s)) return t("Bis später! 👋");
  return null;
}

/** The first fun helper that fits, or null. */
export function funAnswer(q: string, now = new Date()): AssistantReply | null {
  const st = smallTalk(q, now); if (st) return reply(st);
  const p = passwordIntent(q);
  if (p) return reply(`🔐 ${makePassword(p)}\n${t("Zufällig auf diesem Gerät erzeugt – nichts wird gespeichert oder gesendet. Es steht aber in diesem Chat: lösche das Gespräch, wenn du es benutzt hast.")}`);
  const d = dateAnswer(q, now); if (d) return reply(d);
  if (asksJoke(q)) return reply(`😄 ${pick("joke", JOKES)}`);
  if (asksFact(q)) return reply(`💡 ${pick("fact", FACTS)}`);
  return null;
}
