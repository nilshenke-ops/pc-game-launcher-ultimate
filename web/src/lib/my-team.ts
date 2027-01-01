// "Mein Verein": the favourite football club of this device – last match, next match, running score. Straight from OpenLigaDB, no account, no key.
import { useEffect, useState } from "react";
import { readJson, writeJson } from "./rpc";

const KEY = "pgl.team", EVENT = "pgl-team";
export interface MyTeam { id: number; name: string }
export const myTeam = (): MyTeam | null => { const v = readJson<MyTeam>(KEY); return v && Number.isInteger(v.id) && typeof v.name === "string" ? v : null; };
export const setMyTeam = (v: MyTeam | null) => { writeJson(KEY, v); window.dispatchEvent(new Event(EVENT)); };
export function useMyTeam(): MyTeam | null { const [v, set] = useState(myTeam); useEffect(() => { const on = () => set(myTeam()); window.addEventListener(EVENT, on); return () => window.removeEventListener(EVENT, on); }, []); return v; }

interface M { matchDateTimeUTC?: string; leagueName?: string; group?: { groupName?: string }; team1: { teamId: number; teamName: string }; team2: { teamId: number; teamName: string }; matchIsFinished?: boolean; matchResults?: { resultTypeID: number; pointsTeam1: number; pointsTeam2: number }[]; goals?: { scoreTeam1?: number; scoreTeam2?: number }[] }
export interface Match { at: number; home: string; away: string; cup: string; score?: string; /** from the own side: won, lost, null = draw */ won?: boolean | null }
export interface TeamCard { live: Match | null; last: Match | null; next: Match | null; more: Match[] }

export function cardOf(id: number, list: M[], now: Date): TeamCard {
  const at = (m: M) => Date.parse(m.matchDateTimeUTC!), all = list.filter((m) => m.matchDateTimeUTC).sort((a, b) => at(a) - at(b)), n = now.getTime();
  const conv = (m: M): Match => {
    const r = m.matchResults?.find((x) => x.resultTypeID === 2) ?? m.matchResults?.at(-1), g = m.goals?.filter((x) => typeof x.scoreTeam1 === "number").at(-1), s = m.matchIsFinished ? (r ? [r.pointsTeam1, r.pointsTeam2] : null) : at(m) <= n ? [g?.scoreTeam1 ?? 0, g?.scoreTeam2 ?? 0] : null, home = m.team1.teamId === id;
    return { at: at(m), home: m.team1.teamName, away: m.team2.teamName, cup: [m.leagueName?.replace(/\s*\d{4}\/\d{2,4}.*$/, "").replace(/^1\. Fußball-/, ""), m.group?.groupName].filter(Boolean).join(", "), ...(s ? { score: `${s[0]}:${s[1]}`, won: s[0] === s[1] ? null : (s[0] > s[1]) === home } : {}) };
  };
  const live = all.find((m) => !m.matchIsFinished && at(m) <= n && n - at(m) < 170 * 60_000), last = all.filter((m) => m.matchIsFinished).at(-1), next = all.filter((m) => !m.matchIsFinished && at(m) > n);
  return { live: live ? conv(live) : null, last: last ? conv(last) : null, next: next[0] ? conv(next[0]) : null, more: next.slice(1, 5).map(conv) };
}
export async function loadTeam(id: number, signal?: AbortSignal): Promise<TeamCard> {
  const r = await fetch(`https://api.openligadb.de/getmatchesbyteamid/${id}/6/10`, { signal, credentials: "omit", referrerPolicy: "no-referrer" }); if (!r.ok) throw new Error(String(r.status));
  return cardOf(id, await r.json() as M[], new Date());
}
/** The card of a club; renewed every minute while it plays, else every ten. */
export function useTeamCard(id: number | undefined): { card: TeamCard | null; failed: boolean } {
  const [card, setCard] = useState<TeamCard | null>(null), [failed, setFailed] = useState(false);
  useEffect(() => {
    setCard(null); setFailed(false); if (!id) return; const ac = new AbortController(); let timer: number | undefined;
    const go = () => { if (document.visibilityState !== "visible") { timer = window.setTimeout(go, 60_000); return; } loadTeam(id, ac.signal).then((c) => { setCard(c); setFailed(false); timer = window.setTimeout(go, c.live ? 60_000 : 600_000); }, () => { if (!ac.signal.aborted) { setFailed(true); timer = window.setTimeout(go, 120_000); } }); };
    go(); return () => { ac.abort(); window.clearTimeout(timer); };
  }, [id]);
  return { card, failed };
}
