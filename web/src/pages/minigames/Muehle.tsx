// Mühle (3.83): against the computer, two players on one device or online. Place nine stones, then move them along
// the lines; with three stones left a player may jump. Every closed mill takes an opposing stone.
import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, Globe2, RotateCcw, Undo2, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { ML_POS, mlAi, mlInMill, mlMoves, mlNew, mlOnBoard, mlPlay, mlValid, type MlMove, type Muehle as MlState } from "../../lib/minigames3";
import type { Lvl } from "../../lib/minigames2";
import { useRoom } from "../../lib/play-online";
import { buzz, OnlinePanel, Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";

type Opp = "local" | "cpu" | "online";
type Msg = { a: "state"; s: MlState };
const LINES: [number, number, number, number][] = [[0, 0, 6, 6], [1, 1, 5, 5], [2, 2, 4, 4]].flatMap(([a, , b]) => [[a, a, b, a], [b, a, b, b], [b, b, a, b], [a, b, a, a]] as [number, number, number, number][])
  .concat([[3, 0, 3, 2], [6, 3, 4, 3], [3, 6, 3, 4], [0, 3, 2, 3]]);
const at = (v: number) => `${8 + (v / 6) * 84}%`;

export default function Muehle() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.ml.opp", "cpu");
  const [level, setLevel] = useStored<Lvl>("pgl.mg.ml.level", "normal");
  const [s, setS] = useState<MlState>(() => mlNew());
  const [sel, setSel] = useState<number | null>(null);
  const [pending, setPending] = useState<{ from: number | null; to: number } | null>(null);
  const [score, setScore] = useState({ 1: 0, 2: 0, 3: 0 });
  const cur = useRef(s); cur.current = s;
  const hist = useRef<MlState[]>([s]);

  useEffect(() => {
    const m = s.last; if (!m) return;
    if (m.take !== null) { sfx("eat"); buzz([20, 40, 20]); } else { sfx("place"); buzz(10); }
  }, [s]);

  const commit = (n: MlState, push = true) => {
    if (!cur.current.over && n.over) { const w = n.over.winner; setScore((sc) => ({ ...sc, [w]: sc[w] + 1 })); }
    if (push) hist.current.push(n);
    cur.current = n; setS(n); setSel(null); setPending(null);
  };
  const { room, join, leave, send } = useRoom<Msg>("muehle", (d) => { if (d?.a === "state" && mlValid(d.s)) commit(d.s); }, (_p, seat) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = opp === "online" && room.status === "open";
  const me: 1 | 2 | null = opp === "online" ? (room.seat === 0 ? 1 : room.seat === 1 ? 2 : null) : opp === "cpu" ? 1 : null;
  const myTurn = !s.over && (opp === "local" || (s.turn === me && (opp === "cpu" || (online && room.peers.length >= 2))));
  const legal = useMemo(() => (myTurn ? mlMoves(s) : []), [s, myTurn]);
  const placing = s.hand[s.turn - 1] > 0;
  const flying = !placing && mlOnBoard(s, s.turn) === 3;

  const play = (m: MlMove) => { const n = mlPlay(s, m); commit(n); if (online) send({ a: "state", s: n }); };
  const same = (m: MlMove, from: number | null, to: number) => m.from === from && m.to === to;
  const choose = (from: number | null, to: number) => {
    const ms = legal.filter((m) => same(m, from, to));
    if (!ms.length) return false;
    if (ms[0].take === null) play(ms[0]); else { setPending({ from, to }); sfx("right"); buzz([10, 30, 10]); }
    return true;
  };
  const tap = (i: number) => {
    if (!myTurn) return;
    if (pending) { const m = legal.find((x) => same(x, pending.from, pending.to) && x.take === i); if (m) play(m); return; }
    if (placing) { choose(null, i); return; }
    if (sel !== null && choose(sel, i)) return;
    if (sel !== i && legal.some((m) => m.from === i)) { setSel(i); sfx("tap"); } else setSel(null);
  };
  const restart = () => { const n = mlNew(); hist.current = [n]; commit(n, false); if (online) send({ a: "state", s: n }); };
  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); setScore({ 1: 0, 2: 0, 3: 0 }); restart(); };
  const undo = () => {
    if (pending) { setPending(null); return; }
    const h = hist.current; if (h.length < 2) return;
    let k = h.length - 1;
    do k--; while (k > 0 && opp === "cpu" && h[k].turn !== 1);
    h.length = k + 1; commit(h[k], false);
  };

  useEffect(() => {
    if (opp !== "cpu" || s.turn !== 2 || s.over) return;
    const id = window.setTimeout(() => { const m = mlAi(cur.current, level); if (m) commit(mlPlay(cur.current, m)); }, 600);
    return () => window.clearTimeout(id);
  }, [s, opp, level]); // eslint-disable-line react-hooks/exhaustive-deps

  // While a mill waits for its capture, show the board with the new stone already in place.
  const board = pending ? s.b.map((c, i) => (i === pending.to ? s.turn : i === pending.from ? 0 : c)) as MlState["b"] : s.b;
  const takeable = new Set(pending ? legal.filter((m) => same(m, pending.from, pending.to)).map((m) => m.take!) : []);
  const targets = new Set(pending ? [] : placing ? legal.map((m) => m.to) : sel !== null ? legal.filter((m) => m.from === sel).map((m) => m.to) : []);
  const pickable = new Set(!pending && !placing ? legal.map((m) => m.from!) : []);
  const last = s.last;

  const w = s.over?.winner;
  const names = opp === "cpu" ? [t("Du"), t("Computer")] : opp === "online" ? [room.peers.find((p) => p.seat === 0)?.name ?? t("Weiß"), room.peers.find((p) => p.seat === 1)?.name ?? t("Schwarz")] : [t("Weiß"), t("Schwarz")];
  const phase = pending ? t("Mühle! Nimm einen Stein des Gegners.") : placing ? t("Setze einen Stein auf einen freien Punkt.") : flying ? t("Nur noch drei Steine – du darfst springen.") : t("Ziehe einen Stein entlang einer Linie.");
  const status = opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : opp === "online" && room.peers.length < 2 ? t("Warte auf Mitspieler …")
    : opp === "cpu" && s.turn === 2 ? t("Der Computer denkt …") : opp === "online" && me === null ? t("Du schaust zu") : opp === "online" && s.turn !== me ? t("Gegner ist dran")
    : opp === "local" ? `${t("{m} ist dran").replace("{m}", names[s.turn - 1])} · ${phase}` : phase;
  const kind = w === 3 ? "draw" : me === null ? "win" : w === me ? "win" : "lose";

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
      </div>
      <p className="mg-rule">{t("Jeder setzt erst seine neun Steine, dann wird gezogen. Drei in einer Linie sind eine Mühle – dann darfst du einen gegnerischen Stein nehmen. Wer nur noch zwei Steine hat oder nicht mehr ziehen kann, verliert.")}</p>
      {opp === "online" && <OnlinePanel path="/muehle" room={room} join={join} leave={leave} />}
      <div className="mg-play ch-play">
        <div className="mg-side">
          {([1, 2] as const).map((p) => (
            <div key={p} className={`ml-player p${p} ${s.turn === p && !s.over ? "on" : ""}`}>
              <div className="ml-head"><i /><span>{names[p - 1]}</span><b>{mlOnBoard(s, p) + s.hand[p - 1]}</b></div>
              <div className="ml-hand" role="img" aria-label={t("{n} Steine in der Hand").replace("{n}", String(s.hand[p - 1]))}>{Array.from({ length: 9 }, (_, k) => <em key={k} className={k < s.hand[p - 1] ? "" : "used"} />)}</div>
            </div>
          ))}
          <div className="ch-actions">
            {opp !== "online" && <Button size="sm" variant="ghost" icon={<Undo2 size={15} />} disabled={hist.current.length < 2 && !pending} onClick={undo}>{t("Zurück")}</Button>}
          </div>
          <div className="mg-tally"><span>{t("Siege")}</span><b>{score[1]} : {score[2]}</b></div>
        </div>
        <div className="mg-board-wrap">
          <div className={`ml-board ${pending ? "taking" : ""}`}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              {LINES.map(([x1, y1, x2, y2], k) => <line key={k} x1={8 + (x1 / 6) * 84} y1={8 + (y1 / 6) * 84} x2={8 + (x2 / 6) * 84} y2={8 + (y2 / 6) * 84} />)}
            </svg>
            {ML_POS.map(([x, y], i) => {
              const c = board[i], mill = c > 0 && mlInMill(board, i);
              const isLast = last && (last.to === i || last.from === i);
              return (
                <button key={i} type="button" className={`ml-pt ${targets.has(i) ? (placing ? "dot soft" : "dot") : ""} ${sel === i ? "sel" : ""} ${pickable.has(i) ? "pick" : ""} ${takeable.has(i) ? "take" : ""} ${isLast ? "last" : ""}`}
                  style={{ left: at(x), top: at(y) }} onClick={() => tap(i)} aria-label={`${t("Punkt")} ${i + 1}${c ? `: ${names[c - 1]}` : ""}`}>
                  {c > 0 && <span key={`${c}-${last?.to === i ? hist.current.length : 0}`} className={`ml-st p${c} ${mill ? "mill" : ""} ${last?.to === i || pending?.to === i ? "new" : ""}`} />}
                  {last?.take === i && !c && <span className="ml-gone" />}
                </button>
              );
            })}
          </div>
          {s.over ? (
            <Result kind={kind} title={w === 3 ? t("Unentschieden!") : opp === "cpu" ? (w === 1 ? t("Gewonnen!") : t("Der Computer gewinnt")) : opp === "online" && me ? (w === me ? t("Gewonnen!") : t("Verloren")) : t("{m} gewinnt!").replace("{m}", names[(w ?? 1) - 1])}
              text={w === 3 ? t("Lange keine Mühle geschlossen") : `${mlOnBoard(s, 1) + s.hand[0]} : ${mlOnBoard(s, 2) + s.hand[1]}`} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={restart}>{t("Neues Spiel")}</Button>} />
          ) : <div className="mg-status">{pending && <b className="ch-check">{t("Mühle!")}</b>}{status}</div>}
        </div>
      </div>
    </div>
  );
}
