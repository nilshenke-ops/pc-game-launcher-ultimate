// What the crew can buy and drive in the town: bicycles and little open cars. They belong to everybody on board and stay until the trip is over.
export type WheelKind = "bike" | "car";
export interface Vehicle { id: string; kind: WheelKind; /** colour */ n: number; x: number; z: number; /** the way the driver looks */ yaw: number; /** the first one drives */ crew: string[] }
/** Seats: [x, z] in the vehicle, front = +z; the first is the driver's. `lift` = how much higher than on a chair one sits. */
export const WHEELS = {
  bike: { price: 3, most: 6, speed: 7.5, fast: 9.5, back: 2, pull: 2.6, radius: 0.42, turn: 2.2, eye: 1.66, lift: [0.46, 0.36], seats: [[0, -0.24], [0, -0.66]] },
  car: { price: 9, most: 3, speed: 9.5, fast: 12.5, back: 3.2, pull: 1.9, radius: 0.74, turn: 1.7, eye: 1.44, lift: [0.1, 0.1, 0.1, 0.1], seats: [[0.29, 0.02], [-0.29, 0.02], [0.29, -0.62], [-0.29, -0.62]] },
} as const;
export const WHEEL_KINDS = ["bike", "car"] as const;
/** The dealer at the end of the quay street: one of each stands there to be looked at. */
export const DEALER: Record<WheelKind, { x: number; z: number; yaw: number }> = { bike: { x: 32.6, z: -18.6, yaw: Math.PI }, car: { x: 37.6, z: -18.6, yaw: Math.PI } };
/** Where everything is parked at the beginning of a day, and what has just been bought. */
export const PARKING: readonly (readonly [number, number, number])[] = [[25.2, -17.4, Math.PI], [26.6, -17.4, Math.PI], [28, -17.4, Math.PI], [25.2, -20.1, 0], [26.6, -20.1, 0], [28, -20.1, 0], [-24.6, -18.8, -Math.PI / 2], [-29, -18.8, -Math.PI / 2], [-33.4, -18.8, -Math.PI / 2]];
export const parkingOf = (kind: WheelKind, nth: number) => PARKING[(kind === "bike" ? 0 : 6) + nth];
/** Where the point [x, z] of a vehicle is, seen from its middle; `yaw` = the way the driver looks. */
export function fromMiddle(yaw: number, at: readonly [number, number]): { x: number; z: number } { const s = Math.sin(yaw + Math.PI), c = Math.cos(yaw + Math.PI); return { x: at[0] * c + at[1] * s, z: at[1] * c - at[0] * s }; }
/** The middle of a vehicle whose driver stands at x, z. */
export function middleOf(kind: WheelKind, x: number, z: number, yaw: number) { const o = fromMiddle(yaw, WHEELS[kind].seats[0]); return { x: x - o.x, z: z - o.z }; }
/** The place of a seat, from the place of the driver. */
export function seatAt(kind: WheelKind, seat: number, x: number, z: number, yaw: number) { const m = middleOf(kind, x, z, yaw), o = fromMiddle(yaw, WHEELS[kind].seats[seat] ?? WHEELS[kind].seats[0]); return { x: m.x + o.x, z: m.z + o.z }; }
/** Parked vehicles are solid: circles [x, z, radius]. */
export function parked(list: readonly Vehicle[] | undefined): [number, number, number][] {
  const out: [number, number, number][] = Object.entries(DEALER).flatMap(([k, d]) => rings(k as WheelKind, d.x, d.z, d.yaw)); for (const v of list ?? []) if (!v.crew.length) out.push(...rings(v.kind, v.x, v.z, v.yaw)); return out;
}
const rings = (kind: WheelKind, x: number, z: number, yaw: number): [number, number, number][] => (kind === "bike" ? [-0.35, 0.35] : [-0.85, 0, 0.85]).map((d) => { const o = fromMiddle(yaw, [0, d]); return [x + o.x, z + o.z, kind === "bike" ? 0.3 : 0.62]; });
export const aboard = (list: readonly Vehicle[] | undefined, pid: string) => list?.find((v) => v.crew.includes(pid));
