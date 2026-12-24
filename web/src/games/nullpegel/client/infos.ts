// One plain sentence for everything that can be bought. The numbers are only shown on request.
import { GRENADES, OIL, WEAPONS } from "../sim/data";
import type { GrenadeId, WeaponId } from "../sim/data";
import type { BuyItem } from "../sim/game";

export const ABOUT: Record<WeaponId, [string, string]> = {
  krabbe: ["Viel Munition, auch Feuerstöße", "Plenty of ammo, bursts too"], moewe: ["Leise und genau", "Quiet and accurate"], sprotte: ["Laut, im Laufen etwas ruhiger", "Loud, a little calmer on the move"],
  zwilling: ["Eine in jeder Hand, 30 Schuss", "One in each hand, 30 rounds"], lachs: ["Klein, stark aus der Nähe", "Small, strong up close"], aal: ["Schnelle Kugeln gegen Westen", "Fast rounds against vests"],
  flunder: ["Breit und stark aus der Nähe", "Broad and strong up close"], hering: ["Feuert von allein weiter", "Keeps firing on its own"], anker: ["Ein Kopftreffer genügt", "One headshot is enough"],
  poller: ["Hahn spannen, dann ein schwerer Schlag", "Cock it, then one heavy blow"], stint: ["Billig, trifft auch im Laufen", "Cheap, accurate on the run"], seeschwalbe: ["Sehr schnell, leicht in der Hand", "Very fast, light in the hand"],
  barsch: ["Ruhig auf mittlere Weite", "Steady at medium range"], nebelkraehe: ["Kaum zu hören", "Hardly to be heard"], dorsch: ["Langsam, aber harte Treffer", "Slow but hard hitting"],
  qualle: ["64 Schuss, selten nachladen", "64 rounds, rarely reload"], schwarm: ["50 Schuss, leicht zu halten", "50 rounds, easy to control"], kescher: ["Billig, stark im engen Raum", "Cheap, strong in tight spaces"],
  brandungsbrecher: ["Lädt selbst nach, Schuss auf Schuss", "Self-loading, shot after shot"], stummel: ["Ein Schlag aus nächster Nähe", "One blow at point-blank range"], schott: ["Magazin statt Einzelpatronen", "Magazine instead of single shells"],
  nebelhorn: ["150 Schuss für wenig Geld", "150 rounds for little money"], walross: ["100 Schuss Dauerfeuer", "100 rounds of steady fire"], kutter: ["Das günstige Gewehr", "The affordable rifle"],
  barkasse: ["Günstig, auch Dreierstöße", "Affordable, three-round bursts too"], brecher: ["Kopftreffer tötet durch den Helm", "Headshot kills through the helmet"], lotse: ["Genau, gut zu halten", "Accurate, easy to control"],
  lotse_s: ["Leise und genau, nur 20 Schuss", "Quiet and accurate, only 20 rounds"], harpune: ["Zielfernrohr, durchschlägt Westen", "Telescope, goes through vests"], sextant: ["Zielfernrohr, sehr ruhig", "Telescope, very steady"],
  dorn: ["Leichtes Weitschussgewehr", "Light long-range rifle"], leuchtturm: ["Ein Körpertreffer genügt", "One body hit is enough"], sturmflut: ["Weitschuss ohne Pause", "Long range without a pause"],
  deichgraf: ["Weitschuss ohne Pause", "Long range without a pause"], messer: ["Von hinten tödlich", "Deadly from behind"], zitterrochen: ["Aus nächster Nähe tödlich, lädt nach 30 s", "Deadly up close, recharges in 30 s"],
};

export const NADE_EN: Record<GrenadeId, string> = { nebel: "Smoke buoy", blitz: "Flash buoy", spreng: "Blast buoy", brand: "Fire oil", koeder: "Sound decoy" };
/** Name of anything that can be bought. */
export function goods(it: BuyItem, en: boolean, side?: number): string {
  if (it === "brand" && side !== undefined) return en ? OIL[side].en : OIL[side].name;
  if (it in WEAPONS) return WEAPONS[it as WeaponId].name; if (it in GRENADES) return en ? NADE_EN[it as GrenadeId] : GRENADES[it as GrenadeId].name;
  return ({ vest: ["Schutzweste", "Vest"], vestHelmet: ["Weste + Helm", "Vest + helmet"], kit: ["Werkzeugrolle", "Defuse kit"] } as Record<string, [string, string]>)[it]?.[en ? 1 : 0] ?? String(it);
}
