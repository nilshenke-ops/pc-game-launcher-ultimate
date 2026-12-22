// Kahoot bot names and count inputs for the bots page.
export const MAX_BOTS = 50;
export const MAX_NAME = 15;

/** Bot names: one per line or separated by commas/semicolons. Control characters are removed; Kahoot allows 15 characters. */
export function botNamesFromText(text: string): string[] {
  return text
    .split(/[\n,;]+/)
    .map((s) => s.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_NAME).trim())
    .filter(Boolean);
}

/** Number of bots from an input field: an integer from 1 to MAX_BOTS, or null. */
export function parseBotCount(raw: string): number | null {
  const s = raw.trim();
  if (!/^\d{1,3}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= MAX_BOTS ? n : null;
}

/** First name that appears twice (ignoring case), or null when all names are unique. */
export function duplicateBotName(names: string[]): string | null {
  const seen = new Set<string>();
  for (const n of names) {
    const key = n.trim().toLowerCase();
    if (seen.has(key)) return n;
    seen.add(key);
  }
  return null;
}

/** Numbered bot names: "Bot 1", "Bot 2", … The base is shortened so every name fits into 15 characters. */
export function numberedBotNames(base: string, count: number): string[] {
  const clean = base.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim() || "Bot";
  const n = Math.max(0, Math.min(MAX_BOTS, Math.floor(count) || 0));
  const out: string[] = [];
  for (let i = 1; i <= n; i++) {
    const suffix = ` ${i}`;
    out.push(`${clean.slice(0, Math.max(1, MAX_NAME - suffix.length)).trimEnd()}${suffix}`);
  }
  return out;
}
