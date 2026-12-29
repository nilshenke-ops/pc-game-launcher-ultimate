// What the traders at the repaired lighthouses swap. New offers every day, the same for everyone in the same world.
import { hash2 } from "../world/noise";
import { item } from "./items";
const PAY = [["blech", "niete", "draht", "kalkmoertel"], ["glas", "gehaeuse", "spule", "klarglas"], ["tau", "harz", "klangschale", "spiegel"], ["segeltuch", "dichtmasse", "lichtfaden", "oeltuch"], ["resonator", "leuchtglas", "schaltplatte", "takelage"]];
const GET: [string, number][] = [["perle", 2], ["wrackteil", 3], ["schwammholz", 40], ["salzbluete", 20], ["farnwedel", 40], ["perle", 4]];
export interface Offer { pay: [string, number]; get: [string, number] }
export function offers(tower: number, day: number): Offer[] { const a = Math.floor(hash2(tower, day, 801) * 6), b = Math.floor(hash2(tower, day, 802) * 4); return [0, 1, 2].map((k) => { const g = GET[(a + k * 2) % 6], p = PAY[tower][(b + k) % 4], n = Math.min(200, Math.ceil((item(g[0]).value * g[1]) / item(p).value / 5) * 5); return { pay: [p, n], get: [g[0], g[1]] }; }); }
