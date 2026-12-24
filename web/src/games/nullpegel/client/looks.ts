// Everything that makes a map look like itself: light, sky, wall paint, signs, lamps and big landmarks.
// The playable layout lives in sim/map.ts – nothing in here has collision.
import type { MapId } from "../sim/map";

type V3 = [number, number, number];
export interface Look {
  /** Direction to the sun (also where it stands in the sky picture), its colour and power, sky/ground light. */
  sun: V3; sunColor: number; sunPower: number; hemi: [number, number, number]; ambient: number; fog: [number, number, number];
  /** Sky picture, height and colour of the sea around the map and the piece where there is none. */ sky?: "dusk"; /** Haze over the whole sky, in display colours. */ smog?: [number, number, number]; seaLevel?: number; seaColor?: number; dry?: [number, number, number, number];
  /** Colour of the water that is always there. */ water?: number;
  /** How much sand lies on the paving (0…1). */ sand: number;
  /** Strings of small lamps, from – to. */ strings?: [V3, V3][];
  /** Snowflakes in the air. */ snowing?: boolean;
  /** Storm: rain, high sea, own dark sky. Colours of the clouds (light, dark) and height of the sea. */ storm?: { light: V3; dark: V3; sea: number; /** Burning gas at the tip of the flare boom. */ flame?: V3 };
  /** Text, x, z, direction it faces, height. */
  signs: [string, number, number, number, number?][]; lamps: [number, number, number][]; gauges: [number, number][];
  /** Sprayed site letters on walls: site, x, z, direction. */ marks?: ["A" | "B", number, number, number, number?][];
  /** Skyline: x, z, height, kind. */
  towers: [number, number, number, "dome" | "bell"][]; cranes: [number, number, number, number][];
  bollards: { x: number; z0: number; z1: number; step: number };
  /** Menu camera: position, target and where the two figures stand. */
  menu: { cam: V3; at: V3; a: [number, number, number]; b: [number, number, number]; /** Floor under the figures. */ y?: number };
}
const E = Math.PI / 2, S = Math.PI;
export const LOOKS: Record<MapId, Look> = {
  // narrow old town around the lock, late morning
  siel: {
    seaLevel: -2.8, sun: [-52, 74, -36], sunColor: 0xfff0d6, sunPower: 4.2, hemi: [0xbfd6f2, 0x9c8262, 0.55], ambient: 0.85, fog: [0xb9cbdc, 60, 420],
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
  // warehouse quarter at low tide in the late afternoon: red brick, green copper, warm low sun
  speicher: {
    sun: [58, 62, 40], sunColor: 0xffe2b4, sunPower: 4.3, hemi: [0xb9cfe6, 0x8a6f5c, 0.7], ambient: 0.95, fog: [0xc4c6c6, 55, 380],
    sand: 0.05, water: 0x2a3a30,
    signs: [["KAFFEELAGER A", 14.3, 40.15, 0], ["KAFFEELAGER A", 34, 28, E], ["KRANPLATZ B", 51, 28, -E], ["KRANPLATZ B", 69, 40.15, 0], ["GEWÜRZSPEICHER", 38, 62, E], ["KONTORHAUS", 46, 66, -E], ["KONTORHAUS", 71, 66, E]],
    lamps: [[6.5, 40.15, 0], [34, 20, E], [51, 20, -E], [54.15, 28, E], [21, 55.85, S], [38, 59, E], [46, 72, -E], [71, 70, E], [24, 88, 0], [56, 88, 0]],
    marks: [["A", 29.85, 28, -E], ["A", 20, 12.15, 0], ["A", 13.6, 39.85, S], ["B", 54.15, 18, E], ["B", 63, 12.15, 0], ["B", 78, 39.85, S]],
    gauges: [], towers: [[-26, 96, 26, "bell"], [106, 30, 30, "bell"], [40, -34, 28, "bell"]], cranes: [],
    bollards: { x: 5.5, z0: 50.8, z1: 51, step: 6 },
    menu: { cam: [36.6, 1.72, 50.8], at: [41.4, 1.3, 43.6], a: [39.9, 47.2, 2.7], b: [41.6, 46.4, 3.3] },
  },
  // drilling rig in a storm: grey light from everywhere, wet steel, lamps that are on by day
  plattform: {
    sun: [-40, 82, 34], sunColor: 0xdfe8ee, sunPower: 2.3, hemi: [0xb4c6d2, 0x4a5350, 0.8], ambient: 0.8, fog: [0x7d8b91, 60, 330],
    sand: 0, storm: { light: [0.47, 0.54, 0.57], dark: [0.115, 0.145, 0.16], sea: -12, flame: [-24, 21.4, 52] },
    signs: [["PUMPENRAUM B", 28.15, 19, E, 2.96], ["PUMPENRAUM B", 41, 36.15, 0, 2.96], ["GENERATOREN", 58, 36.15, 0, 2.96], ["ROHRKELLER", 18.6, 36.15, 0, 2.96], ["BOHRDECK A", 40, 35.15, 0, 6.2], ["BOHRDECK A", 54.15, 22, E, 6.2], ["BOHRDECK A", 27.85, 25.4, -E, 6.2], ["KOMBÜSE", 32.15, 74, E, 2.96], ["WERKSTATT", 45.85, 75.6, -E, 2.96]],
    lamps: [],
    marks: [["B", 28.15, 28.6, E], ["B", 51.85, 22, -E], ["B", 34, 14.15, 0], ["A", 40, 34.85, S, 3.6], ["A", 53.85, 21.4, -E, 3.6], ["A", 40.5, 14.15, 0, 3.6]],
    gauges: [], towers: [], cranes: [], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [40.4, 5.35, 63.4], at: [40.0, 4.9, 55], a: [38.7, 58.4, 2.84], b: [41.2, 57.6, 3.49], y: 3.6 },
  },
  // dune island in the evening: low golden sun over the sea, pale sand, a red and white tower
  leuchtfeuer: {
    sun: [-50, 34, 44], sunColor: 0xffc98a, sunPower: 4.6, hemi: [0xa9bddb, 0xa88a66, 0.62], ambient: 0.85, fog: [0xcdb7a4, 70, 460],
    sand: 0.3, sky: "dusk", seaLevel: -1.02, seaColor: 0x35606c, dry: [13.6, 38, 66.4, 53], water: 0x355a5e,
    signs: [["BUNKER B", 53.99, 24, -E, 2.85], ["BUNKER B", 66, 38.01, 0, 2.75], ["BUNKER B", 63, 13.99, S, 2.75], ["GESCHÜTZ", 49.99, 63.2, -E, 2.35], ["WÄRTERHAUS", 28.8, 57.84, S, 2.7]],
    lamps: [], marks: [["B", 58, 14.81, 0], ["B", 73.9, 24, -E], ["B", 54.81, 19, E], ["A", 23.99, 17.6, -E, 2.9], ["A", 7.41, 29.5, E, 2.9]],
    gauges: [], towers: [], cranes: [], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [21.8, 3.2, 33.2], at: [16.6, 3.1, 24.8], a: [18.6, 28.9, 2.6], b: [20.7, 28.6, 3.3], y: 1.5 },
  },
  // coking plant in the haze of the late morning: rust, soot and red brick, the only bright colour is the glow of the ovens
  zeche: {
    sun: [44, 60, 46], sunColor: 0xffe6c4, sunPower: 3.9, hemi: [0xc3c9cc, 0x6e5a4c, 0.72], ambient: 0.95, fog: [0xb9b2a6, 40, 290], smog: [0.80, 0.775, 0.735],
    sand: 0,
    signs: [["KOKEREI A", 10.2, 40, 0], ["KOKEREI A", 33, 21, E], ["GEBLÄSEHALLE B", 67.4, 40, 0], ["GEBLÄSEHALLE B", 51, 27.8, -E], ["SIEBEREI", 32.8, 48, S], ["SIEBEREI", 40, 64.6, E], ["WASCHKAUE", 46, 64.6, -E], ["WASCHKAUE", 71, 61.4, E], ["SCHACHT 2", 42, 27.02, 0, 3.6]],
    lamps: [[19.4, 40, 0], [62, 40, 0], [51, 20.4, -E], [33, 27.6, E], [36.4, 48, S], [40, 70.6, E], [48, 58.4, -E], [71, 67.6, E], [45, 21, E], [39, 25, -E]],
    marks: [["A", 29.85, 19.4, -E], ["A", 10.4, 37.85, S], ["A", 21, 14.15, 0], ["B", 54.45, 20, E], ["B", 64, 12.45, 0], ["B", 79.55, 28, -E]],
    gauges: [], towers: [[-8, 6, 34, "bell"], [46, -34, 30, "bell"], [88, 66, 23, "bell"]], cranes: [], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [17.6, 1.72, 34.2], at: [10.4, 1.35, 27.4], a: [13.4, 31.2, 2.1], b: [15.2, 29.6, 2.6] },
  },
  // frozen fishing harbour: low pale sun, blue shadows, painted houses with warm windows
  winterhafen: {
    seaLevel: -1.45, seaColor: 0x8fa9b5, sun: [-50, 44, 46], sunColor: 0xffe2bd, sunPower: 3.3, hemi: [0xb9d2ee, 0x8f9db0, 0.62], ambient: 0.85, fog: [0xc3d2de, 45, 320], smog: [0.80, 0.86, 0.92], snowing: true, strings: [[[36, 4.4, 71], [43, 4.4, 74]], [[43, 4.4, 54], [48, 4.4, 58]], [[34, 4.4, 15], [39.4, 5.4, 20]], [[45, 5.4, 20], [51, 4.4, 16]], [[45, 5.4, 23], [51, 4.4, 28]], [[39.4, 5.4, 23], [34, 4.4, 29]], [[70, 4.4, 52], [78, 4.4, 57]], [[70, 4.4, 66], [78, 4.4, 62]]],
    sand: 0,
    signs: [["MARKTHALLE A", 10.5, 40, 0], ["MARKTHALLE A", 34, 19, E], ["KUTTERKAI B", 51, 17, -E], ["KUTTERKAI B", 67.5, 40, 0], ["KÜHLHAUS", 28, 45, 0], ["EISWERK", 56, 40, 0], ["RÄUCHEREI", 23, 50, S], ["RÄUCHEREI", 36, 72, E], ["GASTHAUS", 48, 60, -E], ["GASTHAUS", 70, 66, E]],
    lamps: [[18.5, 40, 0], [63, 40, 0], [51, 20.4, -E], [34, 15, E], [36, 75, E], [48, 57.5, -E], [70, 60, E], [38, 50, S], [4, 60, E], [78, 70, -E]],
    marks: [["A", 30.6, 21, -E], ["A", 19, 13.4, 0], ["A", 10.6, 37.6, S], ["B", 54, 17, E], ["B", 65, 13, 0], ["B", 80, 22, -E]],
    gauges: [], towers: [[-26, 20, 22, "bell"], [112, 104, 24, "dome"]], cranes: [], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [38.4, 1.72, 29.6], at: [42.2, 1.5, 20], a: [39.6, 25.8, 2.9], b: [42, 26.5, 3.9] },
  },
  // small yard behind the dike in the evening: warm low light on red brick
  seilerhof: {
    seaLevel: -2.8, sun: [-58, 40, 34], sunColor: 0xffd6a2, sunPower: 4.2, hemi: [0xc0cbe6, 0xa07a56, 0.55], ambient: 0.8, fog: [0xd2c4b4, 55, 380], sky: "dusk",
    sand: 0.25,
    signs: [["SEILERHOF A", 25.3, 47.15, 0], ["SEILHALLE", 25.3, 28.85, S], ["SEILERHOF A", 31, 32, E]],
    lamps: [[18.6, 47.15, 0], [18.6, 28.85, S], [31, 46, E]],
    marks: [["A", 19, 11, 0], ["A", 38, 21, -E]],
    gauges: [], towers: [[-16, 20, 20, "bell"], [70, -30, 24, "dome"]], cranes: [], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [30, 1.72, 26.6], at: [22, 1.4, 19], a: [27.2, 24.6, 2.4], b: [25.4, 25.4, 2.9] },
  },
  // freight yard at first light: cool blue shade, pink low sun, bright container colours
  containerhof: {
    sun: [60, 36, 30], sunColor: 0xffcfae, sunPower: 3.9, hemi: [0xaec4ea, 0x6d7078, 0.62], ambient: 0.85, fog: [0xc2c4d2, 50, 360], sky: "dusk",
    sand: 0,
    signs: [["UMSCHLAG A", 28.4, 29.85, S], ["ZOLLSCHUPPEN", 28, 49, -E], ["UMSCHLAG A", 12, 33, -E], ["UMSCHLAG A", 35, 33, E]],
    lamps: [[20, 46.15, 0], [20, 29.85, S], [35, 41, E], [12, 44, -E]],
    marks: [["A", 22, 11, 0], ["A", 42, 17, -E]],
    gauges: [], towers: [[74, 66, 30, "bell"], [66, -20, 26, "bell"]], cranes: [[-14, 20, 26, 0.6], [-15, 58, 24, 2.3], [24, -28, 27, -0.4]], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [33.6, 1.72, 28.4], at: [26, 1.4, 19], a: [31, 24, 2.4], b: [28.6, 24.2, 2.9] },
  },
  // snowed-in market square under strings of lamps
  eismarkt: {
    seaLevel: -1.45, seaColor: 0x8fa9b5, sun: [-54, 34, 40], sunColor: 0xffc79a, sunPower: 3.4, hemi: [0xa9bfe8, 0x8f93b0, 0.66], ambient: 0.85, fog: [0xc4c6d6, 45, 320], smog: [0.82, 0.82, 0.9], snowing: true,
    sand: 0,
    signs: [["WÄRMEHALLE", 26.4, 15.85, S], ["WÄRMEHALLE", 17.6, 28.15, 0]],
    lamps: [[18, 15.85, S], [26, 28.15, 0], [15.85, 18, -E], [28.15, 26, E]],
    marks: [], strings: [[[16, 4.6, 16], [7, 4.4, 7]], [[28, 4.6, 16], [37, 4.4, 7]], [[16, 4.6, 28], [7, 4.4, 37]], [[28, 4.6, 28], [37, 4.4, 37]], [[10, 4.4, 5], [22, 5, 16]], [[34, 4.4, 39], [22, 5, 28]]],
    gauges: [], towers: [[-26, 10, 22, "bell"], [70, 60, 24, "dome"]], cranes: [], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [31, 1.72, 34], at: [23, 1.7, 26], a: [27.6, 31.6, 2.4], b: [25.2, 32.4, 2.9] },
  },
  // engine hall of a laid-up ship: rust red walls, light from the roof
  maschinenraum: {
    sun: [30, 90, 24], sunColor: 0xfff0d8, sunPower: 4, hemi: [0xc4cede, 0x7a7068, 0.95], ambient: 1.15, fog: [0xb2b8c0, 60, 360],
    sand: 0, signs: [["MASCHINENRAUM", 21, 3.15, 0], ["MASCHINENRAUM", 21, 38.85, S]],
    lamps: [[15, 3.15, 0], [27, 38.85, S], [3.15, 6, E], [38.85, 36, -E]],
    marks: [], gauges: [], towers: [[80, 60, 30, "bell"]], cranes: [], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [18.6, 1.72, 30.6], at: [23, 1.9, 21], a: [19.4, 27.6, 2.5], b: [21, 27.4, 2.9] },
  },
  // spa hotel by the sea at noon: white walls, green hedges, striped beach baskets
  kurhaus: {
    seaLevel: -2.8, sun: [44, 70, 50], sunColor: 0xfff2dc, sunPower: 4.4, hemi: [0xbfd8f2, 0xa8a084, 0.62], ambient: 0.95, fog: [0xc6d8e4, 70, 460],
    sand: 0.35,
    signs: [["KURHAUS", 30, 42.15, 0, 3.2], ["BALLSAAL A", 10.85, 24.4, -E, 3.2], ["GÄSTETRAKT B", 49.15, 28.8, E, 3.1], ["CAFÉ", 19.8, 42.15, 0, 3.05], ["LESESAAL", 41.4, 42.15, 0, 3.05], ["BALLSAAL A", 20, 10.85, S], ["GÄSTETRAKT B", 38, 10.85, S]],
    lamps: [[14, 42.15, 0], [46.8, 42.15, 0], [27, 42.15, 0], [33, 42.15, 0], [49.15, 23, E], [10.85, 19, -E]],
    marks: [["A", 24.85, 22, -E], ["B", 48.85, 22.6, -E]],
    gauges: [], towers: [[-24, 30, 24, "bell"], [84, 10, 26, "dome"]], cranes: [], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [25.4, 1.72, 66.4], at: [30, 2.2, 56], a: [27.6, 61.6, 2.5], b: [30.4, 62, 2.9] },
  },
  // ferry at the quay on a bright, slightly hazy morning: white superstructure, red funnel, open water
  faehre: {
    seaLevel: -2.3, seaColor: 0x2c5a6c, sun: [60, 58, 40], sunColor: 0xfff0d8, sunPower: 4.1, hemi: [0xbdd6ec, 0x8a9490, 0.7], ambient: 1, fog: [0xc3d3dc, 80, 480],
    sand: 0,
    signs: [["AUTODECK A", 17.4, 56.15, 0, 2.7], ["AUTODECK A", 7.85, 31.8, -E, 2.75], ["SALON B", 40.4, 50.15, 0, 6], ["SALON B", 42.15, 28.4, E, 6], ["RESTAURANT", 42.15, 41.4, E, 6], ["AUTODECK A", 17.6, 13.85, S, 2.75]],
    lamps: [], marks: [["A", 7.85 + 0.3, 24.4, E], ["B", 41.85, 23, -E, 3.4], ["A", 23.99, 27, -E]],
    gauges: [], towers: [[-26, 110, 26, "bell"]], cranes: [[4, 100, 30, 2.6], [58, 98, 34, 2.2]], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [22.4, 1.7, 73.6], at: [28, 3, 60], a: [24.4, 69, 2.6], b: [27.2, 69.4, 3] },
  },
  // fifteen small yards under one clear late morning sky
  sturm: {
    sun: [40, 74, 46], sunColor: 0xfff0d8, sunPower: 4.3, hemi: [0xbfd6ee, 0x9a968a, 0.72], ambient: 1, fog: [0xc6d6e0, 60, 420],
    sand: 0.1, signs: [], lamps: [], marks: [], gauges: [], towers: [[-24, 20, 26, "bell"], [150, 70, 24, "dome"]], cranes: [[-20, 70, 30, 2.6]], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [13, 1.7, 24.6], at: [13, 2, 14], a: [11, 20, 2.8], b: [14.4, 20.4, 3.4] },
  },
  // training ground on a quay yard, clear light from behind the start
  uebungsplatz: {
    sun: [26, 60, 60], sunColor: 0xfff1da, sunPower: 4.4, hemi: [0xbdd2ea, 0x8a8478, 0.7], ambient: 0.85, fog: [0xc6d2dc, 60, 420],
    sand: 0, signs: [["10 M", 19.8, 35, -E, 2.4], ["20 M", 19.8, 25, -E, 2.4], ["30 M", 19.8, 15, -E, 2.4], ["38 M", 19.8, 7, -E, 2.4], ["SCHIESSBAHN", 20, 46.2, 0, 2.6], ["PARCOURS", 38, 44.2, 0, 2.6]],
    lamps: [[37.8, 36, -E], [37.8, 16, -E]],
    marks: [], gauges: [], towers: [[-24, 20, 26, "bell"]], cranes: [], bollards: { x: 0, z0: 0, z1: 0, step: 1 },
    menu: { cam: [33, 1.72, 47], at: [27, 1.8, 36], a: [29, 43.4, 2.5], b: [30.6, 43, 2.9] },
  },
};
