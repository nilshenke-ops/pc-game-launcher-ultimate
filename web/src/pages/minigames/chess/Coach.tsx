// "Trainer": analyses your latest Chess.com or Lichess games one after another in this browser and says what to work on.
import { useEffect, useMemo, useRef, useState } from "react";
import { GraduationCap, Play, Square } from "lucide-react";
import { t } from "../../../lib/i18n";
import { Button } from "../../../components/ui";
import { chFen } from "../../../lib/minigames3";
import { chParsePgn, chUciMove } from "../../../lib/chess-pgn";
import { chSan } from "../../../lib/minigames3";
import { chessComGames, lichessGames, OnlineError, type OnlineGame } from "../../../lib/chess-online";
import { addMistakes, loadEvals, saveEvals, type StoredEval } from "../../../lib/chess-library";
import { coachStats, MOTIF_LABEL, PHASE_LABEL, type CoachGame, type Motif, type Phase } from "../../../lib/chess-coach";
import { Stockfish } from "../../../lib/stockfish";
import { useStored } from "../shared";

const COUNT = 10;
export default function Coach({ goAnalyse, goMine }: { goAnalyse: () => void; goMine: () => void }) {
  const [cc] = useStored("pgl.mg.ch.ccAccount", ""), [li] = useStored("pgl.mg.ch.liAccount", ""), name = cc || li, kind = cc ? "chesscom" : "lichess";
  const [done, setDone] = useState<CoachGame[]>([]), [run, setRun] = useState<{ n: number; of: number; part: number } | null>(null), [err, setErr] = useState("");
  const job = useRef(0), sf = useRef<Stockfish | null>(null);
  useEffect(() => () => { job.current++; sf.current?.quit(); sf.current = null; }, []);
  const stats = useMemo(() => (done.length ? coachStats(done) : null), [done]);

  const start = async () => {
    const id = ++job.current; setErr(""); setDone([]); setRun({ n: 0, of: COUNT, part: 0 });
    try {
      const games = (kind === "chesscom" ? await chessComGames(name, undefined, 30) : await lichessGames(name, undefined, 20)).map((o: OnlineGame) => ({ o, g: chParsePgn(o.pgn), me: (o.white.name.toLowerCase() === name.toLowerCase() ? "w" : "b") as "w" | "b" }))
        .filter((x) => x.g.san.length >= 12 && !x.g.tags.FEN && x.g.start.full === 1 && x.g.start.turn === "w").slice(0, COUNT);
      if (!games.length) { setErr(t("Keine Partien gefunden")); return; }
      const e = (sf.current ??= new Stockfish()), out: CoachGame[] = [];
      for (let n = 0; n < games.length; n++) {
        const { o, g, me } = games[n]; let ev = loadEvals(g.san) as StoredEval[] | null;
        if (!ev) {
          ev = [];
          for (let k = 0; k < g.states.length; k++) {
            if (id !== job.current) return; const s = g.states[k];
            if (s.over) ev.push({ cp: s.over.winner === "w" ? 1000 : s.over.winner === "b" ? -1000 : 0, mate: null });
            else { const r = await e.run(chFen(s), "go depth 11 movetime 160"), m = r.best ? chUciMove(s, r.best) : null; ev.push({ cp: r.cp, mate: r.mate, best: m ? chSan(s, m) : undefined, bestUci: r.best ?? undefined }); }
            if (k % 4 === 0) setRun({ n, of: games.length, part: k / g.states.length });
          }
          saveEvals(g.san, ev);
        }
        if (id !== job.current) return;
        out.push({ id: o.id, at: o.date, san: g.san, me, result: o.result, evals: ev }); setDone([...out]); setRun({ n: n + 1, of: games.length, part: 0 });
      }
      addMistakes(coachStats(out).mistakes);
    } catch (x) { if (id === job.current) setErr(x instanceof OnlineError ? t(x.message) : t("Das hat nicht geklappt – bitte nochmal versuchen.")); }
    finally { if (id === job.current) setRun(null); }
  };
  const stop = () => { job.current++; sf.current?.cancel(); setRun(null); };

  if (!name) return <div className="chx-puz-msg"><p className="muted">{t("Verbinde zuerst deinen Chess.com- oder Lichess-Namen. Dann schaue ich mir deine letzten Partien an.")}</p><Button variant="primary" onClick={goAnalyse}>{t("Namen eingeben")}</Button></div>;
  const pct = run ? Math.round(((run.n + run.part) / run.of) * 100) : 0, max = (o: Record<string, number>) => Math.max(1, ...Object.values(o));
  const bars = <K extends string>(o: Record<K, number>, label: Record<K, string>) => (Object.keys(o) as K[]).map((k) => <li key={k}><span>{t(label[k])}</span><i style={{ width: `${(o[k] / max(o)) * 100}%` }} /><b>{o[k]}</b></li>);
  return (
    <div className="chx-coachp">
      <div className="chx-card"><GraduationCap size={22} /><div className="grow"><b>{t("Trainer für {n}", { n: name })}</b><span className="muted">{t("Prüft deine letzten {n} Partien mit Stockfish in diesem Browser. Das dauert ein paar Minuten, beim nächsten Mal geht es schneller.", { n: COUNT })}</span></div>
        {run ? <Button icon={<Square size={15} />} onClick={stop}>{t("Anhalten")}</Button> : <Button variant="primary" icon={<Play size={15} />} onClick={() => void start()}>{stats ? t("Neu prüfen") : t("Los geht's")}</Button>}</div>
      {run && <><div className="chx-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div><p className="tiny muted">{t("Partie {a} von {b}", { a: Math.min(run.n + 1, run.of), b: run.of })}</p></>}
      {err && <p className="chx-err" role="alert">{err}</p>}
      {stats && (
        <>
          <p className="chx-coachp-tip">{stats.advice}</p>
          <div className="chx-ratings"><div className="chx-rate"><small>{t("Genauigkeit")}</small><b>{stats.accuracy} %</b><span>{t("Schnitt")}</span></div><div className="chx-rate"><small>{t("Gewonnen")}</small><b>{stats.won}</b><span>{t("von {n}", { n: stats.games })}</span></div><div className="chx-rate"><small>{t("Fehler")}</small><b>{stats.mistakes.length}</b><span>{t("in {n} Partien", { n: stats.games })}</span></div></div>
          <h3>{t("Deine häufigsten Fehler")}</h3><ul className="chx-bars">{bars<Motif>(stats.motifs, MOTIF_LABEL)}</ul>
          <h3>{t("Wann sie passieren")}</h3><ul className="chx-bars">{bars<Phase>(stats.phases, PHASE_LABEL)}</ul>
          {stats.trend.length > 1 && <><h3>{t("Genauigkeit, älteste zuerst")}</h3><div className="chx-trend" role="img" aria-label={stats.trend.map((x) => `${x.acc} %`).join(", ")}>{stats.trend.map((x, i) => <span key={i}><i style={{ height: `${Math.max(6, x.acc)}%` }} /><small>{x.acc}</small></span>)}</div></>}
          {!run && stats.mistakes.length > 0 && <Button variant="primary" onClick={goMine}>{t("{n} Aufgaben aus deinen Fehlern üben", { n: stats.mistakes.length })}</Button>}
        </>
      )}
    </div>
  );
}
