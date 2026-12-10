// Reversi (3.80): on this device, against the computer or online. Allowed moves are shown as dots.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Bot, Eye, EyeOff, Globe2, RotateCcw, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { RV, rvAi, rvCount, rvMoves, rvNew, rvPlay, rvWinner, type Lvl, type Rv } from "../../lib/minigames2";
import { useRoom } from "../../lib/play-online";
import { buzz, OnlinePanel, Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";

type Opp = "local" | "cpu" | "online";
type Msg = { a: "state"; s: Rv };
const ok = (s: unknown): s is Rv => !!s && Array.isArray((s as Rv).cells) && (s as Rv).cells.length === RV * RV && [1, 2].includes((s as Rv).turn);

export default function Reversi() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.rv.opp", "cpu");
  const [level, setLevel] = useStored<Lvl>("pgl.mg.rv.level", "normal");
  const [hints, setHints] = useStored("pgl.mg.rv.hints", true);
  const [s, setS] = useState<Rv>(() => rvNew());
  const [score, setScore] = useState({ 1: 0, 2: 0, 3: 0 });
  const cur = useRef(s); cur.current = s;
  useEffect(() => { if (s.last !== null) { sfx(s.flipped.length > 3 ? "flip" : "place"); buzz(10); } }, [s.last, s.flipped.length]);
  const commit = (n: Rv) => { if (!cur.current.over && n.over) { const w = rvWinner(n); setScore((sc) => ({ ...sc, [w]: sc[w as 1 | 2 | 3] + 1 })); } cur.current = n; setS(n); };
  const { room, join, leave, send } = useRoom<Msg>("reversi", (d) => { if (d?.a === "state" && ok(d.s)) commit(d.s); }, (_p, seat) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = opp === "online" && room.status === "open";
  const me: 1 | 2 | null = opp === "online" ? (room.seat === 0 ? 1 : room.seat === 1 ? 2 : null) : opp === "cpu" ? 1 : null;
  const myTurn = !s.over && (opp === "local" || (s.turn === me && (opp === "cpu" || (online && room.peers.length >= 2))));
  const moves = new Set(myTurn ? rvMoves(s) : []);

  const play = (i: number) => { if (!moves.has(i)) return; const n = rvPlay(s, i); commit(n); if (online) send({ a: "state", s: n }); };
  const restart = () => { const n = rvNew(); commit(n); if (online) send({ a: "state", s: n }); };
  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); setScore({ 1: 0, 2: 0, 3: 0 }); commit(rvNew()); };

  useEffect(() => {
    if (opp !== "cpu" || s.turn !== 2 || s.over) return;
    const id = window.setTimeout(() => { const m = rvAi(cur.current, level); if (m !== null) commit(rvPlay(cur.current, m)); }, 550);
    return () => window.clearTimeout(id);
  }, [s, opp, level]); // eslint-disable-line react-hooks/exhaustive-deps

  const n = rvCount(s), w = rvWinner(s);
  const names = opp === "cpu" ? [t("Du"), t("Computer")] : opp === "online" ? [room.peers.find((p) => p.seat === 0)?.name ?? t("Schwarz"), room.peers.find((p) => p.seat === 1)?.name ?? t("Weiß")] : [t("Schwarz"), t("Weiß")];
  const passNote = s.passed ? t("{n} kann nicht ziehen und muss aussetzen.").replace("{n}", names[(s.turn === 1 ? 2 : 1) - 1]) : "";
  const status = opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : opp === "online" && room.peers.length < 2 ? t("Warte auf Mitspieler …")
    : opp === "cpu" ? (s.turn === 2 ? t("Der Computer denkt …") : t("Du bist dran")) : opp === "online" ? (me === null ? t("Du schaust zu") : s.turn === me ? t("Du bist dran") : t("Gegner ist dran")) : t("{m} ist dran").replace("{m}", names[s.turn - 1]);
  const kind = w === 3 ? "draw" : me === null ? "win" : w === me ? "win" : "lose";

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
        <button type="button" className={`mg-toggle ${hints ? "on soft" : ""}`} aria-pressed={hints} onClick={() => setHints(!hints)}>{hints ? <Eye size={16} /> : <EyeOff size={16} />}{t("Zughilfe")}</button>
      </div>
      <p className="mg-rule">{t("Setze so, dass du Steine des Gegners zwischen zwei eigenen einschließt – sie werden umgedreht. Wer am Ende mehr Steine hat, gewinnt. Ecken sind besonders wertvoll.")}</p>
      {opp === "online" && <OnlinePanel path="/reversi" room={room} join={join} leave={leave} />}
      <div className="mg-play">
        <div className="mg-side">
          <div className={`rv-player p1 ${s.turn === 1 && !s.over ? "on" : ""}`}><i /><span>{names[0]}</span><b>{n[1]}</b></div>
          <div className={`rv-player p2 ${s.turn === 2 && !s.over ? "on" : ""}`}><i /><span>{names[1]}</span><b>{n[2]}</b></div>
          <div className="rv-bar" aria-hidden="true"><i style={{ width: `${(n[1] / (n[1] + n[2])) * 100}%` }} /></div>
          <div className="mg-tally"><span>{t("Siege")}</span><b>{score[1]} : {score[2]}</b></div>
        </div>
        <div className="mg-board-wrap">
          <div className="rv-board">
            {s.cells.map((c, i) => {
              const flip = s.flipped.includes(i), can = moves.has(i);
              return (
                <button key={i} type="button" className={`rv-cell ${can ? "can" : ""} ${hints && can ? "hint" : ""}`} onClick={() => play(i)} disabled={!can} aria-label={`${t("Feld")} ${i + 1}${c ? `: ${c === 1 ? names[0] : names[1]}` : ""}`}>
                  {c > 0 && <span key={`${i}-${c}`} className={`rv-disc p${c} ${flip ? "flip" : ""} ${s.last === i ? "new" : ""}`} style={flip ? { "--d": `${s.flipped.indexOf(i) * 40}ms` } as CSSProperties : undefined} />}
                </button>
              );
            })}
          </div>
          {s.over ? (
            <Result kind={kind} title={w === 3 ? t("Unentschieden!") : opp === "cpu" ? (w === 1 ? t("Gewonnen!") : t("Der Computer gewinnt")) : opp === "online" && me ? (w === me ? t("Gewonnen!") : t("Verloren")) : t("{m} gewinnt!").replace("{m}", names[w - 1])}
              text={`${n[1]} : ${n[2]}`} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={restart}>{t("Neues Spiel")}</Button>} />
          ) : <div className="mg-status">{status}{passNote && <small className="mg-note">{passNote}</small>}</div>}
        </div>
      </div>
    </div>
  );
}
