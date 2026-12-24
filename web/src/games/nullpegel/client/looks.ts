// Everything that makes a map look like itself: light, sky, wall paint, signs, lamps and big landmarks.
// The playable layout lives in sim/map.ts – nothing in here has collision.
import type { MapId } from "../sim/map";

type V3 = [number, number, number];
export interface Look {
  /** Direction to the sun (also where it stands in the sky picture), its colour and power, sky/ground light. */
  sun: V3; sunColor: number; sunPower: number; hemi: [number, number, number]; ambient: number; fog: [number, number, number];
  /** How much sand lies on the paving (0…1). */ sand: number;
  /** Text, x, z, direction it faces. */
  signs: [string, number, number, number][]; lamps: [number, number, number][]; gauges: [number, number][];
  /** Sprayed site letters on walls: site, x, z, direction. */ marks?: ["A" | "B", number, number, number][];
  /** Skyline: x, z, height, kind. */
  towers: [number, number, number, "dome" | "bell"][]; cranes: [number, number, number, number][];
  bollards: { x: number; z0: number; z1: number; step: number };
  /** Menu camera: position, target and where the two figures stand. */
  menu: { cam: V3; at: V3; a: [number, number, number]; b: [number, number, number] };
}
const E = Math.PI / 2, S = Math.PI;
export const LOOKS: Record<MapId, Look> = {
  // narrow old town around the lock, late morning
  siel: {
    sun: [-52, 74, -36], sunColor: 0xfff0d6, sunPower: 4.2, hemi: [0xbfd6f2, 0x9c8262, 0.55], ambient: 0.85, fog: [0xb9cbdc, 60, 420],
    sand: 0.2,
    signs: [["PUMPENHALLE A", 8, 34.15, 0], ["PUMPENHALLE A", 28.15, 22, E], ["BOOTSHOF B", 61.5, 38.15, 0], ["BOOTSHOF B", 51.85, 24, -E], ["SCHLEUSENHAUS", 40, 29.85, S], ["SCHLEUSENHAUS", 40, 52.15, 0], ["KANAL", 69, 41, 0]],
    lamps: [[12, 34.15, 0], [36, 12.15, 0], [44, 12.15, 0], [28.15, 18, E], [51.85, 20, -E], [58, 38.15, 0], [36.8, 29.85, S], [35, 11.85, S]],
    marks: [["A", 27.85, 18, -E], ["A", 11.5, 33.85, S], ["B", 75.85, 31, -E], ["B", 55, 12.15, 0], ["B", 52.15, 18, E]],
    gauges: [], towers: [[96, 74, 17, "bell"], [-22, 108, 24, "dome"], [98, -26, 19, "bell"]], cranes: [],
    bollards: { x: 10.4, z0: 44, z1: 84, step: 8 },
    menu: { cam: [6.4, 1.72, 40.6], at: [9.6, 1.35, 47.4], a: [7.9, 45.2, -0.35], b: [9.3, 46.3, 0.3] },
  },
  // steel shipyard after a shower: cool light, wet concrete, yellow cranes, red hull
  werft: {
    sun: [46, 78, 48], sunColor: 0xfff0dc, sunPower: 3.9, hemi: [0xb4cbe0, 0x6f7270, 0.6], ambient: 0.9, fog: [0xb2c2cc, 55, 380],
    sand: 0,
    signs: [["HALLE A", 10.5, 38.15, 0], ["HALLE A", 33, 28, E], ["KRANHOF B", 51, 28, -E], ["KRANHOF B", 69, 38, S], ["HELLING", 36, 34, S], ["ROHRWERKSTATT", 49.85, 58, -E], ["ROHRWERKSTATT", 71, 58, E], ["TROCKENDOCK", 40, 70, E]],
    lamps: [[6, 42, 0], [33, 21, E], [51, 21, -E], [54, 21, E], [38, 34, S], [49.85, 66, -E], [71, 66, E], [45, 82, -E], [4, 60, E], [71, 82, E], [24, 88, 0], [56, 88, 0]],
    marks: [["A", 29.85, 28, -E], ["A", 22, 12.15, 0], ["A", 15, 37.85, S], ["B", 54, 17, E], ["B", 80, 32.4, -E], ["B", 61, 12, 0]],
    gauges: [], towers: [[-34, 104, 21, "dome"], [104, 14, 30, "bell"], [112, 22, 26, "bell"]], cranes: [[-13, 30, 26, 0.6], [-15, 76, 24, 2.3], [46, -26, 27, -0.4], [101, 66, 25, -1.9]],
    bollards: { x: 4.7, z0: 52, z1: 86, step: 6 },
    menu: { cam: [7.4, 1.72, 53.4], at: [13.5, 1.3, 60.2], a: [9.1, 57.4, -0.45], b: [10.9, 58.3, 0.2] },
  },
};
