// Welt-Raten, "Andere Seiten" (3.210): play with people who are on OpenGuessr. The original site runs unchanged inside the page –
// its own rooms, its own adverts – and only after a click. Its terms neither offer nor forbid this, and it sends no frame lock.
// WorldGuessr forbids embedding in its terms and GeoGuessr blocks it technically (frame-ancestors), so they are only explained here: nothing in this view leads away from the page.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { DoorOpen, Play, X } from "lucide-react";
import { Button } from "../../components/ui";
import { t } from "../../lib/i18n";
import { openGuessrCode, openGuessrUrl } from "../../lib/welt";

export default function WorldSites() {
  const [text, setText] = useState(""), [src, setSrc] = useState("");
  const code = openGuessrCode(text), full = code.length === 6;
  const open = (url: string) => { if (document.fullscreenElement) void document.exitFullscreen().catch(() => {}); setSrc(url); };
  useEffect(() => { if (!src) return; document.body.classList.add("wt-on"); return () => document.body.classList.remove("wt-on"); }, [src]);
  return (
    <div className="wt-sites">
      <section className="wt-site main">
        <h3>OpenGuessr</h3>
        <p>{t("Hier spielst du mit und gegen Leute, die gerade auf openguessr.com sind. Das Original läuft dabei direkt in dieser Seite.")}</p>
        <form className="wt-join" onSubmit={(e) => { e.preventDefault(); if (full) open(openGuessrUrl(code)); }}>
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Raumcode oder Link")} aria-label={t("OpenGuessr-Raumcode oder Link")} autoComplete="off" spellCheck={false} />
          <Button type="submit" variant="primary" icon={<DoorOpen size={17} />} disabled={!full}>{t("Raum beitreten")}</Button>
          <Button icon={<Play size={17} />} onClick={() => open(openGuessrUrl(""))}>{t("OpenGuessr öffnen")}</Button>
        </form>
        <ul>
          <li><b>{t("Mit Freunden:")}</b> {t("Multiplayer → Host → Create room. Den Code gibst du weiter; deine Freunde können auf openguessr.com oder hier beitreten. Ein Konto ist nicht nötig.")}</li>
          <li><b>{t("Gegen Fremde:")}</b> {t("Multiplayer → Duel. Dafür verlangt OpenGuessr ein kostenloses Konto.")}</li>
        </ul>
        <p className="tiny muted">{t("Beim Öffnen lädt dein Browser openguessr.com mit Werbung und Cookies; es gelten deren Regeln. Punkte und Rekorde bleiben dort. Diese Seite gehört nicht zu OpenGuessr.")}</p>
      </section>
      <section className="wt-site">
        <h3>{t("Warum nicht auch WorldGuessr und GeoGuessr?")}</h3>
        <p>{t("WorldGuessr verbietet das Einbinden in andere Seiten, GeoGuessr sperrt es technisch. Mit Leuten von dort kannst du deshalb von hier aus nicht spielen. Lade sie stattdessen zu Welt-Raten ein oder triff sie in einem OpenGuessr-Raum.")}</p>
      </section>
      {src && createPortal(
        <div className="wt-stage wt-ext" role="dialog" aria-label="OpenGuessr">
          <div className="wt-ext-bar">
            <button type="button" className="wt-btn" onClick={() => setSrc("")} aria-label={t("OpenGuessr schließen")}><X size={19} /></button>
            <b>OpenGuessr</b><span>openguessr.com</span>
          </div>
          {/* no allow-top-navigation: an advert in there must not be able to replace this page */}
          <iframe title="OpenGuessr" src={src} allow="fullscreen; autoplay; clipboard-write; accelerometer; gyroscope" sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox" referrerPolicy="strict-origin-when-cross-origin" />
        </div>, document.body)}
    </div>
  );
}
