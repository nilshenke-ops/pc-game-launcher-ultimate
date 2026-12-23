// Everything that makes a map look like itself: light, sky, wall paint, signs, lamps and big landmarks.
// The playable layout lives in sim/map.ts – nothing in here has collision.
import type { MapId } from "../sim/map";

type V3 = [number, number, number];
export interface Look {
  /** Direction to the sun (also where it stands in the sky picture), its colour and power, sky/ground light. */
  sun: V3; sunColor: number; sunPower: number; hemi: [number, number, number]; ambient: number; fog: [number, number, number];
  /** Paint colours of the houses, share of bare stone houses, colours of shutters and doors. */
  plaster: V3[]; stone: number; wood: V3[];
  /** Ground: tint and how much sand lies on the paving (0…1). */
  ground: V3; sand: number;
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
    plaster: [[1.22, 0.98, 0.62], [1.26, 1.1, 0.80], [1.18, 0.88, 0.52], [1.3, 1.2, 0.98], [1.2, 0.84, 0.60]], stone: 0.2, wood: [[0.42, 0.62, 0.50], [0.55, 0.42, 0.30], [0.44, 0.58, 0.70], [0.62, 0.36, 0.26]],
    ground: [1, 0.97, 0.9], sand: 0.2,
    signs: [["PUMPENHALLE A", 8, 34.15, 0], ["PUMPENHALLE A", 28.15, 22, E], ["BOOTSHOF B", 61.5, 38.15, 0], ["BOOTSHOF B", 51.85, 24, -E], ["SCHLEUSENHAUS", 40, 29.85, S], ["SCHLEUSENHAUS", 40, 52.15, 0], ["KANAL", 69, 41, 0]],
    lamps: [[12, 34.15, 0], [36, 12.15, 0], [44, 12.15, 0], [28.15, 18, E], [51.85, 20, -E], [58, 38.15, 0], [36.8, 29.85, S], [35, 11.85, S]],
    marks: [["A", 27.85, 18, -E], ["A", 11.5, 33.85, S], ["B", 75.85, 31, -E], ["B", 55, 12.15, 0], ["B", 52.15, 18, E]],
    gauges: [], towers: [[96, 74, 17, "bell"], [-22, 108, 24, "dome"], [98, -26, 19, "bell"]], cranes: [],
    bollards: { x: 10.4, z0: 44, z1: 84, step: 8 },
    menu: { cam: [6.4, 1.72, 40.6], at: [9.6, 1.35, 47.4], a: [7.9, 45.2, -0.35], b: [9.3, 46.3, 0.3] },
  },
  // dusty yard town in the midday sun
  werft: {
    sun: [46, 78, 48], sunColor: 0xfff2dc, sunPower: 3.9, hemi: [0xb8d4f6, 0xb0905e, 0.5], ambient: 0.8, fog: [0xc3d3e0, 60, 420],
    plaster: [[1.24, 0.98, 0.58], [1.2, 1.1, 0.9], [1.26, 1.02, 0.66], [1.22, 1.15, 0.98], [1.18, 0.86, 0.50]], stone: 0.28, wood: [[0.40, 0.56, 0.62], [0.60, 0.44, 0.28], [0.42, 0.58, 0.44], [0.50, 0.38, 0.30]],
    ground: [1.04, 0.98, 0.86], sand: 0.62,
    signs: [["SCHIFFBAUHALLE A", 8, 12, 0], ["KRANHOF B", 60, 12, 0], ["HELLING", 37, 14, 0], ["DOCKKAI", 4, 62, E], ["KESSELGASSE", 40, 74, E], ["SEGELHAUS", 54, 54, 0], ["FLUTRINNE", 71, 76, E], ["WERFTLEITUNG", 33, 3, 0]],
    lamps: [[8, 12, 0], [60, 12, 0], [37, 14, 0], [20, 42, 0], [4, 56, E], [40, 54, E], [54, 54, 0], [71, 58, E], [48, 3, 0], [24, 88, 0]],
    gauges: [[71, 54], [71, 68]], towers: [[62, 80, 20, "dome"], [35.8, 60, 15, "bell"], [-10, 30, 22, "dome"], [94, 40, 22, "bell"], [42, -12, 21, "dome"]], cranes: [[26, 45, 5.6, 0.4]],
    bollards: { x: 12.4, z0: 52, z1: 78, step: 6 },
    menu: { cam: [6.4, 1.75, 50.2], at: [10.6, 1.25, 55.6], a: [8.9, 54.3, -0.4], b: [10.5, 55.2, 0.25] },
  },
};
