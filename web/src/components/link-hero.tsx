// The connection at a glance: this device, the way, the PC – the way is the real one (conn.via), never guessed.
import { Cloud, Link2, Router, Wifi, WifiOff } from "lucide-react";
import { Link } from "react-router-dom";
import { t } from "../lib/i18n";
import { client } from "../lib/rpc";
import { useConn } from "../lib/hooks";
import { deviceNameNow, ownDevice } from "../lib/device-id";
import { DeviceArt } from "./device-art";
import WakeQuick from "./wake-quick";
import { Button } from "./ui";

export default function LinkHero({ hint }: { hint?: { title: string; text: string } }) {
  const c = useConn(), on = c.phase === "online" && c.auth === "ok", local = !!c.me?.isLocal, pc = c.hello?.info?.pcName ?? client.credentials?.pcName ?? t("Dein PC"), busy = c.phase === "connecting";
  const Icon = !on ? WifiOff : c.via === "lan" ? Wifi : c.via === "cloud" ? Cloud : c.hello?.transport === "relay" ? Router : Wifi;
  const title = local ? t("Du bist direkt am PC") : on ? (c.via === "lan" ? t("Direkt im WLAN verbunden") : c.via === "cloud" ? t("Über die Cloud verbunden") : c.hello?.transport === "relay" ? t("Über das Relay verbunden") : t("Direkt verbunden")) : hint?.title ?? (busy ? t("Verbindung wird aufgebaut …") : t("Nicht verbunden"));
  const text = local ? hint?.text ?? "" : on ? (c.via === "lan" ? t("Ohne Cloud. Verschlüsselt mit deinem Konto.") : c.via === "cloud" ? t("Die Cloud leitet nur weiter, angemeldet wird direkt am PC.") : "") : hint?.text ?? t("Sobald der PC an ist, verbindet sich dieses Gerät von selbst.");
  return (
    <section className={`link-hero ${on ? "on" : ""}`} aria-label={t("Verbindung")}>
      {!local && <div className="link-pic"><figure><DeviceArt kind={ownDevice().auto?.kind ?? "phone"} on size={76} /><figcaption>{deviceNameNow()}</figcaption></figure>
        <div className="link-way" aria-hidden><i /><span><Icon size={18} /></span><i /></div>
        <figure><DeviceArt kind="pc" on={on} size={76} /><figcaption>{pc}</figcaption></figure></div>}
      {local && <DeviceArt kind="pc" on size={92} />}
      <div role="status"><h2>{title}{on && !local && c.latencyMs != null ? <small> · {c.latencyMs} ms</small> : null}</h2>{text && <p>{text}</p>}</div>
      {!on && <div className="link-act"><WakeQuick instead={<Button size="sm" variant="primary" onClick={() => client.reconnectNow()}>{t("Erneut versuchen")}</Button>} /><Link className="btn sm" to="/connect"><Link2 size={15} />{t("PC verbinden")}</Link></div>}
    </section>
  );
}
