// JARVIS' shopping help: "Welche Gaming-Tastatur ist am besten?", "Monitor bis 300 Euro", "Preise vergleichen für Logitech G305".
// Honest about what it can do: it recommends from a hand-made shortlist (with rough price ranges and reasons) and gives SEARCH links to trusted
// price comparisons and shops (Geizhals and idealo sort by the cheapest price; Amazon and eBay too). It does NOT read live prices – the shops block
// automated access – so the exact price and "where is it cheapest today" is what the links show. Temu, AliExpress and similar are never suggested.
import { t } from "./i18n";
import type { AssistantAction, AssistantReply } from "./assistant";
import { BLOCKED, CAT_LABEL, CATALOG, SHOPS, TIER_LABEL, type Cat, type Pick } from "./shop-catalog";

const CAT_RX: [RegExp, Cat][] = [
  [/\b(tastatur\w*|keyboard\w*)\b/i, "tastatur"], [/\b(monitor\w*|bildschirm\w*|display\w*)\b/i, "monitor"], [/\b(maus|mäuse|maeuse|mouse|mice)\b/i, "maus"],
  [/\b(headset\w*|kopfh[öo]rer\w*)\b/i, "headset"], [/\b(controller\w*|gamepad\w*|joypad\w*)\b/i, "controller"],
];
const RECOMMEND = /\b(welche[rsmn]?|empfiehl\w*|empfehlung\w*|beste[rnms]?|gut(?:e|er|es|en)?|am\s+besten|vergleich\w*|kaufen|kauf|tipp\w*|günstig\w*|billig\w*|preis\w*|kostet|wie\s+teuer)\b/i;
const PRICE_WORDS = /\b(preis\w*\s*vergleich\w*|vergleich\w*\s+(?:die\s+)?preise?|preise?\s+vergleich\w*|am\s+(?:günstigsten|billigsten)|günstigste[rn]?\s+(?:preis|angebot|shop|anbieter)|wo\s+(?:kriege|bekomme|kaufe|finde)\s+ich)\b/i;

export type ShopIntent = { kind: "recommend"; cat: Cat; budget: number | null } | { kind: "compare"; product: string } | { kind: "blocked" };

export function budgetFrom(q: string): number | null {
  const m = /\b(?:bis|unter|maximal|max\.?|h[öo]chstens|f[üu]r|budget(?:\s+von)?|um\s+die|etwa|ca\.?)\s*(\d{2,4})(?:[.,]\d+)?\s*(?:€|euro|eur)?/i.exec(q) ?? /(\d{2,4})\s*(?:€|euro|eur)\s*(?:budget|max\w*)?/i.exec(q);
  const n = m ? +m[1] : null;
  return n && n >= 20 && n <= 5000 ? n : null;
}

/** The product named in "Preise vergleichen für X", "Wo bekomme ich X am günstigsten", "Was kostet X". */
export function productFrom(q: string): string | null {
  const s = q.trim().replace(/[?!.]+$/, "");
  const m = /(?:vergleich\w*\s+(?:die\s+)?preise?|preise?\s+vergleich\w*|preisvergleich)\s+(?:f[üu]r|von|bei|zu|:)\s+(.+?)(?:\s+(?:am\s+)?(?:günstigsten|billigsten).*)?$/i.exec(s)
    ?? /wo\s+(?:kriege|bekomme|kaufe|finde)\s+ich\s+(?:am\s+besten\s+|am\s+günstigsten\s+)?(?:die|den|das|eine?n?)?\s*(.+?)\s+(?:am\s+)?(?:günstigsten|billigsten|g[üu]nstig|billig)$/i.exec(s)
    ?? /(?:was|wie\s+viel)\s+kostet\s+(?:die|der|das|eine?n?)?\s*(.+?)(?:\s+(?:am\s+)?(?:günstigsten|billigsten).*)?$/i.exec(s)
    ?? /g[üu]nstigste[rn]?\s+(?:preis|angebot)\s+(?:f[üu]r|von)\s+(.+)$/i.exec(s);
  const p = m?.[1]?.replace(/^(?:die|der|das|den|ein|eine|einen)\s+/i, "").replace(/\s+(?:bitte|mal|eigentlich)$/i, "").trim();
  return p && p.length >= 3 && p.length <= 80 ? p : null;
}

export function shopIntent(raw: string): ShopIntent | null {
  const q = raw.trim();
  if (BLOCKED.test(q) && /\b(kauf|bestell|shop|günstig|preis|link|empfiehl)\w*/i.test(q)) return { kind: "blocked" };
  const cat = CAT_RX.find(([r]) => r.test(q))?.[1];
  const compareWord = PRICE_WORDS.test(q);
  const product = productFrom(q);
  // "Preise vergleichen für Logitech G305" – a named product beats the category.
  if (compareWord && product && !(cat && new RegExp(`^(?:die\\s+|eine?n?\\s+)?(?:gaming[- ]?)?${CAT_RX.find(([, c]) => c === cat)![0].source.slice(2, -2)}$`, "i").test(product))) return { kind: "compare", product };
  if (cat && RECOMMEND.test(q) && !/\b(sound|musik|spiel(?:e|en)?\s+(?:mit|auf))\b/i.test(q)) return { kind: "recommend", cat, budget: budgetFrom(q) };
  if (compareWord && product) return { kind: "compare", product };
  return null;
}

const eur = (a: number, b: number) => `${a}–${b} €`;
const link = (label: string, url: string): AssistantAction => ({ kind: "openUrl", label, params: { url } });
const short = (s: string) => (s.length > 22 ? s.slice(0, 21) + "…" : s);

/** Picks that fit the budget (cheapest of all if none do). Order: as in the list (cheap → expensive). */
export function pickFor(cat: Cat, budget: number | null): { fits: Pick[]; best: Pick | null; tooCheap: boolean } {
  const all = CATALOG[cat];
  if (budget == null) return { fits: all, best: all.find((p) => p.tier === "preis-leistung") ?? all[0], tooCheap: false };
  const fits = all.filter((p) => p.min <= budget);
  if (!fits.length) return { fits: [all[0]], best: null, tooCheap: true };
  const best = [...fits].reverse().find((p) => p.max <= budget * 1.1) ?? fits[0];
  return { fits, best, tooCheap: false };
}

const NOTE = "Ich lese keine Live-Preise (die Shops sperren automatische Abfragen): Die Preise sind grobe Richtwerte (Stand Anfang 2026). Den aktuellen günstigsten Preis zeigen Geizhals und idealo – sortiert nach Preis.";
const TRUST = "Nur vertrauenswürdige Quellen: Geizhals, idealo, Amazon, eBay und große Shops wie Alternate, Mindfactory, Caseking, MediaMarkt, Saturn. Temu, AliExpress & Co. schlage ich nicht vor.";

export function recommendReply(cat: Cat, budget: number | null): AssistantReply {
  const { fits, best, tooCheap } = pickFor(cat, budget);
  const label = CAT_LABEL[cat];
  const lines: string[] = [];
  if (tooCheap) lines.push(t("Für {b} € finde ich in meiner Liste keine gute {c}. Die günstigste Empfehlung kostet ab etwa {p} €:", { b: budget ?? 0, c: label, p: fits[0].min }));
  else lines.push(budget ? t("🛒 {c} – Empfehlungen bis {b} €:", { c: label, b: budget }) : t("🛒 {c} – meine Empfehlungen:", { c: label }));
  fits.forEach((p, i) => lines.push(`${i + 1}. ${p.name} – ${eur(p.min, p.max)} – ${TIER_LABEL[p.tier]}${p === best ? " ⭐" : ""}\n   ✅ ${p.why}\n   ⚠️ ${p.con}`));
  if (best && !tooCheap) lines.push(t("⭐ Mein Tipp{b}: {n} – weil {w}", { b: budget ? t(" für {b} €", { b: budget }) : "", n: best.name, w: best.why.charAt(0).toLowerCase() + best.why.slice(1) }));
  lines.push(`💡 ${t(NOTE)}`);
  lines.push(`🔒 ${t(TRUST)}`);
  const actions: AssistantAction[] = [];
  const top = (best && !tooCheap ? [best, ...fits.filter((p) => p !== best)] : fits).slice(0, 3);
  top.forEach((p, i) => {
    for (const id of i === 0 ? ["geizhals", "idealo", "amazon", "ebay"] : ["geizhals", "amazon"]) { const s = SHOPS.find((x) => x.id === id)!; actions.push(link(`${s.name}: ${short(p.name)}`, s.url(p.q))); }
  });
  return { text: lines.join("\n"), actions, sources: [t("Eigene Auswahl (Richtpreise) · Links zu Geizhals, idealo, Amazon, eBay")], suggestions: [], mode: "device" };
}

export function compareReply(product: string): AssistantReply {
  const text = [
    t("🔎 Preisvergleich für „{p}“:", { p: product }),
    t("Ich öffne dir die Suche bei den Vergleichsseiten und Shops – dort siehst du den aktuellen Preis. Geizhals und idealo zeigen die günstigsten Händler zuerst."),
    `💡 ${t("Bei eBay lohnt ein Blick auf Neuware und gut bewertete Verkäufer (Käuferschutz); bei Amazon darauf, ob Amazon selbst oder ein Marktplatz-Händler verkauft.")}`,
    `🔒 ${t(TRUST)}`,
  ].join("\n");
  return { text, actions: SHOPS.map((s) => link(`${s.name}${s.compare ? " ★" : ""}`, s.url(product))), sources: [t("Links zu Geizhals, idealo, Amazon, eBay und großen Shops")], suggestions: [], mode: "device" };
}

export const blockedReply = (): AssistantReply => ({ text: t("Temu, AliExpress und ähnliche Seiten schlage ich nicht vor – dort sind Qualität, Fälschungen und Käuferschutz zu unsicher. Frag mich nach dem Produkt, dann vergleiche ich bei Geizhals, idealo, Amazon, eBay und großen deutschen Shops."), actions: [], sources: [], suggestions: [], mode: "device" });

const NO_KEY = "💡 Für echte Live-Preise und aktuelle Tests brauche ich einen kostenlosen Websuche-Schlüssel (zum Beispiel Tavily): KI-Verwaltung → Websuche. Bis dahin: meine Auswahl und Links.";
const withHint = (r: AssistantReply): AssistantReply => ({ ...r, text: r.text + "\n" + t(NO_KEY) });

/** Live first (trusted shops/test sites through the user's web search), then the hand-made list as fallback. */
export async function shopAnswer(q: string, search: import("./jarvis-shop-live").Searcher | null = null, verify: import("./jarvis-shop-live").Verifier | null = null): Promise<AssistantReply | null> {
  const i = shopIntent(q); if (!i) return null;
  if (i.kind === "blocked") return blockedReply();
  const live = await import("./jarvis-shop-live");
  try {
    if (search) {
      if (i.kind === "compare") { const r = await live.liveCompare(i.product, search, verify); if (r) return r; }
      else { const p = pickFor(i.cat, i.budget).best; const r = await live.liveRecommend(i.cat, i.budget, search, p ? { name: p.name, q: p.q } : null, verify); if (r) return r; }
    }
  } catch { /* fall back */ }
  const base = i.kind === "compare" ? compareReply(i.product) : recommendReply(i.cat, i.budget);
  return search ? base : withHint(base);
}
