// Campaign stages, research, achievements. Texts live in the language files.
export interface OrderDef { id: string; items: [string, number][]; unlock: string[] }
export interface StageDef { start: string[]; orders: OrderDef[]; /** repair of a lighthouse closes the stage */ tower?: { index: number; items: [string, number][] } }
const o = (id: string, items: Record<string, number>, ...unlock: string[]): OrderDef => ({ id, items: Object.entries(items), unlock });
const belt = (n: number) => [`band${n}`, `lift${n}`];

/** unlock ids: a building id, "r:<recipe>", "g:<gear>", "v:<vehicle>" or "f:<feature>" */
export const STAGES: StageDef[] = [
  { start: ["werkbank", "handkurbel", "bohr1", "ofen", "band1", "bandstuetze", "kiste", "mast1", "r:rosteisen", "r:gruenkupfer", "g:handpickel", "g:laterne"], orders: [
    o("s0a", { rosteisen: 40 }), o("s0b", { stab: 50, blech: 26 }), o("s0c", { gruenkupfer: 50, draht: 75 }, "lift1"), o("s0d", { rosteisen: 150, niete: 100 }, "wandhaken"),
  ] },
  { start: ["presse", "r:blech", "r:stab", "r:niete", "r:draht", "r:kalkmoertel"], orders: [
    o("s1a", { blech: 210 }, "torfkessel", "laternenmast"), o("s1b", { stab: 300, niete: 300 }, "teiler", "sammler"), o("s1c", { kalkmoertel: 210 }, "fundament8", "fundament4", "rampe1", "rampe2", "wand", "treppe", "leiter", "schild"),
    o("s1d", { draht: 650, niete: 650 }, "annahme", "schalter"), o("s1e", { schwarztorf: 300, blech: 300 }, "r:torfkoks", "bandwand", "gelaender"),
  ], tower: { index: 0, items: [["rosteisen", 180], ["draht", 140], ["kalkmoertel", 90]] } },
  { start: ["montage", "r:zahnrad", "r:gehaeuse", "r:spule", "r:glas"], orders: [
    o("s2a", { gehaeuse: 190 }, "windsegel", "steg", "pfahlbau"), o("s2b", { zahnrad: 400, glas: 290 }, "pegelmesser", "halbwand", "halbfenster", "doppeltuer", "g:schlickschuhe", "g:farbspritze", "fensterwand", "torwand", "r:laufwerk"),
    o("s2c", { laufwerk: 75 }, "wagenstation", "v:wagen"), o("s2d", { spule: 400 }, ...belt(2), "g:echolot"), o("s2e", { gehaeuse: 290, kalkmoertel: 750 }, "dorflager", "dach", "flachdach", "saeule", "rampe4", "rundsaeule", "rundfenster", "giebel", "bogentor", "vordach", "laufsteg", "wandlampe"),
  ] },
  { start: ["mischer", "r:schwarzstahl", "r:traeger", "r:linse", "algengarten", "r:faser", "r:tau", "r:klarglas"], orders: [
    o("s3f", { tau: 280 }, "r:segeltuch", "r:takelage"), o("s3g", { klarglas: 400 }, "r:spiegel", "r:lichtfaden", "r:stufenlinse"),
    o("s3a", { schwarzstahl: 850 }, "bohr2", "speicher"), o("s3b", { traeger: 280 }, "gleis", "bahnhof", "gleissignal", "v:zug", "mast2", "querbalken", "spant8", "spant16", "hochsaeule", "hallenwand"), o("s3c", { laufwerk: 170, spule: 350 }, "f:blaupausen", "schaltglocke", "g:harpunenseil", "r:tidenmotor"),
    o("s3d", { traeger: 400, kalkmoertel: 1000 }, ...belt(3), "balkon", "balkonecke", "haengelampe"), o("s3e", { linse: 170 }, "r:signallampe", "seilstation", "v:gondel", "g:segelschirm", "hallenfenster", "giebelfenster", "glasdach", "glasflach", "sheddach", "firstlaterne"),
  ], tower: { index: 1, items: [["traeger", 110], ["linse", 26], ["spule", 110]] } },
  { start: ["rohr1", "rohrkreuz", "solepumpe", "destille", "r:lauge", "tank", "r:glockenbronze", "r:klangschale", "r:stimmgabel"], orders: [
    o("s4f", { segeltuch: 700, takelage: 230 }, "r:b_laufwerk"), o("s4g", { klangschale: 700 }, "r:glocke"), o("s4h", { spiegel: 450, stufenlinse: 170 }, "r:b_lampe"),
    o("s4a", { traeger: 550, gehaeuse: 450 }, "oelheber", "r:leichtoel", "r:harz", "rohrpumpe", "ventil", "v:tankwagen"), o("s4b", { tidenmotor: 110 }, "tidenrad", "regenbecken"), o("s4c", { harz: 450 }, "deich", "schleusentor", "schoepfwerk"),
    o("s4d", { glas: 1400, gehaeuse: 450 }, "g:taucherglocke"), o("s4e", { signallampe: 110, harz: 350 }, "akku", "prioschalter", "seilrutsche"),
  ], tower: { index: 2, items: [["tidenmotor", 20], ["signallampe", 35], ["harz", 140], ["glocke", 14]] } },
  { start: ["reaktion", "feinwerk", "r:dichtmasse", "r:schaltplatte", "r:oeltuch", "r:resonator"], orders: [
    o("s5f", { oeltuch: 700 }, "r:b_huelle"), o("s5g", { lichtfaden: 3600 }, "r:b_platte"), o("s5h", { resonator: 270, stimmgabel: 700 }, "r:b_rechner"),
    o("s5a", { dichtmasse: 1100 }, "kapselband", "f:druckausbau", "r:druckgehaeuse", "rohr2"), o("s5b", { schaltplatte: 1100 }, "filterweiche", "prioweiche", "ueberlauf", "r:rechenwerk"), o("s5c", { druckgehaeuse: 210 }, "hafen", "v:kahn"),
    o("s5d", { rechenwerk: 110 }, "oelturbine", "rohrpost"), o("s5e", { signallampe: 450, tidenmotor: 270 }, "blitzfaenger", "r:leuchtextrakt"),
  ] },
  { start: ["g:druckanzug", "r:mondsilber", "g:klangstab", "r:leuchtglas", "r:drachensegel"], orders: [
    o("s6e", { drachensegel: 140 }, "r:glockenspiel"), o("s6f", { leuchtglas: 1100 }, "r:scheinwerfer"),
    o("s6a", { rechenwerk: 140, druckgehaeuse: 220 }, "bohr3"), o("s6b", { mondsilber: 850 }, ...belt(4), "drachenport", "v:drachen"), o("s6c", { leuchtextrakt: 1700 }, "gashaube", "r:glutzelle"), o("s6d", { tidenmotor: 550, traeger: 2200 }, "hochregal"),
  ], tower: { index: 3, items: [["druckgehaeuse", 75], ["mondsilber", 150], ["rechenwerk", 22], ["resonator", 30]] } },
  { start: ["leuchtkammer", "r:prisma"], orders: [
    o("s7e", { glockenspiel: 150 }), o("s7f", { scheinwerfer: 150 }, "r:b_prisma"),
    o("s7a", { prisma: 220 }, "glutschacht"), o("s7b", { glutzelle: 220 }, "r:leuchtfeuerkern"), o("s7c", { rechenwerk: 550, leuchtextrakt: 3600 }), o("s7d", { leuchtfeuerkern: 35 }),
  ], tower: { index: 4, items: [["leuchtfeuerkern", 12], ["mondsilber", 260], ["linse", 170], ["glockenspiel", 4], ["scheinwerfer", 8]] } },
];
/** what an order or tower ("t0" … "t4") asks for in this save: a stage already begun keeps its old amounts */
export const needs = (p: { keep?: Record<string, [string, number][]> }, x: { id?: string; index?: number; items: [string, number][] }): [string, number][] => p.keep?.[x.id ?? `t${x.index}`] ?? x.items;

export type Branch = "erkundung" | "fabrik" | "komfort";
export interface ResearchDef { id: string; branch: Branch; row: number; need?: string; cost: [string, number][]; effect: Partial<Record<Effect, number>> }
export type Effect = "slots" | "run" | "air" | "life" | "pick" | "jump" | "scan" | "craft" | "tempo" | "drill" | "fuel" | "tree" | "grab" | "tideinfo" | "tame" | "glide" | "shed" | "beltspeed" | "depot" | "buildrange" | "autopick" | "light" | "harvest" | "gridpower";
const R = (id: string, branch: Branch, row: number, need: string | undefined, cost: Record<string, number>, effect: ResearchDef["effect"]): ResearchDef => ({ id, branch, row, need, cost: Object.entries(cost), effect });
export const RESEARCH: ResearchDef[] = [
  R("e1", "erkundung", 0, undefined, { seegras: 30, farnwedel: 10 }, { run: 0.1 }), R("e2", "erkundung", 1, "e1", { farnwedel: 25, perle: 1 }, { air: 0.5 }), R("e3", "erkundung", 2, "e2", { salzbluete: 15, perle: 2 }, { scan: 1 }),
  R("e4", "erkundung", 3, "e3", { kelpholz: 40, wrackteil: 4 }, { jump: 0.2 }), R("e5", "erkundung", 4, "e4", { leuchtalgen: 60, perle: 4 }, { air: 0.5, life: 40 }), R("e6", "erkundung", 5, "e5", { salzbluete: 40, wrackteil: 10 }, { glide: 0.3 }), R("e7", "erkundung", 6, "e6", { perle: 10, wrackteil: 12 }, { tame: 1, run: 0.1 }),
  R("f1", "fabrik", 0, undefined, { seegras: 20, wrackteil: 1 }, { craft: 0.5 }), R("f2", "fabrik", 1, "f1", { wrackteil: 3, kelpholz: 15 }, { tempo: 0.25 }), R("f3", "fabrik", 2, "f2", { wrackteil: 5, schwammholz: 25 }, { drill: 0.1 }),
  R("f4", "fabrik", 3, "f3", { wrackteil: 8, salzbluete: 20 }, { tempo: 0.25, fuel: 0.1 }), R("f5", "fabrik", 4, "f4", { wrackteil: 12, perle: 4 }, { drill: 0.1 }), R("f6", "fabrik", 5, "f5", { wrackteil: 16, leuchtalgen: 100 }, { tempo: 0.5 }), R("f7", "fabrik", 6, "f6", { wrackteil: 20, perle: 10 }, { gridpower: 0.1 }),
  R("k1", "komfort", 0, undefined, { seegras: 30, muschelkalk: 20 }, { slots: 6 }), R("k2", "komfort", 1, "k1", { kelpholz: 25, farnwedel: 20 }, { slots: 6, pick: 0.5 }), R("k3", "komfort", 2, "k2", { schwammholz: 30, wrackteil: 3 }, { buildrange: 10, light: 0.5 }),
  R("k4", "komfort", 3, "k3", { salzbluete: 25, perle: 3 }, { slots: 6 }), R("k5", "komfort", 4, "k4", { wrackteil: 8, perle: 4 }, { depot: 2 }), R("k6", "komfort", 5, "k5", { kelpholz: 80, perle: 6 }, { slots: 8, harvest: 1 }), R("k7", "komfort", 6, "k6", { perle: 12, salzbluete: 60 }, { slots: 10, craft: 1 }),
];

/** Achievements: a counter from the statistics and the value it has to reach. */
export interface AchieveDef { id: string; stat: string; goal: number }
const A = (id: string, stat: string, goal: number): AchieveDef => ({ id, stat, goal });
export const ACHIEVEMENTS: AchieveDef[] = [
  A("a01", "mined", 1), A("a02", "mined", 500), A("a03", "crafted", 50), A("a04", "built", 1), A("a05", "built", 100), A("a06", "built", 500), A("a07", "built", 1500), A("a08", "machines", 10), A("a09", "machines", 50), A("a10", "machines", 150),
  A("a11", "produced", 1000), A("a12", "produced", 10000), A("a13", "produced", 100000), A("a14", "beltlen", 500), A("a15", "beltlen", 5000), A("a16", "power", 100), A("a17", "power", 1000), A("a18", "power", 5000), A("a19", "towers", 1), A("a20", "towers", 3),
  A("a21", "towers", 5), A("a22", "bottles", 1), A("a23", "bottles", 30), A("a24", "bottles", 60), A("a25", "wrecks", 5), A("a26", "wrecks", 24), A("a27", "views", 12), A("a28", "ruins", 7), A("a29", "regions", 7), A("a30", "walked", 10000),
  A("a31", "dived", 600), A("a32", "glided", 2000), A("a33", "tamed", 1), A("a34", "tamed", 5), A("a35", "springs", 3), A("a36", "fuse", 1), A("a37", "vehicles", 5), A("a38", "donated", 10000), A("a39", "photos", 5), A("a40", "finale", 1), A("a41", "places", 12), A("a42", "trades", 10),
];

/** Rewards for donated value (help parcels for the fleet). */
export const REWARDS: { value: number; unlock: string }[] = [
  { value: 500, unlock: "sitzbank" }, { value: 1500, unlock: "pflanzkuebel" }, { value: 4000, unlock: "statue_laeuferling" }, { value: 10000, unlock: "wimpelmast" }, { value: 25000, unlock: "f:farben2" }, { value: 60000, unlock: "statue_rochen" }, { value: 150000, unlock: "brunnen" }, { value: 400000, unlock: "statue_lotse" },
];
