import { PartyPopper, X } from "lucide-react";
import { Link } from "react-router-dom";
import { t } from "../lib/i18n";
import { useConn } from "../lib/hooks";
import { session } from "../lib/design-account";
import { setSetup, useSetup } from "../lib/setup";
import { Button } from "./ui";

/** On the home page until it is done or put away. */
export function SetupOffer() {
  const st = useSetup(), conn = useConn(); if (st.done || conn.me?.isLocal || (session() && conn.auth === "ok")) return null;
  return <div className="setup-offer"><PartyPopper size={20} aria-hidden /><div className="grow"><b>{t("Nexus einrichten")}</b><small className="muted">{t("Vier kurze Schritte: Konto, PC, Klingeln, Freunde.")}</small></div><Link className="btn primary" to="/einrichtung">{t("Los")}</Link><Button size="sm" variant="ghost" icon={<X size={16} />} aria-label={t("Nicht mehr anzeigen")} onClick={() => setSetup({ done: true, on: false })} /></div>;
}
