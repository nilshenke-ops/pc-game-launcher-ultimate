// Home widget "Geräte wecken": the gaming PC and the favourites with a start button – also while the PC is off.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Power } from "lucide-react";
import { t } from "../lib/i18n";
import { toast, useConn } from "../lib/hooks";
import { kindOf, lookAround, useLan, wakeDevices } from "../lib/lan-wake";
import { DeviceArt } from "./device-art";
import WakeQuick from "./wake-quick";

export default function WakeWidget() {
  const { devices, live, via, settings } = useLan(), conn = useConn(), ready = via === "app" || via === "pc";
  const list = [...devices].sort((a, b) => Number(!!b.main) - Number(!!a.main) || Number(b.fav) - Number(a.fav)).slice(0, 4), pcOn = conn.phase === "online" && conn.auth === "ok";
  useEffect(() => { if (!ready) return; const look = () => { if (document.visibilityState === "visible") void lookAround(); }; look(); const timer = window.setInterval(look, settings.refresh * 1000); return () => window.clearInterval(timer); }, [ready, settings.refresh, devices.length]);
  if (!list.length) return <div className="stack-xs"><p className="small muted" style={{ margin: 0 }}>{t("Noch kein Gerät")}</p><Link className="btn sm" to="/wake">{t("Gerät hinzufügen")}</Link></div>;
  return (
    <div className="wake-widget">
      {list.map((d) => {
        const l = live.get(d.id), on = (l?.ms ?? -1) >= 0 || (!!d.main && pcOn), waking = !on && !!l?.wake && Date.now() - l.wake < 180_000;
        return <div key={d.id} className="lan-row"><Link to="/wake" className="lan-main"><DeviceArt kind={kindOf(d)} on={on} size={40} /><span><b>{d.name}</b><small className={on ? "s-on" : waking ? "s-wake" : "s-off"}><i aria-hidden />{on ? t("An") : waking ? t("Wird eingeschaltet …") : l?.ms === undefined ? t("Status unbekannt") : t("Aus")}</small></span></Link>
          {ready ? <button type="button" className="lan-power" aria-label={t("{n} einschalten", { n: d.name })} disabled={on} onClick={() => void wakeDevices([d]).catch((e: Error) => toast(e.message, "error"))}><Power size={19} /></button> : d.main ? <WakeQuick /> : null}</div>;
      })}
      {!ready && <Link className="tiny" to="/wake">{t("Direkt wecken geht mit der Nexus-App")} →</Link>}
    </div>
  );
}
