// Loose things on board: what they weigh, how they bounce and what can be stacked on them. Pure data for server and client.
export interface Thing {
  /** radius on the floor, height of a flat top others can rest on (0: nothing stays on it) */ r: number; top: number;
  bounce: number; /** 1 = knocks people over when thrown, less only nudges them */ weight: number;
  /** running into it kicks it away */ kick?: boolean;
}
export const THINGS: Record<string, Thing> = {
  ball: { r: 0.33, top: 0, bounce: 0.62, weight: 1, kick: true },
  crate: { r: 0.42, top: 0.75, bounce: 0.3, weight: 1 },
  bottle: { r: 0.14, top: 0, bounce: 0.4, weight: 0.5, kick: true },
  popbag: { r: 0.18, top: 0, bounce: 0.15, weight: 0.2, kick: true },
  soda: { r: 0.13, top: 0, bounce: 0.35, weight: 0.3, kick: true },
  pretzel: { r: 0.2, top: 0, bounce: 0.2, weight: 0.2, kick: true },
  glass: { r: 0.12, top: 0.24, bounce: 0.3, weight: 0.3 },
  chair: { r: 0.36, top: 0.5, bounce: 0.25, weight: 1 },
  pot: { r: 0.3, top: 0, bounce: 0.2, weight: 1 },
  tray: { r: 0.3, top: 0.06, bounce: 0.35, weight: 0.6 },
  tophat: { r: 0.24, top: 0.32, bounce: 0.2, weight: 0.2, kick: true },
  die: { r: 0.3, top: 0.5, bounce: 0.5, weight: 0.7, kick: true },
  cushion: { r: 0.32, top: 0.2, bounce: 0.35, weight: 0.3, kick: true },
  /** a rubber pufferfish that squeaks when it is squeezed, kicked or dropped */
  squeaky: { r: 0.24, top: 0, bounce: 0.72, weight: 0.3, kick: true },
  can: { r: 0.2, top: 0.26, bounce: 0.35, weight: 0.3 },
  helm: { r: 0.3, top: 0, bounce: 0.6, weight: 0.8, kick: true },
};
const PLAIN: Thing = { r: 0.25, top: 0, bounce: 0.4, weight: 0.8 };
export const thingOf = (kind: string): Thing => THINGS[kind] ?? THINGS[baseOf(kind)?.kind ?? ""] ?? (kind.startsWith("helm") ? THINGS.helm : PLAIN);
/** What lies about in each hall at the start of a round. */
export const LITTER: string[][] = [
  ["ball", "chair", "chair", "pot", "tray", "tophat", "die", "cushion", "crate", "squeaky"],
  ["crate", "crate", "crate", "bottle", "pot", "ball", "die", "chair", "tray"],
  ["chair", "chair", "chair", "tophat", "tophat", "tray", "cushion", "cushion", "ball", "squeaky"],
  ["crate", "crate", "die", "die", "bottle", "pot", "ball", "cushion", "tophat"],
];
/** Things to eat and drink: the piece of furniture that hands them out and how many bites or sips they last. No alcohol. */
export const SNACKS = {
  popbag: { from: "x_popcorn", bites: 5, drink: false },
  soda: { from: "bar_counter", bites: 4, drink: true },
  pretzel: { from: "buffet", bites: 3, drink: false },
  // from the counters of the town
  croissant: { from: "", bites: 3, drink: false }, cone: { from: "", bites: 3, drink: false }, fishbun: { from: "", bites: 3, drink: false }, bowl: { from: "", bites: 4, drink: false },
  /** stands ready on the tables, nobody hands it out */ glass: { from: "", bites: 3, drink: true },
} as const;
/** What stays in the hand when it is eaten up: bags, cups and bowls. */
export const EMPTY: Record<string, string> = { popbag: "popbag_0", soda: "soda_0", glass: "glass_0", bowl: "bowl_0" };
export const isEmpty = (kind: string) => Object.values(EMPTY).includes(kind);
/** How a snack looks after some bites: "popbag" is full, "popbag_2" has two left, "popbag_0" is empty. */
export const lookOf = (kind: SnackId, left: number) => (left >= SNACKS[kind].bites ? kind : `${kind}_${Math.max(0, left)}`);
export const baseOf = (look: string) => { const m = /^(\w+?)_(\d)$/.exec(look); return m && Object.hasOwn(SNACKS, m[1]) ? { kind: m[1] as SnackId, left: Number(m[2]) } : null; };
export type SnackId = keyof typeof SNACKS;
export const isSnack = (kind: string): kind is SnackId => Object.hasOwn(SNACKS, kind);
export const snackFrom = (model: string) => (["popbag", "soda", "pretzel"] as const).find((k) => SNACKS[k].from === model);
/** What a whole portion does for your health, in points of a hundred. */
export const HEALS: Record<SnackId, number> = { popbag: 15, soda: 12, pretzel: 24, glass: 9, croissant: 30, cone: 24, fishbun: 60, bowl: 100 };
/** Seconds between two bites. */
export const BITE_PAUSE = 0.6;
/** How many snacks can lie about at once; the oldest one is swept away. */
export const SNACK_MAX = 8;
