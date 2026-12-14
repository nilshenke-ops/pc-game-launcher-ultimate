// Endgame training (3.102): play a classic endgame out against Stockfish – mate, promote or hold the draw.
import { useEffect, useRef, useState } from "react";
import { Check, Lightbulb, Loader2, RotateCcw, X } from "lucide-react";
import { t } from "../../../lib/i18n";
import { Button } from "../../../components/ui";
import { chAi, chFen, chPlay, type ChMove, type Chess } from "../../../lib/minigames3";
import { chFromFen, chUciMove } from "../../../lib/chess-pgn";
import { ENDGAMES, type Endgame } from "../../../lib/chess-learn";
import { Stockfish } from "../../../lib/stockfish";
import { sfx } from "../fx";
import { useStored } from "../shared";
import { Board } from "./Board";

type Result = { ok: boolean; text: string } | null;
const queens = (s: Chess, side: "w" | "b") => s.b.filter((p) => p === (side === "w" ? "Q" : "q")).length;
const pawns = (s: Chess, side: "w" | "b") => s.b.filter((p) => p === (side === "w" ? "P" : "p")).length;

function judge(e: Endgame, start: Chess, s: Chess, mine: number): Result {
  const me = e.side;
  if (e.goal === "promote" && queens(s, me) > queens(start, me)) return { ok: true, text: t("Bauer verwandelt – stark!") };
  if (s.over) {
    if (s.over.winner === me) return { ok: true, text: t("Matt gesetzt – stark!") };
    if (s.over.winner === "draw") return e.goal === "hold" ? { ok: true, text: t("Remis gehalten – stark!") } : { ok: false, text: s.over.why === "stalemate" ? t("Patt – das ist nur Remis.") : t("Nicht geschafft – versuch es nochmal.") };
    return { ok: false, text: t("Du bist Matt.") };
  }
  if (e.goal === "promote" && pawns(s, me) < pawns(start, me)) return { ok: false, text: t("Der Bauer ist verloren.") };
  if (mine >= e.limit) return e.goal === "hold" ? { ok: true, text: t("Remis gehalten – stark!") } : { ok: false, text: t("Zu viele Züge gebraucht.") };
  return null;
}

export default function Endgames() {
  const [id, setId] = useStored("pgl.mg.ch.endgame", ENDGAMES[0].id);
  const e = ENDGAMES.find((x) => x.id === id) ?? ENDGAMES[0];
  const start = useRef<Chess>(chFromFen(e.fen)!);
  const [s, setS] = useState<Chess>(() => chFromFen(e.fen)!);
  const [mine, setMine] = useState(0);
  const [res, setRes] = useState<Result>(null);
  const [busy, setBusy] = useState(false);
  const [tips, setTips] = useState(false);
  const sf = useRef<Stockfish | null>(null);
  const run = useRef(0);
  const reset = () => { run.current++; const s0 = chFromFen(e.fen)!; start.current = s0; setS(s0); setMine(0); setRes(null); setBusy(false); };
  useEffect(reset, [e]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { run.current++; sf.current?.quit(); sf.current = null; }, []);

  const reply = async (st: Chess, n: number) => {
    const my = ++run.current;
    setBusy(true);
    let m: ChMove | null = null;
    try { sf.current ??= new Stockfish(); const r = await sf.current.run(chFen(st), "go movetime 450"); m = r.best ? chUciMove(st, r.best) : null; } catch { /* no engine: fall back */ }
    if (my !== run.current) return;
    m ??= chAi(st, "hard");
    setBusy(false);
    if (!m) return;
    const nx = chPlay(st, m);
    setS(nx);
    const r = judge(e, start.current, nx, n);
    if (r) { setRes(r); sfx(r.ok ? "win" : "lose"); }
  };
  const move = (m: ChMove) => {
    if (res || busy) return;
    const nx = chPlay(s, m), n = mine + 1;
    setS(nx); setMine(n);
    const r = judge(e, start.current, nx, n);
    if (r) { setRes(r); sfx(r.ok ? "win" : "lose"); return; }
    void reply(nx, n);
  };
  const left = Math.max(0, e.limit - mine);

  return (
    <div className="chx-learn">
      <div className="chx-olist" role="group" aria-label={t("Endspiel")}>
        {ENDGAMES.map((x) => <button key={x.id} type="button" aria-pressed={x.id === e.id} className={x.id === e.id ? "on" : ""} onClick={() => setId(x.id)}>{t(x.name)}</button>)}
      </div>
      <div className="chx-game chx-ogame">
        <div className="chx-boardcol">
          <Board s={s} flip={e.side === "b"} moveFor={res || busy ? undefined : e.side} onMove={move} />
        </div>
        <div className="chx-panel chx-otext">
          <h3>{t(e.name)}</h3>
          <p><b>{t("Ziel")}:</b> {t(e.text)}</p>
          <p className="muted">{busy ? <><Loader2 size={14} className="spin" /> {t("Stockfish zieht …")}</> : t("Noch {n} Züge").replace("{n}", String(left))}</p>
          {res && <p className={`chx-eg-res ${res.ok ? "ok" : "bad"}`}>{res.ok ? <Check size={18} /> : <X size={18} />}{res.text}</p>}
          <div className="chx-row-btns">
            <Button size="sm" icon={<RotateCcw size={14} />} onClick={reset}>{t("Nochmal")}</Button>
            <Button size="sm" variant={tips ? "primary" : "ghost"} icon={<Lightbulb size={14} />} onClick={() => setTips(!tips)}>{t("Tipps")}</Button>
          </div>
          {tips && <ul>{e.tips.map((x) => <li key={x}>{t(x)}</li>)}</ul>}
        </div>
      </div>
    </div>
  );
}
