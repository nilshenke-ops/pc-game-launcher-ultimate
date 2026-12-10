// Tic-Tac-Toe (3.79): four modes, against a friend on this device, against the computer or online.
import { useEffect, useRef, useState } from "react";
import { Bot, Globe2, RotateCcw, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { tttAi, tttApply, tttMustMove, tttNew, tttNextToVanish, tttTap, type Level, type Mark, type Ttt, type TttMode } from "../../lib/minigames";
import { useRoom, type Peer } from "../../lib/play-online";
import { buzz, OnlinePanel, Result, Seg, Stat, useStored } from "./shared";
import { sfx } from "./fx";

type Opp = "local" | "cpu" | "online";
type Msg = { a: "state"; s: Ttt };
const MODES: { id: TttMode; label: string; text: string }[] = [
  { id: "classic", label: "Klassisch", text: "3×3, drei in einer Reihe gewinnen." },
  { id: "move", label: "Umsetzen", text: "Jeder hat nur 3 Steine. Liegen alle, wird immer einer umgesetzt: erst den eigenen Stein antippen, dann das neue Feld." },
  { id: "vanish", label: "Verschwinden", text: "Jeder hat nur 3 Steine. Mit dem vierten verschwindet der älteste – der blasse Stein ist als Nächstes weg." },
  { id: "big", label: "5×5", text: "Großes Feld, vier in einer Reihe gewinnen." },
];
const ok = (s: unknown): s is Ttt => !!s && typeof s === "object" && Array.isArray((s as Ttt).cells) && ["classic", "move", "vanish", "big"].includes((s as Ttt).mode);

export function MarkIcon({ m, fresh }: { m: Mark; fresh?: boolean }) {
  return m === "X"
    ? <svg viewBox="0 0 100 100" className={`ttt-mark x ${fresh ? "fresh" : ""}`} aria-hidden="true"><path d="M24 24 L76 76" /><path d="M76 24 L24 76" /></svg>
    : <svg viewBox="0 0 100 100" className={`ttt-mark o ${fresh ? "fresh" : ""}`} aria-hidden="true"><circle cx="50" cy="50" r="27" /></svg>;
}

export default function TicTacToe() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.ttt.opp", "cpu");
  const [mode, setMode] = useStored<TttMode>("pgl.mg.ttt.mode", "classic");
  const [level, setLevel] = useStored<Level>("pgl.mg.ttt.level", "normal");
  const [first, setFirst] = useState<Mark>("X");
  const [s, setS] = useState<Ttt>(() => tttNew(mode));
  const board = s.cells.map((c) => c ?? "-").join("");
  useEffect(() => { if (/[XO]/.test(board)) { buzz(10); sfx("place"); } }, [board]); // a tick on every placed piece
  const [score, setScore] = useState({ X: 0, O: 0, draw: 0 });
  const [thinking, setThinking] = useState(false);
  const cur = useRef(s); cur.current = s;

  const commit = (n: Ttt) => {
    const prev = cur.current;
    if (!prev.winner && n.winner) setScore((sc) => ({ ...sc, [n.winner === "draw" ? "draw" : n.winner!]: sc[n.winner === "draw" ? "draw" : n.winner!] + 1 }));
    cur.current = n; setS(n);
  };
  const { room, join, leave, send } = useRoom<Msg>("tictactoe",
    (d) => { if (d?.a === "state" && ok(d.s)) { setMode(d.s.mode); commit(d.s); } },
    (_peers: Peer[], seat: number) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = opp === "online" && room.status === "open";
  const me: Mark | null = opp === "online" ? (room.seat === 0 ? "X" : room.seat === 1 ? "O" : null) : opp === "cpu" ? "X" : null;

  const fresh = (m = mode, f = first) => { const n = tttNew(m, f); commit(n); if (online) send({ a: "state", s: n }); };
  const restart = () => { const f: Mark = first === "X" ? "O" : "X"; setFirst(f); fresh(mode, f); };
  const pickMode = (m: TttMode) => { setMode(m); setScore({ X: 0, O: 0, draw: 0 }); fresh(m, first); };
  const pickOpp = (o: Opp) => { setOpp(o); setScore({ X: 0, O: 0, draw: 0 }); if (o !== "online") leave(); commit(tttNew(mode, "X")); setFirst("X"); };

  const tap = (i: number) => {
    if (thinking || s.winner) return;
    if (opp !== "local" && s.turn !== me) return;
    if (opp === "online" && !online) return;
    const n = tttTap(s, i);
    if (n === s) return;
    commit(n);
    if (online) send({ a: "state", s: n });
  };

  // the computer plays O
  useEffect(() => {
    if (opp !== "cpu" || s.turn !== "O" || s.winner) return;
    setThinking(true);
    const id = window.setTimeout(() => {
      const m = tttAi(cur.current, level);
      if (!m) { setThinking(false); return; }
      if (m.from !== undefined) { // show which piece is lifted before it moves
        setS((x) => ({ ...x, pick: m.from! }));
        window.setTimeout(() => { commit(tttApply({ ...cur.current, pick: null }, m)); setThinking(false); }, 380);
      } else { commit(tttApply(cur.current, m)); setThinking(false); }
    }, 420);
    return () => window.clearTimeout(id);
  }, [s, opp, level]); // eslint-disable-line react-hooks/exhaustive-deps

  const vanish = tttNextToVanish(s);
  const moveHint = tttMustMove(s) ? (s.pick === null ? t("Tippe einen deiner Steine an") : t("Jetzt das neue Feld wählen")) : "";
  const status = s.winner
    ? null
    : opp === "cpu" ? (s.turn === "O" ? t("Der Computer denkt …") : moveHint || t("Du bist dran"))
    : opp === "online" ? (!online ? t("Erst einen Raum erstellen oder beitreten") : room.peers.length < 2 ? t("Warte auf Mitspieler …") : me === null ? t("Du schaust zu") : s.turn === me ? (moveHint ? `${t("Du bist dran")} – ${moveHint}` : t("Du bist dran")) : t("Gegner ist dran"))
    : moveHint ? `${t("{m} ist dran").replace("{m}", s.turn)} – ${moveHint}` : t("{m} ist dran").replace("{m}", s.turn);
  const names = opp === "cpu" ? { X: t("Du"), O: t("Computer") } : opp === "online" ? { X: room.peers.find((p) => p.seat === 0)?.name ?? "X", O: room.peers.find((p) => p.seat === 1)?.name ?? "O" } : { X: t("Spieler X"), O: t("Spieler O") };
  const resultKind = s.winner === "draw" ? "draw" : me === null ? "win" : s.winner === me ? "win" : "lose";

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        <Seg label={t("Modus")} value={mode} onChange={pickMode} disabled={opp === "online" && online && room.seat !== 0} options={MODES.map((m) => ({ id: m.id, label: t(m.label) }))} small />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
      </div>
      <p className="mg-rule">{t(MODES.find((m) => m.id === mode)!.text)}</p>
      {opp === "online" && <OnlinePanel path="/tictactoe" room={room} join={join} leave={leave} />}

      <div className="mg-play">
        <div className="mg-side">
          <div className={`ttt-player x ${s.turn === "X" && !s.winner ? "on" : ""}`}><MarkIcon m="X" /><span>{names.X}</span><b>{score.X}</b></div>
          <div className="ttt-player draw"><span>{t("Unentschieden")}</span><b>{score.draw}</b></div>
          <div className={`ttt-player o ${s.turn === "O" && !s.winner ? "on" : ""}`}><MarkIcon m="O" /><span>{names.O}</span><b>{score.O}</b></div>
          {(s.mode === "move" || s.mode === "vanish") && <Stat label={t("Züge")} value={s.moves} />}
        </div>
        <div className="mg-board-wrap">
          <div className={`ttt-board n${s.size} ${s.winner ? "over" : ""}`} style={{ gridTemplateColumns: `repeat(${s.size}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${s.size}, minmax(0, 1fr))` }}>
            {s.cells.map((c, i) => {
              const win = s.line?.includes(i), picked = s.pick === i, fading = vanish === i && !s.winner;
              const canPick = !s.winner && tttMustMove(s) && c === s.turn && (opp === "local" || s.turn === me);
              return (
                <button key={i} type="button" className={`ttt-cell ${win ? "win" : ""} ${picked ? "picked" : ""} ${fading ? "fading" : ""} ${canPick ? "liftable" : ""}`}
                  onClick={() => tap(i)} aria-label={`${t("Feld")} ${i + 1}${c ? `: ${c}` : ""}`}>
                  {c && <MarkIcon m={c} fresh />}
                </button>
              );
            })}
          </div>
          {s.winner ? (
            <Result kind={resultKind} title={s.winner === "draw" ? t("Unentschieden!") : opp === "cpu" ? (s.winner === "X" ? t("Gewonnen!") : t("Der Computer gewinnt")) : opp === "online" && me ? (s.winner === me ? t("Gewonnen!") : t("Verloren")) : t("{m} gewinnt!").replace("{m}", s.winner === "X" ? names.X : names.O)}
              action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={restart}>{t("Nächste Runde")}</Button>} />
          ) : <div className="mg-status">{thinking && <span className="mg-dot" />}{status}</div>}
        </div>
      </div>
    </div>
  );
}
