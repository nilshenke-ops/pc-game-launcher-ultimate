// "Handy und PC finden sich von selbst": what this device does for it, and the three switches how the PC may be found. Everything here can be set without
// the PC and without the cloud – it waits on this device and is handed over the next time the PC is there.
import { useState } from "react";
import { Link } from "react-router-dom";
import { Download, Wifi } from "lucide-react";
import { t } from "../lib/i18n";
import { client } from "../lib/rpc";
import { toast, useConn, useRpc } from "../lib/hooks";
import { session } from "../lib/design-account";
import { useLanState } from "../lib/lan-link";
import { APK } from "./android-app-card";
import LinkHero from "./link-hero";
import WhyNotCard from "./why-not-card";
import { Banner, Card, confirmDialog, Switch } from "./ui";

export interface Reach { lanAccess?: boolean; cloudLink?: boolean; lanLink?: boolean }
/** May this device change how the PC is found? Without a connection the change waits; the PC checks the right again when it takes it over. */
export const mayReach = (conn: ReturnType<typeof useConn>) => !(conn.phase === "online" && conn.auth === "ok") || !!conn.me?.isLocal || !!conn.me?.permissions.includes("manage");
export async function saveReach(p: Reach, conn: ReturnType<typeof useConn>): Promise<boolean> {
  if (p.cloudLink === false && conn.phase === "online" && conn.via === "cloud" && !(await confirmDialog(t("Verbindung über die Cloud ausschalten?"), t("Du bist gerade über die Cloud verbunden. Danach findet dieses Gerät den PC nur noch im selben WLAN."), { danger: true, ok: t("Ausschalten") }))) return false;
  try { await client.call("settings.reach", p); if (conn.phase === "online" && conn.auth === "ok") toast(t("Gespeichert"), "success"); return true; }
  catch (e) { toast((e as { code?: string }).code === "unknown-method" ? t("Dafür braucht der PC den neuen Begleiter. Er aktualisiert sich selbst, sobald er läuft.") : (e as Error).message, "error"); return false; }
}

/** The page's top: what is connected right now, the ways that are allowed, and what this device still needs. */
export function ConnectionTop() {
  const conn = useConn(), lan = useLanState(), acct = session(), local = !!conn.me?.isLocal, online = conn.phase === "online" && conn.auth === "ok", android = /Android/i.test(navigator.userAgent);
  const s = useRpc<{ settings: Reach }>("settings.get", {}, ["settings"]), st = useRpc<{ link: { enabled: boolean; clients: number }; user: string | null }>("lan.status", {}, ["cloud"], online), [busy, setBusy] = useState(false);
  const [, title, text] = local
    ? !acct ? ["", t("Niemand angemeldet"), t("Melde dich hier am PC an. Handys mit demselben Konto finden ihn dann von selbst.")]
      : st.data?.user && st.data.user !== acct.user ? ["warn", t("Dieser PC gehört zum Konto „{u}“", { u: st.data.user }), t("Handys mit deinem Konto finden ihn erst, wenn du ihn unter Profil mit deinem Konto verbindest.")]
      : ["ok", st.data?.link.clients ? t("Ein Handy ist direkt verbunden") : t("Bereit"), t("Handys mit der Nexus-App und dem Konto „{u}“ verbinden sich im WLAN von selbst.", { u: acct.user })]
    : conn.phase === "online" && conn.via === "lan" ? ["ok", t("Direkt im WLAN verbunden"), t("Ohne Cloud. Verschlüsselt mit deinem Konto.")]
      : !acct ? ["", t("Niemand angemeldet"), t("Melde dich hier und am PC mit demselben Konto an.")]
        : lan === "search" || lan === "on" ? ["warn", t("Sucht den PC im WLAN …"), t("Er meldet sich, sobald er an ist und dort das Konto „{u}“ angemeldet ist. Wurde das Passwort geändert, melde dich auf beiden Geräten neu an.", { u: acct.user })]
          : lan === "old" ? ["warn", t("Bitte die Nexus-App aktualisieren"), t("Ab Version 1.2.0 verbindet sie sich ohne Cloud.")]
            : ["", t("PC nicht verbunden"), android ? t("Sobald er an ist, verbindet sich dieses Gerät über die Cloud. Direkt im WLAN, ohne Cloud, geht es mit der Nexus-App.") : t("Sobald er an ist, verbindet sich dieses Gerät über die Cloud oder mit einer Kopplung per QR-Code.")];
  const set = async (p: Reach) => { setBusy(true); await saveReach(p, conn); s.reload(); setBusy(false); }, off = busy || !mayReach(conn), v = s.data?.settings;
  return (
    <>
      <LinkHero hint={{ title, text }} />
      {!local && !online && lan === "browser" && android && <a className="btn primary" style={{ alignSelf: "flex-start" }} href={APK}><Download size={15} />{t("Nexus-App laden")}</a>}
      {!local && lan === "old" && <button type="button" className="btn primary" style={{ alignSelf: "flex-start" }} onClick={() => window.JarvisApp?.checkForUpdates()}>{t("Update suchen")}</button>}
      {!acct && <Link className="btn primary" style={{ alignSelf: "flex-start" }} to="/profile">{t("Anmelden")}</Link>}
      {!local && !online && <WhyNotCard />}
      <Card title={t("So finden deine Geräte den PC")} icon={<Wifi size={18} />}>
        <div className="reach">
          <Switch checked={v?.lanLink !== false} disabled={off} onChange={(x) => void set({ lanLink: x })} label={t("Im WLAN ohne Cloud verbinden")} hint={t("Gleiches Konto auf PC und Handy genügt. Kein Code, keine Portfreigabe. Braucht die Nexus-App.")} />
          <Switch checked={v?.cloudLink !== false} disabled={off} onChange={(x) => void set({ cloudLink: x })} label={t("Unterwegs über die Cloud erreichbar")} hint={t("Findet den PC in jedem Netz. Die Cloud leitet nur weiter.")} />
          <Switch checked={!!v?.lanAccess} disabled={off} onChange={(x) => void set({ lanAccess: x })} label={t("Im WLAN erreichbar")} hint={t("Öffnet die Web-App im Browser anderer Geräte im selben WLAN. Es werden keine Router-Ports geöffnet.")} />
          {!mayReach(conn) ? <Banner kind="info">{t("Dieses Gerät darf am PC keine Einstellungen ändern. Das Recht gibst du am PC unter „Geräte“.")}</Banner> : !online && <p className="small muted" style={{ margin: 0 }}>{t("Änderungen werden übernommen, sobald der PC verbunden ist.")}</p>}
        </div>
      </Card>
    </>
  );
}
