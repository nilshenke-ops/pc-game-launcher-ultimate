// "Lernen": openings with an interactive board, tactics puzzles, the daily puzzle and your own mistakes.
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Play as PlayIcon, Pause } from "lucide-react";
import { useEffect } from "react";
import { t } from "../../../lib/i18n";
import { Button } from "../../../components/ui";
import { chNew, chPlay, type Chess } from "../../../lib/minigames3";
import { chSanMove } from "../../../lib/chess-pgn";
import { MIDGAME, OPENINGS, TACTICS, tacticPuzzle, type Tactic } from "../../../lib/chess-learn";
import { Seg, useStored } from "../shared";
import { Board } from "./Board";
import Puzzle from "./Puzzle";
import MyMistakes from "./MyMistakes";
import Endgames from "./Endgames";
import Coach from "./Coach";

type View = "openings" | "tactics" | "midgame" | "endgame" | "daily" | "mine" | "coach";

function Openings() {
  const [id, setId] = useStored("pgl.mg.ch.opening", OPENINGS[0].id);
  const o = OPENINGS.find((x) => x.id === id) ?? OPENINGS[0];
  const states = useMemo(() => { const out: Chess[] = [chNew()]; for (const m of o.moves) { const mv = chSanMove(out[out.length - 1], m); if (!mv) break; out.push(chPlay(out[out.length - 1], mv)); } return out; }, [o]);
  const [k, setK] = useState(states.length - 1);
  const [auto, setAuto] = useState(false);
  useEffect(() => { setK(states.length - 1); setAuto(false); }, [states]);
  useEffect(() => {
    if (!auto) return;
    const h = window.setInterval(() => setK((x) => { if (x >= states.length - 1) { setAuto(false); return x; } return x + 1; }), 1100);
    return () => window.clearInterval(h);
  }, [auto, states]);
  const max = states.length - 1;
  return (
    <div className="chx-learn">
      <div className="chx-olist" role="group" aria-label={t("Eröffnungen")}>
        {OPENINGS.map((x) => <button key={x.id} type="button" aria-pressed={x.id === o.id} className={x.id === o.id ? "on" : ""} onClick={() => setId(x.id)}>{t(x.name)}</button>)}
      </div>
      <div className="chx-game chx-ogame">
        <div className="chx-boardcol">
          <Board s={states[k]} />
          <div className="chx-nav">
            <Button size="sm" variant="ghost" icon={<ChevronsLeft size={16} />} aria-label={t("Zum Anfang")} onClick={() => { setAuto(false); setK(0); }} disabled={k === 0} />
            <Button size="sm" variant="ghost" icon={<ChevronLeft size={16} />} aria-label={t("Zurück")} onClick={() => { setAuto(false); setK(Math.max(0, k - 1)); }} disabled={k === 0} />
            <Button size="sm" variant="primary" icon={auto ? <Pause size={16} /> : <PlayIcon size={16} />} aria-label={auto ? t("Pause") : t("Abspielen")} onClick={() => { if (!auto && k >= max) setK(0); setAuto(!auto); }} />
            <Button size="sm" variant="ghost" icon={<ChevronRight size={16} />} aria-label={t("Weiter")} onClick={() => { setAuto(false); setK(Math.min(max, k + 1)); }} disabled={k === max} />
            <Button size="sm" variant="ghost" icon={<ChevronsRight size={16} />} aria-label={t("Zum Ende")} onClick={() => { setAuto(false); setK(max); }} disabled={k === max} />
          </div>
        </div>
        <div className="chx-panel chx-otext">
          <h3>{t(o.name)}</h3>
          <p className="chx-line">{o.moves.map((m, i) => <button key={i} type="button" className={i + 1 === k ? "on" : ""} onClick={() => { setAuto(false); setK(i + 1); }}>{i % 2 === 0 ? `${i / 2 + 1}. ` : ""}{m}</button>)}</p>
          <h4>{t("Grundidee")}</h4><p>{t(o.idea)}</p>
          <h4>{t("Typische Pläne")}</h4><ul>{o.plans.map((p) => <li key={p}>{t(p)}</li>)}</ul>
          <h4>{t("Häufige Fehler")}</h4><ul>{o.mistakes.map((p) => <li key={p}>{t(p)}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}

function Tactics({ list = TACTICS, store = "pgl.mg.ch.tactic" }: { list?: Tactic[]; store?: string }) {
  const TACTICS = list;
  const [i, setI] = useStored(store, 0);
  const x = TACTICS[((i % TACTICS.length) + TACTICS.length) % TACTICS.length];
  const data = useMemo(() => tacticPuzzle(x), [x]);
  return (
    <div className="chx-mine">
      <div className="chx-mine-bar">
        <span className="muted">{t(x.theme)} · {t("Aufgabe {a} von {b}").replace("{a}", String(TACTICS.indexOf(x) + 1)).replace("{b}", String(TACTICS.length))}</span>
        <Button size="sm" icon={<ChevronRight size={14} />} onClick={() => setI(TACTICS.indexOf(x) + 1)}>{t("Nächste")}</Button>
      </div>
      <Puzzle key={x.id} data={data} after={<div className="chx-after"><p>{t(x.explain)}</p></div>} />
    </div>
  );
}

export default function LearnTab({ goAnalyse }: { goAnalyse: () => void }) {
  const [v, setV] = useStored<View>("pgl.mg.ch.learn", "openings");
  return (
    <>
      <Seg label={t("Lernen")} value={v} onChange={setV} small options={[{ id: "coach", label: t("Trainer") }, { id: "openings", label: t("Eröffnungen") }, { id: "tactics", label: t("Taktik") }, { id: "midgame", label: t("Mittelspiel") }, { id: "endgame", label: t("Endspiel") }, { id: "daily", label: t("Tagesaufgabe") }, { id: "mine", label: t("Eigene Fehler") }]} />
      {v === "openings" && <Openings />}
      {v === "tactics" && <Tactics />}
      {v === "midgame" && <Tactics key="mid" list={MIDGAME} store="pgl.mg.ch.midgame" />}
      {v === "endgame" && <Endgames />}
      {v === "daily" && <Puzzle />}
      {v === "coach" && <Coach goAnalyse={goAnalyse} goMine={() => setV("mine")} />}
      {v === "mine" && <MyMistakes goAnalyse={goAnalyse} />}
    </>
  );
}
