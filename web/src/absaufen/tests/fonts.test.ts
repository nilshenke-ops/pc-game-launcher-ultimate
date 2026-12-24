// The font files hold every character the texts show. fonts.json is written by absaufen-assets/fonts/fonts.py from the finished files.
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { LANGUAGES, loadTexts, type Language } from "../client/i18n";
import fonts from "../../../absaufen-assets/fonts/fonts.json";

const files = fonts as Record<string, { sha256: string; ranges: string[] }>;
const inside = (file: string) => { const r = files[file].ranges.map((x) => x.split("-").map((h) => parseInt(h, 16))); return (c: number) => r.some(([a, b = a]) => c >= a && c <= b); };
const extra = (l: Language) => (["ja", "ko", "zh-Hans"].includes(l) ? l : ["uk", "ru"].includes(l) ? "cyrillic" : "latin");
const words = (x: unknown): string => (typeof x === "string" ? x : x && typeof x === "object" ? Object.values(x).map(words).join("") : "");

it("the list belongs to the files that are delivered", () => {
  for (const [name, f] of Object.entries(files)) expect(createHash("sha256").update(readFileSync(join(__dirname, "../../../public/absaufen/fonts", `${name}.woff2`))).digest("hex"), name).toBe(f.sha256);
});
describe.each(LANGUAGES.map(([id]) => id))("letters of %s", (id) => {
  it.each([["text", ""], ["text-bold", "-bold"], ["display", "-display"]])("are all in %s", async (base, kind) => {
    const a = inside(base), b = inside(extra(id) + kind);
    const missing = [...new Set(words(await loadTexts(id)))].filter((c) => { const n = c.codePointAt(0)!; return n !== 0x202f && !a(n) && !b(n); }); // the narrow gap is empty, every browser makes it from the usual one
    expect(missing.map((c) => `${c} U+${c.codePointAt(0)!.toString(16)}`)).toEqual([]);
  });
});
it("the language list can show every language in its own script", () => {
  const all = ["text", "latin", "names-cyrillic", "names-ja", "names-ko", "names-zh"].map(inside);
  expect([...LANGUAGES.map(([, n]) => n).join("")].filter((c) => !all.some((f) => f(c.codePointAt(0)!)))).toEqual([]);
});
