// One page per big group: everything that belongs together as tiles. Keeps the menu short.
import { Link } from "react-router-dom";
import { t } from "../lib/i18n";
import { HUBS, navItems } from "../lib/nav";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useHubHidden } from "../lib/visits";
import { TidyDialog } from "../components/tidy-dialog";
import { Button, PageHead } from "../components/ui";

export default function HubPage({ hub }: { hub: string }) {
  const items = navItems(), self = items.find((i) => i.path === hub)!, inside = HUBS[hub].map((p) => items.find((i) => i.path === p)).filter((i) => !!i), off = useHubHidden(), [tidy, setTidy] = useState(false), [all, setAll] = useState(false), gone = inside.filter((i) => off.includes(i.path)).length;
  return (
    <div className="stack">
      <PageHead title={self.label} text={t("Tippe auf eine Kachel.")} />
      <div className="hub-grid">{inside.filter((i) => all || !off.includes(i.path)).map((i) => (
        <Link key={i.path} to={i.path} className="hub-tile"><span className="hub-ic"><i.icon size={26} /></span><b>{i.label}</b></Link>
      ))}</div>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}><Button size="sm" variant="ghost" icon={<Sparkles size={15} />} onClick={() => setTidy(true)}>{t("Aufräumen")}</Button>{gone > 0 && <Button size="sm" variant="ghost" onClick={() => setAll(!all)}>{all ? t("Ausgeblendete verbergen") : t("{n} ausgeblendet, anzeigen", { n: gone })}</Button>}</div>
      {tidy && <TidyDialog onClose={() => setTidy(false)} />}
    </div>
  );
}
