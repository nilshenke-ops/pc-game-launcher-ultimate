// "Meine Spiele": everything one can play right here, on one page. The big games first, then the small ones.
import { Link } from "react-router-dom";
import { t } from "../lib/i18n";
import { navItems } from "../lib/nav";
import { PageHead } from "../components/ui";
import { OwnBrowserGame } from "./OwnBrowserGame";
import { OwnGamesView } from "./OwnGames";

export default function MyGames() {
  const small = ["/minispiele", "/aim", "/kahoot"].flatMap((p) => navItems().filter((i) => i.path === p));
  return (
    <div className="stack">
      <PageHead title={t("Meine Spiele")} />
      <OwnBrowserGame search="" />
      <h2>{t("Kleine Spiele & Training")}</h2>
      <div className="hub-grid">{small.map((i) => <Link key={i.path} to={i.path} className="hub-tile"><span className="hub-ic"><i.icon size={26} /></span><b>{i.label}</b></Link>)}</div>
      <OwnGamesView search="" />
    </div>
  );
}
