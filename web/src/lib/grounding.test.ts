import { describe, expect, it } from "vitest";
import { groundFor, searchWords, worthGrounding } from "./grounding";

describe("grounding", () => {
  it("extracts search words", () => {
    expect(searchWords("Wie funktioniert eigentlich ein Quantencomputer?")).toBe("funktioniert eigentlich Quantencomputer");
  });
  it("skips commands and app questions", () => {
    expect(worthGrounding("Starte Steam bitte")).toBe(false);
    expect(worthGrounding("Wie funktioniert der Savegame-Tresor?")).toBe(false);
    expect(worthGrounding("Wie hoch ist der Mount Everest?")).toBe(true);
  });
  it("builds a block from wikipedia passages", async () => {
    const f = (async (u: string) => ({ ok: true, json: async () => (String(u).includes("wikipedia") ? { query: { search: [{ title: "Mount Everest", snippet: "" }], pages: { 1: { title: "Mount Everest", index: 1, extract: "Der Mount Everest ist mit 8849 Metern der höchste Berg der Erde. ".repeat(2) } } } } : {}) })) as unknown as typeof fetch;
    const g = await groundFor("Wie hoch ist der Mount Everest?", { fetcher: f });
    expect(g?.block).toContain("8849");
    expect(g?.sources[0].url).toContain("wikipedia.org");
  });
  it("returns null when nothing is found or the network fails", async () => {
    const f = (async () => { throw new Error("offline"); }) as unknown as typeof fetch;
    expect(await groundFor("Wie hoch ist der Mount Everest?", { fetcher: f })).toBeNull();
  });
});

import { withContext } from "./grounding";
describe("follow-up context", () => {
  it("adds the earlier question to a short follow-up", () => {
    expect(withContext("und wie alt ist er?", [{ role: "user", text: "Wer ist Magnus Carlsen?" }])).toContain("Magnus Carlsen");
    expect(withContext("Wie hoch ist der Mount Everest in Metern genau", [{ role: "user", text: "x" }])).toBe("Wie hoch ist der Mount Everest in Metern genau");
    expect(withContext("und er?", [])).toBe("und er?");
  });
});
