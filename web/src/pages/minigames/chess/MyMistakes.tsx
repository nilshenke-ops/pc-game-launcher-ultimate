// "Eigene Fehler": positions from your own analysed games in which you missed the best move – find it now.
import { useMemo, useState } from "react";
import { ChevronRight, Trash2 } from "lucide-react";
import { t } from "../../../lib/i18n";
import { Button } from "../../../components/ui";
import { loadMistakes, mistakePuzzle, removeMistake } from "../../../lib/chess-library";
import Puzzle from "./Puzzle";

export default function MyMistakes({ goAnalyse }: { goAnalyse: () => void }) {
  const [n, setN] = useState(0);
  const [i, setI] = useState(0);
  const list = useMemo(() => loadMistakes(), [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const m = list[i % Math.max(1, list.length)];
  const data = useMemo(() => (m ? mistakePuzzle(m) : undefined), [m]);
  if (!m || !data) return (
    <div className="chx-puz-msg">
      <p className="muted">{t("Noch keine Fehler gespeichert. Analysiere eine deiner Partien – deine Fehler und groben Fehler landen automatisch hier als Aufgaben.")}</p>
      <Button variant="primary" onClick={goAnalyse}>{t("Partie analysieren")}</Button>
    </div>
  );
  return (
    <div className="chx-mine">
      <div className="chx-mine-bar">
        <span className="muted">{t("Aufgabe {a} von {b}").replace("{a}", String((i % list.length) + 1)).replace("{b}", String(list.length))}</span>
        <Button size="sm" icon={<ChevronRight size={14} />} onClick={() => setI(i + 1)} disabled={list.length < 2}>{t("Nächste")}</Button>
        <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} onClick={() => { removeMistake(m.id); setN(n + 1); }}>{t("Gelöst – entfernen")}</Button>
      </div>
      <Puzzle key={m.id} data={data} after={
        <div className="chx-after">
          <p><b>{t("In deiner Partie")}:</b> {m.played} {"→"} <b>{t("Stockfish wollte")}:</b> {m.bestSan}</p>
          <p className="muted">{t("Der Zug in der Partie kostete etwa {n} % Gewinnchance.").replace("{n}", String(m.loss))}</p>
        </div>
      } />
    </div>
  );
}
