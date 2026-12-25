// Campaign stages, research, achievements. Texts live in the language files.
export interface OrderDef { id: string; items: [string, number][]; unlock: string[] }
export interface StageDef { start: string[]; orders: OrderDef[]; /** repair of a lighthouse closes the stage */ tower?: { index: number; items: [string, number][] } }
const o = (id: string, items: Record<string, number>, ...unlock: string[]): OrderDef => ({ id, items: Object.entries(items), unlock });
const belt = (n: number) => [`band${n}`, `lift${n}`];

/** unlock ids: a building id, "r:<recipe>", "g:<gear>", "v:<vehicle>" or "f:<feature>" */
export const STAGES: StageDef[] = [
  { start: ["werkbank", "handkurbel", "bohr1", "ofen", "band1", "bandstuetze", "kiste", "mast1", "r:rosteisen", "r:gruenkupfer", "g:handpickel", "g:laterne"], orders: [
    o("s0a", { rosteisen: 40 }), o("s0b", { stab: 20, blech: 10 }), o("s0c", { gruenkupfer: 20, draht: 30 }, "lift1"), o("s0d", { rosteisen: 60, niete: 40 }, "wandhaken"),
  ] },
  { start: ["presse", "r:blech", "r:stab", "r:niete", "r:draht", "r:kalkmoertel"], orders: [
    o("s1a", { blech: 40 }, "torfkessel", "laternenmast"), o("s1b", { stab: 60, niete: 60 }, "teiler", "sammler"), o("s1c", { kalkmoertel: 40 }, "fundament8", "fundament4", "rampe1", "rampe2", "wand", "treppe", "leiter", "schild"),
    o("s1d", { draht: 120, niete: 120 }, "annahme", "schalter"), o("s1e", { schwarztorf: 60, blech: 60 }, "r:torfkoks", "bandwand", "gelaender"),
  ], tower: { index: 0, items: [["rosteisen", 80], ["draht", 60], ["kalkmoertel", 40]] } },
  { start: ["montage", "r:zahnrad", "r:gehaeuse", "r:spule", "r:glas"], orders: [
    o("s2a", { gehaeuse: 20 }, "windsegel", "steg", "pfahlbau"), o("s2b", { zahnrad: 40, glas: 30 }, "pegelmesser", "halbwand", "halbfenster", "doppeltuer", "g:schlickschuhe", "g:farbspritze", "fensterwand", "torwand", "r:laufwerk"),
    o("s2c", { laufwerk: 8 }, "wagenstation", "v:wagen"), o("s2d", { spule: 40 }, ...belt(2), "g:echolot"), o("s2e", { gehaeuse: 30, kalkmoertel: 80 }, "dorflager", "dach", "flachdach", "saeule", "rampe4", "rundsaeule", "rundfenster", "giebel", "bogentor", "vordach", "laufsteg", "wandlampe"),
  ] },
  { start: ["mischer", "r:schwarzstahl", "r:traeger", "r:linse"], orders: [
    o("s3a", { schwarzstahl: 120 }, "bohr2", "speicher"), o("s3b", { traeger: 40 }, "gleis", "bahnhof", "gleissignal", "v:zug", "mast2", "querbalken", "spant8", "spant16", "hochsaeule", "hallenwand"), o("s3c", { laufwerk: 25, spule: 50 }, "f:blaupausen", "schaltglocke", "g:harpunenseil", "r:tidenmotor"),
    o("s3d", { traeger: 60, kalkmoertel: 150 }, ...belt(3), "balkon", "balkonecke", "haengelampe"), o("s3e", { linse: 25 }, "r:signallampe", "seilstation", "v:gondel", "g:segelschirm", "hallenfenster", "giebelfenster", "glasdach", "glasflach", "sheddach", "firstlaterne"),
  ], tower: { index: 1, items: [["traeger", 40], ["linse", 10], ["spule", 40]] } },
  { start: ["rohr1", "rohrkreuz", "solepumpe", "destille", "r:lauge", "tank"], orders: [
    o("s4a", { traeger: 50, gehaeuse: 40 }, "oelheber", "r:leichtoel", "r:harz", "rohrpumpe", "ventil", "v:tankwagen"), o("s4b", { tidenmotor: 10 }, "tidenrad", "regenbecken"), o("s4c", { harz: 40 }, "deich", "schleusentor", "schoepfwerk"),
    o("s4d", { glas: 120, gehaeuse: 40 }, "g:taucherglocke", "algengarten"), o("s4e", { signallampe: 10, harz: 30 }, "akku", "prioschalter", "seilrutsche"),
  ], tower: { index: 2, items: [["tidenmotor", 6], ["signallampe", 10], ["harz", 40]] } },
  { start: ["reaktion", "feinwerk", "r:dichtmasse", "r:schaltplatte"], orders: [
    o("s5a", { dichtmasse: 60 }, "kapselband", "f:druckausbau", "r:druckgehaeuse", "rohr2"), o("s5b", { schaltplatte: 60 }, "filterweiche", "prioweiche", "ueberlauf", "r:rechenwerk"), o("s5c", { druckgehaeuse: 12 }, "hafen", "v:kahn"),
    o("s5d", { rechenwerk: 6 }, "oelturbine", "rohrpost"), o("s5e", { signallampe: 25, tidenmotor: 15 }, "blitzfaenger", "r:leuchtextrakt"),
  ] },
  { start: ["g:druckanzug", "r:mondsilber", "g:klangstab"], orders: [
    o("s6a", { rechenwerk: 10, druckgehaeuse: 15 }, "bohr3"), o("s6b", { mondsilber: 60 }, ...belt(4), "drachenport", "v:drachen"), o("s6c", { leuchtextrakt: 120 }, "gashaube", "r:glutzelle"), o("s6d", { tidenmotor: 40, traeger: 150 }, "hochregal"),
  ], tower: { index: 3, items: [["druckgehaeuse", 20], ["mondsilber", 40], ["rechenwerk", 6]] } },
  { start: ["leuchtkammer", "r:prisma"], orders: [
    o("s7a", { prisma: 12 }, "glutschacht"), o("s7b", { glutzelle: 12 }, "r:leuchtfeuerkern"), o("s7c", { rechenwerk: 30, leuchtextrakt: 200 }), o("s7d", { leuchtfeuerkern: 2 }),
  ], tower: { index: 4, items: [["leuchtfeuerkern", 3], ["mondsilber", 60], ["linse", 40]] } },
];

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
  A("a31", "dived", 600), A("a32", "glided", 2000), A("a33", "tamed", 1), A("a34", "tamed", 5), A("a35", "springs", 3), A("a36", "fuse", 1), A("a37", "vehicles", 5), A("a38", "donated", 10000), A("a39", "photos", 5), A("a40", "finale", 1),
];

/** Rewards for donated value (help parcels for the fleet). */
export const REWARDS: { value: number; unlock: string }[] = [
  { value: 500, unlock: "sitzbank" }, { value: 1500, unlock: "pflanzkuebel" }, { value: 4000, unlock: "statue_laeuferling" }, { value: 10000, unlock: "wimpelmast" }, { value: 25000, unlock: "f:farben2" }, { value: 60000, unlock: "statue_rochen" }, { value: 150000, unlock: "brunnen" }, { value: 400000, unlock: "statue_lotse" },
];
