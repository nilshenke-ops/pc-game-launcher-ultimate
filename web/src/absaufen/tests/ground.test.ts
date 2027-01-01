// What lies flat on the streets: nothing may lie in something else, or the two flicker through each other.
import { expect, it } from "vitest";
import { ROADS } from "../shared/traffic";
import { CROSSINGS, DRAINS } from "../client/engine/city";

it("kein Gully liegt unter einem Zebrastreifen, auf der Mittellinie oder auf einem Bordstein", () => {
  const bad: string[] = [];
  for (const [x, z] of DRAINS) {
    if (CROSSINGS.some(([a, b]) => Math.abs(a - x) < 0.85 + 0.45 && Math.abs(b - z) < 2.9 + 0.45)) bad.push(`${x},${z}: Zebrastreifen`);
    for (const [x0, x1, z0, z1] of ROADS) { if (x < x0 - 0.5 || x > x1 + 0.5 || z < z0 - 0.5 || z > z1 + 0.5) continue; const long = x1 - x0 > z1 - z0, at = long ? z : x, a = long ? z0 : x0, b = long ? z1 : x1; if (Math.abs(at - (a + b) / 2) < 0.55) bad.push(`${x},${z}: Mittellinie`); if (Math.abs(at - a) < 0.5 || Math.abs(at - b) < 0.5) bad.push(`${x},${z}: Bordstein`); }
  }
  expect(bad).toEqual([]);
});
it("zwei Straßen liegen nie übereinander", () => { ROADS.forEach((a, i) => ROADS.forEach((b, j) => { if (j > i) expect(Math.min(a[1], b[1]) - Math.max(a[0], b[0]) > 0.01 && Math.min(a[3], b[3]) - Math.max(a[2], b[2]) > 0.01, `${i}/${j}`).toBe(false); })); });
