// The Lichess puzzle of the day (3.87), solved right here on our board. Puzzle data: lichess.org (CC0).
import { useEffect, useState, type ReactNode } from "react";
import { Check, Lightbulb, Loader2, RotateCcw, X } from "lucide-react";
import { t } from "../../../lib/i18n";
import { Button } from "../../../components/ui";
import { chPlay, sqIndex, type ChMove, type Chess, type Side } from "../../../lib/minigames3";
import { chFromFen, chUci, chUciMove } from "../../../lib/chess-pgn";
import { chessComDaily, lichessDaily, type Puzzle as PuzzleData } from "../../../lib/chess-online";
import { sfx } from "../fx";
import { buzz } from "../shared";
import { Board, type Arrow } from "./Board";

type Phase = "play" | "wrong" | "done";

export default function Puzzle({ source = "lichess", data, after }: { source?: "lichess" | "chesscom"; data?: PuzzleData; after?: ReactNode }) {
  const cc = source === "chesscom";
  const [p, setP] = useState<PuzzleData | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [s, setS] = useState<Chess | null>(null);
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>("play");
  const [hint, setHint] = useState(0);
  const [load, setLoad] = useState(0);
  const [flawless, setFlawless] = useState(true);

  const start = (d: PuzzleData) => {
    const s0 = chFromFen(d.fen);
    if (!s0) { setErr(t("Die Aufgabe ließ sich nicht lesen")); return; }
    // show the opponent's last move like Lichess does
    const last = d.lastMove && d.lastMove.length >= 4 ? { from: sqIndex(d.lastMove.slice(0, 2)), to: sqIndex(d.lastMove.slice(2, 4)) } : null;
    setS({ ...s0, last }); setStep(0); setPhase("play"); setHint(0); setFlawless(true);
  };
  useEffect(() => {
    if (data) { setErr(null); setP(data); start(data); return; }
    const ac = new AbortController();
    setErr(null);
    (cc ? chessComDaily : lichessDaily)(ac.signal).then((d) => { setP(d); start(d); }).catch((e) => { if ((e as Error).name !== "AbortError") setErr(cc ? t("Die Tagesaufgabe ließ sich nicht laden – keine Verbindung zu Chess.com?") : t("Die Tagesaufgabe ließ sich nicht laden – keine Verbindung zu Lichess?")); });
    return () => ac.abort();
  }, [load, cc, data]); // eslint-disable-line react-hooks/exhaustive-deps

  const me: Side | null = s && p ? chFromFen(p.fen)!.turn : null;

  const move = (m: ChMove) => {
    if (!p || !s || phase !== "play") return;
    const want = p.solution[step];
    const n = chPlay(s, m);
    // Like Lichess: any move that mates is right, even if it is not the stored one.
    const ok = chUci(m) === want || n.over?.why === "mate";
    if (!ok) { setS(n); setPhase("wrong"); setFlawless(false); sfx("wrong"); buzz([30, 50, 30]); return; }
    sfx(n.over ? "win" : "place");
    if (step + 1 >= p.solution.length || n.over) { setS(n); setPhase("done"); sfx("win"); return; }
    setS(n); setHint(0);
    // the opponent's answer
    const reply = chUciMove(n, p.solution[step + 1]);
    window.setTimeout(() => {
      if (!reply) return;
      const r = chPlay(n, reply);
      setS(r); sfx("place");
      if (step + 2 >= p.solution.length) setPhase("done"); else setStep(step + 2);
    }, 450);
  };
  const retry = () => { if (!s || !p) return; setPhase("play");
    // take the wrong move back: rebuild from the start and replay the solved part
    let r = chFromFen(p.fen)!; for (let k = 0; k < step; k++) { const m = chUciMove(r, p.solution[k]); if (m) r = chPlay(r, m); }
    setS(step === 0 ? { ...r, last: p.lastMove ? { from: sqIndex(p.lastMove.slice(0, 2)), to: sqIndex(p.lastMove.slice(2, 4)) } : null } : r);
  };

  if (err) return <div className="chx-puz-msg"><p className="chx-err">{err}</p><Button icon={<RotateCcw size={16} />} onClick={() => setLoad(load + 1)}>{t("Nochmal versuchen")}</Button></div>;
  if (!p || !s || !me) return <div className="chx-puz-msg"><Loader2 size={20} className="spin" />{cc ? t("Lade die Aufgabe des Tages von Chess.com …") : t("Lade die Aufgabe des Tages von Lichess …")}</div>;

  const want = phase === "play" ? chUciMove(s, p.solution[step]) : null;
  const arrows: Arrow[] = hint >= 2 && want ? [{ from: want.from, to: want.to, color: "green" }] : [];
  const badge = hint === 1 && want ? { sq: want.from, text: "?", tone: "good" as const } : phase === "wrong" && s.last ? { sq: s.last.to, text: "✗", tone: "blunder" as const } : phase === "done" && s.last ? { sq: s.last.to, text: "✓", tone: "good" as const } : null;

  return (
    <div className="chx-puz">
      <div className="chx-boardcol">
        <Board s={s} flip={me === "b"} moveFor={phase === "play" && s.turn === me ? me : undefined} onMove={move} arrows={arrows} badge={badge} />
      </div>
      <div className="chx-panel">
        <div className={`chx-puz-head ${phase}`}>
          <span className={`chx-dot ${me}`} />
          {phase === "play" && <div><b>{t("Du bist dran")}</b><span>{me === "w" ? t("Finde den besten Zug für Weiß.") : t("Finde den besten Zug für Schwarz.")}</span></div>}
          {phase === "wrong" && <div><b><X size={16} /> {t("Das ist nicht der Zug")}</b><span>{t("Versuch es nochmal.")}</span></div>}
          {phase === "done" && <div><b><Check size={16} /> {t("Gelöst!")}</b><span>{flawless ? t("Ohne Fehler – stark!") : t("Geschafft.")}</span></div>}
        </div>
        <div className="chx-puz-meta">
          <span>{data ? t("Aufgabe") : t("Aufgabe des Tages")}</span><b>{p.title ?? `#${p.id}`}</b>
          {p.rating > 0 && <><span>{t("Wertung")}</span><b>{p.rating}</b></>}
          {phase === "done" && p.themes.length > 0 && <><span>{t("Themen")}</span><b className="chx-themes">{p.themes.slice(0, 4).join(" · ")}</b></>}
        </div>
        <div className="chx-actions">
          {phase === "play" && <Button size="sm" icon={<Lightbulb size={14} />} onClick={() => { setHint(Math.min(2, hint + 1)); setFlawless(false); }} disabled={hint >= 2}>{hint === 0 ? t("Tipp") : t("Zug zeigen")}</Button>}
          {phase === "wrong" && <Button size="sm" variant="primary" icon={<RotateCcw size={14} />} onClick={retry}>{t("Nochmal")}</Button>}
          {phase === "done" && <Button size="sm" icon={<RotateCcw size={14} />} onClick={() => start(p)}>{t("Von vorn")}</Button>}
        </div>
        {phase === "done" && after}
        {!data && <p className="tiny muted chx-note">{cc ? t("Jeden Tag eine neue Aufgabe von Chess.com (über die öffentliche Daten-Schnittstelle).") : t("Jeden Tag eine neue Aufgabe von Lichess (frei nutzbar, CC0).")}</p>}
      </div>
    </div>
  );
}
