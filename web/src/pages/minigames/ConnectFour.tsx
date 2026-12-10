// Vier gewinnt (3.79): on this device, against the computer or online.
import { useEffect, useRef, useState } from "react";
import { Bot, Globe2, RotateCcw, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { C4_H, C4_W, c4Ai, c4Drop, c4Free, c4New, type C4, type Level } from "../../lib/minigames";
import { useRoom } from "../../lib/play-online";
import { buzz, OnlinePanel, Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";

type Opp = "local" | "cpu" | "online";
type Msg = { a: "state"; s: C4 };
const ok = (s: unknown): s is C4 => !!s && Array.isArray((s as C4).cells) && (s as C4).cells.length === C4_W * C4_H;

export default function ConnectFour() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.c4.opp", "cpu");
  const [level, setLevel] = useStored<Level>("pgl.mg.c4.level", "normal");
  const [first, setFirst] = useState<1 | 2>(1);
  const [s, setS] = useState<C4>(() => c4New());
  useEffect(() => { if (s.last !== null) { buzz(12); sfx("drop"); } }, [s.last]);
  const [score, setScore] = useState({ 1: 0, 2: 0, 3: 0 });
  const [hover, setHover] = useState<number | null>(null);
  const cur = useRef(s); cur.current = s;
  const commit = (n: C4) => { if (!cur.current.winner && n.winner) setScore((sc) => ({ ...sc, [n.winner]: sc[n.winner as 1 | 2 | 3] + 1 })); cur.current = n; setS(n); };
  const { room, join, leave, send } = useRoom<Msg>("vier-gewinnt", (d) => { if (d?.a === "state" && ok(d.s)) commit(d.s); }, (_p, seat) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = opp === "online" && room.status === "open";
  const me: 1 | 2 | null = opp === "online" ? (room.seat === 0 ? 1 : room.seat === 1 ? 2 : null) : opp === "cpu" ? 1 : null;
  const myTurn = !s.winner && (opp === "local" || (s.turn === me && (opp === "cpu" || (online && room.peers.length >= 2))));

  const drop = (col: number) => { if (!myTurn || !c4Free(s, col)) return; const n = c4Drop(s, col); commit(n); if (online) send({ a: "state", s: n }); };
  const restart = () => { const f = first === 1 ? 2 : 1; setFirst(f); const n = c4New(f); commit(n); if (online) send({ a: "state", s: n }); };
  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); setScore({ 1: 0, 2: 0, 3: 0 }); setFirst(1); commit(c4New(1)); };

  useEffect(() => {
    if (opp !== "cpu" || s.turn !== 2 || s.winner) return;
    const id = window.setTimeout(() => commit(c4Drop(cur.current, c4Ai(cur.current, level))), 450);
    return () => window.clearTimeout(id);
  }, [s, opp, level]); // eslint-disable-line react-hooks/exhaustive-deps

  const names = opp === "cpu" ? [t("Du"), t("Computer")] : opp === "online" ? [room.peers.find((p) => p.seat === 0)?.name ?? t("Rot"), room.peers.find((p) => p.seat === 1)?.name ?? t("Gelb")] : [t("Rot"), t("Gelb")];
  const status = opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : opp === "online" && room.peers.length < 2 ? t("Warte auf Mitspieler …")
    : opp === "cpu" ? (s.turn === 2 ? t("Der Computer denkt …") : t("Du bist dran")) : opp === "online" ? (me === null ? t("Du schaust zu") : s.turn === me ? t("Du bist dran") : t("Gegner ist dran")) : t("{m} ist dran").replace("{m}", names[s.turn - 1]);
  const kind = s.winner === 3 ? "draw" : me === null ? "win" : s.winner === me ? "win" : "lose";

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
      </div>
      {opp === "online" && <OnlinePanel path="/vier-gewinnt" room={room} join={join} leave={leave} />}
      <div className="mg-play">
        <div className="mg-side">
          <div className={`c4-player p1 ${s.turn === 1 && !s.winner ? "on" : ""}`}><i /><span>{names[0]}</span><b>{score[1]}</b></div>
          <div className="c4-player draw"><span>{t("Unentschieden")}</span><b>{score[3]}</b></div>
          <div className={`c4-player p2 ${s.turn === 2 && !s.winner ? "on" : ""}`}><i /><span>{names[1]}</span><b>{score[2]}</b></div>
        </div>
        <div className="mg-board-wrap">
          <div className={`c4-board turn-${s.turn}`} onMouseLeave={() => setHover(null)}>
            {Array.from({ length: C4_W }, (_, col) => (
              <button key={col} type="button" className={`c4-col ${hover === col && myTurn ? "hover" : ""}`} onClick={() => drop(col)} onMouseEnter={() => setHover(col)} disabled={!c4Free(s, col) || !!s.winner} aria-label={`${t("Spalte")} ${col + 1}`}>
                {Array.from({ length: C4_H }, (_, row) => {
                  const i = row * C4_W + col, v = s.cells[i];
                  return <span key={row} className={`c4-slot ${v ? `p${v}` : ""} ${s.line?.includes(i) ? "win" : ""} ${s.last === i ? "drop" : ""}`} style={s.last === i ? { "--rows": row + 1 } as React.CSSProperties : undefined} />;
                })}
              </button>
            ))}
          </div>
          {s.winner ? (
            <Result kind={kind} title={s.winner === 3 ? t("Unentschieden!") : opp === "cpu" ? (s.winner === 1 ? t("Gewonnen!") : t("Der Computer gewinnt")) : opp === "online" && me ? (s.winner === me ? t("Gewonnen!") : t("Verloren")) : t("{m} gewinnt!").replace("{m}", names[s.winner - 1])}
              action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={restart}>{t("Nächste Runde")}</Button>} />
          ) : <div className="mg-status">{status}</div>}
        </div>
      </div>
    </div>
  );
}
