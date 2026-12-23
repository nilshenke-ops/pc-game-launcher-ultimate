// NULLPEGEL – all balancing values live here (no magic numbers in the logic).
export type Team = 0 | 1; // 0 = Deichwacht (defence), 1 = Brandung (attack) – sides swap at half time, teams keep their faction
export type Slot = "primary" | "secondary" | "knife" | "grenade" | "resonator";
export type WeaponId = "moewe" | "krabbe" | "anker" | "stint" | "kescher" | "lotse" | "brecher" | "dorn" | "leuchtturm" | "walross" | "messer";
export type GrenadeId = "nebel" | "blitz" | "spreng" | "brand" | "koeder";
export type Kind = "pistol" | "smg" | "shotgun" | "rifle" | "sniper" | "mg" | "knife";

export interface WeaponDef {
  id: WeaponId; name: string; kind: Kind; slot: Slot; price: number; team?: 0 | 1; // only buyable by that faction
  damage: number; pellets: number; rpm: number; mag: number; reserve: number; auto: boolean;
  /** armour penetration 0..1 (share of damage that goes through a vest/helmet) */
  /** quieter shape of the second function: silencer off, bursts */ fn?: "silencer" | "burst"; armorPen: number; range: number; falloff: number; // metres until damage starts to drop; share lost per 10 m after that
  moveSpeed: number; // m/s while holding it
  spread: { base: number; move: number; air: number; crouch: number; fire: number; recover: number }; // degrees
  recoil: [number, number][]; // per-shot kick (pitch up, yaw right) in degrees – a fixed, learnable pattern
  recoilRandom: number; kick: number; reload: number; reloadAt: number; draw: number; /** opening angle of both stages of the telescope */ scope?: [number, number];
  killReward: number; penetration: number; // strength against walls: 1 = rifle; times the depth of the material (SOLID)
  headOneShotHelmet?: boolean; bodyLethal?: boolean; shellReload?: boolean; silent?: boolean;
}

const pat = (...p: [number, number][]) => p;
// recoil patterns: hand-made, each automatic weapon has its own shape
const PAT_STINT = pat([0.5, 0], [0.55, 0.1], [0.6, -0.05], [0.6, 0.15], [0.55, 0.25], [0.45, 0.3], [0.35, 0.2], [0.25, -0.15], [0.2, -0.35], [0.15, -0.4], [0.1, -0.3], [0.1, 0.1], [0.1, 0.35], [0.08, 0.45], [0.08, 0.3], [0.06, 0], [0.06, -0.25], [0.06, -0.35]);
const PAT_LOTSE = pat([0.7, 0], [0.8, 0.05], [0.9, 0], [0.95, -0.1], [0.9, -0.2], [0.75, -0.25], [0.55, -0.2], [0.35, 0.1], [0.25, 0.35], [0.2, 0.45], [0.15, 0.4], [0.12, 0.2], [0.1, -0.2], [0.1, -0.45], [0.08, -0.5], [0.08, -0.3], [0.06, 0.1], [0.06, 0.35], [0.05, 0.4]);
const PAT_BRECHER = pat([0.85, 0], [0.95, 0.1], [1.05, 0.05], [1.1, -0.1], [1.0, -0.3], [0.8, -0.45], [0.55, -0.4], [0.35, 0.2], [0.3, 0.55], [0.25, 0.65], [0.2, 0.5], [0.15, 0.1], [0.12, -0.35], [0.1, -0.6], [0.1, -0.55], [0.08, -0.2], [0.08, 0.3], [0.06, 0.55]);
const PAT_WALROSS = pat([0.6, 0], [0.65, 0.15], [0.7, 0.25], [0.6, 0.3], [0.5, 0.15], [0.4, -0.1], [0.3, -0.3], [0.25, -0.35], [0.2, -0.2], [0.15, 0.1], [0.12, 0.3], [0.1, 0.35], [0.1, 0.15], [0.08, -0.15]);
const PAT_PISTOL = pat([1.6, 0.1]);

const W = (w: Omit<WeaponDef, "armorPen" | "falloff" | "penetration" | "recoilRandom" | "kick" | "reloadAt" | "draw" | "range" | "reserve"> & Partial<WeaponDef>): WeaponDef =>
  ({ armorPen: 0.7, falloff: 0.06, penetration: 0.5, recoilRandom: 0.12, kick: 1, reloadAt: 0.7, draw: 0.6, range: 25, reserve: w.mag * 4, ...w });

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  moewe: W({ id: "moewe", name: "Möwe", kind: "pistol", slot: "secondary", price: 200, team: 0, damage: 33, pellets: 1, rpm: 380, mag: 12, auto: false, moveSpeed: 5.9, armorPen: 0.55,
    spread: { base: 0.18, move: 2.2, air: 6, crouch: 0.8, fire: 0.9, recover: 4 }, recoil: PAT_PISTOL, reload: 2.1, killReward: 300, silent: true, range: 20, fn: "silencer" }),
  krabbe: W({ id: "krabbe", name: "Krabbe", kind: "pistol", slot: "secondary", price: 200, team: 1, damage: 29, pellets: 1, rpm: 420, mag: 18, auto: false, moveSpeed: 5.9, armorPen: 0.5,
    spread: { base: 0.3, move: 2.6, air: 6, crouch: 0.8, fire: 1.1, recover: 4 }, recoil: pat([1.3, 0.15]), reload: 2.2, killReward: 300, range: 18, fn: "burst" }),
  anker: W({ id: "anker", name: "Anker", kind: "pistol", slot: "secondary", price: 700, damage: 58, pellets: 1, rpm: 210, mag: 7, auto: false, moveSpeed: 5.6, armorPen: 0.85,
    spread: { base: 0.15, move: 3.4, air: 7, crouch: 0.8, fire: 2.8, recover: 2.6 }, recoil: pat([3.4, 0.3]), reload: 2.3, killReward: 300, kick: 2.2, range: 30, penetration: 0.85, reserve: 28 }),
  stint: W({ id: "stint", name: "Stint", kind: "smg", slot: "primary", price: 1200, damage: 25, pellets: 1, rpm: 820, mag: 30, auto: true, moveSpeed: 5.7, armorPen: 0.6,
    spread: { base: 0.5, move: 0.9, air: 5, crouch: 0.85, fire: 0.18, recover: 6 }, recoil: PAT_STINT, reload: 2.3, killReward: 600, range: 16, falloff: 0.09 }),
  kescher: W({ id: "kescher", name: "Kescher", kind: "shotgun", slot: "primary", price: 1300, damage: 18, pellets: 9, rpm: 75, mag: 6, auto: false, moveSpeed: 5.4, armorPen: 0.6,
    spread: { base: 4.2, move: 0.8, air: 2, crouch: 0.95, fire: 0.5, recover: 3 }, recoil: pat([4, 0.4]), reload: 0.55, killReward: 900, range: 6, falloff: 0.22, shellReload: true, kick: 2.5, penetration: 0.3, reserve: 24 }),
  lotse: W({ id: "lotse", name: "Lotse", kind: "rifle", slot: "primary", price: 3000, team: 0, damage: 32, pellets: 1, rpm: 680, mag: 28, auto: true, moveSpeed: 5.4, armorPen: 0.75,
    spread: { base: 0.1, move: 4.2, air: 9, crouch: 0.75, fire: 0.22, recover: 5 }, recoil: PAT_LOTSE, reload: 2.6, killReward: 300, range: 40, falloff: 0.03, penetration: 1, reserve: 112 }),
  brecher: W({ id: "brecher", name: "Brecher", kind: "rifle", slot: "primary", price: 2800, team: 1, damage: 36, pellets: 1, rpm: 600, mag: 30, auto: true, moveSpeed: 5.4, armorPen: 0.78,
    spread: { base: 0.14, move: 4.6, air: 9, crouch: 0.75, fire: 0.28, recover: 4.6 }, recoil: PAT_BRECHER, reload: 2.5, killReward: 300, range: 40, falloff: 0.035, penetration: 1, headOneShotHelmet: true }),
  dorn: W({ id: "dorn", name: "Dorn", kind: "sniper", slot: "primary", price: 1800, damage: 74, pellets: 1, rpm: 50, mag: 8, auto: false, moveSpeed: 5.6, armorPen: 0.85,
    spread: { base: 0.04, move: 2.2, air: 8, crouch: 0.8, fire: 3, recover: 3 }, recoil: pat([2.5, 0.2]), reload: 3.0, killReward: 300, range: 80, falloff: 0.01, penetration: 1.05, reserve: 24, scope: [40, 15] }),
  leuchtturm: W({ id: "leuchtturm", name: "Leuchtturm", kind: "sniper", slot: "primary", price: 4700, damage: 118, pellets: 1, rpm: 40, mag: 5, auto: false, moveSpeed: 4.9, armorPen: 0.97,
    spread: { base: 0.02, move: 6.5, air: 14, crouch: 0.75, fire: 5, recover: 2 }, recoil: pat([4.5, 0.2]), reload: 3.6, killReward: 100, range: 120, falloff: 0, penetration: 1.3, reserve: 10, scope: [40, 10], bodyLethal: true, kick: 3 }),
  walross: W({ id: "walross", name: "Walross", kind: "mg", slot: "primary", price: 4500, damage: 34, pellets: 1, rpm: 720, mag: 90, auto: true, moveSpeed: 4.9, armorPen: 0.78,
    spread: { base: 0.6, move: 5, air: 10, crouch: 0.7, fire: 0.12, recover: 3.5 }, recoil: PAT_WALROSS, reload: 4.8, killReward: 300, range: 35, falloff: 0.04, penetration: 1.05, reserve: 180 }),
  messer: W({ id: "messer", name: "Austernmesser", kind: "knife", slot: "knife", price: 0, damage: 35, pellets: 1, rpm: 100, mag: 0, auto: true, moveSpeed: 6.2, armorPen: 0.85,
    spread: { base: 0, move: 0, air: 0, crouch: 1, fire: 0, recover: 1 }, recoil: pat([0, 0]), reload: 0, killReward: 1500, range: 1.6, reserve: 0 }),
};
export const STARTER: Record<Team, WeaponId> = { 0: "moewe", 1: "krabbe" };

export interface GrenadeDef { id: GrenadeId; name: string; price: number; fuse: number; radius: number; duration: number }
export const GRENADES: Record<GrenadeId, GrenadeDef> = {
  nebel: { id: "nebel", name: "Nebelboje", price: 300, fuse: 1.6, radius: 5.2, duration: 16 },
  blitz: { id: "blitz", name: "Blitzboje", price: 200, fuse: 1.4, radius: 22, duration: 2.6 },
  spreng: { id: "spreng", name: "Sprengboje", price: 300, fuse: 1.6, radius: 7, duration: 0 },
  brand: { id: "brand", name: "Brandöl", price: 500, fuse: 1.8, radius: 3.4, duration: 7 },
  koeder: { id: "koeder", name: "Klangköder", price: 50, fuse: 1.0, radius: 0, duration: 6 },
};
export const MAX_GRENADES = 4;
export const EQUIP = { vest: 650, vestHelmet: 1000, kit: 400 };

export const MOVE = {
  walkShare: 0.52, crouchShare: 0.34,
  // ground: friction 5.2/s (at least as strong as at 2 m/s) against 35 m/s² push – letting go takes about 0.2 s to an accurate shot, steering against about 0.07 s
  accel: 35, friction: 5.2, stopSpeed: 2.03,
  // air: only 0.76 m/s in the wished direction, but quickly – that is what makes bending a jump work
  airAccel: 12, airWish: 0.76, jumpCap: 1.1, jumpVel: 7.67, gravity: 20.32, jumpCost: 24, landCost: 13, staminaRest: 60, landTime: 0.35, duckLift: 0.3,
  eye: 1.65, eyeCrouch: 1.15, height: 1.82, heightCrouch: 1.3, radius: 0.32, step: 0.55, fallSafe: 4.5, fallDmgPerM: 11,
  tagSlow: 0.45, tagTime: 0.5, waterSlow: 0.62, waterDepth: 0.45, stepHear: 22, crouchTime: 0.14, duckCost: 0.28, duckRest: 0.45, duckSlow: 2.5, climb: 3.4,
};
/** How much a hit slows the victim down, by weapon. */
export const TAG: Record<Kind, number> = { pistol: 0.35, smg: 0.4, shotgun: 0.5, rifle: 0.5, sniper: 0.6, mg: 0.55, knife: 0.3 };

export const ECON = {
  start: 800, max: 16000, win: 3250, winObjective: 3500, lossBase: 1400, lossStep: 500, lossMax: 3400, plantDefuse: 300,
  defenceKill: 50, // every defender, for each attacker taken out
  plantLossBonus: 600, // attackers get this on a lost round in which they planted
};
export const TIMES = {
  buy: 15, /** still buying in the own start area after the start of the round */ buyLate: 5, buyArea: 9, round: 115, plant: 3.2, fuse: 40, defuse: 10, defuseKit: 5, end: 7, flood: 45, freezeHalf: 0,
  dmRespawn: 2, tick: 1 / 64,
};
/** Blast of the resonator: spreads over open ground from its middle, walls make it take the long way round. */
export const BLAST = { reach: 24, full: 8, damage: 500, speed: 45, behind: 0.6 };
export const MATCH = { long: 13, short: 7, halfLong: 12, halfShort: 6, overtimeRounds: 6, overtimeMoney: 10000, team: 60 };
/** Weapon ladder: from easy to hard, the knife decides. */
export const LADDER: WeaponId[] = ["stint", "kescher", "lotse", "brecher", "walross", "dorn", "leuchtturm", "anker", "moewe", "messer"];

export const ZONES = { head: 4, neck: 1, chest: 1, pelvis: 1.25, stomach: 1.25, arm: 1, legs: 0.75 } as const;
export type Zone = keyof typeof ZONES;

export const BOT_LEVELS = {
  leicht: { react: [0.55, 0.75], aimErr: 3.4, aimSpeed: 4.2, nades: 0.05, burst: 3, tactics: 0 },
  normal: { react: [0.35, 0.5], aimErr: 1.9, aimSpeed: 6.5, nades: 0.35, burst: 4, tactics: 1 },
  schwer: { react: [0.23, 0.33], aimErr: 1.05, aimSpeed: 9, nades: 0.7, burst: 5, tactics: 2 },
  experte: { react: [0.17, 0.24], aimErr: 0.6, aimSpeed: 12, nades: 0.95, burst: 6, tactics: 3 },
} as const;
export type BotLevel = keyof typeof BOT_LEVELS;
/** Keeps both sides even on every level: attacking bots react and aim worse by this share, defending bots better (minus = the other way round). */
export const SIDE_EDGE: Record<"siel" | "werft", Record<BotLevel, number>> = {
  siel: { leicht: 0.015, normal: 0.075, schwer: -0.05, experte: -0.07 },
  werft: { leicht: 0.14, normal: 0.17, schwer: 0.06, experte: 0.0 },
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
export const RELOAD = { /** key held this long = quiet */ hold: 0.2, /** speed of quiet reloading */ quiet: 0.62, /** share of the time after which the old magazine is out */ out: 0.28, loudHear: 11, quietHear: 2.5 };
export const SCOPE = { /** seconds until a raised telescope is exact, spread without it */ settle: 0.17, hip: 4.5 };
/** Second functions: time to screw the silencer on or off and what it changes; three shots per burst. */
export const FN = { silencer: { time: 2.2, spread: 1.35, kick: 1.3 }, burst: { shots: 3, gap: 0.055, pause: 0.42, spread: 1.6 } };
/** Kick of shot n. The first shots are the pattern of the weapon, after that its end keeps swinging from side to side until the magazine is empty. */
export function kickOf(d: WeaponDef, n: number): [number, number] { const r = d.recoil, L = r.length; if (n < L) return r[n]; if (L < 8) return r[L - 1]; const m = n - L, k = r[L - 6 + (m % 6)], s = Math.floor(m / 6) % 2 ? 1 : -1; return [k[0], k[1] * s]; }
