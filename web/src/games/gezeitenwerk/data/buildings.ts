import type { MachineId } from "./recipes";

export interface PortDef { k: "b" | "p"; io: "i" | "o" | "x"; x: number; y: number; z: number; /** outward direction in degrees, 0 = front (+z) */ a: number }
export type Cat = "produktion" | "logistik" | "fluessig" | "energie" | "transport" | "architektur" | "wasser" | "speziell" | "zier";
export type Kind =
  | "machine" | "extractor" | "garden" | "rainpool" | "storage" | "depot" | "sink" | "junction" | "belt" | "lift" | "pipe" | "pipex" | "tank" | "pump" | "valve"
  | "generator" | "battery" | "pole" | "switch" | "bench" | "arch" | "ramp" | "stairs" | "dike" | "drain" | "gate" | "sign" | "lamp"
  | "truckstop" | "railstop" | "rail" | "signal" | "harbor" | "ropestop" | "kiteport" | "meter" | "bell" | "zipline" | "tubestop" | "deco";
export interface BuildDef {
  /** solid bodies of an open piece: middle x, bottom y, middle z, width, height, depth */ boxes?: [number, number, number, number, number, number][];
  /** where one stands, when something rises above it */ floor?: number; /** round or square post */ post?: boolean; /** keeps the weather out */ roof?: boolean; /** its top follows a pitched roof */ slope?: boolean; /** half the width of the open gate */ gap?: number;
  id: string; kind: Kind; cat: Cat; /** footprint width (x), depth (z), height */ w: number; d: number; h: number;
  cost: [string, number][]; ports?: PortDef[]; /** kW used (machine) or produced (generator) */ kw?: number;
  /** per minute: belt, pipe, extraction, pump */ rate?: number; slots?: number; /** litres */ volume?: number;
  machine?: MachineId; accepts?: string[]; /** keeps working under water without the pressure housing */ aquatic?: boolean;
  /** power connections */ wires?: number; range?: number; /** snaps to other architecture and can carry buildings */ deck?: boolean;
  fuel?: [string, number][]; coolant?: [string, number]; materials?: boolean; maxLen?: number; sealed?: boolean; /** hidden from the build menu (vehicles, towers) */ hidden?: boolean; tier?: number; solid?: boolean;
}
const bi = (x = 0, z = 0): PortDef => ({ k: "b", io: "i", x, y: 1, z, a: 180 });
const bo = (x = 0, z = 0): PortDef => ({ k: "b", io: "o", x, y: 1, z, a: 0 });
const pi = (x = 0, z = 0): PortDef => ({ k: "p", io: "i", x, y: 1.5, z, a: 180 });
const po = (x = 0, z = 0): PortDef => ({ k: "p", io: "o", x, y: 1.5, z, a: 0 });
const at = (p: PortDef, d: number): PortDef => ({ ...p, z: p.a === 180 ? -d / 2 : p.a === 0 ? d / 2 : p.z });
type C = Record<string, number>;
const b = (id: string, kind: Kind, cat: Cat, w: number, d: number, h: number, cost: C, x: Partial<BuildDef> = {}): BuildDef => ({ id, kind, cat, w, d, h, cost: Object.entries(cost), ...x, ports: x.ports?.map((p) => at(p, d)) });

import { HALLS } from "./hall";
const side = (k: "b" | "p", io: "i" | "o" | "x", a: number, r: number, y = k === "b" ? 1 : 1.5): PortDef => ({ k, io, a, y, x: Math.round(Math.sin((a * Math.PI) / 180) * r * 100) / 100, z: Math.round(Math.cos((a * Math.PI) / 180) * r * 100) / 100 });
/** one in, three out – or the other way round */
const split = [side("b", "i", 180, 1.5), side("b", "o", 90, 1.5), side("b", "o", 0, 1.5), side("b", "o", 270, 1.5)];
const merge = [side("b", "o", 0, 1.5), side("b", "i", 90, 1.5), side("b", "i", 180, 1.5), side("b", "i", 270, 1.5)];

const B: BuildDef[] = [
  // production
  b("werkbank", "bench", "speziell", 3, 2, 2.4, { rosteisen: 5 }),
  b("bohr1", "extractor", "produktion", 6, 6, 10, { rosteisen: 10, stab: 6 }, { kw: 4, rate: 30, accepts: ["rosterz", "gruenspat", "muschelkalk", "quarzsand", "schwarztorf", "salzkristall", "mondsilbererz"], ports: [bo()], wires: 1, tier: 1 }),
  b("bohr2", "extractor", "produktion", 6, 6, 12, { schwarzstahl: 20, gehaeuse: 6, traeger: 4 }, { kw: 10, rate: 60, accepts: ["rosterz", "gruenspat", "muschelkalk", "quarzsand", "schwarztorf", "salzkristall", "mondsilbererz"], ports: [bo()], wires: 1, tier: 2 }),
  b("bohr3", "extractor", "produktion", 6, 6, 14, { druckgehaeuse: 4, rechenwerk: 1, traeger: 20 }, { kw: 24, rate: 120, accepts: ["rosterz", "gruenspat", "muschelkalk", "quarzsand", "schwarztorf", "salzkristall", "mondsilbererz"], ports: [bo()], wires: 1, tier: 3 }),
  b("solepumpe", "extractor", "produktion", 5, 5, 6, { gehaeuse: 8, traeger: 4, spule: 5 }, { kw: 6, rate: 60, accepts: ["sole"], ports: [po()], wires: 1, aquatic: true }),
  b("oelheber", "extractor", "produktion", 6, 6, 9, { gehaeuse: 10, traeger: 15, laufwerk: 4 }, { kw: 15, rate: 60, accepts: ["schieferoel"], ports: [po()], wires: 1 }),
  b("gashaube", "extractor", "produktion", 6, 6, 8, { druckgehaeuse: 5, tidenmotor: 2, dichtmasse: 30 }, { kw: 20, rate: 40, accepts: ["glutgas"], ports: [po()], wires: 1, aquatic: true }),
  b("algengarten", "garden", "produktion", 8, 8, 4, { gehaeuse: 6, glas: 20, seegras: 30 }, { kw: 3, rate: 30, ports: [bo()], wires: 1, aquatic: true }),
  b("ofen", "machine", "produktion", 4, 5, 6, { rosteisen: 10, stab: 5 }, { machine: "ofen", kw: 4, ports: [bi(), bo()], wires: 1 }),
  b("presse", "machine", "produktion", 4, 5, 6, { blech: 8, stab: 8, draht: 12 }, { machine: "presse", kw: 4, ports: [bi(), bo()], wires: 1 }),
  b("mischer", "machine", "produktion", 6, 6, 8, { gehaeuse: 10, laufwerk: 3, kalkmoertel: 20 }, { machine: "mischer", kw: 12, ports: [bi(-1.5), bi(1.5), bo()], wires: 1 }),
  b("montage", "machine", "produktion", 6, 7, 5, { blech: 20, zahnrad: 6, draht: 40 }, { machine: "montage", kw: 10, ports: [bi(-1.5), bi(1.5), bo()], wires: 1 }),
  b("feinwerk", "machine", "produktion", 10, 8, 7, { traeger: 15, tidenmotor: 3, signallampe: 4 }, { machine: "feinwerk", kw: 35, ports: [bi(-3.6), bi(-1.2), bi(1.2), bi(3.6), bo()], wires: 1 }),
  b("destille", "machine", "produktion", 7, 7, 12, { traeger: 10, gehaeuse: 12, gruenkupfer: 60 }, { machine: "destille", kw: 20, ports: [pi(), po(-1.8), po(0), bo(2)], wires: 1 }),
  b("reaktion", "machine", "produktion", 8, 8, 7, { traeger: 12, harz: 20, laufwerk: 4 }, { machine: "reaktion", kw: 30, ports: [bi(-2.5), bi(0), pi(2.5), bo(0), po(2.5)], wires: 1 }),
  b("leuchtkammer", "machine", "produktion", 14, 14, 13, { mondsilber: 40, rechenwerk: 6, druckgehaeuse: 10, linse: 40 }, { machine: "leuchtkammer", kw: 120, ports: [bi(-4.5), bi(-1.5), bi(1.5), bi(4.5), bo()], wires: 1 }),
  // belts and sorting
  ...([[1, 60, { rosteisen: 1 }], [2, 120, { blech: 1, stab: 1 }], [3, 240, { schwarzstahl: 2 }], [4, 480, { traeger: 1, mondsilber: 1 }]] as [number, number, C][]).flatMap(([n, rate, cost]) => [
    b(`band${n}`, "belt", "logistik", 1.6, 1, 0.5, cost, { rate, tier: n, maxLen: 56, aquatic: true }),
    b(`lift${n}`, "lift", "logistik", 2, 2, 1, { ...cost, stab: 1 }, { rate, tier: n, maxLen: 48, aquatic: true }),
  ]),
  b("kapselband", "belt", "logistik", 1.8, 1, 1.4, { traeger: 1, dichtmasse: 1, glas: 1 }, { rate: 240, tier: 3, maxLen: 56, aquatic: true, sealed: true }),
  b("bandstuetze", "arch", "logistik", 1, 1, 2, { stab: 2 }, { aquatic: true, solid: false }),
  b("teiler", "junction", "logistik", 3, 3, 2, { blech: 4, stab: 4 }, { ports: split, aquatic: true }),
  b("sammler", "junction", "logistik", 3, 3, 2, { blech: 4, stab: 4 }, { ports: merge, aquatic: true }),
  b("filterweiche", "junction", "logistik", 3, 3, 2, { gehaeuse: 2, schaltplatte: 2 }, { ports: split, aquatic: true }),
  b("prioweiche", "junction", "logistik", 3, 3, 2, { gehaeuse: 2, schaltplatte: 2 }, { ports: merge, aquatic: true }),
  b("ueberlauf", "junction", "logistik", 3, 3, 2, { gehaeuse: 2, zahnrad: 4 }, { ports: split, aquatic: true }),
  b("pegelmesser", "meter", "logistik", 1, 0.4, 1.6, { zahnrad: 1, draht: 4 }, { aquatic: true, solid: false }),
  b("kiste", "storage", "logistik", 3, 3, 3, { stab: 6, rosteisen: 6 }, { slots: 24, ports: [bi(), bo()], aquatic: true }),
  b("speicher", "storage", "logistik", 6, 9, 6, { traeger: 8, blech: 30 }, { slots: 72, ports: [bi(-1.5), bi(1.5), bo(-1.5), bo(1.5)], aquatic: true }),
  b("hochregal", "storage", "logistik", 10, 12, 13, { traeger: 40, rechenwerk: 2, blech: 100 }, { slots: 240, ports: [bi(-3), bi(0), bi(3), bo(-3), bo(0), bo(3)], aquatic: true }),
  b("dorflager", "depot", "logistik", 5, 5, 5, { gehaeuse: 10, spule: 6, kelpholz: 20 }, { ports: [bi()], aquatic: true }),
  b("annahme", "sink", "speziell", 6, 6, 7, { blech: 30, stab: 30, kalkmoertel: 20 }, { ports: [bi(-1.5), bi(1.5)], aquatic: true }),
  // liquids
  b("rohr1", "pipe", "fluessig", 0.8, 1, 0.8, { gruenkupfer: 1 }, { rate: 120, maxLen: 56, volume: 1.3, aquatic: true, tier: 1 }),
  b("rohr2", "pipe", "fluessig", 1, 1, 1, { gruenkupfer: 1, dichtmasse: 1 }, { rate: 300, maxLen: 56, volume: 2.6, aquatic: true, tier: 2 }),
  b("rohrkreuz", "pipex", "fluessig", 2, 2, 2.4, { gruenkupfer: 6 }, { rate: 300, volume: 2, ports: [side("p", "x", 0, 1), side("p", "x", 90, 1), side("p", "x", 180, 1), side("p", "x", 270, 1)], aquatic: true }),
  b("rohrpumpe", "pump", "fluessig", 2, 3, 3, { gehaeuse: 2, laufwerk: 1 }, { kw: 4, rate: 300, ports: [pi(), po()], wires: 1, aquatic: true }),
  b("ventil", "valve", "fluessig", 2, 2, 2.4, { gruenkupfer: 6, zahnrad: 1 }, { rate: 300, ports: [pi(), po()], aquatic: true }),
  b("tank", "tank", "fluessig", 6, 6, 8, { gehaeuse: 8, gruenkupfer: 40 }, { volume: 1200, rate: 300, ports: [side("p", "x", 180, 3), side("p", "x", 0, 3)], aquatic: true }),
  b("regenbecken", "rainpool", "fluessig", 8, 8, 2.5, { kalkmoertel: 40, gruenkupfer: 20 }, { volume: 800, rate: 60, ports: [po()], aquatic: true }),
  // energy
  b("handkurbel", "generator", "energie", 2, 2, 2, { rosteisen: 6, draht: 6 }, { kw: 10, wires: 3 }),
  b("torfkessel", "generator", "energie", 6, 7, 9, { blech: 20, stab: 20, kalkmoertel: 10 }, { kw: 40, fuel: [["schwarztorf", 10], ["torfkoks", 5], ["kelpholz", 20], ["schwammholz", 20], ["seegras", 60]], ports: [bi()], wires: 1 }),
  b("windsegel", "generator", "energie", 6, 6, 18, { gehaeuse: 6, seegras: 40, zahnrad: 10 }, { kw: 60, wires: 1 }),
  b("tidenrad", "generator", "energie", 10, 6, 11, { tidenmotor: 4, traeger: 20, kalkmoertel: 40 }, { kw: 150, wires: 1, aquatic: true }),
  b("oelturbine", "generator", "energie", 9, 7, 8, { druckgehaeuse: 5, rechenwerk: 1, traeger: 30 }, { kw: 250, fuel: [["leichtoel", 30], ["teer", 45]], ports: [pi()], wires: 1 }),
  b("blitzfaenger", "generator", "energie", 4, 4, 22, { traeger: 16, spule: 30, schaltplatte: 10 }, { kw: 0, wires: 1 }),
  b("glutschacht", "generator", "energie", 14, 14, 16, { druckgehaeuse: 20, prisma: 5, rechenwerk: 6, mondsilber: 60 }, { kw: 1200, fuel: [["glutgas", 20]], coolant: ["sole", 60], ports: [pi(-3), pi(3)], wires: 1, aquatic: true }),
  b("akku", "battery", "energie", 3, 3, 4, { gehaeuse: 4, harz: 10, spule: 10 }, { kw: 100, volume: 60000, wires: 2, aquatic: true }),
  b("mast1", "pole", "energie", 1, 1, 7, { stab: 2, draht: 4 }, { wires: 4, range: 32, aquatic: true }),
  b("mast2", "pole", "energie", 1, 1, 11, { traeger: 1, draht: 20 }, { wires: 8, range: 60, aquatic: true }),
  b("wandhaken", "pole", "energie", 1, 1, 1, { stab: 1, draht: 4 }, { wires: 4, range: 32, aquatic: true }),
  b("schalter", "switch", "energie", 2, 1, 3, { blech: 4, draht: 20 }, { wires: 2, aquatic: true }),
  b("prioschalter", "switch", "energie", 2, 1, 3, { blech: 4, draht: 40, signallampe: 1 }, { wires: 2, aquatic: true }),
  b("schaltglocke", "bell", "energie", 1, 1, 3, { gruenkupfer: 6, zahnrad: 2, draht: 20 }, { aquatic: true }),
  b("laternenmast", "lamp", "energie", 1, 1, 5, { blech: 3, draht: 6, kalkmoertel: 2 }, { kw: 0.2, wires: 2, aquatic: true }),
  // transport
  b("wagenstation", "truckstop", "transport", 8, 10, 6, { blech: 30, laufwerk: 3, kalkmoertel: 30 }, { slots: 48, volume: 1600, kw: 5, ports: [bi(-2), bo(2), pi(3.4), po(3.4)], wires: 1 }),
  b("gleis", "rail", "transport", 3, 1, 0.4, { traeger: 1, stab: 1 }, { maxLen: 60, aquatic: true }),
  b("bahnhof", "railstop", "transport", 8, 24, 8, { traeger: 30, laufwerk: 6, kalkmoertel: 60 }, { slots: 96, volume: 1600, kw: 20, ports: [{ k: "b", io: "i", x: 4, y: 1, z: -4, a: 90 }, { k: "b", io: "o", x: 4, y: 1, z: 4, a: 90 }, { k: "p", io: "i", x: 4, y: 1.5, z: -8, a: 90 }, { k: "p", io: "o", x: 4, y: 1.5, z: 8, a: 90 }], wires: 1, aquatic: true }),
  b("gleissignal", "signal", "transport", 1, 1, 5, { stab: 4, signallampe: 1 }, { aquatic: true, solid: false }),
  b("hafen", "harbor", "transport", 12, 14, 8, { traeger: 40, druckgehaeuse: 4, kelpholz: 40 }, { slots: 96, volume: 3200, kw: 15, ports: [bi(-3), bo(3), side("p", "i", 270, 6), side("p", "o", 90, 6)], wires: 1, aquatic: true }),
  b("seilstation", "ropestop", "transport", 6, 8, 12, { traeger: 20, linse: 2, laufwerk: 4 }, { slots: 48, kw: 12, range: 400, ports: [bi(-1.5), bo(1.5)], wires: 1, aquatic: true }),
  b("drachenport", "kiteport", "transport", 14, 14, 6, { mondsilber: 20, rechenwerk: 4, seegras: 150 }, { slots: 96, kw: 60, ports: [bi(-3), bo(3)], wires: 1 }),
  b("seilrutsche", "zipline", "transport", 1, 1, 9, { traeger: 1, draht: 30 }, { wires: 4, range: 90, aquatic: true }),
  b("rohrpost", "tubestop", "transport", 4, 4, 5, { glas: 40, traeger: 8, rechenwerk: 1 }, { kw: 10, range: 250, wires: 1, aquatic: true }),
  // architecture (paid in the chosen material, see data/materials)
  b("fundament8", "arch", "architektur", 8, 8, 1, { "*": 5 }, { deck: true, materials: true }),
  b("fundament4", "arch", "architektur", 4, 4, 1, { "*": 2 }, { deck: true, materials: true }),
  b("pfahlbau", "arch", "architektur", 8, 8, 1, { "*": 5, stab: 4 }, { deck: true, materials: true }),
  b("rampe1", "ramp", "architektur", 8, 8, 1, { "*": 5 }, { deck: true, materials: true }),
  b("rampe2", "ramp", "architektur", 8, 8, 2, { "*": 5 }, { deck: true, materials: true }),
  b("rampe4", "ramp", "architektur", 8, 8, 4, { "*": 6 }, { deck: true, materials: true }),
  b("steg", "arch", "architektur", 4, 8, 0.4, { "*": 2, stab: 1 }, { deck: true, materials: true }),
  b("treppe", "stairs", "architektur", 4, 4, 4, { "*": 3 }, { materials: true }),
  b("wand", "arch", "architektur", 8, 0.4, 4, { "*": 3 }, { materials: true }),
  b("fensterwand", "arch", "architektur", 8, 0.4, 4, { "*": 2, glas: 2 }, { materials: true }),
  b("torwand", "gate", "architektur", 8, 0.4, 4, { "*": 3, stab: 2 }, { materials: true }),
  b("bandwand", "arch", "architektur", 8, 0.4, 4, { "*": 3 }, { materials: true, solid: false }),
  b("dach", "ramp", "architektur", 8, 8, 4, { "*": 5 }, { roof: true, materials: true }),
  b("flachdach", "arch", "architektur", 8, 8, 0.5, { "*": 4 }, { roof: true, deck: true, materials: true }),
  b("saeule", "arch", "architektur", 1, 1, 4, { "*": 1 }, { post: true, materials: true }),
  b("gelaender", "arch", "architektur", 8, 0.2, 1.2, { "*": 1 }, { materials: true }),
  ...HALLS,
  b("leiter", "arch", "architektur", 1, 0.3, 4, { stab: 2 }, {}),
  b("schild", "sign", "architektur", 3, 0.3, 2.4, { blech: 2 }, { solid: false }),
  // tide works
  b("deich", "dike", "wasser", 8, 8, 10, { kalkmoertel: 10, muschelkalk: 10 }, { aquatic: true, deck: true }),
  b("schleusentor", "dike", "wasser", 8, 4, 10, { traeger: 6, dichtmasse: 6 }, { aquatic: true }),
  b("schoepfwerk", "drain", "wasser", 5, 5, 7, { laufwerk: 5, traeger: 8, gruenkupfer: 30 }, { kw: 25, wires: 1, aquatic: true }),
  // rewards for donations
  b("statue_laeuferling", "deco", "zier", 2, 2, 3, { kalkmoertel: 20 }, { aquatic: true }),
  b("statue_rochen", "deco", "zier", 3, 3, 5, { gruenkupfer: 30 }, { aquatic: true }),
  b("statue_lotse", "deco", "zier", 2, 2, 4, { kalkmoertel: 40 }, { aquatic: true }),
  b("brunnen", "deco", "zier", 5, 5, 3, { kalkmoertel: 60, gruenkupfer: 10 }, { aquatic: true }),
  b("wimpelmast", "deco", "zier", 1, 1, 9, { seegras: 20, stab: 6 }, { aquatic: true }),
  b("pflanzkuebel", "deco", "zier", 2, 2, 2, { kalkmoertel: 6, farnwedel: 6 }, { aquatic: true }),
  b("sitzbank", "deco", "zier", 3, 1, 1.2, { kelpholz: 6 }, { aquatic: true }),
];
export const BUILDINGS = B;
export const BUILD: Record<string, BuildDef> = Object.fromEntries(B.map((x) => [x.id, x]));
export const build = (id: string): BuildDef => { const x = BUILD[id]; if (!x) throw new Error(`unknown building ${id}`); return x; };

/** architecture materials: what a "*" in the cost stands for */
export const MATERIALS = [{ id: "keramik", item: "kalkmoertel" }, { id: "holz", item: "kelpholz" }, { id: "messing", item: "gruenkupfer" }, { id: "glas", item: "glas" }] as const;
export const costOf = (def: BuildDef, mat = 0, len = 0): [string, number][] => def.cost.map(([k, n]) => [k === "*" ? MATERIALS[mat]?.item ?? "kalkmoertel" : k, def.kind === "belt" || def.kind === "pipe" || def.kind === "rail" || def.kind === "lift" ? Math.max(1, Math.ceil((n * len) / 2)) : n]);

/** vehicles are bought at their station */
export interface VehicleDef { /** litres */ volume?: number; id: "wagen" | "tankwagen" | "zug" | "kahn" | "gondel" | "drachen"; cost: [string, number][]; slots: number; speed: number; need: string }
export const VEHICLES: Record<string, VehicleDef> = {
  wagen: { id: "wagen", cost: [["laufwerk", 4], ["gehaeuse", 6], ["blech", 20]], slots: 24, speed: 12, need: "wagenstation" },
  tankwagen: { id: "tankwagen", cost: [["laufwerk", 4], ["gehaeuse", 4], ["blech", 30], ["dichtmasse", 4]], slots: 0, volume: 800, speed: 11, need: "wagenstation" },
  zug: { id: "zug", cost: [["laufwerk", 12], ["traeger", 30], ["gehaeuse", 20]], slots: 64, volume: 1600, speed: 24, need: "bahnhof" },
  kahn: { id: "kahn", cost: [["druckgehaeuse", 4], ["tidenmotor", 4], ["kelpholz", 60]], slots: 96, volume: 1600, speed: 9, need: "hafen" },
  gondel: { id: "gondel", cost: [["gehaeuse", 6], ["laufwerk", 2]], slots: 16, speed: 7, need: "seilstation" },
  drachen: { id: "drachen", cost: [["mondsilber", 10], ["rechenwerk", 1], ["seegras", 100]], slots: 48, speed: 30, need: "drachenport" },
};
export const PAINTS = ["#f3e9d7", "#0e3b43", "#f2745f", "#b98b45", "#7be0c3", "#22647a", "#8a3b45", "#e9c46a", "#5b7f4e", "#5a4a7a", "#d98e6c", "#2f3438", "#9fb4bd", "#ffffff", "#c2553f", "#386fa4"];
