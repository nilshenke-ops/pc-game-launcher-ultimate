import { Download, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { t } from "../lib/i18n";
import { matchGame } from "../lib/mg-hub";
import cover from "./absaufen-cover.webp";
import "./own-browser-game.css";

/** ABSAUFEN! at the top of "Meine Spiele": part of this website, so it needs neither the PC program nor a download. */
export function OwnBrowserGame({ search }: { search: string }) {
  if (!matchGame(search, ["ABSAUFEN!", "absaufen koop coop 3d kasino casino dampfer taucher schiff browser"])) return null;
  return (
    <article className="obg" data-testid="own-absaufen">
      <Link to="/spiele/absaufen" className="obg-pic" aria-label={t("ABSAUFEN! spielen")}><img src={cover} alt="" width={960} height={540} /></Link>
      <div className="obg-txt">
        <h2>ABSAUFEN!</h2>
        <p>{t("Ein Kasinodampfer sinkt, und ihr teilt euch eine Kasse. 3D-Koop für 1 bis 6 Leute mit acht verrückten Tischen.")}</p>
        <div className="obg-go">
          <Link to="/spiele/absaufen" className="btn primary"><Play size={17} />{t("Jetzt spielen")}</Link>
          <Link to="/spiele/absaufen?laden=1" className="btn ghost"><Download size={16} />{t("Herunterladen (freiwillig)")}</Link>
        </div>
        <p className="tiny muted">{t("Läuft direkt im Browser. Am besten am Computer mit Tastatur und Maus. Auf Handy und iPad im Querformat, mit den Fingern oder einem Controller.")}</p>
      </div>
    </article>
  );
}
