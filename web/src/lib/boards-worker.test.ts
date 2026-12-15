// Soundboard gallery: the worker part for community boards (cloud-account-worker/src/boards.js) on a fake D1, and the client's link parser.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JS module of the worker
import { cleanBoard, cleanSoundUrl, handleBoards } from "../../../cloud-account-worker/src/boards.js";
import { GALLERY } from "./soundboard-gallery-data";
import { allowedSoundUrl, parseSoundLines } from "./soundboard-links";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s });
const deps = { json: (b: unknown, s: number) => json(b, s), fail: (code: string, message: string, s: number) => json({ ok: false, code, message }, s) };

/** Just enough D1 for boards.js. */
function fakeDb() {
  const boards: Record<string, unknown>[] = []; const reports = new Set<string>();
  const stmt = (sql: string) => ({
    args: [] as unknown[],
    bind(...a: unknown[]) { this.args = a; return this; },
    async run() {
      const a = this.args;
      if (sql.startsWith("INSERT INTO boards")) boards.push({ id: a[0], user: a[1], title: a[2], descr: a[3], category: a[4], sounds: a[5], created_at: a[6], reports: 0 });
      if (sql.startsWith("DELETE FROM boards WHERE id")) { const i = boards.findIndex((b) => b.id === a[0] && b.user === a[1]); if (i >= 0) boards.splice(i, 1); }
      if (sql.startsWith("INSERT OR IGNORE INTO board_reports")) { const k = `${a[0]}|${a[1]}`; if (reports.has(k)) return { meta: { changes: 0 } }; reports.add(k); return { meta: { changes: 1 } }; }
      if (sql.startsWith("UPDATE boards SET reports")) { const b = boards.find((x) => x.id === a[0]); if (b) (b.reports as number)++; }
      return { meta: { changes: 1 } };
    },
    async first() {
      const a = this.args;
      if (sql.includes("COUNT(*)")) { const mine = boards.filter((b) => b.user === a[0]); return { n: mine.length, last: mine.map((b) => b.created_at as string).sort().pop() ?? null }; }
      if (sql.startsWith("SELECT user FROM boards")) return boards.find((b) => b.id === a[0]) ?? null;
      return null;
    },
    async all() { return { results: boards.filter((b) => (b.reports as number) < 3) }; },
  });
  return { boards, DB: { prepare: (sql: string) => stmt(sql), batch: async () => [] } };
}
const SOUND = { name: "Vine Boom", url: "https://www.myinstants.com/media/sounds/vine-boom.mp3" };

describe("Community-Soundboards (Worker)", () => {
  it("erlaubt nur MyInstants-Links", () => {
    expect(cleanSoundUrl(SOUND.url)).toBe(SOUND.url);
    expect(cleanSoundUrl("https://www.myinstants.com/en/instant/vine-boom/")).toBeTruthy();
    expect(cleanSoundUrl("http://www.myinstants.com/media/sounds/x.mp3")).toBeNull();
    expect(cleanSoundUrl("https://evil.example/media/sounds/x.mp3")).toBeNull();
    expect(cleanSoundUrl("https://www.myinstants.com.evil.example/media/sounds/x.mp3")).toBeNull();
    expect(cleanSoundUrl("https://user:pw@www.myinstants.com/media/sounds/x.mp3")).toBeNull();
    expect(cleanSoundUrl("https://www.myinstants.com/media/sounds/../../x.html")).toBeNull();
  });
  it("prüft Name, Texte und Sounds", () => {
    expect(cleanBoard({ title: "ab", sounds: [SOUND] }).error).toBeTruthy();
    expect(cleanBoard({ title: "Mein Board", desc: "siehe https://x.de", sounds: [SOUND] }).error).toMatch(/Links/);
    expect(cleanBoard({ title: "Mein Board", sounds: [{ name: "x", url: "https://evil.example/a.mp3" }] }).error).toMatch(/gültigen/);
    const ok = cleanBoard({ title: "Mein <b>Board", category: "bogus", sounds: [SOUND, SOUND] });
    expect(ok.sounds).toHaveLength(1); expect(ok.category).toBe("sonstiges"); expect(ok.title).not.toContain("<");
  });
  it("veröffentlichen, listen, melden, löschen, Limits", async () => {
    const env = fakeDb(); const h = (a: string, u: string, b: object, now = Date.now()) => handleBoards(env, a, u, b, {}, deps, now);
    const t0 = Date.parse("2026-12-15T12:00:00Z");
    expect((await h("boardpublish", "anna", { title: "Schach-Mix", category: "schach", sounds: [SOUND] }, t0)).status).toBe(200);
    expect((await h("boardpublish", "anna", { title: "Gleich nochmal", sounds: [SOUND] }, t0 + 5000)).status).toBe(429);   // too fast
    const list = await (await h("boardlist", "ben", {})).json();
    expect(list.boards).toHaveLength(1); expect(list.boards[0]).toMatchObject({ title: "Schach-Mix", by: "anna", mine: false });
    const id = list.boards[0].id;
    expect((await h("boardreport", "anna", { id })).status).toBe(400);                 // own board
    for (const u of ["ben", "ben", "cy", "dee"]) await h("boardreport", u, { id });     // ben twice counts once → 3 distinct reports
    expect((await (await h("boardlist", "ben", {})).json()).boards).toHaveLength(0);    // hidden
    await h("boarddelete", "ben", { id }); expect(env.boards).toHaveLength(1);          // not his
    await h("boarddelete", "anna", { id }); expect(env.boards).toHaveLength(0);
    for (let i = 0; i < 5; i++) expect((await h("boardpublish", "anna", { title: `Board ${i}`, sounds: [SOUND] }, t0 + 60_000 * (i + 1))).status).toBe(200);
    expect((await h("boardpublish", "anna", { title: "Board 6", sounds: [SOUND] }, t0 + 999_999)).status).toBe(429);   // 5 boards at most
  });
});

describe("Galerie (Browser)", () => {
  it("liest „Name | Link“-Zeilen", () => {
    const r = parseSoundLines(`Vine Boom | ${SOUND.url}\nhttps://www.myinstants.com/media/sounds/oof_x.mp3\nkaputt | https://evil.example/a.mp3\n${SOUND.url}`);
    expect(r).toEqual([SOUND, { name: "oof x", url: "https://www.myinstants.com/media/sounds/oof_x.mp3" }]);
  });
  it("die fertigen Boards zeigen nur auf erlaubte Links", () => {
    expect(GALLERY.map((b) => b.id)).toEqual(["schach", "minecraft", "freunde", "beliebt", "fortnite", "amongus", "roblox", "gta", "csgo", "valorant", "lol"]);
    for (const b of GALLERY) { expect(b.sounds.length).toBeGreaterThanOrEqual(5); for (const s of b.sounds) expect(allowedSoundUrl(s.url)).toBe(true); }
  });
});
