// Shelf for recordings: IndexedDB of this browser. The newest stay, kept ones stay longer; nothing leaves the device by itself.
import { readHead } from "../sim/replay";
import type { Head } from "../sim/replay";

const DB = "nullpegel.replays", STORE = "files", MOST = 15;
export interface Tape { id: string; head: Head; size: number; keep: boolean }
interface Row { id: string; keep: boolean; data: ArrayBuffer; at: number }
const base = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => { r.result.createObjectStore(STORE, { keyPath: "id" }); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> { const db = await base(); try { return await new Promise<T>((ok, no) => { const t = db.transaction(STORE, mode), r = f(t.objectStore(STORE)); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } }
const rows = () => run<Row[]>("readonly", (s) => s.getAll() as IDBRequest<Row[]>);
export async function tapes(): Promise<Tape[]> {
  try { return (await rows()).sort((a, b) => b.at - a.at).flatMap((r) => { const h = readHead(new Uint8Array(r.data)); return h ? [{ id: r.id, head: h.head, size: r.data.byteLength, keep: r.keep }] : []; }); } catch { return []; }
}
/** Puts a recording on the shelf; the oldest ones that are not kept make room. */
export async function shelve(data: Uint8Array): Promise<string | null> {
  if (!readHead(data)) return null; const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, row: Row = { id, keep: false, at: Date.now(), data: data.slice().buffer as ArrayBuffer };
  const clean = async (n: number) => { const old = (await rows()).filter((r) => !r.keep).sort((a, b) => b.at - a.at).slice(n); for (const r of old) await run("readwrite", (s) => s.delete(r.id)); };
  try { await run("readwrite", (s) => s.put(row)); await clean(MOST); return id; } catch { try { await clean(3); await run("readwrite", (s) => s.put(row)); return id; } catch { return null; } } // no room left
}
export async function fetchTape(id: string): Promise<Uint8Array | null> { try { const r = await run<Row | undefined>("readonly", (s) => s.get(id) as IDBRequest<Row | undefined>); return r ? new Uint8Array(r.data) : null; } catch { return null; } }
export async function dropTape(id: string) { try { await run("readwrite", (s) => s.delete(id)); } catch { /* gone */ } }
export async function keepTape(id: string, keep: boolean) { try { const r = await run<Row | undefined>("readonly", (s) => s.get(id) as IDBRequest<Row | undefined>); if (r) await run("readwrite", (s) => s.put({ ...r, keep })); } catch { /* gone */ } }
