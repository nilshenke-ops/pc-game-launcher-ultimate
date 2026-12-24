// Builds the world on several threads. Without workers it runs in small slices, so the page stays alive.
import { Geo } from "./geo";
import { N, Terrain } from "./terrain";
import { sites } from "./sites";
import { LAYERS } from "../render/textures";
import { work, type Job } from "./worker";
import WorldWorker from "./worker?worker&inline";
type Out = Record<string, Float32Array | Uint8Array>;
export interface World { geo: Geo; size: number; albedo: Uint8Array; detail: Uint8Array; noise: Uint8Array }
let done: Promise<World> | null = null, bar: ((f: number) => void) | null = null, last = 0;
/** made once per page visit and kept */
export function loadWorld(progress: (f: number) => void, texture = 512): Promise<World> { bar = progress; progress(last); return (done ??= make(texture).catch((e) => { done = null; throw e; })); }
async function make(S: number): Promise<World> {
  let pool: Worker[] = []; const n = Math.max(1, Math.min(6, (navigator.hardwareConcurrency || 4) - 1)); try { for (let i = 0; i < n; i++) pool.push(new WorldWorker()); } catch { pool = []; }
  let id = 0, finished = 0, total = 1; const wait = new Map<number, (r: Out) => void>(), fail: ((e: Error) => void)[] = []; const idle = [...pool], queue: { id: number; job: Job }[] = [];
  const kick = () => { while (idle.length && queue.length) idle.pop()!.postMessage(queue.shift()); };
  for (const w of pool) { w.onmessage = (e: MessageEvent<{ id: number; r: Out }>) => { wait.get(e.data.id)!(e.data.r); idle.push(w); kick(); }; w.onerror = () => fail.forEach((f) => f(new Error("worker"))); }
  const tick = () => { finished++; last = finished / total; bar?.(last); };
  const run = async (job: Job): Promise<Out> => { let r: Out; if (pool.length) r = await new Promise<Out>((ok, no) => { const k = ++id; wait.set(k, ok); fail.push(no); queue.push({ id: k, job }); kick(); }); else { await new Promise((q) => setTimeout(q)); r = work(job); } tick(); return r; };
  const pads = sites().pads, rows = 50, jobs = Math.ceil(N / rows); total = jobs + LAYERS.length + 2;
  try {
    const all = async () => {
      const h = new Float32Array(N * N), albedo = new Uint8Array(S * S * 4 * LAYERS.length), detail = new Uint8Array(S * S * 4 * LAYERS.length);
      const tex = Promise.all([...LAYERS.map(async (_, i) => { const r = await run({ t: "layer", i, s: S }); albedo.set(r.a as Uint8Array, i * S * S * 4); detail.set(r.b as Uint8Array, i * S * S * 4); }), run({ t: "noise", s: 256 })]);
      await Promise.all(Array.from({ length: jobs }, async (_, k) => { const r = await run({ t: "rows", pads, from: k * rows, to: Math.min(N, (k + 1) * rows) }); h.set(r.h as Float32Array, k * rows * N); }));
      const c = await run({ t: "cells", h }), t = await tex; return { geo: new Geo(new Terrain(h), c.ground as Float32Array, c.spill as Float32Array), size: S, albedo, detail, noise: (t[LAYERS.length] as Out).n as Uint8Array };
    };
    try { return await all(); } catch (e) { if (!pool.length) throw e; for (const w of pool) w.terminate(); pool = []; finished = 0; return await all(); }
  } finally { for (const w of pool) w.terminate(); }
}
