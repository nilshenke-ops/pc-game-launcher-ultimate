// The end of a game as a card over the board (like Chess.com): result, reason, rematch, analysis. It sits above the board
// so it is seen on a phone too – the old result line was below the fold. Confetti and sound only for a win.
import { createPortal } from "react-dom";
import { useEffect } from "react";
import { Crown, Handshake, LineChart, RefreshCw, RotateCcw, Swords, X } from "lucide-react";
import { t } from "../../../lib/i18n";
import { Button } from "../../../components/ui";
import { openingOf } from "../../../lib/chess-learn";
import { clipSound, confetti, sfx } from "../fx";
import { buzz, portalRoot } from "../shared";

export type RematchState = "none" | "sent" | "got" | "declined";
interface Props {
  kind: "win" | "lose" | "draw"; title: string; reason: string; opponent: string; san: string[]; online: boolean; rematch: RematchState; peerGone?: boolean; mate?: boolean;
  onRematch: () => void; onAccept: () => void; onDecline: () => void; onNew: () => void; onAnalyse: () => void; onClose: () => void;
}

export default function GameOver(p: Props) {
  const { kind } = p;
  useEffect(() => {
    buzz(kind === "win" ? [30, 60, 30, 60, 60] : kind === "lose" ? 160 : 40);
    if (kind === "win") { if (p.mate) clipSound("all-i-do-is-win"); else sfx("win"); confetti(); } else if (kind === "lose") { if (p.mate) clipSound("loser-tune"); else sfx("lose"); } else sfx("draw");
  }, [kind]);
  const opening = openingOf(p.san);
  const Icon = kind === "win" ? Crown : kind === "draw" ? Handshake : Swords;
  return createPortal(
    <div className="chx-over-wrap" role="dialog" aria-modal="true" aria-label={p.title}>
      <div className={`chx-over ${kind}`}>
        <button type="button" className="chx-over-x" aria-label={t("Schließen")} onClick={p.onClose}><X size={18} /></button>
        <span className="chx-over-ico"><Icon size={34} /></span>
        <h3>{p.title}</h3>
        <p className="chx-over-why">{p.reason}</p>
        <dl className="chx-over-stats">
          <div><dt>{t("Gegner")}</dt><dd>{p.opponent}</dd></div>
          <div><dt>{t("Züge")}</dt><dd>{Math.ceil(p.san.length / 2)}</dd></div>
          {opening && <div><dt>{t("Eröffnung")}</dt><dd>{t(opening)}</dd></div>}
        </dl>
        {p.rematch === "got" ? (
          <div className="chx-over-offer"><b>{t("Dein Gegner bietet eine Revanche an")}</b>
            <div className="chx-over-btns"><Button variant="primary" icon={<RefreshCw size={16} />} onClick={p.onAccept}>{t("Annehmen")}</Button><Button variant="ghost" onClick={p.onDecline}>{t("Ablehnen")}</Button></div></div>
        ) : (
          <div className="chx-over-btns">
            <Button variant="primary" icon={<RefreshCw size={16} />} onClick={p.onRematch} disabled={p.rematch === "sent" || p.peerGone}>
              {p.rematch === "sent" ? t("Warte auf Antwort …") : t("Revanche")}</Button>
            <Button icon={<LineChart size={16} />} onClick={p.onAnalyse}>{t("Analysieren")}</Button>
            <Button variant="ghost" icon={<RotateCcw size={16} />} onClick={p.onNew}>{t(p.online ? "Neues Spiel (gleiche Farben)" : "Neues Spiel")}</Button>
          </div>
        )}
        {p.rematch === "declined" && <p className="tiny muted">{t("Dein Gegner hat die Revanche abgelehnt.")}</p>}
        {p.online && p.peerGone && <p className="tiny muted">{t("Dein Gegner ist nicht mehr da.")}</p>}
      </div>
    </div>, portalRoot());
}
