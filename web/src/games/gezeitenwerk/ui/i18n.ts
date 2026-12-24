import { TEXTS } from "../data/lang/texts";
import { storyDe } from "../data/lang/story.de";
import { storyEn } from "../data/lang/story.en";
export type Lang = "de" | "en";
let lang: Lang = "de"; const S: Record<Lang, Record<string, string>> = { de: storyDe, en: storyEn };
export const setLang = (l: Lang) => { lang = l; }; export const getLang = () => lang;
export const hasText = (k: string) => k in TEXTS || k in S.de;
/** text by key; {0}, {1} … are filled in */
export function t(k: string, ...a: (string | number)[]): string { const x = TEXTS[k]; let s = x ? x[lang === "de" ? 0 : 1] : S[lang][k]; if (s === undefined) { missing.add(k); s = k; } return a.length ? s.replace(/\{(\d)\}/g, (_, i) => String(a[+i] ?? "")) : s; }
export const missing = new Set<string>();
const nf: Partial<Record<string, Intl.NumberFormat>> = {};
export const num = (n: number, d = 0) => (nf[lang + d] ??= new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-US", { maximumFractionDigits: d })).format(Math.abs(n) < 1e-9 ? 0 : n);
export const clock = (s: number) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), q = s % 60; return h ? `${h}:${String(m).padStart(2, "0")}:${String(q).padStart(2, "0")}` : `${m}:${String(q).padStart(2, "0")}`; };
