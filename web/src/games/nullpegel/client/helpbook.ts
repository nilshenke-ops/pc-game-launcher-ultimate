// Own throwing spots, kept in this browser.
import { helpCode, readHelps, type Help } from "../sim/helps";
import type { MapId } from "../sim/map";
const KEY = "nullpegel.helps.v1", MAX = 60;
let list: Help[] | null = null, n = 0;
const named = (l: Help[]) => l.map((h) => ({ ...h, id: `own-${++n}` }));
export function ownHelps(map?: MapId): Help[] { if (!list) { try { list = named(readHelps(localStorage.getItem(KEY) ?? "") ?? []); } catch { list = []; } } return map ? list.filter((h) => h.map === map) : list; }
function save(l: Help[]) { list = l.slice(-MAX); try { localStorage.setItem(KEY, helpCode(list)); } catch { /* storage full or blocked */ } }
export function addHelp(h: Help) { save([...ownHelps(), ...named([{ ...h, own: true }])]); }
export function dropHelp(id: string) { save(ownHelps().filter((h) => h.id !== id)); }
/** Takes in spots from somebody else; how many were new. */
export function takeHelps(code: string): number | null { const got = readHelps(code); if (!got) return null; const near = (a: Help, b: Help) => a.map === b.map && a.kind === b.kind && Math.hypot(a.x - b.x, a.z - b.z) < 0.05 && Math.abs(a.yaw - b.yaw) < 0.002 && Math.abs(a.pitch - b.pitch) < 0.002; const fresh = got.filter((h) => !ownHelps().some((o) => near(o, h))); save([...ownHelps(), ...named(fresh)]); return fresh.length; }
export { helpCode };
