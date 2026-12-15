// Trust ratings for shops and test sites, plus price and discount-code detection in search snippets. Pure functions (no browser APIs).
// Temu, AliExpress & co. are not in this list on purpose: a result from any host that is not listed here is dropped.
export interface ShopInfo { name: string; trust: 1 | 2 | 3 | 4 | 5; note: string }
export const TRUSTED_SHOPS: Record<string, ShopInfo> = {
  "amazon.de": { name: "Amazon", trust: 5, note: "Käuferschutz; prüfe, ob Amazon selbst oder ein Marktplatz-Händler verkauft" },
  "ebay.de": { name: "eBay", trust: 4, note: "Käuferschutz, aber auf Neuware und gut bewertete Verkäufer achten" },
  "alternate.de": { name: "Alternate", trust: 5, note: "etablierter deutscher Elektronikhändler" },
  "mindfactory.de": { name: "Mindfactory", trust: 5, note: "etablierter deutscher Hardware-Händler" },
  "caseking.de": { name: "Caseking", trust: 5, note: "etablierter deutscher Gaming-Hardware-Händler" },
  "mediamarkt.de": { name: "MediaMarkt", trust: 5, note: "große Elektronikkette" },
  "saturn.de": { name: "Saturn", trust: 5, note: "große Elektronikkette" },
  "notebooksbilliger.de": { name: "notebooksbilliger.de", trust: 5, note: "etablierter deutscher Elektronikhändler" },
  "cyberport.de": { name: "Cyberport", trust: 5, note: "etablierter deutscher Elektronikhändler" },
  "otto.de": { name: "Otto", trust: 5, note: "großer deutscher Versandhändler" },
  "proshop.de": { name: "Proshop", trust: 4, note: "dänischer Elektronikhändler mit deutschem Shop" },
  "geizhals.de": { name: "Geizhals", trust: 5, note: "unabhängiger Preisvergleich" },
  "idealo.de": { name: "idealo", trust: 5, note: "unabhängiger Preisvergleich" },
};
export const TEST_SITES = ["computerbase.de", "pcgameshardware.de", "notebookcheck.com", "chip.de", "computerbild.de", "rtings.com", "tomshardware.com", "techradar.com", "prad.de", "heise.de"];
export const SHOP_DOMAINS = Object.keys(TRUSTED_SHOPS);
export const hostOf = (url: string): string | null => { try { const u = new URL(url); return u.protocol === "https:" ? u.hostname.replace(/^www\./, "").toLowerCase() : null; } catch { return null; } };
export const shopFor = (host: string): ShopInfo | null => { const k = SHOP_DOMAINS.find((d) => host === d || host.endsWith("." + d)); return k ? TRUSTED_SHOPS[k] : null; };
export const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

/** The lowest plausible euro price in a snippet ("ab 49,99 €", "EUR 1.299,00", "€ 59"). */
export function priceFrom(text: string): number | null {
  const out: number[] = [];
  for (const m of text.matchAll(/(?:€|EUR)\s*(\d{1,2}(?:\.\d{3})+|\d{1,5})(?:,(\d{2}))?|(\d{1,2}(?:\.\d{3})+|\d{1,5})(?:,(\d{2}))?\s*(?:€|EUR|Euro)(?![A-Za-z])/gi)) {
    const whole = (m[1] ?? m[3] ?? "").replace(/\./g, ""), cents = m[2] ?? m[4] ?? "0";
    const v = +`${whole}.${cents}`;
    if (v >= 5 && v <= 9999) out.push(v);
  }
  return out.length ? Math.min(...out) : null;
}
export const fmtEur = (v: number) => v.toLocaleString("de-DE", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";

/** A discount code or deal mentioned in the snippet of a TRUSTED shop. Never verified – the caller must say so. */
export function couponFrom(text: string): { code: string | null; text: string } | null {
  const code = /(?:(?:gutschein|rabatt|promo|coupon)-?code|gutschein|coupon|code)\s*[:„"'«]?\s*([A-Za-z0-9][A-Za-z0-9-]{3,14})\b/i.exec(text);
  const c = code && code[1] === code[1].toUpperCase() && /[A-Z]/.test(code[1]) && /^[A-Z0-9-]+$/.test(code[1]) && !/^(CODE|GUTSCHEIN|RABATT|COUPON)$/.test(code[1]) ? code[1] : null;
  if (c) { const pct = /(\d{1,2})\s*%/.exec(text); return { code: c, text: pct ? `${pct[1]} % Rabatt` : "Rabatt" }; }
  const deal = /(\d{1,2})\s*%\s*(?:rabatt|reduziert|günstiger|sparen|off)|(?:rabattaktion|angebot|deal)\b/i.exec(text);
  return deal ? { code: null, text: deal[1] ? `${deal[1]} % Rabatt (Aktion)` : "Aktion/Angebot" } : null;
}

/** The price of the PRODUCT on a real product page: JSON-LD/meta first, otherwise the first euro price in the text that is near the top ("Preis", "€"). */
export function pagePrice(text: string): number | null {
  const ld = /"price"\s*:\s*"?(\d{1,5}(?:[.,]\d{1,2})?)"?/i.exec(text) ?? /itemprop="price"[^>]*content="(\d{1,5}(?:[.,]\d{1,2})?)"/i.exec(text) ?? /product:price:amount"[^>]*content="(\d{1,5}(?:[.,]\d{1,2})?)"/i.exec(text);
  if (ld) { const v = +ld[1].replace(",", "."); if (v >= 5 && v <= 9999) return v; }
  return priceFrom(text.slice(0, 3000));
}
const STOP = new Set(["der", "die", "das", "und", "für", "von", "mit", "gaming", "kaufen", "preis"]);
export const wordsOf = (s: string) => s.toLowerCase().split(/[^a-z0-9äöüß]+/).filter((w) => w.length >= 2 && !STOP.has(w));
/** Does a hit talk about this product (not an accessory/other model)? Every model-like token (with a digit) must appear. */
export function matchesProduct(product: string, text: string): boolean {
  const ws = wordsOf(product); if (!ws.length) return true;
  const hay = text.toLowerCase().replace(/[^a-z0-9äöüß]+/g, " ");
  const nums = ws.filter((w) => /\d/.test(w));
  if (nums.length) return nums.every((w) => hay.includes(w));
  return ws.filter((w) => hay.includes(w)).length >= Math.ceil(ws.length / 2);
}
/** Drops prices that are far from the typical one (a cable or a case instead of the product): below 45 % of the median of the others. */
export function dropOutliers<T extends { price: number | null }>(xs: T[]): T[] {
  const ps = xs.map((x) => x.price).filter((p): p is number => p != null).sort((a, b) => a - b);
  if (ps.length < 3) return xs;
  const med = ps[Math.floor(ps.length / 2)];
  return xs.filter((x) => x.price == null || x.price >= med * 0.45);
}
