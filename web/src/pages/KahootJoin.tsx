import { useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Gamepad, X } from "lucide-react";
import "./kahoot-join.css";
import { t } from "../lib/i18n";
import { validPin } from "../lib/kahoot-bots";
import { PageHead, Card } from "../components/ui";
import { KahootBotsPanel } from "./KahootBots";

/** Kahoot game PIN → the official kahoot.it join page with the PIN filled in; the bot form sits right below on this page. */
export const kahootUrl = (pin: string) => `https://kahoot.it/?pin=${encodeURIComponent(pin)}&refer_method=link`;

export default function KahootJoin() {
  const [pin, setPin] = useState(""), [playing, setPlaying] = useState<string | null>(null);
  const clean = pin.replace(/\D/g, "").slice(0, 10), ok = validPin(clean);
  const join = () => { if (ok) setPlaying(clean); };
  return (
    <>
      <PageHead eyebrow={t("Spielen")} title={t("Kahoot beitreten")} text={t("Gib die Spiel-PIN ein – Kahoot öffnet sich direkt hier auf der Seite, dann nur noch deinen Namen eingeben. Darunter: Bots mit Namen und Anzahl beitreten und die Fragen beantworten lassen.")} />
      <div className="stack">
        <Card title={t("Selbst beitreten")} icon={<Gamepad size={18} />}>
          <form onSubmit={(e) => { e.preventDefault(); join(); }} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input className="input grow mono" inputMode="numeric" autoComplete="off" placeholder="123456" aria-label={t("Spiel-PIN")} value={clean} onChange={(e) => setPin(e.target.value)} style={{ fontSize: "1.6rem", letterSpacing: ".2em", minWidth: 0 }} />
            <button className="btn primary" type="submit" disabled={!ok}><Gamepad size={16} /> {t("Beitreten")}</button>
          </form>
          {ok && <div className="row" style={{ marginTop: 10, gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" className="btn sm" onClick={() => window.open(kahootUrl(clean), "_blank", "noopener,noreferrer")}><ExternalLink size={14} /> {t("Lieber in neuem Tab öffnen")}</button>
          </div>}
          <p className="muted" style={{ marginTop: 10 }}>{t("Die PIN steht beim Spielleiter auf dem Bildschirm (meist 6–7 Ziffern). Gespielt wird auf kahoot.it.")}</p>
        </Card>
        <KahootBotsPanel embedded />
      </div>
      {playing && createPortal(
        <div className="khj-play" role="dialog" aria-label={t("Kahoot")}>
          <div className="khj-bar"><span>{t("Kahoot · PIN {p}", { p: playing })}</span><button className="btn sm" onClick={() => setPlaying(null)}><X size={16} /> {t("Schließen")}</button></div>
          <iframe title="Kahoot" src={kahootUrl(playing)} allow="autoplay; fullscreen; clipboard-write" referrerPolicy="no-referrer" />
        </div>, document.body)}
    </>
  );
}
