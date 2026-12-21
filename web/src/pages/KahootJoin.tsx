import { useState } from "react";
import { ExternalLink, Gamepad } from "lucide-react";
import { t } from "../lib/i18n";
import { PageHead, Card } from "../components/ui";

/** Kahoot game PIN → the official kahoot.it join page with the PIN filled in (nothing else: no bots, no answers). */
export const kahootUrl = (pin: string) => `https://kahoot.it/?pin=${encodeURIComponent(pin)}&refer_method=link`;
export const validPin = (pin: string) => /^\d{4,10}$/.test(pin);

export default function KahootJoin() {
  const [pin, setPin] = useState("");
  const clean = pin.replace(/\D/g, "").slice(0, 10), ok = validPin(clean);
  const join = () => { if (ok) window.open(kahootUrl(clean), "_blank", "noopener,noreferrer"); };
  return (
    <>
      <PageHead eyebrow={t("Spielen")} title={t("Kahoot beitreten")} text={t("Gib die Spiel-PIN ein – die offizielle Kahoot-Seite öffnet sich mit der PIN, dann nur noch deinen Namen eingeben.")} />
      <Card title={t("Spiel-PIN")} icon={<Gamepad size={18} />}>
        <form onSubmit={(e) => { e.preventDefault(); join(); }} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input className="input grow mono" inputMode="numeric" autoComplete="off" placeholder="123456" aria-label={t("Spiel-PIN")} value={clean} onChange={(e) => setPin(e.target.value)} style={{ fontSize: "1.6rem", letterSpacing: ".2em", minWidth: 0 }} />
          <button className="btn primary" type="submit" disabled={!ok}><ExternalLink size={16} /> {t("Beitreten")}</button>
        </form>
        <p className="muted" style={{ marginTop: 10 }}>{t("Die PIN steht beim Spielleiter auf dem Bildschirm (meist 6–7 Ziffern). Gespielt wird auf kahoot.it.")}</p>
      </Card>
    </>
  );
}
