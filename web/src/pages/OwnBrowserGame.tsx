import { Download, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { t } from "../lib/i18n";
import { matchGame } from "../lib/mg-hub";
import absaufen from "./absaufen-cover.webp";
import gezeitenwerk from "./gezeitenwerk-cover.webp";
import nullpegel from "./nullpegel-cover.webp";
import "./own-browser-game.css";

/** The big games at the top of "Meine Spiele": part of this website, so they need neither the PC program nor a download. */
export function OwnBrowserGame({ search }: { search: string }) {
  const games = [
    { id: "gezeitenwerk", name: "Gezeitenwerk", cover: gezeitenwerk, words: "gezeitenwerk fabrik factory bauen automatisieren satisfactory bänder 3d erkunden leuchtturm mond gezeiten browser",
      text: t("Gestrandet auf einem Mond, dessen Meer alle paar Minuten kommt und geht. Baue eine Fabrik, repariere fünf Leuchttürme und hole eine verlorene Flotte heim."),
      hint: t("Läuft direkt im Browser und speichert auf diesem Gerät. Am besten am Computer mit Tastatur und Maus oder mit einem Controller.") },
    { id: "nullpegel", name: "Nullpegel", cover: nullpegel, words: "nullpegel shooter fps taktik 5v5 fünf gegen fünf bots online 3d resonator browser",
      text: t("Taktischer 5-gegen-5-Shooter an der Küste: Resonator anbringen oder abschalten. Allein gegen Bots oder online mit bis zu 8 Leuten."),
      hint: t("Läuft direkt im Browser. Am besten am Computer mit Tastatur und Maus, auf Handy und iPad mit Touch-Knöpfen.") },
    { id: "absaufen", name: "ABSAUFEN!", cover: absaufen, words: "absaufen koop coop 3d kasino casino dampfer taucher schiff browser",
      text: t("Ein Kasinodampfer sinkt, und ihr teilt euch eine Kasse. 3D-Koop für 1 bis 6 Leute mit 19 verrückten Tischen."),
      hint: t("Läuft direkt im Browser. Am besten am Computer mit Tastatur und Maus. Auf Handy und iPad im Querformat, mit den Fingern oder einem Controller.") },
  ].filter((g) => matchGame(search, [g.name, g.words]));
  return <>{games.map((g) => (
    <article key={g.id} className={`obg ${g.id}`} data-testid={`own-${g.id}`}>
      <Link to={`/spiele/${g.id}`} className="obg-pic" aria-label={t("{name} spielen", { name: g.name })}><img src={g.cover} alt="" width={960} height={540} /></Link>
      <div className="obg-txt">
        <h2>{g.name}</h2>
        <p>{g.text}</p>
        <div className="obg-go">
          <Link to={`/spiele/${g.id}`} className="btn primary"><Play size={17} />{t("Jetzt spielen")}</Link>
          {g.id !== "gezeitenwerk" && <Link to={`/spiele/${g.id}?laden=1`} className="btn ghost"><Download size={16} />{t("Herunterladen (freiwillig)")}</Link>}
        </div>
        <p className="tiny muted">{g.hint}</p>
      </div>
    </article>
  ))}</>;
}
