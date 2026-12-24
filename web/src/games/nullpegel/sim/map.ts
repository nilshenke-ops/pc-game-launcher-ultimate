// The maps: ground raster of 1 m cells plus free solids above it (see world.ts), and what the bots know about each place.
import type { Mat, Solid } from "./world";
export { World, topOf } from "./world";
export type { Mat, Solid, TraceHit } from "./world";
import type { World } from "./world";
import type { Way } from "./nav";
import type { Opening } from "./build";
import type { LooseDef, PartDef } from "./parts";
import { buildLeuchtfeuer } from "./maps/leuchtfeuer";
import { buildZeche } from "./maps/zeche";
import { buildWinterhafen } from "./maps/winterhafen";
import { buildSeilerhof } from "./maps/seilerhof";
import { buildContainerhof } from "./maps/containerhof";
import { buildEismarkt } from "./maps/eismarkt";
import { buildMaschinenraum } from "./maps/maschinenraum";
import { buildUebungsplatz } from "./maps/uebungsplatz";
import { buildFaehre } from "./maps/faehre";
import { buildKurhaus } from "./maps/kurhaus";
import { buildPlattform } from "./maps/plattform";
import { buildSiel } from "./maps/siel";
import { buildSpeicher } from "./maps/speicher";
import { buildSturm } from "./maps/sturm";
import { buildWerft } from "./maps/werft";
export interface Cell { top: number; mat: Mat; ch: string }
export interface Rect { x0: number; z0: number; x1: number; z1: number }
export type MapId = "siel" | "werft" | "speicher" | "plattform" | "leuchtfeuer" | "zeche" | "winterhafen" | "seilerhof" | "containerhof" | "eismarkt" | "maschinenraum" | "uebungsplatz" | "kurhaus" | "faehre" | "sturm";
/** One arena of the storm run: the tower in it, where both sides start and what the bots know. */
export interface Plot { name: string; en: string; look: "resort" | "yard" | "depot" | "frost" | "coke" | "island" | "quarter" | "ferry"; rect: Rect; /** Fortress of this side. */ keep?: 0 | 1; tower: { rect: Rect; center: Pt; y: number }; spawns: [Pt[], Pt[]]; /** three ways to the tower for each side */ lanes: [Pt[][], Pt[][]]; spots: Pt[]; posts: (Pt & { look: Pt })[] }
/** A place; y only where several storeys lie above each other. */
export interface Pt { x: number; z: number; y?: number }
export interface MapDef {
  id: MapId; name: string; /** How the picture is built: from the ground raster (town) or from the solids. */ style?: "solids"; w: number; d: number; cells: Cell[]; /** Everything above the ground: walls, floors, roofs, bridges, stairs. */ solids?: Solid[]; openings?: Opening[]; /** Doors, panes, vent covers, and light things lying about. */ parts?: PartDef[]; loose?: LooseDef[];
  spawns: [Pt[], Pt[]]; // [defence, attack]
  sites: { id: "A" | "B"; rect: Rect; center: Pt; y?: number }[];
  zones: { name: string; en: string; rect: Rect; /** Only between these heights. */ y0?: number; y1?: number; /** Under a roof. */ inside?: boolean }[];
  flood: Rect[]; floodTop: number; /** Water that is always there, only to look at: harbour basins and what the tide leaves in the canals. */ pools?: (Rect & { y: number })[];
  nadeSpots: { site: "A" | "B"; from: Pt; to: Pt; kind: "nebel" | "blitz" }[];
  /** Where the defence gathers out of sight before it takes a site back. */ rally?: Record<"A" | "B", Pt>;
  holds: { site: "A" | "B" | "mid"; x: number; z: number; y?: number; look: Pt }[];
  ladders: { x: number; z: number; top: number; face: number; base?: number }[];
  /** Bot knowledge: three ways into each site, waiting spots on it, after-plant positions, places worth roaming, where a pushing defender goes. */
  lanes: Record<"A" | "B", Pt[][]>; siteSpots: Record<"A" | "B", Pt[]>; postplant: Record<"A" | "B", (Pt & { look: Pt })[]>; roam: Pt[]; push: Pt[];
  /** Rescue: places for the hostage near each site, where they are safe, and where the guards cut off the way. */ captives?: Record<"A" | "B", Pt[]>; safe?: Rect[]; cut?: (Pt & { look: Pt })[];
  /** Training: where one starts and which targets stand there. Without them the places come from the bot knowledge. */ start?: Pt; targets?: (Pt & { drill?: "duck" | "walk" | "strafe" })[];
  /** Storm run: twelve open arenas, the two fortresses, the one for the last round. */ plots?: Plot[];
  /** Point the attackers face when a round starts. */
  aim: Pt; /** Height of the upper of two full decks: the radar shows the one you stand on. */ deck?: number;
}

const built = new Map<MapId, MapDef>(), once = (id: MapId, f: () => MapDef) => () => { let m = built.get(id); if (!m) built.set(id, m = f()); return m; };
/** Every map is built once; matches only read it. */
export const MAPS: Record<MapId, () => MapDef> = { siel: once("siel", buildSiel), sturm: once("sturm", buildSturm), kurhaus: once("kurhaus", buildKurhaus), faehre: once("faehre", buildFaehre), werft: once("werft", buildWerft), speicher: once("speicher", buildSpeicher), plattform: once("plattform", buildPlattform), leuchtfeuer: once("leuchtfeuer", buildLeuchtfeuer), zeche: once("zeche", buildZeche), winterhafen: once("winterhafen", buildWinterhafen), seilerhof: once("seilerhof", buildSeilerhof), containerhof: once("containerhof", buildContainerhof), eismarkt: once("eismarkt", buildEismarkt), maschinenraum: once("maschinenraum", buildMaschinenraum), uebungsplatz: once("uebungsplatz", buildUebungsplatz) };
/** Small maps with one site; they are offered only where they fit. */
/** The seven maps of Premier. */
export const RANKED: MapId[] = ["siel", "werft", "speicher", "plattform", "leuchtfeuer", "zeche", "winterhafen"];
export const SMALL: MapId[] = ["seilerhof", "containerhof"];
/** Round arenas without a site, made for the arms race. */
export const ARENAS: MapId[] = ["eismarkt", "maschinenraum"];
/** Training ground: only there to practise. */
export const GROUND: MapId[] = ["uebungsplatz"];
/** Hostage maps: the Brandung holds them, the Deichwacht comes. */
export const RESCUES: MapId[] = ["kurhaus", "faehre"];
/** The row of arenas: only for the storm run. */
export const STORMS: MapId[] = ["sturm"];
export const fits = (map: MapId, mode: string) => STORMS.includes(map) || mode === "storm" ? mode === "storm" && STORMS.includes(map) : mode === "train" ? true : GROUND.includes(map) ? false : SMALL.includes(map) ? mode === "duo" : RESCUES.includes(map) ? ["rescue", "dm", "heads", "team"].includes(mode) : ARENAS.includes(map) ? ["ladder", "dm", "heads", "team"].includes(mode) : mode !== "rescue";
/** Way for the bots across all storeys (without heights: the lowest place there). */
export const findPath = (w: World, sx: number, sz: number, tx: number, tz: number, sy?: number, ty?: number): Way[] | null => w.nav.path(sx, sz, sy, tx, tz, ty);


