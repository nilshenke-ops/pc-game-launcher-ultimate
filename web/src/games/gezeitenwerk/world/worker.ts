import { cellHeights, spillLevels, Terrain, type Pad } from "./terrain";
import { makeLayer, makeNoise } from "../render/textures";
export type Job = { t: "rows"; pads: Pad[]; from: number; to: number } | { t: "cells"; h: Float32Array } | { t: "layer"; i: number; s: number } | { t: "noise"; s: number };
export function work(j: Job): Record<string, Float32Array | Uint8Array> {
  if (j.t === "rows") return { h: Terrain.generate(j.pads, j.from, j.to) };
  if (j.t === "cells") { const ground = cellHeights(new Terrain(j.h)); return { ground, spill: spillLevels(ground, null) }; }
  if (j.t === "layer") return makeLayer(j.i, j.s); return { n: makeNoise(j.s) };
}
const w = self as unknown as { onmessage: ((e: MessageEvent) => void) | null; postMessage(m: unknown, t: Transferable[]): void; document?: unknown };
if (typeof self !== "undefined" && !w.document) w.onmessage = (e: MessageEvent<{ id: number; job: Job }>) => { const r = work(e.data.job); w.postMessage({ id: e.data.id, r }, Object.values(r).map((x) => x.buffer as ArrayBuffer)); };
