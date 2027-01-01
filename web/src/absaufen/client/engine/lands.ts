// What stands still in the lands on both sides of the town. Trees come in two kinds: with all their leaves near by, simple from afar.
import { TREES } from "../../shared/city";
import { PARK_TREES, PINES } from "../../shared/park";
import { SPORT_SPOTS } from "../../shared/sport";
import { BALES, HIVES, LAND_TREES, MILL, PALMS, PUMPKINS, SHADES, SUNFLOWERS, TENTS, TRACTOR, WORLD } from "../../shared/lands";
import type { Still } from "./fair";

export interface Scene { far: number; parts: readonly Still[]; /** the country around the world */ outside?: boolean; /** from this distance on the simple shapes (name_f) stand there */ near?: number }
const at = (name: string, x = 0, z = 0, rot = 0, size = 1, y = 0): Still => ({ name, x, z, rot, size, y });
/** Groups of things that stand close together, so that what is far or behind one is not drawn. */
export function patches(parts: readonly Still[], size: number): Still[][] { const m = new Map<string, Still[]>(); for (const p of parts) { const k = `${Math.floor(p.x / size)},${Math.floor(p.z / size)}`, l = m.get(k); if (l) l.push(p); else m.set(k, [p]); } return [...m.values()]; }
const line = (n: number, f: (i: number) => readonly [number, number]) => Array.from({ length: n }, (_, i) => f(i));
/** Firs along the edge of the world. */
export const BORDER: readonly (readonly [number, number])[] = [...line(24, (i) => [-WORLD.x + 1.4, 12 - i * 4.4]), ...line(46, (i) => [WORLD.x - 1.4, -64 - i * 4.4]), ...line(39, (i) => [-41.5 + i * 4.4, WORLD.north + 1.6])];
export const LAND_STILLS: readonly Scene[] = [
  { far: 90, parts: [at("l_west")] }, { far: 90, parts: [at("l_beach")] }, { far: 90, parts: [at("l_farm")] }, { far: 90, parts: [at("l_lake")] }, { far: 60, outside: true, parts: [at("l_around")] },
  { far: 130, parts: [at("l_castle")] }, { far: 62, parts: [at("l_hall")] },
  { far: 75, parts: [at("l_sandcastle"), at("l_wreck"), at("l_bar"), at("l_guard"), at("l_bouncy"), at("l_pier")] }, ...patches(SHADES.map(([x, z], i) => at(`l_shade${i % 3}`, x, z)), 40).map((parts) => ({ far: 60, parts })), ...patches(PALMS.map(([x, z], i) => at("l_palm", x, z, i * 1.7, 0.9 + (i % 4) * 0.09)), 40).map((parts) => ({ far: 85, parts })),
  { far: 95, parts: [at("l_barn")] }, { far: 130, parts: [at("l_mill", MILL.x, MILL.z)] }, { far: 90, parts: [at("l_farmhouse")] }, { far: 50, parts: [at("l_tractor", TRACTOR[0], TRACTOR[1], 0.5), ...BALES.map(([x, z], i) => at("l_bale", x, z, i * 0.9))] },
  { far: 50, parts: [at("l_corn")] }, { far: 45, parts: SUNFLOWERS.map(([x, z], i) => at("l_sunflower", x, z, ((i * 7) % 5) * 0.12 - 0.25, 0.9 + (i % 4) * 0.08)) }, { far: 45, parts: PUMPKINS.map(([x, z, r], i) => at("l_pumpkin", x, z, i * 2.1, r * 1.05)) },
  { far: 55, parts: [...TENTS.map(([x, z, r], i) => at(`l_tent${i}`, x, z, r))] }, { far: 45, parts: HIVES.map(([x, z], i) => at("l_hive", x, z, i * 0.5)) },
  ...patches(LAND_TREES.map(([x, z, k, kind], i) => at(`w_oak${kind}`, x, z, i * 2.1, k)), 30).map((parts) => ({ far: 110, near: 26, parts })), ...patches(BORDER.map(([x, z], i) => at("w_pines", x, z, i * 1.3, 0.95 + (i % 3) * 0.12)), 40).map((parts) => ({ far: 110, near: 22, parts })),
  // the trees of the town, the park and the sports ground: the same ones as in the country, smaller in the streets
  ...patches([...TREES.map(([x, z], i) => at(`w_oak${i % 5 === 4 ? 2 : i % 2}`, x, z, i * 1.7, 0.6 + (i % 3) * 0.04)), ...PARK_TREES.map(([x, z, k], i) => at(`w_oak${i % 6 === 5 ? 2 : i % 2}`, x, z, i * 1.7, k * 0.8)), ...SPORT_SPOTS.trees.map(([x, z, k], i) => at(`w_oak${i % 2}`, x, z, i * 2.3, k * 0.8))], 26).map((parts) => ({ far: 110, near: 24, parts })),
  ...patches(PINES.map(([x, z], i) => at("w_pines", x, z, Math.abs(x) > 42 ? Math.PI / 2 + (i % 3) * 0.2 : (i % 3) * 0.2, 1.02 + ((i * 7) % 5) * 0.08)), 30).map((parts) => ({ far: 110, near: 20, parts })),
  { far: 45, parts: [at("l_parkgrass")] },
];
