// "Übersetze 'Guten Morgen' ins Spanische" – with MyMemory (api.mymemory.translated.net): free, no account, open to browsers. Only the text the person
// asks to translate is sent (nothing else, no identity), and only when they ask for a translation.
import { t } from "./i18n";
import type { AssistantReply } from "./assistant";

const LANGS: Record<string, string> = { englisch: "en", english: "en", deutsch: "de", spanisch: "es", französisch: "fr", franzoesisch: "fr", italienisch: "it", türkisch: "tr", tuerkisch: "tr", polnisch: "pl", russisch: "ru", niederländisch: "nl", niederlaendisch: "nl", holländisch: "nl", portugiesisch: "pt", schwedisch: "sv", dänisch: "da", japanisch: "ja", chinesisch: "zh-CN", koreanisch: "ko", griechisch: "el", ukrainisch: "uk", arabisch: "ar" };
const LABEL: Record<string, string> = Object.fromEntries(Object.entries(LANGS).filter(([k]) => !/oe|ae|ue|english/.test(k) || k === "english").map(([k, v]) => [v, k.charAt(0).toUpperCase() + k.slice(1)]));
export const MAX_TRANSLATE = 300;

export interface TranslateIntent { text: string; to: string; from: string }
export function translateIntent(raw: string): TranslateIntent | null {
  const q = raw.trim().replace(/[?!]+$/, "");
  const lang = "(" + Object.keys(LANGS).join("|") + ")";
  let m = new RegExp(`^(?:kannst du\\s+)?(?:bitte\\s+)?(?:übersetz\\w*|translate)\\s+(?:mir\\s+)?(?:bitte\\s+)?["„'«]?(.+?)["“'»]?\\s+(?:ins|in\\s+(?:das|die)|in|auf|nach|zu)\\s+(?:das\\s+)?${lang}e?\\b`, "i").exec(q);
  if (!m) m = new RegExp(`^wie\\s+(?:sagt|heißt|schreibt)\\s+man\\s+["„'«]?(.+?)["“'»]?\\s+(?:auf|in|im|ins)\\s+${lang}e?\\b`, "i").exec(q);
  if (!m) {
    // No language named: German becomes English, English becomes German. "… auf Klingonisch" is a language that is not on offer.
    const p = /^(?:kannst du\s+)?(?:bitte\s+)?(?:übersetz\w*|translate)(?:\s+mir)?(?:\s+bitte)?\s*:?\s+["„'«]?(.+?)["“'»]?$/i.exec(q);
    if (!p || p[1].length > MAX_TRANSLATE || /\s(?:ins|auf|in)\s+\S+isch(?:e)?$/i.test(p[1]) || /^(?:das|die|diese\w*|den)\s*(?:text|seite|satz)?$/i.test(p[1])) return null;
    const english = (p[1].match(/\b(?:the|is|are|you|with|and|my|what|how|to|of|need|this|it)\b/gi) ?? []).length > (p[1].match(/\b(?:der|die|das|ist|und|ich|du|mit|ein|eine|nicht|wie|was|zu|wir|es)\b/gi) ?? []).length;
    return { text: p[1].trim(), from: english ? "en" : "de", to: english ? "de" : "en" };
  }
  const to = LANGS[m[2].toLowerCase()];
  const text = m[1].trim();
  if (!to || !text || text.length > MAX_TRANSLATE) return null;
  return { text, to, from: to === "de" ? "en" : "de" };
}

export async function translateAnswer(i: TranslateIntent, f: typeof fetch = fetch): Promise<AssistantReply | null> {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 7000);
  try {
    const r = await f(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(i.text)}&langpair=${i.from}|${i.to}`, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (!r.ok) return null;
    const j = (await r.json()) as { responseData?: { translatedText?: string }; responseStatus?: number | string };
    const out = j.responseData?.translatedText?.trim();
    if (!out || Number(j.responseStatus) !== 200 || /MYMEMORY WARNING|INVALID/i.test(out)) return null;
    const txt = out.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    return { text: `🌍 ${LABEL[i.to] ?? i.to}: ${txt}`, actions: [], sources: [t("MyMemory (frei, ohne Konto) – nur dein Text wurde gesendet")], suggestions: [], mode: "device" };
  } catch { return null; } finally { clearTimeout(timer); }
}
