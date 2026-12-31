// What stands in the halls: enough tables, as many different ones as possible, in places that make sense, and room to walk.
import { describe, expect, it } from "vitest";
import { GAME_IDS, QUIET, TWICE } from "../shared/balance";
import { buildLevel } from "../shared/halls";
import { GALLERY, hallY } from "../shared/level";

describe("Auswahl in den Hallen", () => {
  for (const section of [0, 1, 2, 3]) it(`Abschnitt ${section + 1}: viele verschiedene Tische, sinnvoll verteilt`, () => {
    const seen = new Set<string>(), bad = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) { const l = buildLevel(seed * 7717, section); for (let deck = 0; deck <= section; deck++) {
      const here = l.tables.filter((t) => t.deck === deck), kinds = new Set(here.map((t) => t.game)), y = hallY(deck), up = here.filter((t) => t.y > y + GALLERY - 0.1); here.forEach((t) => seen.add(t.game));
      if (here.length < 10 || here.length > 12) bad.add(`Halle ${deck}: ${here.length} Tische`);
      if (kinds.size < (deck ? 9 : 8)) bad.add(`Halle ${deck}: nur ${kinds.size} verschiedene`);
      for (const g of kinds) { const n = here.filter((t) => t.game === g); if (n.length > 2) bad.add(`${g} steht ${n.length}-mal`);
        if (n.length === 2 && deck === 0 && !TWICE.includes(g)) bad.add(`${g} doppelt in der ersten Halle`);
        if (n.length === 2 && n.every((t) => t.y < y + 1) && Math.hypot(n[0].x - n[1].x, n[0].z - n[1].z) > 12.5) bad.add(`zwei ${g} stehen ${Math.hypot(n[0].x - n[1].x, n[0].z - n[1].z).toFixed(1)} m auseinander`); }
      if (up.filter((t) => QUIET.includes(t.game)).length < 1) bad.add(`Halle ${deck}: kein ruhiger Platz oben`);
      if (up.filter((t) => !QUIET.includes(t.game)).length < 1) bad.add(`Halle ${deck}: oben nur ruhige Spiele, wenn das Wasser steigt`);
      if (up.length < 3) bad.add(`Halle ${deck}: oben nur ${up.length}`);
    } }
    expect([...bad]).toEqual([]); expect(seen.size).toBeGreaterThanOrEqual([9, 14, 18, 19][section]); if (section === 3) expect(seen.size).toBe(GAME_IDS.length);
  });
});
