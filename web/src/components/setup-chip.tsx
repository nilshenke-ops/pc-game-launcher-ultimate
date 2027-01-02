// While the setup runs and another page is open: the way back.
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, X } from "lucide-react";
import { t } from "../lib/i18n";
import { setSetup, useSetup } from "../lib/setup";
export default function SetupChip() {
  const s = useSetup(), loc = useLocation(); if (!s.on || s.done || !["/profile", "/connect", "/updates", "/pair"].includes(loc.pathname)) return null;
  return <div className="setup-chip"><Link to="/einrichtung"><ArrowLeft size={16} aria-hidden /> {t("Zurück zur Einrichtung")}</Link><button type="button" aria-label={t("Schließen")} onClick={() => setSetup({ on: false })}><X size={15} /></button></div>;
}
