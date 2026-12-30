// The PC asks the same game wikis as the website: game-wikis.json is written from knowledge-sources.ts (UPDATE_WIKIS=1 npx vitest run src/lib/game-wikis.test.ts).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { AMBIGUOUS, GAMES } from "./knowledge-sources";
import { GLOSSARY } from "./web-lookup";

it("PC und Website kennen dieselben Spiele-Wikis", () => {
  const file = join(__dirname, "../../../companion/src/Companion.Core/Assistant/game-wikis.json");
  const now = JSON.stringify({ games: GAMES.map((g) => ({ name: g.name, aliases: g.aliases, wikis: g.wikis.map((w) => ({ name: w.name, api: w.api, lang: w.lang, extracts: w.extracts, ...(w.ns !== undefined ? { ns: w.ns } : {}) })) })), ambiguous: [...AMBIGUOUS], glossary: Object.fromEntries(GLOSSARY) }, null, 1) + "\n";
  if (process.env.UPDATE_WIKIS) writeFileSync(file, now);
  expect(readFileSync(file, "utf8")).toBe(now); expect(GAMES.length).toBeGreaterThan(80);
});
