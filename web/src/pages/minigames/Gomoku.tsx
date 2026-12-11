// Fünf in Reihe / Gomoku (3.88): 15×15 board, five in a row wins. On this device, against the computer (three levels) or online.
import { useEffect, useRef, useState } from "react";
import { Bot, Globe2, RotateCcw, Undo2, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { GM, gmAi, gmNew, gmPlay, type Gm } from "../../lib/minigames6";
import { useRoom } from "../../lib/play-online";
import { buzz, OnlinePanel, Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";

type Opp = "local" | "cpu" | "online";
type Msg = { a: "state"; s: Gm };
const ok = (s: unknown): s is Gm => !!s && Array.isArray((s as Gm).cells) && (s as Gm).cells.length === GM * GM && [1, 2].includes((s as Gm).turn);

export default function Gomoku() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.gm.opp", "cpu");
  const [level, setLevel] = useStored<"easy" | "normal" | "hard">("pgl.mg.gm.level", "normal");
  const [s, setS] = useState<Gm>(() => gmNew());
  const [hist, setHist] = useState<Gm[]>([]);
  const [score, setScore] = useState({ 1: 0, 2: 0 });
  const cur = useRef(s); cur.current = s;
  const commit = (n: Gm, keep = true) => {
    if (!cur.current.winner && n.winner && n.winner !== 3) setScore((sc) => ({ ...sc, [n.winner as 1 | 2]: sc[n.winner as 1 | 2] + 1 }));
    if (keep) setHist((h) => [...h, cur.current]);
    cur.current = n; setS(n);
  };
  useEffect(() => { if (s.last !== null) { sfx(s.winner ? "win" : "place"); buzz(s.winner ? [20, 40, 20] : 8); } }, [s.last, s.winner]);
  const { room, join, leave, send } = useRoom<Msg>("gomoku", (d) => { if (d?.a === "state" && ok(d.s)) commit(d.s, false); }, (_p, seat) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = opp === "online" && room.status === "open";
  const me: 1 | 2 | null = opp === "online" ? (room.seat === 0 ? 1 : room.seat === 1 ? 2 : null) : opp === "cpu" ? 1 : null;
  const myTurn = !s.winner && (opp === "local" || (s.turn === me && (opp === "cpu" || (online && room.peers.length >= 2))));

  const play = (i: number) => {
    if (!myTurn || s.cells[i]) return;
    const n = gmPlay(s, i); commit(n); if (online) send({ a: "state", s: n });
  };
  const restart = () => { const n = gmNew(); setHist([]); commit(n, false); if (online) send({ a: "state", s: n }); };
  const undo = () => { // takes back the computer's reply and the own move
    if (opp !== "cpu" || !hist.length) return;
    const back = s.turn === 1 ? hist[hist.length - 2] ?? hist[0] : hist[hist.length - 1];
    if (!back) return; setHist(hist.slice(0, s.turn === 1 ? -2 : -1)); cur.current = back; setS(back); sfx("tap");
  };
  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); setScore({ 1: 0, 2: 0 }); setHist([]); commit(gmNew(), false); };

  useEffect(() => {
    if (opp !== "cpu" || s.turn !== 2 || s.winner) return;
    const id = window.setTimeout(() => { const m = gmAi(cur.current, level); if (m !== null) commit(gmPlay(cur.current, m)); }, 420);
    return () => window.clearTimeout(id);
  }, [s, opp, level]); // eslint-disable-line react-hooks/exhaustive-deps

  const names = opp === "cpu" ? [t("Du"), t("Computer")] : opp === "online" ? [room.peers.find((p) => p.seat === 0)?.name ?? t("Schwarz"), room.peers.find((p) => p.seat === 1)?.name ?? t("Weiß")] : [t("Schwarz"), t("Weiß")];
  const status = opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : opp === "online" && room.peers.length < 2 ? t("Warte auf Mitspieler …")
    : opp === "cpu" ? (s.turn === 2 ? t("Der Computer denkt …") : t("Du bist dran")) : opp === "online" ? (me === null ? t("Du schaust zu") : s.turn === me ? t("Du bist dran") : t("Gegner ist dran")) : t("{m} ist dran", { m: names[s.turn - 1] });
  const w = s.winner, kind = w === 3 ? "draw" : me === null ? "win" : w === me ? "win" : "lose";
  const line = new Set(s.line);
  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
        {opp === "cpu" && <Button size="sm" icon={<Undo2 size={15} />} disabled={!hist.length || !!s.winner} onClick={undo}>{t("Zurück")}</Button>}
      </div>
      <p className="mg-rule">{t("Wer zuerst fünf eigene Steine in einer Reihe hat – waagerecht, senkrecht oder schräg –, gewinnt. Baue offene Dreier und Vierer, damit der Gegner nicht alles blocken kann.")}</p>
      {opp === "online" && <OnlinePanel path="/fuenf-in-reihe" room={room} join={join} leave={leave} />}
      <div className="mg-play">
        <div className="mg-side">
          <div className={`rv-player p1 ${s.turn === 1 && !w ? "on" : ""}`}><i /><span>{names[0]}</span><b>{score[1]}</b></div>
          <div className={`rv-player p2 ${s.turn === 2 && !w ? "on" : ""}`}><i /><span>{names[1]}</span><b>{score[2]}</b></div>
          <div className="mg-tally"><span>{t("Züge")}</span><b>{s.n}</b></div>
        </div>
        <div className="mg-board-wrap">
          <div className="gm-board" role="grid" aria-label={t("Spielbrett")}>
            {s.cells.map((c, i) => (
              <button key={i} type="button" role="gridcell" className={`gm-cell ${c ? "taken" : ""} ${myTurn && !c ? "can" : ""} ${line.has(i) ? "win" : ""}`} onClick={() => play(i)} disabled={!myTurn || !!c}
                aria-label={`${t("Feld")} ${(i % GM) + 1}/${Math.floor(i / GM) + 1}${c ? `: ${names[c - 1]}` : ""}`}>
                {(i % GM === 3 || i % GM === 7 || i % GM === 11) && (Math.floor(i / GM) === 3 || Math.floor(i / GM) === 7 || Math.floor(i / GM) === 11) && !c && <u className="gm-star" />}
                {c > 0 && <span className={`gm-stone p${c} ${s.last === i ? "new" : ""}`} />}
              </button>
            ))}
          </div>
          {w ? (
            <Result kind={kind} title={w === 3 ? t("Unentschieden!") : opp === "cpu" ? (w === 1 ? t("Gewonnen!") : t("Der Computer gewinnt")) : opp === "online" && me ? (w === me ? t("Gewonnen!") : t("Verloren")) : t("{m} gewinnt!", { m: names[w - 1] })}
              text={t("{n} Züge", { n: s.n })} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={restart}>{t("Neues Spiel")}</Button>} />
          ) : <div className="mg-status">{status}</div>}
        </div>
      </div>
    </div>
  );
}
