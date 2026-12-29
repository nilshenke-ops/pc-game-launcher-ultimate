// One page per big group: everything that belongs together as tiles. Keeps the menu short.
import { Link } from "react-router-dom";
import { t } from "../lib/i18n";
import { HUBS, navItems } from "../lib/nav";
import { PageHead } from "../components/ui";

export default function HubPage({ hub }: { hub: string }) {
  const items = navItems(), self = items.find((i) => i.path === hub)!, inside = HUBS[hub].map((p) => items.find((i) => i.path === p)).filter((i) => !!i);
  return (
    <div className="stack">
      <PageHead title={self.label} text={t("Tippe auf eine Kachel.")} />
      <div className="hub-grid">{inside.map((i) => (
        <Link key={i.path} to={i.path} className="hub-tile"><span className="hub-ic"><i.icon size={26} /></span><b>{i.label}</b></Link>
      ))}</div>
    </div>
  );
}
