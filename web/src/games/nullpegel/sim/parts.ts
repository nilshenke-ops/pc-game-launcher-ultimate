// The movable world: doors that open, panes and vent covers that break, and light things that roll about when they are kicked, shot or blown away.
// Everything lives in the simulation, so it is the same for everybody: sight, bullets, smoke, grenades and bots all meet the same state.
import type { Mat, Solid } from "./world";

/** Doors have two states: shut / open. Panes and vents: whole / broken. State 0 is how a round begins. */
export interface PartDef {
  k: "door" | "pane" | "vent"; /** The wall runs along z (its face looks along x). */ x: boolean; /** Middle line of the wall and how thick it is. */ at: number; t: number;
  /** Opening along the wall and its height. */ from: number; to: number; y0: number; y1: number;
  /** Side the leaves swing to. */ side: 1 | -1; mat: Mat; look: string;
}
export type LooseKind = "bucket" | "cone" | "can" | "carton";
export interface LooseDef { k: LooseKind; x: number; z: number; y: number }
export interface Loose { k: LooseKind; x: number; y: number; z: number; vx: number; vy: number; vz: number; moving: boolean }
/** Size as a ball, how easily it flies, how much speed the floor leaves it per second. */
export const LOOSE: Record<LooseKind, { r: number; light: number; roll: number; bounce: number }> = {
  bucket: { r: 0.16, light: 1, roll: 0.12, bounce: 0.35 }, cone: { r: 0.2, light: 0.9, roll: 0.05, bounce: 0.3 }, can: { r: 0.07, light: 1.6, roll: 0.35, bounce: 0.45 }, carton: { r: 0.22, light: 1.1, roll: 0.01, bounce: 0.12 },
};
export const PARTS = { /** Reach of the hand */ reach: 1.9, /** faster than this a body pushes a door open by running into it */ shove: 3.5, /** how far others hear it: opened by hand, pushed open, glass */ quiet: 9, loud: 22, glass: 26, kick: 9, /** an explosion breaks panes and throws doors open this far away */ blast: 5, /** share of its speed a grenade keeps behind a pane */ nade: 0.7, leaf: 0.06 } as const;

/** Leaves of a door: hinge line, width and which way they reach. Wide openings get two. */
export const leaves = (d: PartDef) => { const w = d.to - d.from; return w > 1.4 ? [{ hinge: d.from, w: w / 2, dir: 1 as const }, { hinge: d.to, w: w / 2, dir: -1 as const }] : [{ hinge: d.from, w, dir: 1 as const }]; };
/** Distance of the closed leaf, the hinge and the open leaf from the middle of the wall. */
export const doorLines = (d: PartDef) => { const h = d.t / 2; return { shut: h - 0.04, hinge: h + 0.06, open: h + 0.16 }; };

/** What a part puts into the way in a state. An open leaf lies against the wall: it stops bullets, but nobody gets stuck on it. */
export function bodyOf(d: PartDef, state: number): Solid[] {
  const mk = (a: number, b: number, c: number, t: number, soft?: true): Solid => ({ y0: d.y0, y1: d.y1, mat: d.mat, look: "none", soft, ...(d.x ? { x0: d.at + c - t / 2, x1: d.at + c + t / 2, z0: a, z1: b } : { z0: d.at + c - t / 2, z1: d.at + c + t / 2, x0: a, x1: b }) });
  if (d.k !== "door") return state ? [] : [mk(d.from, d.to, 0, d.k === "pane" ? 0.02 : 0.05)];
  const l = doorLines(d); return leaves(d).map((q) => state ? mk(Math.min(q.hinge, q.hinge - q.w * q.dir), Math.max(q.hinge, q.hinge - q.w * q.dir), l.open * d.side, PARTS.leaf, true) : mk(Math.min(q.hinge, q.hinge + q.w * q.dir), Math.max(q.hinge, q.hinge + q.w * q.dir), l.shut * d.side, PARTS.leaf));
}
export const middle = (d: PartDef): [number, number, number] => { const m = (d.from + d.to) / 2, y = (d.y0 + d.y1) / 2; return d.x ? [d.at, y, m] : [m, y, d.at]; };
