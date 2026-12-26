// Recipes with amounts per minute at 100 %. One cycle is derived: amounts divided by their greatest common divisor.
export type MachineId = "ofen" | "presse" | "mischer" | "montage" | "feinwerk" | "destille" | "reaktion" | "leuchtkammer";
export interface RecipeDef {
  id: string; machine: MachineId; in: [string, number][]; out: [string, number][]; alt?: boolean;
  /** factor on the machine's power use */ power?: number;
  /** seconds for one cycle at 100 % */ time: number;
  cin: [string, number][]; cout: [string, number][];
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
type P = Record<string, number>;
const r = (id: string, machine: MachineId, out: P, inp: P, extra: Partial<RecipeDef> = {}): RecipeDef => {
  const i = Object.entries(inp), o = Object.entries(out), g = [...i, ...o].reduce((a, [, n]) => gcd(a, n), 0);
  return { id, machine, in: i, out: o, time: 60 / g, cin: i.map(([k, n]) => [k, n / g]), cout: o.map(([k, n]) => [k, n / g]), ...extra };
};
const alt = (id: string, m: MachineId, out: P, inp: P, power = 1) => r(id, m, out, inp, { alt: true, power });

export const RECIPES: RecipeDef[] = [
  r("rosteisen", "ofen", { rosteisen: 30 }, { rosterz: 30 }),
  r("gruenkupfer", "ofen", { gruenkupfer: 30 }, { gruenspat: 30 }),
  r("kalkmoertel", "ofen", { kalkmoertel: 20 }, { muschelkalk: 40 }),
  r("glas", "ofen", { glas: 20 }, { quarzsand: 40 }),
  r("torfkoks", "ofen", { torfkoks: 20 }, { schwarztorf: 40 }),
  r("blech", "presse", { blech: 20 }, { rosteisen: 30 }),
  r("stab", "presse", { stab: 20 }, { rosteisen: 20 }),
  r("niete", "presse", { niete: 40 }, { stab: 10 }),
  r("draht", "presse", { draht: 45 }, { gruenkupfer: 15 }),
  r("zahnrad", "presse", { zahnrad: 10 }, { stab: 20 }),
  r("gehaeuse", "montage", { gehaeuse: 10 }, { blech: 20, niete: 40 }),
  r("spule", "montage", { spule: 10 }, { stab: 10, draht: 60 }),
  r("laufwerk", "montage", { laufwerk: 5 }, { gehaeuse: 5, zahnrad: 10 }),
  r("linse", "montage", { linse: 5 }, { glas: 10, salzkristall: 10 }),
  r("schwarzstahl", "mischer", { schwarzstahl: 30 }, { rosterz: 40, torfkoks: 20 }),
  r("traeger", "presse", { traeger: 10 }, { schwarzstahl: 30 }),
  r("tidenmotor", "montage", { tidenmotor: 5 }, { laufwerk: 5, spule: 10 }),
  r("signallampe", "montage", { signallampe: 5 }, { linse: 5, spule: 5 }),
  r("leichtoel", "destille", { leichtoel: 40, teer: 20 }, { schieferoel: 60 }),
  r("harz", "destille", { harz: 20 }, { leichtoel: 40 }),
  r("lauge", "destille", { lauge: 40, salzkristall: 10 }, { sole: 60 }),
  r("dichtmasse", "reaktion", { dichtmasse: 20 }, { teer: 20, kalkmoertel: 20 }),
  r("druckgehaeuse", "feinwerk", { druckgehaeuse: 5 }, { gehaeuse: 5, traeger: 5, dichtmasse: 10 }),
  r("schaltplatte", "reaktion", { schaltplatte: 10 }, { harz: 10, draht: 30, lauge: 20 }),
  r("rechenwerk", "feinwerk", { rechenwerk: 5 }, { schaltplatte: 10, signallampe: 5, spule: 10 }),
  r("mondsilber", "reaktion", { mondsilber: 15 }, { mondsilbererz: 30, lauge: 30 }),
  r("leuchtextrakt", "reaktion", { leuchtextrakt: 20 }, { leuchtalgen: 30, sole: 30 }),
  r("glutzelle", "reaktion", { glutzelle: 5 }, { glutgas: 40, mondsilber: 5, druckgehaeuse: 5 }),
  r("prisma", "leuchtkammer", { prisma: 5 }, { linse: 10, mondsilber: 5, leuchtextrakt: 20 }),
  r("leuchtfeuerkern", "leuchtkammer", { leuchtfeuerkern: 1 }, { rechenwerk: 2, glutzelle: 2, prisma: 2, tidenmotor: 2 }),
  // sail works
  r("faser", "presse", { faser: 40 }, { seegras: 30 }),
  r("tau", "presse", { tau: 10 }, { faser: 20 }),
  r("segeltuch", "montage", { segeltuch: 10 }, { faser: 30, niete: 10 }),
  r("takelage", "montage", { takelage: 5 }, { tau: 10, zahnrad: 5 }),
  r("oeltuch", "reaktion", { oeltuch: 10 }, { segeltuch: 10, teer: 15 }),
  r("drachensegel", "feinwerk", { drachensegel: 5 }, { segeltuch: 10, oeltuch: 5, takelage: 5, mondsilber: 5 }),
  // bell works
  r("glockenbronze", "mischer", { glockenbronze: 30 }, { gruenkupfer: 40, torfkoks: 10 }),
  r("klangschale", "presse", { klangschale: 10 }, { glockenbronze: 20 }),
  r("stimmgabel", "presse", { stimmgabel: 15 }, { glockenbronze: 15 }),
  r("glocke", "montage", { glocke: 5 }, { klangschale: 10, tau: 5 }),
  r("resonator", "feinwerk", { resonator: 5 }, { klangschale: 10, stimmgabel: 10, spule: 5 }),
  r("glockenspiel", "feinwerk", { glockenspiel: 2 }, { glocke: 4, resonator: 2, stimmgabel: 8, laufwerk: 2 }),
  // light works
  r("klarglas", "mischer", { klarglas: 20 }, { glas: 20, salzkristall: 10 }),
  r("spiegel", "montage", { spiegel: 10 }, { klarglas: 10, gruenkupfer: 10 }),
  r("lichtfaden", "presse", { lichtfaden: 30 }, { klarglas: 10 }),
  r("stufenlinse", "montage", { stufenlinse: 5 }, { klarglas: 15, linse: 5 }),
  r("leuchtglas", "mischer", { leuchtglas: 15 }, { klarglas: 15, leuchtextrakt: 10 }),
  r("scheinwerfer", "feinwerk", { scheinwerfer: 2 }, { spiegel: 8, stufenlinse: 2, leuchtglas: 6, signallampe: 2 }),
  // second ways to well-known goods, opened by orders
  r("b_laufwerk", "montage", { laufwerk: 10 }, { gehaeuse: 5, takelage: 5 }),
  r("b_huelle", "feinwerk", { druckgehaeuse: 10 }, { gehaeuse: 10, traeger: 5, oeltuch: 10 }),
  r("b_lampe", "montage", { signallampe: 10 }, { spiegel: 10, spule: 5 }),
  r("b_platte", "reaktion", { schaltplatte: 20 }, { lichtfaden: 20, harz: 10, lauge: 20 }),
  r("b_rechner", "feinwerk", { rechenwerk: 10 }, { resonator: 5, schaltplatte: 10, lichtfaden: 20 }),
  r("b_prisma", "leuchtkammer", { prisma: 10 }, { stufenlinse: 5, leuchtglas: 15, mondsilber: 5 }),
  // 20 alternatives, found through messages in bottles
  alt("a_kalteisen", "mischer", { rosteisen: 60 }, { rosterz: 40, muschelkalk: 20 }, 0.8),
  alt("a_salzkupfer", "mischer", { gruenkupfer: 60 }, { gruenspat: 40, salzkristall: 10 }, 0.8),
  alt("a_muschelglas", "mischer", { glas: 45 }, { quarzsand: 45, muschelkalk: 15 }, 0.9),
  alt("a_algenmoertel", "mischer", { kalkmoertel: 40 }, { muschelkalk: 50, leuchtalgen: 10 }, 0.7),
  alt("a_dichtkoks", "ofen", { torfkoks: 30 }, { schwarztorf: 45 }, 1.5),
  alt("a_walzblech", "presse", { blech: 45 }, { schwarzstahl: 30 }, 1.2),
  alt("a_gussnieten", "presse", { niete: 100 }, { rosteisen: 20 }),
  alt("a_eisendraht", "presse", { draht: 40 }, { rosteisen: 20 }, 0.8),
  alt("a_stahlrad", "presse", { zahnrad: 20 }, { schwarzstahl: 20 }, 1.3),
  alt("a_klebgehaeuse", "montage", { gehaeuse: 20 }, { blech: 30, harz: 10 }),
  alt("a_stahlspule", "montage", { spule: 20 }, { schwarzstahl: 10, draht: 80 }),
  alt("a_klarlinse", "montage", { linse: 10 }, { glas: 15, leuchtextrakt: 5 }, 0.9),
  alt("a_oelstahl", "reaktion", { schwarzstahl: 60 }, { rosterz: 60, teer: 20 }, 0.7),
  alt("a_leichtlauf", "feinwerk", { tidenmotor: 10 }, { laufwerk: 5, spule: 10, harz: 10, schaltplatte: 5 }, 0.8),
  alt("a_teerfrei", "destille", { leichtoel: 45 }, { schieferoel: 60 }, 1.6),
  alt("a_tiefharz", "destille", { harz: 25 }, { teer: 30 }, 1.2),
  alt("a_algendicht", "montage", { dichtmasse: 30 }, { kalkmoertel: 20, harz: 10 }, 0.8),
  alt("a_silberplatte", "reaktion", { schaltplatte: 25 }, { harz: 15, mondsilber: 5, lauge: 20 }, 0.9),
  alt("a_solesilber", "reaktion", { mondsilber: 20 }, { mondsilbererz: 30, salzkristall: 10, sole: 40 }, 0.8),
  alt("a_sternprisma", "leuchtkammer", { prisma: 8 }, { linse: 12, mondsilber: 8, salzkristall: 20, leuchtextrakt: 16 }, 0.8),
];
export const RECIPE: Record<string, RecipeDef> = Object.fromEntries(RECIPES.map((x) => [x.id, x]));
export const ALTS = RECIPES.filter((x) => x.alt).map((x) => x.id);

/** Made by hand at the workbench: slow, only basics and equipment. `time` in seconds per batch. */
export interface HandDef { id: string; n: number; in: [string, number][]; time: number; need?: string }
const h = (id: string, n: number, inp: P, time: number, need?: string): HandDef => ({ id, n, in: Object.entries(inp), time, need });
export const HAND: HandDef[] = [
  h("rosteisen", 1, { rosterz: 2 }, 1.5), h("gruenkupfer", 1, { gruenspat: 2 }, 1.5),
  h("stab", 1, { rosteisen: 1 }, 1), h("blech", 2, { rosteisen: 3 }, 2), h("niete", 4, { stab: 1 }, 1), h("draht", 3, { gruenkupfer: 1 }, 1),
  h("kalkmoertel", 1, { muschelkalk: 3 }, 2, "kalkmoertel"), h("zahnrad", 1, { stab: 3 }, 3, "zahnrad"),
  h("gehaeuse", 1, { blech: 3, niete: 6 }, 5, "gehaeuse"), h("spule", 1, { stab: 2, draht: 8 }, 5, "spule"),
  h("handpickel", 1, { rosteisen: 3, stab: 2 }, 2), h("laterne", 1, { blech: 2, draht: 6 }, 3),
  h("schlickschuhe", 1, { blech: 12, seegras: 20, niete: 20 }, 6, "schlickschuhe"),
  h("farbspritze", 1, { gehaeuse: 1, glas: 4, farnwedel: 10 }, 6, "farbspritze"),
  h("echolot", 1, { spule: 4, glas: 6, gehaeuse: 2 }, 8, "echolot"),
  h("harpunenseil", 1, { traeger: 2, zahnrad: 6, seegras: 40 }, 8, "harpunenseil"),
  h("segelschirm", 1, { seegras: 80, stab: 20, linse: 2 }, 8, "segelschirm"),
  h("taucherglocke", 1, { gehaeuse: 4, glas: 20, harz: 6 }, 10, "taucherglocke"),
  h("klangstab", 1, { signallampe: 2, tidenmotor: 1, mondsilbererz: 5 }, 8, "klangstab"),
  h("druckanzug", 1, { druckgehaeuse: 3, dichtmasse: 20, linse: 4 }, 14, "druckanzug"),
];

/** what an algae garden can grow, per minute at 100 % */
export const CROPS: Record<string, number> = { leuchtalgen: 30, seegras: 45, kelpholz: 15 };
export const cropOf = (e: { crop?: string }) => (e.crop && e.crop in CROPS ? e.crop : "leuchtalgen");
