// Online duel (3.169, rebuilt 3.213): the games everybody plays on their own field get a real online mode for 2 to 8 people –
// a room that opens by itself from an invitation, a common 3-2-1 start with the same task for all, live scores, a result and a rematch.
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import { Flag, Globe2, Play, RotateCcw, Trophy, X } from "lucide-react";
import { t } from "../../lib/i18n";
import { useRoom } from "../../lib/play-online";
import { duelDone, duelRank, fmtMs, newer, type DuelRow, type DuelState } from "../../lib/duel";
import { Button } from "../../components/ui";
import { OnlinePanel, portalRoot } from "./shared";
import { confetti, sfx } from "./fx";

type Cfg = string | number | boolean | null | Record<string, string | number | boolean>;
type Msg = ({ a: "s" } & DuelState) | { a: "go"; m: number; seed: number; cfg: Cfg };
export type DuelOut = MutableRefObject<DuelRow[]>;
interface Props {
  game: string; path: string; score: number; over: boolean;
  /** Fewer is better (moves, seconds). */ lower?: boolean;
  /** Same score: the faster one wins (always so with `lower`). */ time?: boolean;
  /** The run ended without a result (hit a mine, puzzle given up). */ fail?: boolean;
  /** The match ends after this many seconds. */ limit?: number;
  /** One line: what decides the match. */ rule?: string;
  /** Settings of the one who starts – they count for everybody. */ cfg?: Cfg;
  /** Start a new run now, with this seed and these settings. */ onStart: (seed: number, cfg: Cfg) => void;
  /** A match is running: the game locks its restart and settings. */ onActive?: (on: boolean) => void;
  /** Extra data for the others (own board, own bird) and how often per second. */ view?: () => unknown; hz?: number;
  /** Is filled with the others' newest state, for drawing. */ out?: DuelOut;
}

export function ScoreDuel({ game, path, score, over, lower = false, time = lower, fail = false, limit = 0, rule, cfg = null, onStart, onActive, view, hz = 5, out }: Props) {
  const [params] = useSearchParams();
  const [open, setOpen] = useState(() => !!params.get("room")), [count, setCount] = useState(0), [match, setMatch] = useState(0), [, redraw] = useState(0), [shown, setShown] = useState(true);
  const mRef = useRef(0), t0 = useRef(0), players = useRef<{ seat: number; name: string }[]>([]), got = useRef(new Map<number, DuelState>()), left = useRef(new Map<number, number>()), fin = useRef<DuelState | null>(null), fresh = useRef(false), busy = useRef(0), told = useRef(0);
  const { room, join, leave, send, fast } = useRoom<Msg>(game, (d, from) => {
    if (d.a === "go") { if (newer(d.m, mRef.current)) begin(d.m, d.seed, d.cfg); return; }
    if (d.a !== "s") return;
    if (d.m === mRef.current) { const old = got.current.get(from); if (!old?.o || d.o) got.current.set(from, d); if (!players.current.some((p) => p.seat === from)) players.current.push({ seat: from, name: room.peers.find((p) => p.seat === from)?.name ?? t("Gegner") }); }
    else if (d.m && !d.o) busy.current = Date.now(); // the others are in the middle of a match
  });
  useEffect(() => { if (params.get("room")) setOpen(true); }, [params]);
  const ready = room.status === "open" && room.peers.length >= 2, now = Date.now();

  function begin(m: number, seed: number, c: Cfg) {
    mRef.current = m; got.current.clear(); left.current.clear(); fin.current = null; fresh.current = false; told.current = 0;
    players.current = room.peers.map((p) => ({ seat: p.seat, name: p.name }));
    setOpen(false); setShown(true); setMatch(m); setCount(3); sfx("tap"); onActive?.(true);
    (document.activeElement as HTMLElement | null)?.blur?.();
    for (const [i, n] of [2, 1, 0].entries()) window.setTimeout(() => {
      if (mRef.current !== m) return;
      setCount(n); sfx(n ? "tap" : "right");
      if (!n) { t0.current = Date.now(); startRef.current(seed, c); }
    }, 900 * (i + 1));
  }
  const startRef = useRef(onStart); startRef.current = onStart;
  const go = () => { if (!ready) return; const m = Date.now(), seed = Math.floor(Math.random() * 2 ** 31); send({ a: "go", m, seed, cfg }); begin(m, seed, cfg); };

  // own result: the first end after the common start counts, whatever happens on the field afterwards
  const running = !!match && !count && t0.current > 0, ms = running ? now - t0.current : 0;
  if (running && !over) fresh.current = true;
  const end = (f: boolean) => { if (fin.current || !running) return; fin.current = { m: match, s: live.current.score, o: true, f, ms: Date.now() - t0.current }; onActive?.(false); send({ a: "s", ...fin.current, v: view?.() }); redraw((n) => n + 1); };
  const live = useRef({ score, fail }); live.current = { score, fail };
  useEffect(() => { if (running && fresh.current && over) end(live.current.fail); }); // eslint-disable-line react-hooks/exhaustive-deps

  const tick = useRef(() => {}); tick.current = () => {
    if (running && limit && Date.now() - t0.current >= limit * 1000) end(false);
    if (room.status === "open" && match) fast({ a: "s", ...(fin.current ?? { m: match, s: score, o: false, f: false, ms }), v: view?.() });
    for (const p of players.current) if (p.seat !== room.seat) { if (room.peers.some((q) => q.seat === p.seat)) left.current.delete(p.seat); else if (!left.current.has(p.seat)) left.current.set(p.seat, Date.now()); }
    if (out) out.current = rows.filter((r) => r.seat !== room.seat).map((r) => ({ ...r, v: got.current.get(r.seat)?.v }));
  };
  const on = room.status !== "off" && !!match;
  useEffect(() => {
    if (!on) return;
    const a = window.setInterval(() => tick.current(), 1000 / hz), b = window.setInterval(() => redraw((n) => n + 1), 250);
    return () => { window.clearInterval(a); window.clearInterval(b); };
  }, [on, hz]);
  useEffect(() => { if (room.status === "off" && match) { setMatch(0); mRef.current = 0; setCount(0); t0.current = 0; if (out) out.current = []; onActive?.(false); } }, [room.status, match]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows: DuelRow[] = !match ? [] : players.current.map((p) => {
    if (p.seat === room.seat) { const f = fin.current; return { ...p, s: f?.s ?? (running ? score : 0), over: !!f, fail: !!f?.f, ms: f?.ms ?? ms, gone: false }; }
    const g = got.current.get(p.seat), l = left.current.get(p.seat);
    return { ...p, s: g?.s ?? 0, over: !!g?.o, fail: !!g?.f, ms: g?.ms ?? 0, gone: !!l && now - l > 8000 };
  });
  const list = duelRank(rows, lower, time), done = running && !!fin.current && duelDone(rows), me = list.find((r) => r.seat === room.seat);
  const alone = done && list.filter((r) => r.place === 1).length === 1, won = done && me?.place === 1 && alone && !me.fail;
  useEffect(() => { if (!done || told.current === match) return; told.current = match; if (won) { sfx("win"); confetti(); } else if (me && me.place > 1) sfx("lose"); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  const occupied = now - busy.current < 3000, winner = list[0];
  const text = (r: DuelRow) => (r.fail ? "✕" : r.gone && !r.over ? "–" : r.s) as string | number;

  return createPortal(
    <>
      {!count && !(match && !done) && <button type="button" className="sd-btn" onClick={() => setOpen(true)}><Globe2 size={16} />{ready ? t("Online · {n} Spieler", { n: room.peers.length }) : t("Online spielen")}</button>}
      {open && (
        <div className="sd-modal" role="dialog" aria-label={t("Online spielen")} onClick={() => setOpen(false)}>
          <div className="sd-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="sd-x" onClick={() => setOpen(false)} aria-label={t("Schließen")}><X size={18} /></button>
            <h3>{t("Online spielen")}</h3>
            <p className="muted tiny">{t("2 bis 8 Spieler, alle starten gleichzeitig mit derselben Aufgabe.")} {rule ?? (lower ? t("Wer am wenigsten braucht, gewinnt.") : t("Wer die meisten Punkte holt, gewinnt."))}{limit ? ` ${t("Dauer: {n} Minuten.", { n: limit / 60 })}` : ""}</p>
            <OnlinePanel path={path} room={room} join={join} leave={leave}>
              {ready && <Button variant="primary" icon={<Play size={17} />} disabled={occupied} onClick={go}>{occupied ? t("Runde läuft noch …") : t("Jetzt starten")}</Button>}
            </OnlinePanel>
          </div>
        </div>
      )}
      {count > 0 && <div className="sd-count" role="status"><b key={count}>{count}</b><span>{t("Gleich geht es los")}</span></div>}
      {running && !done && (
        <div className="sd-live" role="status">
          {limit > 0 && !fin.current && <em>{fmtMs(Math.max(0, limit * 1000 - ms))}</em>}
          {list.map((r) => <span key={r.seat} className={r.seat === room.seat ? "me" : ""}>{r.seat === room.seat ? t("Du") : r.name}<b>{text(r)}{r.over && !r.fail ? " ✓" : ""}</b></span>)}
          {fin.current ? <small>{t("Fertig – warte auf die anderen …")}</small> : <button type="button" onClick={() => end(lower)}><Flag size={12} />{lower ? t("Aufgeben") : t("Beenden")}</button>}
        </div>
      )}
      {done && shown && !open && (
        <div className="sd-modal" role="dialog" aria-label={t("Ergebnis")}>
          <div className="sd-card sd-res">
            <Trophy size={34} className={won ? "win" : ""} />
            <h3>{won ? t("Du gewinnst!") : !alone || winner.fail ? t("Unentschieden") : t("{n} gewinnt!", { n: winner.name })}</h3>
            <ol>{list.map((r) => <li key={r.seat} className={r.seat === room.seat ? "me" : ""}><i>{r.place}.</i><span>{r.name}{r.seat === room.seat ? ` (${t("du")})` : ""}{r.gone && !r.over ? ` · ${t("hat verlassen")}` : ""}</span><b>{text(r)}</b>{time && !r.fail && r.over && <small>{fmtMs(r.ms)}</small>}</li>)}</ol>
            <div className="mg-online-row">
              <Button variant="primary" icon={<RotateCcw size={16} />} disabled={!ready || occupied} onClick={go}>{ready ? t("Revanche") : t("Warte auf Mitspieler …")}</Button>
              <Button onClick={() => setShown(false)}>{t("Schließen")}</Button>
            </div>
          </div>
        </div>
      )}
    </>,
    portalRoot(),
  );
}
