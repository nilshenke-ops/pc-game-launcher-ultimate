// Schach (3.83): against the computer (it thinks in a Web Worker), two players on one device or online.
// Tap a piece, then a highlighted square. Pieces are rendered with Blender (scripts/blender/build_chess.py).
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Bot, ExternalLink, Flag, FlipVertical2, Globe2, RotateCcw, Undo2, Users } from "lucide-react";
import { createPortal } from "react-dom";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { chAi, chCaptured, chFen, chInCheck, chMoves, chNew, chPlay, chResign, chValid, sqName, type ChMove, type Chess as ChessState, type Promo, type Side } from "../../lib/minigames3";
import type { Lvl } from "../../lib/minigames2";
import { useRoom } from "../../lib/play-online";
import { buzz, OnlinePanel, Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";

type Opp = "local" | "cpu" | "online";
type Msg = { a: "state"; s: ChessState };
const BASE = location.href.split("#")[0];
const pieceUrl = (p: string) => new URL(`minigames/chess/${p === p.toUpperCase() ? "w" : "b"}${p.toLowerCase()}.svg`, BASE).href;
const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const NAMES: Record<string, string> = { p: "Bauer", n: "Springer", b: "Läufer", r: "Turm", q: "Dame (Figur)", k: "König" };
const WHY: Record<string, string> = { mate: "Schachmatt", stalemate: "Patt", repetition: "Dreimal dieselbe Stellung", fifty: "50 Züge ohne Schlagen oder Bauernzug", material: "Zu wenig Material zum Mattsetzen", resign: "Aufgegeben" };
const sideOf = (p: string): Side | null => (p === "." ? null : p === p.toUpperCase() ? "w" : "b");
const pieces = (s: ChessState) => s.b.filter((p) => p !== ".").length;

export default function Chess() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.ch.opp", "cpu");
  const [level, setLevel] = useStored<Lvl>("pgl.mg.ch.level", "normal");
  const [color, setColor] = useStored<Side>("pgl.mg.ch.color", "w");
  const [turned, setTurned] = useState(false);
  const [s, setS] = useState<ChessState>(() => chNew());
  const [sel, setSel] = useState<number | null>(null);
  const [promo, setPromo] = useState<ChMove[] | null>(null);
  const [sure, setSure] = useState(false);
  const [score, setScore] = useState({ w: 0, b: 0, d: 0 });
  const cur = useRef(s); cur.current = s;
  const hist = useRef<ChessState[]>([s]);
  const prevCount = useRef(pieces(s));

  useEffect(() => {
    if (!s.last) { prevCount.current = pieces(s); return; }
    const took = pieces(s) < prevCount.current; prevCount.current = pieces(s);
    if (s.over) return;
    if (chInCheck(s)) { sfx("hit"); buzz([20, 40, 20]); } else { sfx(took ? "eat" : "place"); buzz(10); }
  }, [s]);

  const commit = (n: ChessState, push = true) => {
    if (!cur.current.over && n.over) setScore((sc) => ({ ...sc, [n.over!.winner === "draw" ? "d" : n.over!.winner]: sc[n.over!.winner === "draw" ? "d" : n.over!.winner] + 1 }));
    if (push) hist.current.push(n);
    cur.current = n; setS(n); setSel(null); setPromo(null); setSure(false);
  };
  const { room, join, leave, send } = useRoom<Msg>("chess", (d) => { if (d?.a === "state" && chValid(d.s)) commit(d.s); }, (_p, seat) => { if (seat === 0) share(cur.current); });
  const online = opp === "online" && room.status === "open";
  // Only the positions since the last capture or pawn move matter for repetition – keeps the messages small.
  function share(n: ChessState) { send({ a: "state", s: { ...n, keys: n.keys.slice(-(n.half + 1)) } }); }
  const me: Side | null = opp === "online" ? (room.seat === 0 ? "w" : room.seat === 1 ? "b" : null) : opp === "cpu" ? color : null;
  const myTurn = !s.over && (opp === "local" || (s.turn === me && (opp === "cpu" || (online && room.peers.length >= 2))));
  const legal = useMemo(() => (myTurn ? chMoves(s) : []), [s, myTurn]);
  const flip = opp === "local" ? turned : me === "b";
  const targets = sel === null ? [] : legal.filter((m) => m.from === sel);

  const play = (m: ChMove) => { const n = chPlay(s, m); commit(n); if (online) share(n); };
  // Drag & drop like on lichess: press a piece, pull it onto a square, let go. A dropped move is not animated again.
  const [drag, setDrag] = useState<{ from: number; x: number; y: number; size: number; on: boolean } | null>(null);
  const dropped = useRef<number>(-1);
  const picked = useRef(-1); // selected on pointer down – the click that follows must not unselect it again
  const dragEnd = useRef(0);
  const squareAt = (x: number, y: number) => {
    const el = document.elementsFromPoint(x, y).find((e) => (e as HTMLElement).dataset?.sq !== undefined) as HTMLElement | undefined;
    return el ? Number(el.dataset.sq) : -1;
  };
  const startDrag = (e: React.PointerEvent<HTMLButtonElement>, i: number) => {
    if (promo || e.button > 0 || !legal.some((m) => m.from === i)) return;
    const size = e.currentTarget.getBoundingClientRect().width, x0 = e.clientX, y0 = e.clientY;
    picked.current = -1;
    if (sel !== i) { setSel(i); sfx("tap"); picked.current = i; }
    let on = false;
    const move = (ev: PointerEvent) => {
      if (!on && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      on = true; setDrag({ from: i, x: ev.clientX, y: ev.clientY, size, on });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      setDrag(null);
      if (!on) return; // a plain tap: the click handler takes over
      dragEnd.current = performance.now();
      const to = ev.type === "pointerup" ? squareAt(ev.clientX, ev.clientY) : -1;
      const ms = legal.filter((m) => m.from === i && m.to === to);
      if (ms.length > 1) { setPromo(ms); return; }
      if (ms.length === 1) { dropped.current = s.san.length + 1; play(ms[0]); return; }
      if (to !== i) setSel(null);
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  };
  const tap = (i: number) => {
    if (performance.now() - dragEnd.current < 350) return;
    if (picked.current === i) { picked.current = -1; return; }
    picked.current = -1;
    if (promo) return;
    if (sel !== null) {
      const ms = targets.filter((m) => m.to === i);
      if (ms.length > 1) { setPromo(ms); return; }
      if (ms.length === 1) { play(ms[0]); return; }
    }
    if (sel !== i && legal.some((m) => m.from === i)) { setSel(i); sfx("tap"); } else setSel(null);
  };
  const restart = () => { const n = chNew(); hist.current = [n]; commit(n, false); if (online) share(n); };
  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); setScore({ w: 0, b: 0, d: 0 }); restart(); };
  const pickColor = (c: Side) => { setColor(c); setScore({ w: 0, b: 0, d: 0 }); restart(); };
  const undo = () => {
    const h = hist.current; if (h.length < 2) return;
    let k = h.length - 1;
    do k--; while (k > 0 && opp === "cpu" && h[k].turn !== color);
    h.length = k + 1; commit(h[k], false);
  };
  const resign = () => {
    if (!sure) { setSure(true); window.setTimeout(() => setSure(false), 3500); return; }
    const n = chResign(s, me ?? s.turn); commit(n); if (online) share(n);
  };

  // The computer thinks in a worker; if workers are unavailable it falls back to the main thread.
  const worker = useRef<Worker | null>(null);
  const req = useRef(0);
  useEffect(() => () => worker.current?.terminate(), []);
  useEffect(() => {
    if (opp !== "cpu" || s.over || s.turn === color) return;
    const id = ++req.current, snap = s, start = performance.now();
    let timer = 0;
    const done = (m: ChMove | null) => {
      if (id !== req.current || cur.current !== snap || !m) return;
      timer = window.setTimeout(() => { if (id === req.current && cur.current === snap) commit(chPlay(snap, m)); }, Math.max(0, 450 - (performance.now() - start)));
    };
    const local = () => { timer = window.setTimeout(() => done(chAi(snap, level)), 60); };
    try {
      worker.current ??= new Worker(new URL("../../lib/chess-worker.ts", import.meta.url), { type: "module" });
      const w = worker.current;
      const onMsg = (e: MessageEvent<{ id: number; m: ChMove | null }>) => { if (e.data.id !== id) return; w.removeEventListener("message", onMsg); done(e.data.m); };
      const onErr = () => { w.removeEventListener("error", onErr); worker.current?.terminate(); worker.current = null; local(); };
      w.addEventListener("message", onMsg); w.addEventListener("error", onErr);
      w.postMessage({ id, s: snap, level });
    } catch { local(); }
    return () => { req.current++; window.clearTimeout(timer); };
  }, [s, opp, level, color]); // eslint-disable-line react-hooks/exhaustive-deps

  const nameOf = (side: Side) => opp === "cpu" ? (side === color ? t("Du") : t("Computer"))
    : opp === "online" ? (room.peers.find((p) => p.seat === (side === "w" ? 0 : 1))?.name ?? (side === "w" ? t("Weiß") : t("Schwarz")))
    : side === "w" ? t("Weiß") : t("Schwarz");
  const cap = chCaptured(s);
  const mat = cap.w.reduce((n, p) => n + VAL[p], 0) - cap.b.reduce((n, p) => n + VAL[p.toLowerCase()], 0);
  const check = !s.over ? chInCheck(s) : s.over.why === "mate";
  const kingAt = s.b.indexOf(s.turn === "w" ? "K" : "k");
  const thinking = opp === "cpu" && !s.over && s.turn !== color;
  const status = opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : opp === "online" && room.peers.length < 2 ? t("Warte auf Mitspieler …")
    : thinking ? t("Der Computer denkt …") : opp === "online" && me === null ? t("Du schaust zu")
    : opp === "local" ? t("{m} ist dran").replace("{m}", nameOf(s.turn)) : myTurn ? t("Du bist dran") : t("Gegner ist dran");
  const winner = s.over?.winner;
  const kind = winner === "draw" ? "draw" : me === null ? "win" : winner === me ? "win" : "lose";
  const title = winner === "draw" ? t("Unentschieden!") : opp === "cpu" ? (winner === color ? t("Gewonnen!") : t("Der Computer gewinnt"))
    : opp === "online" && me ? (winner === me ? t("Gewonnen!") : t("Verloren")) : t("{m} gewinnt!").replace("{m}", nameOf(winner as Side));

  const card = (side: Side) => {
    const took = side === "w" ? cap.w : cap.b, adv = side === "w" ? mat : -mat;
    return (
      <div className={`ch-player ${side} ${s.turn === side && !s.over ? "on" : ""}`}>
        <img src={pieceUrl(side === "w" ? "K" : "k")} alt="" draggable={false} />
        <div><span>{nameOf(side)}</span>
          <small className="ch-took" aria-label={t("Geschlagen")}>{took.map((p, k) => <img key={k} src={pieceUrl(p)} alt={t(NAMES[p.toLowerCase()])} draggable={false} />)}{adv > 0 && <em>+{adv}</em>}</small>
        </div>
      </div>
    );
  };
  const rows = Array.from({ length: Math.ceil(s.san.length / 2) }, (_, k) => [s.san[k * 2], s.san[k * 2 + 1]]);
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => { const el = listRef.current; if (el) el.scrollTop = el.scrollHeight; }, [s.san.length]);

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
        {opp === "cpu" && <Seg label={t("Deine Farbe")} value={color} onChange={pickColor} small options={[{ id: "w", label: t("Weiß") }, { id: "b", label: t("Schwarz") }]} />}
      </div>
      <p className="mg-rule">{t("Figur antippen und dann ein markiertes Feld – oder die Figur einfach hinziehen. Alle Regeln gelten: Rochade, en passant, Umwandlung, Patt und Remis durch Wiederholung.")}</p>
      {opp === "online" && <OnlinePanel path="/schach" room={room} join={join} leave={leave} />}
      <div className="mg-play ch-play">
        <div className="mg-side">
          {card(flip ? "w" : "b")}
          {card(flip ? "b" : "w")}
          <ol className="ch-moves" ref={listRef} aria-label={t("Züge")}>
            {rows.length ? rows.map(([a, b], k) => <li key={k}><i>{k + 1}.</i><span>{a}</span><span>{b ?? ""}</span></li>) : <li className="muted">{t("Noch keine Züge")}</li>}
          </ol>
          <div className="ch-actions">
            {opp !== "online" && <Button size="sm" variant="ghost" icon={<Undo2 size={15} />} disabled={hist.current.length < 2 || thinking && hist.current.length < 3} onClick={undo}>{t("Zurück")}</Button>}
            {opp === "local" && <Button size="sm" variant="ghost" icon={<FlipVertical2 size={15} />} onClick={() => setTurned(!turned)}>{t("Drehen")}</Button>}
            {!s.over && (opp !== "online" || (me && room.peers.length >= 2)) && <Button size="sm" variant={sure ? "danger" : "ghost"} icon={<Flag size={15} />} onClick={resign}>{sure ? t("Wirklich?") : t("Aufgeben")}</Button>}
          </div>
          <div className="mg-tally"><span>{t("Siege")}</span><b>{opp === "cpu" ? `${score[color]} : ${score[color === "w" ? "b" : "w"]}` : `${score.w} : ${score.b}`}</b></div>
        </div>
        <div className="mg-board-wrap">
          <div className={`ch-board ${flip ? "flip" : ""}`}>
            {Array.from({ length: 64 }, (_, k) => {
              const i = flip ? 63 - k : k, p = s.b[i], r = i >> 3, c = i & 7;
              const tg = targets.find((m) => m.to === i);
              const last = s.last && (s.last.from === i || s.last.to === i);
              const moved = s.last?.to === i && dropped.current !== s.san.length;
              const style = moved ? { "--dx": ((s.last!.from & 7) - c) * (flip ? -1 : 1), "--dy": ((s.last!.from >> 3) - r) * (flip ? -1 : 1) } as CSSProperties : undefined;
              const canPick = myTurn && legal.some((m) => m.from === i);
              return (
                <button key={i} type="button" className={`ch-sq ${(r + c) % 2 ? "d" : "l"} ${sel === i ? "sel" : ""} ${last ? "last" : ""} ${check && i === kingAt ? "check" : ""} ${tg ? (p !== "." || (s.ep === i && sel !== null && s.b[sel].toLowerCase() === "p") ? "cap" : "dot") : ""} ${canPick ? "pick" : ""}`}
                  data-sq={i} onPointerDown={(e) => startDrag(e, i)} onClick={() => tap(i)} aria-label={`${sqName(i)}${p !== "." ? `: ${t(sideOf(p) === "w" ? "Weiß" : "Schwarz")} ${t(NAMES[p.toLowerCase()])}` : ""}`}>
                  {k % 8 === 0 && <small className="ch-rank">{8 - r}</small>}
                  {k >= 56 && <small className="ch-file">{"abcdefgh"[c]}</small>}
                  {p !== "." && <img key={moved ? `m${s.san.length}` : "p"} className={`ch-piece ${moved ? "moved" : ""} ${drag?.on && drag.from === i ? "ghost" : ""}`} style={style} src={pieceUrl(p)} alt="" draggable={false} />}
                </button>
              );
            })}
            {promo && (
              <div className="ch-promo" role="dialog" aria-label={t("Umwandeln in")}>
                <b>{t("Umwandeln in")}</b>
                <div>{(["q", "r", "b", "n"] as Promo[]).map((q) => { const m = promo.find((x) => x.promo === q); const pc = s.turn === "w" ? q.toUpperCase() : q; return m && <button key={q} type="button" onClick={() => play(m)} aria-label={t(NAMES[q])}><img src={pieceUrl(pc)} alt="" draggable={false} /></button>; })}</div>
                <button type="button" className="ch-promo-x" onClick={() => { setPromo(null); setSel(null); }}>{t("Abbrechen")}</button>
              </div>
            )}
          </div>
          {drag?.on && createPortal(<img className="ch-drag" src={pieceUrl(s.b[drag.from])} alt="" style={{ left: drag.x, top: drag.y, width: drag.size, height: drag.size }} />, document.body)}
          {s.over ? (
            <Result kind={kind} title={title} text={t(WHY[s.over.why])}
              action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={restart}>{t("Neues Spiel")}</Button>} />
          ) : <div className="mg-status">{check && <b className="ch-check">{t("Schach!")}</b>}{status}</div>}
          <div className="ch-links">
            <a className="btn sm" href={`https://lichess.org/analysis/standard/${chFen(s).replace(/ /g, "_")}`} target="_blank" rel="noreferrer noopener"><ExternalLink size={14} />{t("Stellung auf Lichess analysieren")}</a>
            <a className="btn sm" href="https://lichess.org/" target="_blank" rel="noreferrer noopener"><ExternalLink size={14} />{t("Auf Lichess spielen")}</a>
            <a className="btn sm" href="https://www.chess.com/play/online" target="_blank" rel="noreferrer noopener"><ExternalLink size={14} />{t("Auf Chess.com spielen")}</a>
          </div>
          <p className="tiny muted ch-credit">{t("Figuren: Colin M.L. Burnett (BSD-Lizenz) – derselbe Satz wie auf Lichess.")}</p>
        </div>
      </div>
    </div>
  );
}
