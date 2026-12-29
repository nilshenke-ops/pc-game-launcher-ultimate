export type Status = "run" | "wait" | "full" | "nopower" | "flood" | "off" | "norecipe" | "nofuel" | "idle";
/** One thing in the world. Plain data: the whole game state can be written as JSON. */
export interface Ent {
  id: number; def: string; x: number; y: number; z: number; rot: number; on: boolean; st: Status;
  col?: number; mat?: number; sealed?: boolean; wet?: boolean; links?: ([number, number] | null)[];
  // machines
  rec?: string; prog?: number; inp?: Record<string, number>; out?: Record<string, number>; tempo?: number; made?: number; use?: number; node?: number; acc?: number;
  // lines (belt, lift, pipe, rail): start, end, heading at both ends in degrees
  p?: [number, number, number, number, number, number]; a0?: number; a1?: number; len?: number; it?: number[]; ps?: number[];
  // junctions and stores
  buf?: number[]; flt?: string[]; rr?: number; inv?: Record<string, number>; donate?: boolean;
  // liquids
  fl?: string; fa?: number; set?: number;
  // energy
  crank?: number; burn?: number; bi?: string; ch?: number; closed?: boolean; prio?: number; shed?: boolean; fuse?: boolean; ov?: number;
  /** gate: opens by itself with the water */ tide?: TideRule; /** bell: what it watches and switches */ rule?: Rule;
  /** what an algae garden grows */ crop?: string; text?: string; /** name the player gave the power grid */ net?: string; open?: boolean; lvl?: number; name?: string; paid?: [string, number][]; /** plants cleared for it: key, what they gave, how much */ cl?: [string, string, number][]; /** which guest built it; empty: the host */ by?: string;
}
export interface Wire { id: number; a: number; ap: number; b: number; bp: number; by?: string }
export interface Slot { i: string; n: number }
export interface Player { x: number; y: number; z: number; yaw: number; pitch: number; hp: number; air: number; inv: (Slot | null)[]; bar: (string | null)[]; suit: boolean }
/** hoch: rising or high, tief: falling or low */
export type TideRule = "hoch" | "tief" | "steigend" | "flut" | "fallend" | "ebbe";
export interface Rule { /** watched building, or the water */ src?: number; tide?: TideRule; op: ">" | "<"; /** percent */ val: number; dst?: number; act: "an" | "aus"; hit?: boolean }
export type Stop = { ent: number; mode: "auto" | "laden" | "entladen"; wait: number; /** leaves only while the water is like this */ tide?: TideRule };
export interface Vehicle {
  id: number; kind: "wagen" | "zug" | "kahn" | "gondel" | "drachen"; name: string; x: number; y: number; z: number; rot: number; pitch: number; inv: Record<string, number>; /** cart with a tank instead of a bed */ tank?: boolean; fl?: string; fa?: number;
  stops: Stop[]; cur: number; on: boolean; state: "fahrt" | "laden" | "halt" | "wind" | "ebbe" | "block" | "keinweg" | "fahrer" | "strom" | "tide"; wait: number;
  /** recorded track of a cart: x, z pairs */ path?: number[]; dist: number; speed: number; /** train: rail ids and direction ahead */ route?: [number, number][]; blocked?: number; /** train: which way it stands in its station */ face?: 0 | 1; ch?: number; home: number; by?: string;
}
export interface Options { tideTime: number; buildCost: number; powerUse: number; animals: "normal" | "scheu" | "friedlich"; /** 0: fixed deposits, otherwise the seed of the mixed ones */ ore?: number }
export type Mode = "kampagne" | "frei" | "friedlich";
export interface Progress {
  stage: number; orders: Record<string, Record<string, number>>; done: string[]; tower: Record<string, number>; /** thanks parcels already sent per order */ parcels?: Record<string, number>; /** amounts of orders begun before they were changed */ keep?: Record<string, [string, number][]>; towers: boolean[]; unlocked: string[]; research: string[]; alts: string[]; altChoice: string[] | null; altCredit: number;
  bottles: number[]; wrecks: number[]; views: number[]; ruins: number[]; places: number[]; /** trades of the running day */ trades?: { day: number; done: string[] }; pages: number[]; radio: string[]; achieved: string[]; donated: number; regions: number[]; stats: Record<string, number>;
  finale?: { sound: number; color: string } | null; endless?: { items: [string, number][]; have: Record<string, number>; level: number } | null; tutorial: number; plants: Record<string, number>; tamed: number;
}
/** who may take things down: everybody everything, guests only their own, guests nothing */
export type Rights = "all" | "own" | "none";
/** a guest with their own rucksack; stays with the world until they come back */
export interface Crew { name: string; coat: number; p: Player }
export interface GameState {
  v: number; mode: Mode; opt: Options; tick: number; rs: number; next: number; ents: Ent[]; wires: Wire[]; vehicles: Vehicle[]; player: Player; depot: Record<string, number>; prog: Progress; buoys: { id: number; x: number; y: number; z: number; inv: Slot[] }[];
  weather: { now: string; next: string; until: number; forced?: string }; day0: number; blueprints: Blueprint[]; markers: { x: number; z: number; name: string }[]; crew?: Record<string, Crew>; rights?: Rights;
}
export interface Blueprint { name: string; ents: Ent[]; wires: Wire[] }
export type SimEvent = { e: string; id?: number; x?: number; y?: number; z?: number; item?: string; n?: number; key?: string };
/** seconds per simulation step */
export const DT = 1 / 20;
export const DEG = Math.PI / 180;
