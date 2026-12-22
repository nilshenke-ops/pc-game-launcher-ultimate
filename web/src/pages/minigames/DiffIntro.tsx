// Start screen of the arcade games (3.134, restyled 3.136): dark title band, light panel with a face that gets angrier, a fat difficulty slider and a big play pill.
import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { portalRoot } from "./shared";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { t } from "../../lib/i18n";

const TONES = ["#34d399", "#fbbf24", "#fb5b57", "#4f5bbf"];
export function Face({ level, tone }: { level: number; tone: string }) {
  const angry = level >= 2, mouth = [<path key="m" d="M40 66 Q50 76 60 66" />, <path key="m" d="M41 68 H59" />, <path key="m" d="M42 70 Q50 63 58 70" />, <path key="m" d="M40 72 Q50 60 60 72" />][level] ?? null;
  return (
    <svg viewBox="0 0 100 100" width="90" height="90" aria-hidden>
      {level >= 2 && <><path d="M18 48 Q8 18 28 12 Q26 32 34 40Z" fill="#000" /><path d="M82 48 Q92 18 72 12 Q74 32 66 40Z" fill="#000" /></>}
      <circle cx="50" cy="54" r="38" fill="#000" /><circle cx="50" cy="54" r="32" fill={tone} />
      <g fill="#000"><ellipse cx="38" cy="50" rx="7" ry={angry ? 5 : 7} /><ellipse cx="62" cy="50" rx="7" ry={angry ? 5 : 7} /></g>
      {angry && <g stroke="#000" strokeWidth="5" strokeLinecap="round"><path d="M28 36 L44 44" /><path d="M72 36 L56 44" /></g>}
      <g fill="none" stroke="#000" strokeWidth="4" strokeLinecap="round">{mouth}</g>
    </svg>
  );
}
export function DiffIntro({ title, text, labels, index, onIndex, onPlay, extra, art, hero, wait }: { /** the play button waits, e.g. for a second player online */ wait?: boolean; title: string; text: string; labels: string[]; index: number; onIndex: (i: number) => void; onPlay: () => void; extra?: ReactNode; art?: ReactNode; hero?: string }) {
  const tone = TONES[index] ?? TONES[0], [help, setHelp] = useState(false), nav = useNavigate();
  const fill = labels.length > 1 ? `${(index / (labels.length - 1)) * 82 + 12}%` : "100%";
  return createPortal(
    <div className="di-wrap" style={{ "--tone": tone, "--fill": fill } as React.CSSProperties}>
      <div className="di-head" data-hero={hero ? "1" : undefined} style={hero ? ({ "--hero": `url(${hero})` } as React.CSSProperties) : undefined}>
        <button type="button" className="di-back" onClick={() => nav("/minispiele")} aria-label={t("Zurück")}><ArrowLeft size={22} /></button>
        {art && <div className="di-art" aria-hidden>{art}</div>}
        <h2>{t(title)}</h2>
        <p>{t(text)}</p>
      </div>
      <div className="di-body">
        <div className="di-face"><Face level={index} tone={tone} /></div>
        <h3 className="di-level">{t(labels[index])}</h3>
        <input type="range" min={0} max={labels.length - 1} step={1} value={index} onChange={(e) => onIndex(Number(e.target.value))} aria-label={t("Schwierigkeit")} className="di-slider" />
        <p className="di-cap">{t("Passe die Schwierigkeit mit dem Regler an")}</p>
        {extra}
        <div className="di-row">
          <button type="button" className="di-play" onClick={onPlay} disabled={wait}>{t("Spielen")}</button>
          <button type="button" className="di-help" onClick={() => setHelp(!help)} aria-label={t("Hilfe")} aria-pressed={help}>?</button>
        </div>
        {help && <p className="di-cap" style={{ fontWeight: 600 }}>{t(text)}</p>}
      </div>
    </div>,
    portalRoot(),
  );
}
