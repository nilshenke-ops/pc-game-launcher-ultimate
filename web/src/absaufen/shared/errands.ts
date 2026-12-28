// The harbour jobs: a few to choose from every day, the crew does one of them, with one try. Pure data for server and client.
import { HARBOUR, HOUSES } from "./level";

/** the id of the parcel among the loose things */
export const PARCEL = "parcel";
export type Spot = { x: number; z: number };
export type Errand =
  /** take the parcel from one place to another */ | { kind: "carry"; from: Spot; to: Spot }
  /** lay hands on the things in the houses in this order (numbers of HARBOUR.touch) */ | { kind: "tour"; order: number[] };
/** in front of the door of a house */
const door = (id: (typeof HOUSES)[number]["id"]): Spot => { const h = HOUSES.find((x) => x.id === id)!; return { x: (h.x0 + h.x1) / 2, z: h.z1 + 1.3 }; };
const lighthouse: Spot = { x: HARBOUR.lighthouse.x, z: HARBOUR.lighthouse.z + 2.9 }, jetty: Spot = { x: HARBOUR.fishing.x, z: HARBOUR.fishing.z - 1.2 };
const stall: Spot = { x: HARBOUR.cans.x + 1.6, z: HARBOUR.cans.z }, gangway: Spot = { x: (HARBOUR.boat.x0 + HARBOUR.boat.x1) / 2, z: HARBOUR.boat.z0 - 1.4 };
export const ERRANDS = {
  to_lighthouse: { kind: "carry", from: door("office"), to: lighthouse },
  to_jetty: { kind: "carry", from: door("shop"), to: jetty },
  to_stall: { kind: "carry", from: door("wardrobe"), to: stall },
  to_boat: { kind: "carry", from: door("press"), to: gangway },
  from_lighthouse: { kind: "carry", from: lighthouse, to: door("office") },
  from_jetty: { kind: "carry", from: jetty, to: door("shop") },
  tour_stamp: { kind: "tour", order: [0, 1, 3] },
  tour_steam: { kind: "tour", order: [3, 2, 0, 1] },
} satisfies Record<string, Errand>;
export type ErrandId = keyof typeof ERRANDS;
export const ERRAND_IDS = Object.keys(ERRANDS) as ErrandId[];
export interface ErrandState { /** what is on offer today */ options: ErrandId[]; /** the one that was taken */ id?: ErrandId; state: "open" | "run" | "done" | "failed"; until: number; /** places of a tour already done */ step: number; reward: number }
/** Where the running job wants somebody next. */
export function errandTarget(e: { id: ErrandId; step: number }): Spot { const x: Errand = ERRANDS[e.id]; return x.kind === "carry" ? x.to : HARBOUR.touch[x.order[Math.min(e.step, x.order.length - 1)]]; }
