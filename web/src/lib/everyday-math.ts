// Sums people ask while gaming, calculated exactly instead of guessed by an AI: discounts and how long a download takes.
import { t } from "./i18n";

const num = (s: string) => Number(s.replace(/\.(?=\d{3}\b)/g, "").replace(",", "."));
const eur = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

function discount(q: string): string | null {
  const price = /(\d+(?:\.\d{3})*(?:,\d{1,2})?|\d+\.\d{2})\s*(?:€|euro\b|eur\b)/i.exec(q), pct = /(\d{1,2}(?:[.,]\d+)?)\s*(?:%|prozent)/i.exec(q);
  if (!price || !pct || !/\b(rabatt|reduziert|günstiger|billiger|nachlass|sale|runtergesetzt|heruntergesetzt|weniger)\b/i.test(q)) return null;
  const p = /^\d+\.\d{2}$/.test(price[1]) ? Number(price[1]) : num(price[1]), k = num(pct[1]); if (!(p > 0) || !(k > 0 && k < 100)) return null;
  const pay = Math.round(p * (100 - k)) / 100;
  return t("Du zahlst {b}. Das sind {s} weniger als {a}.", { b: eur(pay), s: eur(Math.round((p - pay) * 100) / 100), a: eur(p) });
}
function download(q: string): string | null {
  const size = /(\d+(?:[.,]\d+)?)\s*(tb|gb|mb|gigabyte|megabyte|terabyte|gigs?)\b/i.exec(q), speed = /(\d+(?:[.,]\d+)?)\s*(gbit|mbit|kbit|gbps|mbps|mb\/s|mbyte\/s|megabit|gigabit|megabyte pro sekunde)(?:\/s|s)?/i.exec(q);
  if (!size || !speed || size.index === speed.index) return null;
  const dec = (s: string) => Number(s.replace(",", ".")), u = size[2].toLowerCase(), v = speed[2].toLowerCase();
  const megabytes = dec(size[1]) * (/^t/.test(u) ? 1e6 : /^g/.test(u) ? 1000 : 1), bytes = /mb\/s|mbyte|megabyte/.test(v);
  const perSecond = dec(speed[1]) * (/^g/.test(v) ? 1000 : /^k/.test(v) ? 0.001 : 1) / (bytes ? 1 : 8);
  if (!(megabytes > 0) || !(perSecond > 0)) return null;
  const s = Math.round(megabytes / perSecond), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const part = (n: number, one: string, more: string) => (n ? `${n} ${n === 1 ? one : more}` : "");
  const span = (h ? [part(h, t("Stunde"), t("Stunden")), part(m, t("Minute"), t("Minuten"))] : [part(m, t("Minute"), t("Minuten")), m < 10 ? part(r, t("Sekunde"), t("Sekunden")) : ""]).filter(Boolean).join(" ") || t("weniger als eine Sekunde");
  return t("Etwa {z} – bei voller Leitung ({v} MB pro Sekunde). In der Praxis dauert es oft etwas länger.", { z: span, v: perSecond.toLocaleString("de-DE", { maximumFractionDigits: 1 }) });
}
export const everydayMath = (q: string): string | null => (q.length > 200 ? null : discount(q) ?? download(q));
