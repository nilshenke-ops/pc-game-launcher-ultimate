// The online side of Wandsprung and Gravity Run (3.213): lobby, common start, falls, points, next round, result.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { t } from "../../lib/i18n";
import { useRoom } from "../../lib/play-online";
import { laterRound, raceNext, racePoints, raceWinner } from "../../lib/race";
import { OnlinePanel, portalRoot } from "./shared";
import { sfx } from "./fx";

export interface RaceGo { a: "go"; m: number; r: number; seed: number; cfg: string; seats: number[]; names: string[]; pts: number[]; /** who won the round before */ won?: string; /** this round is already running – watch until the next one */ late?: boolean }
type Msg = RaceGo | { a: "x"; m: number; r: number; at: number } | { a: "p"; m: number; r: number; t: number; o: number | null; p: unknown } | { a: "end"; m: number; r: number; pts: number[]; w: number | null };
export type RaceState = "idle" | "count" | "play" | "over";
const GONE = 6000;
export interface RaceLive { state: RaceState; m: number; r: number; seats: number[]; names: string[]; me: number; base: number[]; out: (number | null)[]; winner: number | null }

export function useRace(game: string, goal: number, on: {
  /** a new round is announced; `first`: the match begins (3-2-1), otherwise a short break */ prepare: (g: RaceGo, first: boolean) => void;
  start: (g: RaceGo) => void; over: (winner: number | null, pts: number[]) => void;
  /** newest state of another runner, taken at course time `at` */ hear: (i: number, p: unknown, at: number) => void; closed: () => void;
}) {
  const cb = useRef(on); cb.current = on;
  const L = useRef<RaceLive>({ state: "idle", m: 0, r: 0, seats: [], names: [], me: -1, base: [], out: [], winner: null });
  const [count, setCount] = useState(0), [, redraw] = useState(0);
  const last = useRef<Msg | null>(null), heard = useRef<number[]>([]), when = useRef<number[]>([]), seen = useRef(new Map<number, number>()), settled = useRef(0), resent = useRef(0), sent = useRef(0), timers = useRef<number[]>([]), openAt = useRef(0);
  const { room, join, leave, send, fast } = useRoom<Msg>(game, (d, from) => {
    const l = L.current;
    if (d.a === "go") { if (laterRound(d.m, d.r, l.m, l.r)) take(d); return; }
    if (d.a === "end") { if (d.m === l.m && l.state !== "over") finish(d.w, d.pts); return; }
    const i = l.seats.indexOf(from), now = Date.now();
    if (d.m !== l.m || d.r !== l.r || l.state === "over") {
      // somebody missed the newest message (line was gone for a moment): tell them again
      if (l.m && !laterRound(d.m, d.r, l.m, l.r) && last.current && host() && now - resent.current > 1000 && now - sent.current > 1000) { resent.current = now; send(last.current.a === "go" ? { ...last.current, late: true } : last.current); }
      return;
    }
    if (i < 0) return;
    when.current[i] = now;
    if (d.a === "x") { l.out[i] ??= d.at; return; }
    heard.current[i] = d.t; if (d.o !== null) l.out[i] ??= d.o;
    cb.current.hear(i, d.p, d.t);
  });
  const roomRef = useRef(room); roomRef.current = room;
  const here = () => roomRef.current.peers.map((p) => p.seat);
  /** The lowest seat that is there keeps the books – when it leaves, the next one takes over with the same numbers. */
  const host = () => { const h = here(), l = L.current.seats.filter((s) => h.includes(s)); return roomRef.current.status === "open" && l.length > 0 && Math.min(...l) === roomRef.current.seat; };
  const clear = () => { for (const x of timers.current) window.clearTimeout(x); timers.current = []; };
  useEffect(() => clear, []);

  function take(g: RaceGo) {
    clear(); last.current = g; sent.current = Date.now(); settled.current = 0;
    const me = g.seats.indexOf(roomRef.current.seat), first = g.r === 1;
    L.current = { state: "count", m: g.m, r: g.r, seats: g.seats, names: g.names, me, base: g.pts, out: g.seats.map(() => null), winner: null };
    if (g.late && me >= 0) L.current.out[me] = 0;
    heard.current = g.seats.map(() => 0); when.current = g.seats.map(() => Date.now() + (first ? 2700 : 1500));
    cb.current.prepare(g, first); redraw((n) => n + 1);
    const go = () => { setCount(0); L.current.state = "play"; when.current = g.seats.map(() => Date.now()); cb.current.start(g); };
    if (!first) { setCount(0); timers.current.push(window.setTimeout(go, 1500)); return; }
    setCount(3); sfx("tap");
    timers.current.push(window.setTimeout(() => { setCount(2); sfx("tap"); }, 900), window.setTimeout(() => { setCount(1); sfx("tap"); }, 1800), window.setTimeout(() => { sfx("right"); go(); }, 2700));
  }
  function finish(w: number | null, pts: number[]) { clear(); setCount(0); const l = L.current; l.state = "over"; l.winner = w; l.base = pts; l.out = l.seats.map(() => null); cb.current.over(w, pts); redraw((n) => n + 1); }
  const seed = () => Math.floor(Math.random() * 2 ** 31);
  const nameOf = (s: number) => roomRef.current.peers.find((p) => p.seat === s)?.name ?? t("Gast");
  const ready = room.status === "open" && room.peers.length >= 2;
  /** Start a match or a rematch – anyone may. */
  const go = (cfg: string) => { if (!ready || L.current.state === "count" || L.current.state === "play") return; const seats = here().slice(0, 4); const g: RaceGo = { a: "go", m: Date.now(), r: 1, seed: seed(), cfg, seats, names: seats.map(nameOf), pts: seats.map(() => 0) }; send(g); take(g); };
  /** The own runner fell at this course time. */
  const fall = (at: number) => { const l = L.current; if (l.me < 0 || l.out[l.me] !== null) return; l.out[l.me] = at; send({ a: "x", m: l.m, r: l.r, at }); };
  const share = (time: number, p: unknown) => { const l = L.current; if (l.state !== "play" || l.me < 0) return; fast({ a: "p", m: l.m, r: l.r, t: Math.round(time * 1000) / 1000, o: l.out[l.me], p }); };

  const tick = useRef(() => {}); tick.current = () => {
    const l = L.current, now = Date.now(), h = here(); for (const s of h) seen.current.set(s, now);
    if (roomRef.current.status !== "open") { openAt.current = 0; return; }
    openAt.current ||= now;
    if (l.state !== "play" || now - openAt.current < 1500 || !host()) return;
    const absent = l.seats.map((s) => now - (seen.current.get(s) ?? 0) > GONE), silent = l.seats.map((_, i) => i !== l.me && now - (when.current[i] ?? now) > GONE);
    const left = l.seats.filter((_, i) => !absent[i]);
    const stand = l.seats.filter((_, i) => l.out[i] === null && !absent[i] && !silent[i]);
    if (stand.length > 1) { settled.current = 0; return; }
    if (!settled.current) { settled.current = now; return; } // a fall that happened earlier may still be on its way
    if (now - settled.current < 350) return;
    const out = l.out.map((o, i) => o ?? (absent[i] || silent[i] ? heard.current[i] : null)), pts = racePoints(l.base, out);
    const w = left.length < 2 ? l.seats.indexOf(left[0]) : raceWinner(pts, goal);
    if (w !== null) { const e: Msg = { a: "end", m: l.m, r: l.r, pts, w: w < 0 ? null : w }; last.current = e; sent.current = now; send(e); finish(e.w, pts); return; }
    const gain = pts.map((v, i) => v - (l.base[i] ?? 0)), top = Math.max(...gain), firsts = gain.flatMap((v, i) => (v === top && top > 0 ? [i] : []));
    const nx = raceNext(l.seats, pts, h), g: RaceGo = { a: "go", m: l.m, r: l.r + 1, seed: seed(), cfg: (lastGo.current?.cfg ?? ""), seats: nx.seats, names: nx.seats.map((s) => l.names[l.seats.indexOf(s)] ?? nameOf(s)), pts: nx.pts, ...(firsts.length === 1 ? { won: l.names[firsts[0]] } : {}) };
    send(g); take(g);
  };
  const lastGo = useRef<RaceGo | null>(null); if (last.current?.a === "go") lastGo.current = last.current;
  const active = room.status !== "off";
  useEffect(() => { if (!active) return; const id = window.setInterval(() => tick.current(), 100); return () => window.clearInterval(id); }, [active]);
  useEffect(() => { if ((room.status === "off" || room.status === "closed") && L.current.state !== "idle") { clear(); setCount(0); L.current = { ...L.current, state: "idle", m: 0, r: 0 }; cb.current.closed(); } }, [room.status]);
  return { room, join, leave, ready, go, fall, share, live: L, count, points: () => racePoints(L.current.base, L.current.out) };
}
export type Race = ReturnType<typeof useRace>;

export function RaceLobby({ race, path }: { race: Race; path: string }) {
  return (
    <div className="di-online">
      <OnlinePanel path={path} room={race.room} join={race.join} leave={race.leave}>
        {race.ready && <p className="tiny muted" style={{ margin: 0 }}>{t("Alle da? Jeder von euch kann mit „Spielen“ starten – die Schwierigkeit gilt dann für alle. Bis zu vier laufen mit.")}</p>}
      </OnlinePanel>
    </div>
  );
}
export function RaceCount({ n }: { n: number }) {
  return n > 0 ? createPortal(<div className="sd-count" role="status"><b key={n}>{n}</b><span>{t("Gleich geht es los")}</span></div>, portalRoot()) : null;
}
