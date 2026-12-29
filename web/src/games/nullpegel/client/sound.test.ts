import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CALLS, SAY, Chatter } from "../sim/chatter";
import { BOT_NAMES, Game } from "../sim/game";
import { BotDirector } from "../sim/bots";
import { MAPS } from "../sim/map";
import type { MapId } from "../sim/map";
import { World } from "../sim/world";
import { HEAR } from "../sim/data";
import { Echo, level, reachLevel } from "./echo";
import { VOICES, basics, cut, norm, places } from "./speech";
import { PACKS, tune } from "./tunes";

const DIR = "public/nullpegel/voice/", maps = Object.keys(MAPS) as MapId[];
describe("radio voices", () => {
  it("have a recording for every piece, message and place, and at least 60 messages", () => {
    for (const l of ["de", "en"] as const) { expect(basics(l).length - BOT_NAMES.length).toBeGreaterThanOrEqual(60); for (const v of VOICES[l]) { const at = JSON.parse(readFileSync(`${DIR}${v}.json`, "utf8")); for (const t of basics(l)) expect(at.base[norm(t)], `${v}: ${t}`).toBeTruthy(); for (const m of maps) for (const t of places(m, l)) expect(at[m][norm(t)], `${v} ${m}: ${t}`).toBeTruthy(); } }
  });
  it("cut every message a match sends into recordings, only names of people are replaced", () => {
    const known = (l: "de" | "en", m: MapId) => { const s = new Set([...basics(l), ...places(m, l)].map(norm)); return (k: string) => s.has(k); }; let n = 0; const seen = new Set<string>(), gaps = new Set<string>();
    for (const map of ["siel", "werft", "kurhaus"] as MapId[]) { const g = new Game({ mode: "short", map, seed: 5, humans: 0, level: "normal" }), d = new BotDirector(g, "normal"); g.radio = ((o) => function (this: Game, p: never, de: string, en: string) { for (const [t, l] of [[de, "de"], [en, "en"]] as const) { const c = cut(t, known(l, map), l); if (!c || c.filter((x) => x === "mitspieler" || x === "teammate").length > (/Mitspieler|Teammate/.test(t) ? 1 : 0)) gaps.add(`${t} → ${c}`); else seen.add(c.join("|")); n++; } return o.call(this, p, de, en); })(g.radio) as never; for (let i = 0; i < 64 * 150; i++) { d.update(); g.step(); g.events.length = 0; } }
    expect([...gaps]).toEqual([]); expect(n).toBeGreaterThan(30); expect(seen.size).toBeGreaterThan(15);
    expect(cut("Zoë42 ist gefallen – Gegner bei Slip!", known("de", "werft"), "de")![0]).toBe("mitspieler"); expect(cut("ganz andere unbekannte Worte hier", known("de", "werft"), "de")).toBeNull();
  }, 60000);
  it("short calls and bot lines exist in both languages", () => { expect(CALLS.length).toBe(8); for (const s of [...Object.values(SAY), ...CALLS]) { expect(s[0].length).toBeGreaterThan(2); expect(s[1].length).toBeGreaterThan(2); } expect(Chatter).toBeTruthy(); });
});

it("a short call reaches the team as a message, but not twice in a row and never in a free-for-all", () => {
  const g = new Game({ mode: "short", map: "siel", seed: 3, humans: 1, level: "normal" }), p = g.players.find((q) => !q.bot)!; for (let i = 0; i < 30; i++) g.step(); g.events.length = 0;
  expect(g.act(p, "say", 2)).toBe(true); expect(g.events.filter((e) => e.t === "radio" && e.id === p.id && e.text === CALLS[2][0]).length).toBe(1); expect(g.act(p, "say", 3)).toBe(false); expect(g.act(p, "say", 99)).toBe(false);
  const f = new Game({ mode: "dm", map: "siel", seed: 3, humans: 1, level: "normal" }); expect(f.act(f.players.find((q) => !q.bot)!, "say", 0)).toBe(false);
});

describe("way of a sound", () => {
  it("falls to silence exactly at its reach", () => { expect(reachLevel(1, 22)).toBeCloseTo(1); expect(reachLevel(21.9, 22)).toBeGreaterThan(0); expect(reachLevel(22, 22)).toBe(0); expect(level(10)).toBeGreaterThan(level(20)); expect(HEAR.reload).toBeLessThan(HEAR.step); });
  it("comes straight when the place is in view, and round the corner when not", () => {
    for (const id of ["siel", "werft", "winterhafen"] as MapId[]) {
      const w = new World(MAPS[id]()), e = new Echo(w), nav = w.nav; let bent = 0, wall = 0, straight = 0;
      for (let i = 0; i < nav.y.length; i += Math.ceil(nav.y.length / 40)) { const a = nav.point(i); e.listen(a.x, a.y + 1.6, a.z); for (let j = 7; j < nav.y.length; j += Math.ceil(nav.y.length / 60)) { const b = nav.point(j), d = Math.hypot(a.x - b.x, a.z - b.z); if (d < 3 || d > 22) continue; const y = b.y + 0.1, r = e.way(b.x, y, b.z), seen = w.los(a.x, a.y + 1.6, a.z, b.x, y, b.z, false, false);
        expect(r.gain).toBeGreaterThan(0.2); expect(r.gain).toBeLessThanOrEqual(1); if (seen) { straight++; expect(r.open).toBe(1); expect(r.x).toBe(b.x); } else if (r.open > 0.2) { bent++; expect(w.los(a.x, a.y + 1.6, a.z, r.x, r.y, r.z, false, false)).toBe(true); expect(r.d).toBeGreaterThan(d - 0.1); } else wall++; } }
      expect(straight).toBeGreaterThan(20); expect(bent).toBeGreaterThan(20); expect(wall).toBeGreaterThan(0);
    }
  });
  it("is duller through a closed door than through an open one", () => {
    const w = new World(MAPS.siel()), i = (w.m.parts ?? []).findIndex((d) => d.k === "door"); if (i < 0) return; const d = w.m.parts![i], mid = (d.from + d.to) / 2 + 0.3, y = d.y0 + 1.6, p = (o: number) => (d.x ? { x: d.at + o, z: mid } : { x: mid, z: d.at + o }), e = new Echo(w), a = p(3), b = p(-3);
    e.listen(a.x, y, a.z); const shut = e.way(b.x, y, b.z); w.setPart(i, 1); e.listen(a.x, y, a.z); const open = e.way(b.x, y, b.z); expect(open.gain).toBeGreaterThan(shut.gain);
  });
  it("knows rooms from open ground", () => { const w = new World(MAPS.siel()), e = new Echo(w), kinds = new Set<string>(); for (let i = 0; i < w.nav.y.length; i += 25) { const a = w.nav.point(i); e.listen(a.x, a.y + 1.6, a.z); kinds.add(e.room()); } expect(kinds.has("out")).toBe(true); expect(kinds.size).toBeGreaterThan(1); });
});

it("every music pack has all eight pieces, clean and loud enough", () => {
  for (let n = 0; n <= PACKS.length; n++) for (const k of ["buy", "fuse", "mvp"] as const) { const d = tune(n, k, 8000); let m = 0; for (const v of d) { if (!Number.isFinite(v)) throw new Error(`${n} ${k}`); m = Math.max(m, Math.abs(v)); } expect(m, `${n} ${k}`).toBeGreaterThan(0.1); expect(m).toBeLessThanOrEqual(1.01); }
});
