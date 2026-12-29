// NULLPEGEL – all balancing values live here (no magic numbers in the logic).
export type Team = 0 | 1; // 0 = Deichwacht (defence), 1 = Brandung (attack) – sides swap at half time, teams keep their faction
export type Slot = "primary" | "secondary" | "knife" | "grenade" | "resonator" | "shock";
export type WeaponId = "krabbe" | "moewe" | "sprotte" | "zwilling" | "lachs" | "aal" | "flunder" | "hering" | "anker" | "poller"
  | "stint" | "seeschwalbe" | "barsch" | "nebelkraehe" | "dorsch" | "qualle" | "schwarm" | "kescher" | "brandungsbrecher" | "stummel" | "schott" | "nebelhorn" | "walross"
  | "kutter" | "barkasse" | "brecher" | "lotse" | "lotse_s" | "harpune" | "sextant" | "dorn" | "leuchtturm" | "sturmflut" | "deichgraf" | "messer" | "zitterrochen";
export type GrenadeId = "nebel" | "blitz" | "spreng" | "brand" | "koeder";
export type Kind = "pistol" | "smg" | "shotgun" | "rifle" | "sniper" | "mg" | "knife" | "shock";

export interface WeaponDef {
  id: WeaponId; name: string; kind: Kind; slot: Slot; price: number; team?: 0 | 1; // only buyable by that faction
  damage: number; pellets: number; rpm: number; mag: number; reserve: number; auto: boolean;
  /** armour penetration 0..1 (share of damage that goes through a vest/helmet) */
  /** quieter shape of the second function: silencer off, bursts */ fn?: "silencer" | "burst"; armorPen: number; range: number; falloff: number; // metres until damage starts to drop; share lost per 10 m after that
  moveSpeed: number; // m/s while holding it
  spread: { base: number; move: number; air: number; crouch: number; fire: number; recover: number }; // degrees
  recoil: [number, number][]; // per-shot kick (pitch up, yaw right) in degrees – a fixed, learnable pattern
  recoilRandom: number; kick: number; reload: number; reloadAt: number; draw: number; /** opening angle of each stage of the telescope */ scope?: number[]; /** bolt action: the telescope comes down after every shot */ bolt?: boolean; /** seconds the hammer needs before the shot falls (second key: at once, but wild) */ cock?: number; /** reaches only this far (metres) */ reach?: number;
  killReward: number; penetration: number; // strength against walls: 1 = rifle; times the depth of the material (SOLID)
  headOneShotHelmet?: boolean; bodyLethal?: boolean; shellReload?: boolean; silent?: boolean;
}

const pat = (...p: [number, number][]) => p;
/** Recoil pattern as a line through points [shot, right, up] in degrees; every shot adds the piece of the way to the next one. */
const path = (...pts: [number, number, number][]): [number, number][] => {
  const at = (n: number) => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] <= n) i++; const [a, b] = [pts[i], pts[i + 1]], k = (n - a[0]) / (b[0] - a[0]), e = k * k * (3 - 2 * k) * 0.5 + k * 0.5; return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e]; };
  return Array.from({ length: pts[pts.length - 1][0] }, (_, n) => { const [x0, y0] = at(n), [x1, y1] = at(n + 1), r = (v: number) => Math.round(v * 1000) / 1000; return [r(y1 - y0), r(x1 - x0)]; });
};
// every automatic weapon draws its own shape: climb, then its own way of swinging
const PAT: Record<string, [number, number][]> = {
  stint: pat([0.5, 0], [0.55, 0.1], [0.6, -0.05], [0.6, 0.15], [0.55, 0.25], [0.45, 0.3], [0.35, 0.2], [0.25, -0.15], [0.2, -0.35], [0.15, -0.4], [0.1, -0.3], [0.1, 0.1], [0.1, 0.35], [0.08, 0.45], [0.08, 0.3], [0.06, 0], [0.06, -0.25], [0.06, -0.35]),
  lotse: pat([0.7, 0], [0.8, 0.05], [0.9, 0], [0.95, -0.1], [0.9, -0.2], [0.75, -0.25], [0.55, -0.2], [0.35, 0.1], [0.25, 0.35], [0.2, 0.45], [0.15, 0.4], [0.12, 0.2], [0.1, -0.2], [0.1, -0.45], [0.08, -0.5], [0.08, -0.3], [0.06, 0.1], [0.06, 0.35], [0.05, 0.4]),
  brecher: pat([0.85, 0], [0.95, 0.1], [1.05, 0.05], [1.1, -0.1], [1.0, -0.3], [0.8, -0.45], [0.55, -0.4], [0.35, 0.2], [0.3, 0.55], [0.25, 0.65], [0.2, 0.5], [0.15, 0.1], [0.12, -0.35], [0.1, -0.6], [0.1, -0.55], [0.08, -0.2], [0.08, 0.3], [0.06, 0.55]),
  walross: pat([0.6, 0], [0.65, 0.15], [0.7, 0.25], [0.6, 0.3], [0.5, 0.15], [0.4, -0.1], [0.3, -0.3], [0.25, -0.35], [0.2, -0.2], [0.15, 0.1], [0.12, 0.3], [0.1, 0.35], [0.1, 0.15], [0.08, -0.15]),
  hering: path([0, 0, 0], [4, 0.3, 5.2], [8, -0.8, 8.4], [12, 0.9, 10]),
  seeschwalbe: path([0, 0, 0], [6, -0.3, 2.6], [12, 1.6, 4.0], [18, -0.6, 4.6], [24, 0.9, 4.9]),
  barsch: path([0, 0, 0], [7, 0.5, 3.2], [13, -1.3, 4.6], [20, 0.9, 5.2], [26, -0.4, 5.5]),
  nebelkraehe: path([0, 0, 0], [8, -0.2, 2.4], [15, -1.4, 3.5], [22, 0.2, 4.0], [28, 1.2, 4.2]),
  dorsch: path([0, 0, 0], [6, 0.9, 4.0], [11, 2.1, 5.6], [17, 0.2, 6.3], [23, 1.8, 6.6]),
  qualle: path([0, 0, 0], [10, 0.4, 3.0], [22, -1.7, 4.2], [34, 1.5, 4.8], [44, -0.8, 5.1]),
  schwarm: path([0, 0, 0], [8, -0.7, 2.2], [18, 1.2, 3.4], [28, -1.2, 3.9], [38, 0.6, 4.1]),
  kutter: path([0, 0, 0], [6, 0.4, 4.6], [11, 1.8, 6.6], [18, -1.9, 7.4], [25, 1.6, 7.8], [30, 0.2, 8.0]),
  barkasse: path([0, 0, 0], [5, -0.3, 3.4], [10, -1.7, 5.6], [16, 0.7, 6.5], [22, -1.1, 6.9]),
  lotse_s: path([0, 0, 0], [6, -0.2, 3.6], [11, 0.9, 5.0], [16, -0.7, 5.6], [20, 0.1, 5.8]),
  harpune: path([0, 0, 0], [5, -0.8, 4.2], [10, -2.0, 6.4], [17, 0.6, 7.3], [24, 2.2, 7.7]),
  sextant: path([0, 0, 0], [6, 0.7, 3.4], [12, 1.4, 5.2], [19, -1.0, 5.9], [26, 0.6, 6.2]),
  nebelhorn: path([0, 0, 0], [8, -0.9, 5.6], [16, 2.2, 8.0], [28, -2.4, 9.0], [40, 1.8, 9.6], [52, -1.4, 9.9]),
};

const W = (w: Omit<WeaponDef, "armorPen" | "falloff" | "penetration" | "recoilRandom" | "kick" | "reloadAt" | "draw" | "range" | "reserve"> & Partial<WeaponDef>): WeaponDef =>
  ({ armorPen: 0.7, falloff: 0.06, penetration: 0.5, recoilRandom: 0.12, kick: 1, reloadAt: 0.7, draw: 0.6, range: 25, reserve: w.mag * 4, ...w });

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  // pistols
  krabbe: W({ id: "krabbe", name: "Krabbe", kind: "pistol", slot: "secondary", price: 200, team: 1, damage: 30, pellets: 1, rpm: 400, mag: 20, reserve: 120, auto: false, moveSpeed: 5.9, armorPen: 0.47,
    spread: { base: 0.3, move: 2.6, air: 6, crouch: 0.8, fire: 1.1, recover: 4 }, recoil: pat([1.3, 0.15]), reload: 2.2, killReward: 300, range: 18, falloff: 0.06, penetration: 0.5, fn: "burst" }),
  moewe: W({ id: "moewe", name: "Möwe", kind: "pistol", slot: "secondary", price: 200, team: 0, damage: 35, pellets: 1, rpm: 350, mag: 12, reserve: 24, auto: false, moveSpeed: 5.9, armorPen: 0.5,
    spread: { base: 0.18, move: 2.2, air: 6, crouch: 0.8, fire: 0.9, recover: 4 }, recoil: pat([1.6, 0.1]), reload: 2.1, killReward: 300, range: 22, falloff: 0.05, penetration: 0.5, silent: true, fn: "silencer" }),
  sprotte: W({ id: "sprotte", name: "Sprotte", kind: "pistol", slot: "secondary", price: 200, team: 0, damage: 35, pellets: 1, rpm: 350, mag: 13, reserve: 52, auto: false, moveSpeed: 5.9, armorPen: 0.5,
    spread: { base: 0.22, move: 2.0, air: 6, crouch: 0.8, fire: 0.85, recover: 4.4 }, recoil: pat([1.5, -0.1]), reload: 2.1, killReward: 300, range: 20, falloff: 0.06, penetration: 0.5 }),
  zwilling: W({ id: "zwilling", name: "Zwilling", kind: "pistol", slot: "secondary", price: 300, damage: 38, pellets: 1, rpm: 500, mag: 30, reserve: 120, auto: false, moveSpeed: 5.9, armorPen: 0.57,
    spread: { base: 0.42, move: 1.9, air: 5.5, crouch: 0.85, fire: 0.8, recover: 4.2 }, recoil: pat([1.35, 0.35], [1.35, -0.35]), reload: 3.6, killReward: 300, range: 16, falloff: 0.09, penetration: 0.5 }),
  lachs: W({ id: "lachs", name: "Lachs", kind: "pistol", slot: "secondary", price: 300, damage: 38, pellets: 1, rpm: 400, mag: 13, reserve: 26, auto: false, moveSpeed: 5.9, armorPen: 0.64,
    spread: { base: 0.34, move: 1.7, air: 5, crouch: 0.85, fire: 0.95, recover: 4.4 }, recoil: pat([1.5, 0.2]), reload: 2.0, killReward: 300, range: 14, falloff: 0.1, penetration: 0.5 }),
  aal: W({ id: "aal", name: "Aal", kind: "pistol", slot: "secondary", price: 500, team: 0, damage: 32, pellets: 1, rpm: 400, mag: 20, reserve: 100, auto: false, moveSpeed: 5.9, armorPen: 0.91,
    spread: { base: 0.24, move: 2.1, air: 6, crouch: 0.8, fire: 0.8, recover: 4.2 }, recoil: pat([1.2, 0.12]), reload: 2.2, killReward: 300, range: 22, falloff: 0.05, penetration: 0.6 }),
  flunder: W({ id: "flunder", name: "Flunder", kind: "pistol", slot: "secondary", price: 500, team: 1, damage: 33, pellets: 1, rpm: 500, mag: 18, reserve: 90, auto: false, moveSpeed: 5.9, armorPen: 0.9,
    spread: { base: 0.36, move: 2.3, air: 6, crouch: 0.8, fire: 1.0, recover: 4 }, recoil: pat([1.4, -0.2]), reload: 2.3, killReward: 300, range: 14, falloff: 0.11, penetration: 0.6 }),
  hering: W({ id: "hering", name: "Hering", kind: "pistol", slot: "secondary", price: 500, damage: 31, pellets: 1, rpm: 600, mag: 12, reserve: 24, auto: true, moveSpeed: 5.9, armorPen: 0.78,
    spread: { base: 0.3, move: 2.2, air: 6, crouch: 0.8, fire: 0.75, recover: 3.6 }, recoil: PAT.hering, reload: 2.1, killReward: 300, range: 16, falloff: 0.08, penetration: 0.55 }),
  anker: W({ id: "anker", name: "Anker", kind: "pistol", slot: "secondary", price: 700, damage: 63, pellets: 1, rpm: 267, mag: 7, reserve: 35, auto: false, moveSpeed: 5.7, armorPen: 0.93,
    spread: { base: 0.15, move: 3.4, air: 7, crouch: 0.8, fire: 2.8, recover: 2.6 }, recoil: pat([3.4, 0.3]), reload: 2.2, killReward: 300, range: 30, falloff: 0.05, penetration: 0.85, kick: 2.2 }),
  poller: W({ id: "poller", name: "Poller", kind: "pistol", slot: "secondary", price: 600, damage: 86, pellets: 1, rpm: 120, mag: 8, reserve: 24, auto: true, moveSpeed: 5.4, armorPen: 0.93,
    spread: { base: 0.12, move: 3.0, air: 8, crouch: 0.8, fire: 2.4, recover: 2.8 }, recoil: pat([3.8, -0.3]), reload: 2.4, killReward: 300, range: 30, falloff: 0.05, penetration: 0.85, kick: 2.4, cock: 0.2 }),
  // submachine guns
  stint: W({ id: "stint", name: "Stint", kind: "smg", slot: "primary", price: 1050, team: 1, damage: 29, pellets: 1, rpm: 800, mag: 30, reserve: 90, auto: true, moveSpeed: 5.9, armorPen: 0.57,
    spread: { base: 0.5, move: 0.75, air: 2.5, crouch: 0.85, fire: 0.18, recover: 6 }, recoil: PAT.stint, reload: 2.1, killReward: 600, range: 14, falloff: 0.11, penetration: 0.5 }),
  seeschwalbe: W({ id: "seeschwalbe", name: "Seeschwalbe", kind: "smg", slot: "primary", price: 1250, team: 0, damage: 26, pellets: 1, rpm: 857, mag: 30, reserve: 120, auto: true, moveSpeed: 6.0, armorPen: 0.6,
    spread: { base: 0.42, move: 0.85, air: 4, crouch: 0.85, fire: 0.17, recover: 6 }, recoil: PAT.seeschwalbe, reload: 2.1, killReward: 600, range: 15, falloff: 0.1, penetration: 0.5 }),
  barsch: W({ id: "barsch", name: "Barsch", kind: "smg", slot: "primary", price: 1400, damage: 29, pellets: 1, rpm: 750, mag: 30, reserve: 120, auto: true, moveSpeed: 5.6, armorPen: 0.62,
    spread: { base: 0.32, move: 1.0, air: 5, crouch: 0.85, fire: 0.18, recover: 6 }, recoil: PAT.barsch, reload: 3.0, killReward: 600, range: 18, falloff: 0.09, penetration: 0.5 }),
  nebelkraehe: W({ id: "nebelkraehe", name: "Nebelkrähe", kind: "smg", slot: "primary", price: 1400, damage: 27, pellets: 1, rpm: 750, mag: 30, reserve: 120, auto: true, moveSpeed: 5.8, armorPen: 0.62,
    spread: { base: 0.3, move: 1.05, air: 5, crouch: 0.85, fire: 0.16, recover: 6 }, recoil: PAT.nebelkraehe, reload: 2.9, killReward: 600, range: 18, falloff: 0.09, penetration: 0.5, silent: true }),
  dorsch: W({ id: "dorsch", name: "Dorsch", kind: "smg", slot: "primary", price: 1200, damage: 35, pellets: 1, rpm: 666, mag: 25, reserve: 100, auto: true, moveSpeed: 5.7, armorPen: 0.65,
    spread: { base: 0.44, move: 1.3, air: 5.5, crouch: 0.85, fire: 0.24, recover: 5 }, recoil: PAT.dorsch, reload: 3.4, killReward: 600, range: 16, falloff: 0.08, penetration: 0.55 }),
  qualle: W({ id: "qualle", name: "Qualle", kind: "smg", slot: "primary", price: 1300, damage: 27, pellets: 1, rpm: 750, mag: 64, reserve: 128, auto: true, moveSpeed: 6.0, armorPen: 0.6,
    spread: { base: 0.5, move: 1.0, air: 5, crouch: 0.85, fire: 0.16, recover: 6 }, recoil: PAT.qualle, reload: 3.2, killReward: 600, range: 14, falloff: 0.11, penetration: 0.5 }),
  schwarm: W({ id: "schwarm", name: "Schwarm", kind: "smg", slot: "primary", price: 2350, damage: 26, pellets: 1, rpm: 857, mag: 50, reserve: 100, auto: true, moveSpeed: 5.75, armorPen: 0.69,
    spread: { base: 0.34, move: 0.8, air: 4.5, crouch: 0.85, fire: 0.14, recover: 6.4 }, recoil: PAT.schwarm, reload: 3.3, killReward: 600, range: 16, falloff: 0.09, penetration: 0.5 }),
  // shotguns
  kescher: W({ id: "kescher", name: "Kescher", kind: "shotgun", slot: "primary", price: 1050, damage: 26, pellets: 9, rpm: 68, mag: 8, reserve: 32, auto: false, moveSpeed: 5.4, armorPen: 0.5,
    spread: { base: 4.2, move: 0.8, air: 2, crouch: 0.95, fire: 0.5, recover: 3 }, recoil: pat([4, 0.4]), reload: 0.55, killReward: 900, range: 5, falloff: 0.3, penetration: 0.3, shellReload: true, kick: 2.5 }),
  brandungsbrecher: W({ id: "brandungsbrecher", name: "Brandungsbrecher", kind: "shotgun", slot: "primary", price: 2000, damage: 20, pellets: 6, rpm: 171, mag: 7, reserve: 32, auto: true, moveSpeed: 5.3, armorPen: 0.8,
    spread: { base: 3.4, move: 0.7, air: 2, crouch: 0.95, fire: 0.8, recover: 3.4 }, recoil: pat([2.9, 0.5], [2.6, -0.6]), reload: 0.5, killReward: 600, range: 7, falloff: 0.22, penetration: 0.3, shellReload: true, kick: 2 }),
  stummel: W({ id: "stummel", name: "Stummel", kind: "shotgun", slot: "primary", price: 1100, team: 1, damage: 32, pellets: 8, rpm: 71, mag: 7, reserve: 32, auto: false, moveSpeed: 5.3, armorPen: 0.75,
    spread: { base: 5.0, move: 0.5, air: 1.8, crouch: 0.95, fire: 0.5, recover: 3 }, recoil: pat([4.2, -0.5]), reload: 0.55, killReward: 900, range: 4, falloff: 0.36, penetration: 0.3, shellReload: true, kick: 2.6 }),
  schott: W({ id: "schott", name: "Schott", kind: "shotgun", slot: "primary", price: 1300, team: 0, damage: 30, pellets: 8, rpm: 71, mag: 5, reserve: 30, auto: false, moveSpeed: 5.6, armorPen: 0.75,
    spread: { base: 3.6, move: 0.7, air: 2, crouch: 0.95, fire: 0.5, recover: 3 }, recoil: pat([4, 0.2]), reload: 2.5, killReward: 900, range: 5, falloff: 0.28, penetration: 0.3, kick: 2.4 }),
  // rifles
  kutter: W({ id: "kutter", name: "Kutter", kind: "rifle", slot: "primary", price: 1800, team: 1, damage: 30, pellets: 1, rpm: 666, mag: 35, reserve: 105, auto: true, moveSpeed: 5.4, armorPen: 0.77,
    spread: { base: 0.2, move: 4.0, air: 9, crouch: 0.75, fire: 0.24, recover: 4.8 }, recoil: PAT.kutter, reload: 3.0, killReward: 300, range: 34, falloff: 0.05, penetration: 0.95 }),
  barkasse: W({ id: "barkasse", name: "Barkasse", kind: "rifle", slot: "primary", price: 1950, team: 0, damage: 30, pellets: 1, rpm: 666, mag: 25, reserve: 75, auto: true, moveSpeed: 5.5, armorPen: 0.7,
    spread: { base: 0.16, move: 3.6, air: 9, crouch: 0.75, fire: 0.22, recover: 5 }, recoil: PAT.barkasse, reload: 3.3, killReward: 300, range: 34, falloff: 0.05, penetration: 0.95, fn: "burst" }),
  brecher: W({ id: "brecher", name: "Brecher", kind: "rifle", slot: "primary", price: 2700, team: 1, damage: 36, pellets: 1, rpm: 600, mag: 30, reserve: 90, auto: true, moveSpeed: 5.4, armorPen: 0.78,
    spread: { base: 0.14, move: 4.6, air: 9, crouch: 0.75, fire: 0.28, recover: 4.6 }, recoil: PAT.brecher, reload: 2.4, killReward: 300, range: 40, falloff: 0.035, penetration: 1, headOneShotHelmet: true }),
  lotse: W({ id: "lotse", name: "Lotse", kind: "rifle", slot: "primary", price: 2900, team: 0, damage: 33, pellets: 1, rpm: 666, mag: 30, reserve: 90, auto: true, moveSpeed: 5.6, armorPen: 0.7,
    spread: { base: 0.1, move: 4.2, air: 9, crouch: 0.75, fire: 0.22, recover: 5 }, recoil: PAT.lotse, reload: 3.0, killReward: 300, range: 40, falloff: 0.03, penetration: 1 }),
  lotse_s: W({ id: "lotse_s", name: "Lotse S", kind: "rifle", slot: "primary", price: 2900, team: 0, damage: 38, pellets: 1, rpm: 600, mag: 20, reserve: 80, auto: true, moveSpeed: 5.6, armorPen: 0.7,
    spread: { base: 0.09, move: 4.0, air: 9, crouch: 0.75, fire: 0.2, recover: 5.2 }, recoil: PAT.lotse_s, reload: 3.0, killReward: 300, range: 40, falloff: 0.05, penetration: 1, silent: true, fn: "silencer" }),
  harpune: W({ id: "harpune", name: "Harpune", kind: "rifle", slot: "primary", price: 3000, team: 1, damage: 30, pellets: 1, rpm: 545, mag: 30, reserve: 90, auto: true, moveSpeed: 5.3, armorPen: 1,
    spread: { base: 0.13, move: 4.2, air: 9, crouch: 0.75, fire: 0.24, recover: 4.8 }, recoil: PAT.harpune, reload: 2.8, killReward: 300, range: 45, falloff: 0.025, penetration: 1.05, scope: [42] }),
  sextant: W({ id: "sextant", name: "Sextant", kind: "rifle", slot: "primary", price: 3300, team: 0, damage: 28, pellets: 1, rpm: 600, mag: 30, reserve: 90, auto: true, moveSpeed: 5.5, armorPen: 0.9,
    spread: { base: 0.11, move: 3.8, air: 9, crouch: 0.75, fire: 0.2, recover: 5 }, recoil: PAT.sextant, reload: 3.7, killReward: 300, range: 45, falloff: 0.025, penetration: 1.05, scope: [42] }),
  // long range
  dorn: W({ id: "dorn", name: "Dorn", kind: "sniper", slot: "primary", price: 1700, damage: 88, pellets: 1, rpm: 48, mag: 10, reserve: 40, auto: false, moveSpeed: 5.8, armorPen: 0.85,
    spread: { base: 0.04, move: 2.2, air: 3, crouch: 0.8, fire: 3, recover: 3 }, recoil: pat([2.5, 0.2]), reload: 3.6, killReward: 300, range: 80, falloff: 0.01, penetration: 1.05, bolt: true, scope: [40, 15] }),
  leuchtturm: W({ id: "leuchtturm", name: "Leuchtturm", kind: "sniper", slot: "primary", price: 4750, damage: 115, pellets: 1, rpm: 41, mag: 5, reserve: 30, auto: false, moveSpeed: 5.0, armorPen: 0.97,
    spread: { base: 0.02, move: 6.5, air: 14, crouch: 0.75, fire: 5, recover: 2 }, recoil: pat([4.5, 0.2]), reload: 3.6, killReward: 100, range: 120, falloff: 0, penetration: 1.3, bolt: true, scope: [40, 10], bodyLethal: true, kick: 3 }),
  sturmflut: W({ id: "sturmflut", name: "Sturmflut", kind: "sniper", slot: "primary", price: 5000, team: 1, damage: 80, pellets: 1, rpm: 240, mag: 20, reserve: 80, auto: true, moveSpeed: 5.3, armorPen: 0.82,
    spread: { base: 0.05, move: 5.4, air: 12, crouch: 0.75, fire: 0.9, recover: 3.6 }, recoil: pat([1.7, 0.5], [1.7, -0.3], [1.6, -0.6], [1.6, 0.4]), reload: 4.7, killReward: 300, range: 90, falloff: 0.01, penetration: 1.15, scope: [40, 15], kick: 1.4 }),
  deichgraf: W({ id: "deichgraf", name: "Deichgraf", kind: "sniper", slot: "primary", price: 5000, team: 0, damage: 80, pellets: 1, rpm: 240, mag: 20, reserve: 80, auto: true, moveSpeed: 5.3, armorPen: 0.82,
    spread: { base: 0.05, move: 5.2, air: 12, crouch: 0.75, fire: 0.85, recover: 3.8 }, recoil: pat([1.6, -0.4], [1.7, 0.4], [1.6, 0.5], [1.6, -0.5]), reload: 4.4, killReward: 300, range: 90, falloff: 0.01, penetration: 1.15, scope: [40, 15], kick: 1.4 }),
  // machine guns
  nebelhorn: W({ id: "nebelhorn", name: "Nebelhorn", kind: "mg", slot: "primary", price: 1700, damage: 35, pellets: 1, rpm: 800, mag: 150, reserve: 300, auto: true, moveSpeed: 5.5, armorPen: 0.71,
    spread: { base: 0.85, move: 3.6, air: 9, crouch: 0.7, fire: 0.11, recover: 3.6 }, recoil: PAT.nebelhorn, reload: 5.7, killReward: 300, range: 30, falloff: 0.05, penetration: 1 }),
  walross: W({ id: "walross", name: "Walross", kind: "mg", slot: "primary", price: 5200, damage: 32, pellets: 1, rpm: 750, mag: 100, reserve: 200, auto: true, moveSpeed: 5.0, armorPen: 0.8,
    spread: { base: 0.55, move: 4.6, air: 10, crouch: 0.7, fire: 0.12, recover: 3.5 }, recoil: PAT.walross, reload: 5.7, killReward: 300, range: 35, falloff: 0.04, penetration: 1.05 }),
  // close up
  messer: W({ id: "messer", name: "Austernmesser", kind: "knife", slot: "knife", price: 0, damage: 35, pellets: 1, rpm: 100, mag: 0, auto: true, moveSpeed: 6.2, armorPen: 0.85,
    spread: { base: 0, move: 0, air: 0, crouch: 1, fire: 0, recover: 1 }, recoil: pat([0, 0]), reload: 0, killReward: 1500, range: 1.6, reserve: 0 }),
  zitterrochen: W({ id: "zitterrochen", name: "Zitterrochen", kind: "shock", slot: "shock", price: 200, damage: 500, pellets: 1, rpm: 60, mag: 1, auto: false, moveSpeed: 5.5, armorPen: 1,
    spread: { base: 0.3, move: 0.5, air: 1, crouch: 0.9, fire: 0, recover: 4 }, recoil: pat([0.6, 0]), reload: 0, killReward: 100, range: 4.6, reach: 4.6, falloff: 0, penetration: 0, reserve: 0 }),
};
/** The shock device loads itself again (seconds). */
export const SHOCK = { recharge: 30 };
/** Pulling the hammer over with the free hand: fast and wild. */
export const FAN = { rpm: 150, spread: 7 };
/** What people start with; the first one is given unless they choose the other. */
export const STARTERS: Record<Team, WeaponId[]> = { 0: ["moewe", "sprotte"], 1: ["krabbe"] };
export const STARTER: Record<Team, WeaponId> = { 0: "moewe", 1: "krabbe" };
/** Own selection: for each side five pistols (start pistol first), five of the middle class, five rifles. */
export type Loadout = [WeaponId[][], WeaponId[][]];
const of = (side: Team, kinds: Kind[]) => (Object.values(WEAPONS)).filter((w) => kinds.includes(w.kind) && (w.team === undefined || w.team === side)).map((w) => w.id);
/** Everything that may be chosen, by side and group. */
export const POOL: Loadout = ([0, 1] as Team[]).map((s) => [of(s, ["pistol"]), of(s, ["smg", "shotgun", "mg"]), of(s, ["rifle", "sniper"])]) as Loadout;
export const LOADOUT: Loadout = [
  [["moewe", "zwilling", "lachs", "aal", "anker"], ["seeschwalbe", "barsch", "schwarm", "kescher", "nebelhorn"], ["barkasse", "lotse", "sextant", "dorn", "leuchtturm"]],
  [["krabbe", "zwilling", "lachs", "flunder", "anker"], ["stint", "barsch", "schwarm", "kescher", "nebelhorn"], ["kutter", "brecher", "harpune", "dorn", "leuchtturm"]],
];
/** Whatever was stored or sent becomes a valid selection: known weapons of the side, no doubles, always five each, a start pistol first. */
export function cleanLoadout(x: unknown): Loadout {
  const get = (s: number, g: number) => { const v = (x as string[][][] | undefined)?.[s]?.[g]; return Array.isArray(v) ? v : []; };
  return ([0, 1] as Team[]).map((s) => [0, 1, 2].map((g) => {
    const start = STARTERS[s], ok = [...get(s, g), ...LOADOUT[s][g], ...POOL[s][g]].filter((w, i, a) => (POOL[s][g] as string[]).includes(w) && a.indexOf(w) === i) as WeaponId[];
    if (g) return ok.slice(0, 5); const first = ok.find((w) => start.includes(w)) ?? start[0]; return [first, ...ok.filter((w) => !start.includes(w))].slice(0, 5);
  })) as Loadout;
}

export interface GrenadeDef { id: GrenadeId; name: string; price: number; fuse: number; radius: number; duration: number }
export const GRENADES: Record<GrenadeId, GrenadeDef> = {
  nebel: { id: "nebel", name: "Nebelboje", price: 300, fuse: 1.6, radius: 5.2, duration: 16 },
  blitz: { id: "blitz", name: "Blitzboje", price: 200, fuse: 1.4, radius: 22, duration: 2.6 },
  spreng: { id: "spreng", name: "Sprengboje", price: 300, fuse: 1.6, radius: 7, duration: 0 },
  brand: { id: "brand", name: "Brandöl", price: 500, fuse: 1.8, radius: 3.4, duration: 7 },
  koeder: { id: "koeder", name: "Klangköder", price: 50, fuse: 1.0, radius: 0, duration: 6 },
};
/** The burning oil of each side: same effect, own bottle and price (wardens, surf). */
export const OIL: { price: number; name: string; en: string }[] = [{ price: 500, name: "Brandboje", en: "Fire buoy" }, { price: 400, name: "Glutflasche", en: "Ember bottle" }];
/** Throwing: speed = base + span × strength; left far, right short, both medium. A throw shortly after jumping always leaves the hand at the same point of the jump. */
export const THROW = { base: 4, span: 13, up: 0.08, far: 1, mid: 0.62, short: 0.33, jumpFrom: 0.3, jumpAt: 0.1 };
/** Training aids: own targets (at most, how far away), speed and beat of moving ones; reaction test: rounds, waiting time, angle and distance of the target, longest wait for a hit. */
export const DRILL = { most: 12, reach: 45, speed: 4.2, beat: 1.3, rounds: 5, wait: [1.2, 3.4], fan: 0.7, near: 8, far: 20, patience: 3 } as const;
export const MAX_GRENADES = 4;
export const EQUIP = { vest: 650, vestHelmet: 1000, kit: 400 };

export const MOVE = {
  walkShare: 0.52, crouchShare: 0.34,
  // ground: friction 5.2/s (at least as strong as at 2 m/s) against 35 m/s² push – letting go takes about 0.2 s to an accurate shot, steering against about 0.07 s
  accel: 35, friction: 5.2, stopSpeed: 2.03,
  // air: only 0.76 m/s in the wished direction, but quickly – that is what makes bending a jump work
  airAccel: 12, airWish: 0.76, jumpCap: 1.1, jumpVel: 7.67, gravity: 20.32, jumpCost: 24, landCost: 13, staminaRest: 60, landTime: 0.35, duckLift: 0.3,
  eye: 1.65, eyeCrouch: 1.15, height: 1.82, heightCrouch: 1.3, radius: 0.32, step: 0.55, fallSafe: 4.5, fallDmgPerM: 11,
  tagSlow: 0.45, tagTime: 0.5, waterSlow: 0.62, waterDepth: 0.45, crouchTime: 0.14, duckCost: 0.28, duckRest: 0.45, duckSlow: 2.5, climb: 3.4,
};
/** How much a hit slows the victim down, by weapon. */
export const TAG: Record<Kind, number> = { pistol: 0.35, smg: 0.4, shotgun: 0.5, rifle: 0.5, sniper: 0.6, mg: 0.55, knife: 0.3, shock: 0.6 };

export const ECON = {
  start: 800, max: 16000, win: 3250, winObjective: 3500, lossBase: 1400, lossStep: 500, lossMax: 3400, plantDefuse: 300,
  defenceKill: 50, // every defender, for each attacker taken out
  plantLossBonus: 600, // attackers get this on a lost round in which they planted
};
export const TIMES = {
  buy: 15, /** still buying in the own start area after the start of the round */ buyLate: 5, buyArea: 9, round: 115, plant: 3.2, fuse: 40, defuse: 10, defuseKit: 5, end: 7, flood: 45, freezeHalf: 0,
  dmRespawn: 2, /** time-out, longest warm-up */ pause: 30, warm: 90, tick: 1 / 64,
};
/** Rescue: seconds to pick somebody up (with the tool), time added once per round, share of the speed while carrying, reach, money for picking up and for bringing home. */
export const RESCUE = { take: 4, takeKit: 1.5, bonus: 60, slow: 0.82, reach: 1.5, pay: 300, home: 1000 };
/** Blast of the resonator: spreads over open ground from its middle, walls make it take the long way round. */
export const BLAST = { reach: 24, full: 8, damage: 500, speed: 45, behind: 0.6 };
export const MATCH = { long: 13, short: 7, halfLong: 12, halfShort: 6, overtimeRounds: 6, overtimeMoney: 10000, team: 60 };
/** Weapon ladder: from easy to hard, the knife decides. */
export const LADDER: WeaponId[] = ["stint", "barsch", "seeschwalbe", "schwarm", "dorsch", "kescher", "schott", "brandungsbrecher", "kutter", "barkasse", "brecher", "lotse", "harpune", "sextant", "leuchtturm", "dorn", "nebelhorn", "walross", "anker", "aal", "flunder", "lachs", "zwilling", "poller", "moewe", "messer"];

export const ZONES = { head: 4, neck: 1, chest: 1, pelvis: 1.25, stomach: 1.25, arm: 1, legs: 0.75 } as const;
export type Zone = keyof typeof ZONES;

export const BOT_LEVELS = {
  einsteiger: { react: [0.8, 1.1], aimErr: 5, aimSpeed: 3.3, nades: 0, burst: 3, tactics: 0 },
  leicht: { react: [0.55, 0.75], aimErr: 3.4, aimSpeed: 4.2, nades: 0.2, burst: 3, tactics: 0 },
  normal: { react: [0.35, 0.5], aimErr: 1.9, aimSpeed: 6.5, nades: 0.55, burst: 4, tactics: 1 },
  schwer: { react: [0.23, 0.33], aimErr: 1.05, aimSpeed: 9, nades: 0.8, burst: 5, tactics: 2 },
  experte: { react: [0.17, 0.24], aimErr: 0.6, aimSpeed: 12, nades: 0.95, burst: 6, tactics: 3 },
  profi: { react: [0.13, 0.18], aimErr: 0.38, aimSpeed: 14.5, nades: 1, burst: 7, tactics: 4 },
} as const;
export type BotLevel = keyof typeof BOT_LEVELS;
/** Keeps both sides even on every level: attacking bots react and aim worse by this share, defending bots better (minus = the other way round). */
/** Two on two is played for one station only. */
export const DUO_SITE: Record<string, "A" | "B"> = { siel: "B", werft: "A", speicher: "A", plattform: "B", leuchtfeuer: "B", zeche: "A", winterhafen: "A", seilerhof: "A", containerhof: "A" };
/** The same for modes with other team sizes: measured apart from the full match. */
/** Storm run: seconds to take the tower, length of a round in a fortress, how many arenas are drawn. */
/** Premier number and rank per map: how far apart the ratings of 10:1 favourites are, points per match, matches that count double, and what bots are worth. `mean` = average of bots on "normal" per round. */
export const RATING = {
  prem: { start: 4000, spread: 9000, step: 640, quick: 8, band: 4000, bots: { einsteiger: 1000, leicht: 3000, normal: 9000, schwer: 16000, experte: 24000, profi: 30000 } },
  comp: { start: 400, spread: 600, step: 90, quick: 4, show: 2, bots: { einsteiger: 100, leicht: 250, normal: 750, schwer: 1250, experte: 1700, profi: 2050 } },
  mean: { kills: 0.74, dmg: 82, alive: 0.25, use: 0.7 }, weight: { kills: 0.35, dmg: 0.3, alive: 0.15, use: 0.2 },
} as const;
export const STORM = { take: 2.5, keep: 60, draw: 7 } as const;
export const MODE_EDGE: Record<string, Record<string, number> | undefined> = { duo: { siel: -0.1, werft: 0.22, speicher: 0.14, plattform: -0.18, leuchtfeuer: -0.24, zeche: -0.14, winterhafen: -0.1, seilerhof: -0.12, containerhof: -0.06 }, retake: { siel: -0.12, werft: -0.5, speicher: -0.35, plattform: -0.58, leuchtfeuer: -0.45, zeche: -0.48, winterhafen: -0.52 } };
export const SIDE_EDGE: Record<"siel" | "werft" | "speicher" | "plattform" | "leuchtfeuer" | "zeche" | "winterhafen" | "seilerhof" | "containerhof" | "eismarkt" | "maschinenraum" | "uebungsplatz" | "kurhaus" | "faehre" | "sturm", Record<"leicht" | "normal" | "schwer" | "experte", number>> = {
  sturm: { leicht: -0.02, normal: -0.06, schwer: -0.08, experte: -0.08 },
  faehre: { leicht: 0.08, normal: 0.15, schwer: 0.17, experte: 0.16 },
  kurhaus: { leicht: 0.1, normal: 0.19, schwer: 0.16, experte: 0.05 },
  siel: { leicht: 0, normal: 0, schwer: 0, experte: 0 },
  werft: { leicht: 0, normal: 0, schwer: 0, experte: 0 },
  speicher: { leicht: 0, normal: 0, schwer: 0, experte: 0 },
  plattform: { leicht: 0, normal: 0, schwer: 0, experte: 0 },
  leuchtfeuer: { leicht: 0, normal: 0, schwer: 0, experte: 0 },
  zeche: { leicht: 0, normal: 0, schwer: 0, experte: 0 },
  winterhafen: { leicht: 0, normal: 0, schwer: 0, experte: 0 },
  seilerhof: { leicht: 0, normal: 0, schwer: 0, experte: 0 },
  containerhof: { leicht: 0, normal: 0, schwer: 0, experte: 0 }, eismarkt: { leicht: 0, normal: 0, schwer: 0, experte: 0 }, maschinenraum: { leicht: 0, normal: 0, schwer: 0, experte: 0 }, uebungsplatz: { leicht: 0, normal: 0, schwer: 0, experte: 0 },
};

export const FACTION = [
  { name: "Deichwacht", short: "DW", color: "#14707a", accent: "#f2c230" },
  { name: "Brandung", short: "BR", color: "#b44a2c", accent: "#e8d9b0" },
] as const;

/** Bones of the figures (metres), the same in all four models. */
export const BODY = { upper: 0.286, fore: 0.271, hips: 0.895, torso: [0, 0.12, 0.002] as P3, head: [0, 0.545, -0.002] as P3, shoulder: [0.21, 0.413, 0.024] as P3, legX: 0.088, thigh: 0.399, shin: 0.4 };
type P3 = [number, number, number];
/** Hit zones: capsules on the bones (zone, bone, from, to, radius). The head comes first. */
export const HITBOX: { trunk: [Zone, "head" | "torso" | "hips", P3, P3, number][]; foot: [P3, P3, number]; thigh: number; shin: number; upper: number; fore: number } = {
  trunk: [["head", "head", [0, 0.06, -0.02], [0, 0.14, -0.02], 0.115], ["neck", "torso", [0, 0.46, 0], [0, 0.55, 0], 0.085], ["chest", "torso", [-0.1, 0.37, 0], [0.1, 0.37, 0], 0.16], ["chest", "torso", [-0.08, 0.2, 0], [0.08, 0.2, 0], 0.165], ["stomach", "torso", [-0.07, 0.05, 0], [0.07, 0.05, 0], 0.165], ["pelvis", "hips", [-0.07, -0.02, 0], [0.07, -0.02, 0], 0.16]],
  foot: [[0, -0.45, -0.13], [0, -0.44, 0.03], 0.055], thigh: 0.1, shin: 0.075, upper: 0.08, fore: 0.07,
};
/** What a bullet of strength 1 gets through, in metres. Crates and doors of metal are hollow. A wall costs damage by its share of that depth. */
export const SOLID = { concrete: 0.35, brick: 0.45, plaster: 0.7, wood: 2.2, metal: 1.15, grate: 2.5, glass: 3, water: 1.2, rail: 9 } as const;
export const PIERCE = { /** damage lost on every wall, and additionally on one that is as thick as possible */ entry: 0.12, depth: 0.6, /** strength used up at least */ cost: 0.12, /** what is left behind a body */ flesh: 0.6 };
/** How far a sound carries, in metres. The same for everybody: bots hear by it, and the speakers fall silent at it. */
export const HEAR = { step: 22, water: 28.6, ladder: 17.6, jump: 12, land: 16, reload: 11, reloadQuiet: 2.5, shot: 140, shotQuiet: 26, shock: 16, bomb: 14, nade: 40, throw: 15, bounce: 22, knife: 12, cock: 12, scope: 8, /** farther shots do not bother a bot */ bots: 60 };
export const RELOAD = { /** key held this long = quiet */ hold: 0.2, /** speed of quiet reloading */ quiet: 0.62, /** share of the time after which the old magazine is out */ out: 0.28, loudHear: HEAR.reload, quietHear: HEAR.reloadQuiet };
export const SCOPE = { /** seconds until a raised telescope is exact, spread without it (long range), share of the spread through the small telescope of a rifle */ settle: 0.17, hip: 4.5, rifle: 0.6 };
/** Second functions: time to screw the silencer on or off and what it changes; three shots per burst. */
export const FN = { silencer: { time: 2.2, spread: 1.35, kick: 1.3 }, burst: { shots: 3, gap: 0.055, pause: 0.42, spread: 1.6 } };
/** Kick of shot n. The first shots are the pattern of the weapon, after that its end keeps swinging from side to side until the magazine is empty. */
export function kickOf(d: WeaponDef, n: number): [number, number] { const r = d.recoil, L = r.length; if (n < L) return r[n]; if (L < 8) return r[L - 1]; const m = n - L, k = r[L - 6 + (m % 6)], s = Math.floor(m / 6) % 2 ? 1 : -1; return [k[0], k[1] * s]; }
