// Fonts for alphabets beyond the Latin one. Everything has the same two family names, so the 3D signs find them too.
import type { Language } from "./index";

/** Japanese, Korean and Chinese share characters that look different in each, so only the chosen one is known to the browser. */
const OWN: readonly Language[] = ["ja", "ko", "zh-Hans"];
const RANGE = "U+2E80-9FFF, U+AC00-D7AF, U+FF00-FFEF";
/** One letter of every file the language needs */
const SAMPLE: Partial<Record<Language, string>> = { pl: "ą", tr: "ğ", uk: "ї", ru: "ж", ja: "船", ko: "배", "zh-Hans": "船" };
let mine: FontFace[] = [];

/** Resolves when the letters of the language are there, or after a few seconds without them (then the device's own fonts show). */
export async function loadFonts(l: Language): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  for (const f of mine) document.fonts.delete(f);
  mine = !OWN.includes(l) ? [] : ([["AbsaufenText", "", "400"], ["AbsaufenText", "-bold", "700"], ["AbsaufenDisplay", "-display", "400"]] as const)
    .map(([family, file, weight]) => new FontFace(family, `url("/absaufen/fonts/${l}${file}.woff2") format("woff2")`, { weight, unicodeRange: RANGE, display: "swap" }));
  for (const f of mine) document.fonts.add(f);
  const letter = SAMPLE[l]; if (!letter) return;
  const all = Promise.all(["400 20px AbsaufenText", "700 20px AbsaufenText", "400 20px AbsaufenDisplay"].map((f) => document.fonts.load(f, letter))).then(() => undefined, () => undefined);
  await Promise.race([all, new Promise<void>((r) => setTimeout(r, 4000))]);
}
