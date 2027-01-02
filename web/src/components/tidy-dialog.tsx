// "Aufräumen": pages that are never opened leave the menu and the group pages. They stay in the search and come back with one tap.
import { useState } from "react";
import { t } from "../lib/i18n";
import { HUBS, NAV_FIXED, navItems } from "../lib/nav";
import { setPrefs, usePrefs } from "../lib/prefs";
import { hubHidden, rareFirst, setHubHidden, useVisits } from "../lib/visits";
import { Button, Modal } from "./ui";
export function TidyDialog({ onClose }: { onClose: () => void }) {
  const items = navItems(), prefs = usePrefs(), v = useVisits(), hubs = new Set(Object.values(HUBS).flat());
  const can = items.filter((i) => !NAV_FIXED.has(i.path) && !(i.path in HUBS) && (hubs.has(i.path) || !i.sub)), off = (p: string) => (hubs.has(p) && hubHidden().includes(p)) || (!hubs.has(p) && prefs.nav.hidden.includes(p));
  const [list] = useState(() => rareFirst(can.map((i) => i.path), v)), [pick, setPick] = useState(() => new Set(list.filter((p) => off(p)))), never = list.filter((p) => !v.p[p]);
  const flip = (p: string) => setPick((s) => { const n = new Set(s); if (n.has(p)) n.delete(p); else n.add(p); return n; });
  const save = () => { const menu = new Set(items.filter((i) => !i.sub).map((i) => i.path)); setHubHidden(list.filter((p) => pick.has(p) && hubs.has(p))); setPrefs((x) => ({ ...x, nav: { ...x.nav, hidden: [...new Set([...x.nav.hidden.filter((p) => !menu.has(p)), ...list.filter((p) => pick.has(p) && menu.has(p))])] } })); onClose(); };
  return (
    <Modal title={t("Aufräumen")} onClose={onClose} footer={<><Button onClick={onClose}>{t("Abbrechen")}</Button><Button variant="primary" onClick={save}>{t("Übernehmen")}</Button></>}>
      <p>{t("Angehakte Seiten verschwinden aus dem Menü und den Sammelseiten. Über die Suche findest du sie weiter.")}</p>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}><Button size="sm" onClick={() => setPick(new Set([...pick, ...never]))}>{t("Alle nie geöffneten anhaken ({n})", { n: never.length })}</Button><Button size="sm" variant="ghost" onClick={() => setPick(new Set())}>{t("Alle wieder zeigen")}</Button></div>
      <p className="muted tiny">{t("Gezählt wird seit {d}, nur auf diesem Gerät.", { d: new Date(v.since).toLocaleDateString() })}</p>
      <ul className="tidy">{list.map((p) => { const i = items.find((x) => x.path === p)!; return <li key={p}><label><input type="checkbox" checked={pick.has(p)} onChange={() => flip(p)} /><i.icon size={17} aria-hidden /><span className="grow">{i.label}</span><small className="muted">{v.p[p] ? t("{n}× geöffnet", { n: v.p[p].n }) : t("nie geöffnet")}</small></label></li>; })}</ul>
    </Modal>
  );
}
