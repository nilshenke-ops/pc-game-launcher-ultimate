// Every text used exists in both languages.
import { describe, expect, it } from "vitest";
import { BUILDINGS, MATERIALS, VEHICLES } from "../data/buildings";
import { ITEMS } from "../data/items";
import { TEXTS } from "../data/lang/texts";
import { UI } from "../data/lang/ui";
import { WORLD } from "../data/lang/world";
import { storyDe } from "../data/lang/story.de";
import { storyEn } from "../data/lang/story.en";
import { PLANTS } from "../data/plants";
import { ACHIEVEMENTS, RESEARCH, STAGES } from "../data/progress";
import { RADIO } from "../data/story";
import { ACTIONS } from "../player/input";
import { TUTORIAL } from "../story/tutorial";
const files = import.meta.glob("../**/*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const have = (k: string) => k in TEXTS || k in storyDe;
describe("texts", () => {
  it("have three parts and no doubles", () => { const seen = new Set<string>(), bad: string[] = []; for (const l of (WORLD + UI).split("\n")) { if (!l) continue; const p = l.split("|"); if (p.length !== 3 || !p[1] || !p[2] || seen.has(p[0])) bad.push(l); seen.add(p[0]); const holes = (s: string) => (s.match(/\{\d\}/g) ?? []).sort().join(); if (p.length === 3 && holes(p[1]) !== holes(p[2])) bad.push(`holes ${l}`); } expect(bad).toEqual([]); });
  it("tell the story in both languages", () => { expect(Object.keys(storyDe).sort()).toEqual(Object.keys(storyEn).sort()); });
  it("cover every key in the code", () => { const miss = new Set<string>(); for (const [f, s] of Object.entries(files)) { if (f.includes("/lang/") || f.endsWith(".test.ts")) continue; for (const m of s.matchAll(/\bt\("([a-z]+\.[a-zA-Z0-9.]+)"/g)) if (!have(m[1])) miss.add(m[1]); for (const m of s.matchAll(/"((?:ui|msg|cut|tool|hint|act|key|mode|note|map|set|save|new|hud|vol|power|plan|codex|how|log|stats|ruin|fin|photo|about|mark|vol)\.[a-zA-Z0-9.]+)"/g)) if (!have(m[1])) miss.add(m[1]); } expect([...miss]).toEqual([]); });
  it("name everything in the data", () => {
    const k: string[] = []; for (const i of ITEMS) k.push(`item.${i.id}`, `itemd.${i.id}`); for (const b of BUILDINGS) if (!b.hidden) k.push(`b.${b.id}`, `bd.${b.id}`, `cat.${b.cat}`); for (const m of MATERIALS) k.push(`mat.${m.id}`); for (const v of Object.keys(VEHICLES)) k.push(`v.${v}`); for (const p of PLANTS) if (p.harvest) k.push(`plant.${p.id}`); STAGES.forEach((s, i) => { k.push(`stage.${i}`); for (const o of s.orders) k.push(`order.${o.id}`); if (s.tower) k.push(`tower.${s.tower.index}`); }); for (const r of RESEARCH) { k.push(`res.${r.id}`, `branch.${r.branch}`); for (const e of Object.keys(r.effect)) k.push(`eff.${e}`); } for (const a of ACHIEVEMENTS) k.push(`ach.${a.id}`, `stat.${a.stat}`); for (const a of ACTIONS) k.push(`k.${a}`); for (const s of TUTORIAL) k.push(`tut.${s.id}`, `tut.${s.id}.d`); for (const r of RADIO) k.push(`radio.${r.id}`, `who.${r.who}`); for (let i = 0; i < 30; i++) k.push(`page.${i}`, `page.${i}.t`);
    for (const s of ["run", "wait", "full", "nopower", "flood", "off", "norecipe", "nofuel", "idle"]) k.push(`st.${s}`); for (const s of ["fahrt", "laden", "halt", "wind", "ebbe", "block", "keinweg", "fahrer", "strom"]) k.push(`vs.${s}`); for (const s of ["mined", "crafted", "built", "machines", "produced", "beltlen", "power", "walked", "dived", "glided", "fuse", "donated", "photos"]) k.push(`stat.${s}`); expect(k.filter((x) => !have(x))).toEqual([]);
  });
});
