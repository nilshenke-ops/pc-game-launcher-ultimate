// The start button right where "Offline" is said (status line, home). Only on devices that may start the PC; elsewhere nothing is shown.
import { useEffect, type ReactNode } from "react";
import { Power } from "lucide-react";
import { t } from "../lib/i18n";
import { toast, useConn } from "../lib/hooks";
import { canWakePc } from "../lib/lan-wake";
import { loadAccess, sendWake, useWake, wakeDone } from "../lib/wake";
import { Button } from "./ui";

export default function WakeQuick({ hero, instead }: { /** shown where the PC cannot be started from here */ instead?: ReactNode; /** the big button of the home page; shows this instead where the PC cannot be started */ hero?: ReactNode }) {
  const w = useWake(), conn = useConn(), online = conn.phase === "online" && conn.auth === "ok";
  useEffect(() => { if (!w.access) void loadAccess(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (online) wakeDone(); }, [online]);
  useEffect(() => { if (hero && w.phase === "failed" && w.error) toast(w.error, "error"); }, [w.phase]); // eslint-disable-line react-hooks/exhaustive-deps
  if (online || !(w.configured || canWakePc())) return hero ?? instead ?? null;
  const text = { idle: t("PC einschalten"), failed: t("Nochmal versuchen"), testing: t("Test läuft …"), sending: t("Wird gestartet …"), sent: t("Wird gestartet …"), booting: t("PC startet gerade"), connecting: t("Verbindung wird hergestellt") }[w.phase], busy = w.phase !== "idle" && w.phase !== "failed";
  if (hero) return <button type="button" className={`hs-start wake-btn ${busy ? "busy" : ""}`} disabled={busy} onClick={() => void sendWake()}><Power size={18} /><span>{text}</span></button>;
  return <><Button size="sm" variant="primary" className={`wake-btn ${busy ? "busy" : ""}`} icon={<Power size={15} />} disabled={busy} onClick={() => void sendWake()}>{text}</Button>{w.phase === "failed" && w.error && <span className="tiny" role="alert" style={{ flexBasis: "100%" }}>{w.error}</span>}</>;
}
