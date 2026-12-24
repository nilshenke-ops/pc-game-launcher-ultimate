// Every language has every text, and every text keeps its placeholders.
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { de } from "../client/i18n/de";
import { LANGUAGES, loadTexts } from "../client/i18n";
import { browserLanguage } from "../client/settings";

type Leaf = [string, string];
function leaves(x: unknown, path = ""): Leaf[] {
  if (typeof x === "string") return [[path, x]];
  if (Array.isArray(x)) return x.flatMap((v, i) => leaves(v, `${path}[${i}]`));
  if (x && typeof x === "object") return Object.entries(x).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [];
}
const slots = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort().join(" ");
const base = leaves(de), want = new Map(base);

describe.each(LANGUAGES.map(([id]) => id))("texts in %s", (id) => {
  it("are complete and have the same placeholders", async () => {
    const list = leaves(await loadTexts(id)), have = new Map(list);
    expect([...want.keys()].filter((k) => !have.has(k)), "missing").toEqual([]);
    expect([...have.keys()].filter((k) => !want.has(k)), "unknown").toEqual([]);
    expect(list.filter(([k, v]) => !v.trim() && want.get(k)!.trim()).map(([k]) => k), "empty").toEqual([]);
    expect(list.filter(([k, v]) => slots(v) !== slots(want.get(k)!)).map(([k, v]) => `${k}: ${v}`), "placeholders").toEqual([]);
  });
});
it("finds the language of the browser when only the game has it", () => {
  expect(["fr", "fr-CA", "es", "es-ES", "es-MX", "es-419", "pt-PT", "pt-BR", "zh-CN", "zh-Hans-SG", "uk-UA", "ko-KR"].map(browserLanguage)).toEqual(["fr", "fr", "es", "es", "es-419", "es-419", "pt-BR", "pt-BR", "zh-Hans", "zh-Hans", "uk", "ko"]);
  expect(["de-DE", "en-US", "zh-TW", "zh-Hant-HK", "sv", ""].map(browserLanguage)).toEqual(["", "", "", "", "", ""]);
});
describe("interface", () => {
  it("nothing in the interface writes German words past the language files", () => {
    const dir = join(__dirname, "../client/ui"), bad: string[] = [];
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".tsx"))) for (const line of readFileSync(join(dir, f), "utf8").split("\n")) {
      const code = line.replace(/\/\/.*$|\/\*.*?\*\//g, ""); if (/>[^<>{}=;]*[äöüßÄÖÜ][^<>{}]*</.test(code)) bad.push(`${f}: ${code.trim().slice(0, 90)}`);
    }
    expect(bad).toEqual([]);
  });
});
