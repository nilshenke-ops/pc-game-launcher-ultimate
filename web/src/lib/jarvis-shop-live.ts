// Live shopping help: asks the web search (Tavily/Serper key of the user) ONLY on trusted shop domains, reads the price from each hit,
// ranks by price and gives DIRECT links to the product pages. Prices come from the search snippet, so they are marked as "laut Suchergebnis".
import { t } from "./i18n";
import type { AssistantAction, AssistantReply } from "./assistant";
import { CAT_LABEL, type Cat } from "./shop-catalog";
import { SHOP_DOMAINS, TEST_SITES, couponFrom, dropOutliers, fmtEur, hostOf, matchesProduct, pagePrice, priceFrom, shopFor, stars } from "./shop-trust";
import { CATALOG } from "./shop-catalog";

export interface Hit { title: string; url: string; content: string; host: string }
export type Searcher = (q: string, o: { domains?: string[]; max?: number }) => Promise<Hit[] | null>;
export type Verifier = (urls: string[]) => Promise<Map<string, string> | null>;
export interface Offer { verified?: boolean; shop: string; trust: number; note: string; price: number | null; url: string; title: string; coupon: ReturnType<typeof couponFrom> }

const short = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/** Trusted-shop hits → offers, cheapest first (hits without a price last). Product pages only; hits from unlisted hosts never get here. */
export function offersFrom(hits: Hit[], product?: string): Offer[] {
  const seen = new Set<string>(), out: Offer[] = [];
  for (const h of hits) {
    const host = hostOf(h.url); const info = host ? shopFor(host) : null;
    if (!host || !info || seen.has(h.url)) continue;
    seen.add(h.url);
    const text = `${h.title} ${h.content}`;
    if (product && !matchesProduct(product, text)) continue;
    out.push({ shop: info.name, trust: info.trust, note: info.note, price: priceFrom(text), url: h.url, title: h.title, coupon: couponFrom(text) });
  }
  return dropOutliers(out).sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
}

/** Checks the top offers on their real product pages: the page price replaces the snippet price (verified), a page that no longer shows the product is dropped. */
export async function verifyOffers(offers: Offer[], product: string, verify: Verifier | null): Promise<Offer[]> {
  if (!verify || !offers.length) return offers;
  const top = offers.slice(0, 5), pages = await verify(top.map((o) => o.url));
  if (!pages) return offers;
  const out: Offer[] = [];
  for (const o of top) {
    const text = pages.get(o.url);
    if (text == null) { out.push(o); continue; }
    if (!matchesProduct(product, text.slice(0, 4000))) continue;
    const pp = pagePrice(text);
    const c = couponFrom(text.slice(0, 6000)) ?? o.coupon;
    out.push(pp != null ? { ...o, price: pp, verified: true, coupon: c } : { ...o, coupon: c });
  }
  return [...out, ...offers.slice(5)].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
}

export const OFFER_NOTE = "✔ = Preis auf der Produktseite gelesen, sonst nur aus dem Suchergebnis – beides kann sich schnell ändern, prüf ihn beim Kauf. Rabattcodes habe ich nicht auf Gültigkeit geprüft.";

export function offerLines(offers: Offer[], max = 5): string[] {
  return offers.slice(0, max).map((o, i) => {
    const c = o.coupon ? `\n   🏷️ ${o.coupon.code ? t("Rabattcode laut Treffer: {c} ({x}) – nicht geprüft", { c: o.coupon.code, x: o.coupon.text }) : t("Hinweis auf Aktion: {x} – nicht geprüft", { x: o.coupon.text })}` : "";
    return `${i + 1}. ${o.shop} – ${o.price != null ? fmtEur(o.price) + (o.verified ? " ✔" : "") : t("Preis siehe Link")}${i === 0 && o.price != null ? " 🏆" : ""}\n   🔒 ${t("Vertrauen")} ${stars(o.trust)} – ${o.note}${c}`;
  });
}
export function offerActions(offers: Offer[], max = 5): AssistantAction[] {
  return offers.slice(0, max).map((o) => ({ kind: "openUrl", label: `${o.shop}${o.price != null ? " " + fmtEur(o.price) : ""}`, params: { url: o.url } }));
}

export async function liveCompare(product: string, search: Searcher, verify: Verifier | null = null): Promise<AssistantReply | null> {
  const hits = await search(`${product} kaufen Preis`, { domains: SHOP_DOMAINS, max: 10 });
  const offers = hits ? await verifyOffers(offersFrom(hits, product), product, verify) : [];
  if (!offers.length) return null;
  const text = [t("🔎 Preisvergleich für „{p}“ (live):", { p: product }), ...offerLines(offers), `💡 ${t(OFFER_NOTE)}`].join("\n");
  return { text, actions: offerActions(offers), sources: [...new Set(offers.map((o) => o.shop))].slice(0, 5), suggestions: [], mode: "device" };
}

/** Best products of a category: current test hits (only known test sites) + a live price check of the top static pick. */
export async function liveRecommend(cat: Cat, budget: number | null, search: Searcher, top: { name: string; q: string } | null, verify: Verifier | null = null): Promise<AssistantReply | null> {
  const tests = await search(`beste ${CAT_LABEL[cat]} Test Vergleich Empfehlung${budget ? ` bis ${budget} Euro` : ""}`, { domains: TEST_SITES, max: 5 });
  if (!tests?.length) return null;
  const lines = [budget ? t("🛒 {c} – aktuell empfohlen (bis {b} €):", { c: CAT_LABEL[cat], b: budget }) : t("🛒 {c} – aktuell empfohlen:", { c: CAT_LABEL[cat] })];
  const actions: AssistantAction[] = [];
  tests.slice(0, 4).forEach((h, i) => { lines.push(`${i + 1}. ${short(h.title, 90)} (${h.host})\n   ${short(h.content, 200)}`); actions.push({ kind: "openUrl", label: `${h.host}: ${short(h.title, 24)}`, params: { url: h.url } }); });
  // The product the tests talk about most (from my list, within the budget) beats my fixed pick.
  const mentioned = CATALOG[cat].filter((p) => !budget || p.min <= budget).map((p) => ({ p, n: tests.filter((h) => matchesProduct(p.name, `${h.title} ${h.content}`)).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n)[0]?.p;
  if (mentioned) { top = { name: mentioned.name, q: mentioned.q }; lines.push("", t("📰 In aktuellen Tests wird am häufigsten genannt: {n}", { n: mentioned.name })); }
  if (top) {
    const hits = await search(`${top.q} kaufen Preis`, { domains: SHOP_DOMAINS, max: 8 });
    const offers = hits ? await verifyOffers(offersFrom(hits, top.name), top.name, verify) : [];
    if (offers.length) { lines.push("", t("💶 Günstigste Angebote für „{p}“:", { p: top.name }), ...offerLines(offers, 3)); actions.push(...offerActions(offers, 3)); lines.push(`💡 ${t(OFFER_NOTE)}`); }
  }
  lines.push(`🔒 ${t("Nur Treffer von bekannten Testseiten und vertrauenswürdigen Shops – Temu, AliExpress & Co. sind ausgeschlossen.")}`);
  return { text: lines.join("\n"), actions, sources: [...new Set(tests.map((h) => h.host))], suggestions: [], mode: "device" };
}
