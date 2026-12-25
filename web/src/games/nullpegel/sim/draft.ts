// Choosing the map in Premier: one, two, one, then the lot among these four. The team whose map was not drawn picks the side.
import type { MapId } from "./map";
import { RANKED } from "./map";
import type { Side } from "./game";

export interface Draft { /** team that chooses first and last */ lead: 0 | 1; picks: { map: MapId; team: 0 | 1 }[]; drawn: number; /** side of the team that may choose, null = not yet */ side: Side | null }
export const newDraft = (r: () => number): Draft => ({ lead: r() < 0.5 ? 0 : 1, picks: [], drawn: -1, side: null });
/** Team that has to do something now, -1 = all done. */
export function turn(d: Draft): 0 | 1 | -1 {
  const other = (1 - d.lead) as 0 | 1; if (d.picks.length < 4) return d.picks.length === 0 || d.picks.length === 3 ? d.lead : other;
  return d.side === null ? chooser(d) : -1;
}
export const drawnMap = (d: Draft): MapId | null => d.picks[d.drawn]?.map ?? null;
export const chooser = (d: Draft): 0 | 1 => (1 - (d.picks[d.drawn]?.team ?? 0)) as 0 | 1;
/** A new state, or null when this team may not do that now. The fourth map draws the lot at once. */
export function pickMap(d: Draft, team: number, map: MapId, r: () => number): Draft | null {
  if (d.picks.length >= 4 || turn(d) !== team || !RANKED.includes(map) || d.picks.some((p) => p.map === map)) return null;
  const picks = [...d.picks, { map, team: team as 0 | 1 }]; return { ...d, picks, drawn: picks.length === 4 ? Math.min(3, Math.floor(r() * 4)) : -1 };
}
export const pickSide = (d: Draft, team: number, side: number): Draft | null => (d.drawn < 0 || d.side !== null || chooser(d) !== team || (side !== 0 && side !== 1) ? null : { ...d, side });
/** Side on which a team starts, once everything is chosen. */
export const sideOf = (d: Draft, team: 0 | 1): Side => (chooser(d) === team ? d.side ?? 0 : ((1 - (d.side ?? 0)) as Side));
/** What bots (or the clock) do: any map that is left, any side. */
export function autoStep(d: Draft, r: () => number): Draft {
  const t = turn(d); if (t < 0) return d; if (d.picks.length >= 4) return pickSide(d, t, r() < 0.5 ? 0 : 1)!;
  const left = RANKED.filter((m) => !d.picks.some((p) => p.map === m)); return pickMap(d, t, left[Math.min(left.length - 1, Math.floor(r() * left.length))], r)!;
}
/** State from another device. */
export function cleanDraft(x: unknown): Draft | null {
  const d = x as Draft; if (!d || typeof d !== "object" || (d.lead !== 0 && d.lead !== 1) || !Array.isArray(d.picks) || d.picks.length > 4) return null;
  if (!d.picks.every((p) => p && RANKED.includes(p.map) && (p.team === 0 || p.team === 1)) || new Set(d.picks.map((p) => p.map)).size !== d.picks.length) return null;
  const full = d.picks.length === 4; if (full ? !Number.isInteger(d.drawn) || d.drawn < 0 || d.drawn > 3 : d.drawn !== -1) return null;
  return { lead: d.lead, picks: d.picks.map((p) => ({ map: p.map, team: p.team })), drawn: d.drawn, side: full && (d.side === 0 || d.side === 1) ? d.side : null };
}
