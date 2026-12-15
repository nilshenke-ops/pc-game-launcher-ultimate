import { describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
const ls = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
vi.stubGlobal("localStorage", ls);
vi.stubGlobal("window", { localStorage: ls });
import { accountAnswer, asksChessDetails, asksDiscord, asksGithub, saveAccountAnswer } from "./jarvis-accounts";

describe("jarvis accounts", () => {
  it("detects the questions", () => {
    expect(asksGithub("Wie viele Sterne habe ich auf GitHub?")).toBe(true);
    expect(asksGithub("Was ist GitHub?")).toBe(false);
    expect(asksChessDetails("Wie war meine letzte Partie auf Chess.com?")).toBe(true);
    expect(asksDiscord("Wie viele sind auf meinem Discord Server?")).toBe(true);
  });
  it("saves names from a sentence", () => {
    expect(saveAccountAnswer("Mein GitHub ist octocat")?.text).toContain("octocat");
    expect(JSON.parse(store.get("pgl.jarvis.accounts")!).github).toBe("octocat");
    saveAccountAnswer("Mein Discord-Server ist discord.gg/abc-def");
    expect(JSON.parse(store.get("pgl.jarvis.accounts")!).discord).toBe("abc-def");
    saveAccountAnswer("Mein Chess.com Name ist hikaru");
    expect(store.get("pgl.mg.ch.ccAccount")).toBe('"hikaru"');
    expect(saveAccountAnswer("Mein Hund ist lieb")).toBeNull();
  });
  it("reads GitHub", async () => {
    const f = (async (u: string) => ({ ok: true, json: async () => (String(u).endsWith("/repos?sort=pushed&per_page=100") ? [{ name: "app", stargazers_count: 5, pushed_at: "2026-12-01T10:00:00Z", language: "TypeScript", fork: false, html_url: "https://github.com/octocat/app" }] : { public_repos: 1, followers: 3 }) })) as unknown as typeof fetch;
    const r = await accountAnswer("Wie viele Sterne habe ich auf GitHub", f);
    expect(r?.text).toContain("5 Sterne");
    expect(r?.text).toContain("app");
  });
  it("reads the Discord invite", async () => {
    const f = (async () => ({ ok: true, json: async () => ({ guild: { name: "Squad" }, approximate_member_count: 42, approximate_presence_count: 7 }) })) as unknown as typeof fetch;
    expect((await accountAnswer("Wie viele Mitglieder hat mein Discord Server", f))?.text).toContain("42 Mitglieder");
  });
});

import { asksHackerNews } from "./jarvis-accounts";
import { tokenLooksRight } from "./jarvis-tokens";
describe("more sources", () => {
  it("token format and hacker news", () => {
    expect(tokenLooksRight("ghp_" + "a".repeat(36))).toBe(true);
    expect(tokenLooksRight("password123")).toBe(false);
    expect(asksHackerNews("Was gibt es Neues auf Hacker News?")).toBe(true);
  });
});
