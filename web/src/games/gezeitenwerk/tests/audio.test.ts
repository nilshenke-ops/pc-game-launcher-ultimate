import { existsSync, readFileSync, statSync } from "node:fs"; import { describe, expect, it } from "vitest";
import { hitsOf, MACHINE, passed } from "../audio/machines"; import { BUILD, BUILDINGS } from "../data/buildings"; import { RADIO } from "../data/story";
const dir = new URL("../audio/voice/", import.meta.url).pathname;
describe("Klang", () => {
  it("gibt jeder laufenden Maschine ein Material und einen Takt aus ihrem Modell", () => {
    for (const b of BUILDINGS) if (["machine", "extractor", "generator"].includes(b.kind) && b.id !== "blitzfaenger") expect(MACHINE[b.id], b.id).toBeTruthy();
    for (const d in MACHINE) { expect(BUILD[d], d).toBeTruthy(); const l = hitsOf(d); expect(l.length, d).toBeGreaterThan(0); expect(l.length).toBeLessThan(4); for (const h of l) { expect(h.at).toBeGreaterThanOrEqual(0); expect(h.at).toBeLessThan(1); } }
  });
  it("schlägt genau dann, wenn das Teil ankommt, auch über das Ende eines Takts hinweg", () => {
    const l = [{ at: 0.1, vol: 1 }, { at: 0.95, vol: 0.5 }]; expect(passed(l, 0.05, 0.12)?.at).toBe(0.1); expect(passed(l, 0.12, 0.3)).toBeNull(); expect(passed(l, 0.93, 0.02)?.at).toBe(0.95); expect(passed(l, 0.98, 0.05)).toBeNull(); expect(passed(l, 0.3, 0.29)).toBeNull(); expect(passed(l, 0.1, 0.1)).toBeNull();
  });
  it("hat jeden Funkspruch auf Deutsch und Englisch gesprochen", () => { for (const l of ["de", "en"]) for (const r of RADIO) { const f = `${dir}${l}/${r.id}.mp3`; if (!r.when.length && !existsSync(f)) continue; expect(existsSync(f), f).toBe(true); expect(statSync(f).size).toBeGreaterThan(4000); } });
  it("nennt die Herkunft der Stimmen", () => expect(readFileSync(new URL("../../../../../CREDITS.md", import.meta.url), "utf8")).toContain("Thorsten-Voice"));
});
