// Start screen of the 3.134 games: title, how it works, a difficulty slider with a face that gets angrier, and a play button.
import type { ReactNode } from "react";
import { Angry, Frown, Meh, Play, Smile } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";

const FACES = [Smile, Meh, Frown, Angry];
const TONES = ["#34d399", "#fbbf24", "#fb923c", "#f43f5e"];
export function DiffIntro({ title, text, labels, index, onIndex, onPlay, extra, art }: { title: string; text: string; labels: string[]; index: number; onIndex: (i: number) => void; onPlay: () => void; extra?: ReactNode; art?: ReactNode }) {
  const Face = FACES[index] ?? Smile, tone = TONES[index] ?? TONES[0];
  return (
    <div className="di-wrap">
      {art && <div className="di-art" aria-hidden>{art}</div>}
      <h2>{t(title)}</h2>
      <p className="di-text">{t(text)}</p>
      <div className="di-card" style={{ "--tone": tone } as React.CSSProperties}>
        <div className="di-level"><b>{t(labels[index])}</b><Face size={30} /></div>
        <input type="range" min={0} max={labels.length - 1} step={1} value={index} onChange={(e) => onIndex(Number(e.target.value))} aria-label={t("Schwierigkeit")} className="di-slider" />
        <div className="di-ticks">{labels.map((l, i) => <button key={l} type="button" className={i === index ? "on" : ""} onClick={() => onIndex(i)}>{t(l)}</button>)}</div>
        <small>{t("Passe die Schwierigkeit mit dem Regler an")}</small>
      </div>
      {extra}
      <Button variant="primary" size="lg" icon={<Play size={18} />} onClick={onPlay}>{t("Spielen")}</Button>
    </div>
  );
}
