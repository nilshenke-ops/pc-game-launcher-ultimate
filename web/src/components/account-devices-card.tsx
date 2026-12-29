// "Angemeldete Geräte": how many devices use the account, which, where, and since when – with signing out and the exact place for the own one.
import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, KeyRound, MapPin, MonitorSmartphone } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { dateTime, relTime } from "../lib/format";
import { session } from "../lib/design-account";
import { dropDevice, renameOwn, useAccountDevices, setExactPlace, type AccountDevice } from "../lib/account-devices";
import { GiveCode, LoginStale } from "./hand-code";
import { DeviceArt } from "./device-art";
import { Button, Card, confirmDialog, Modal, Switch } from "./ui";

export const deviceTitle = (d: AccountDevice) => (d.place ? t("{n} in {o}", { n: d.name, o: d.place }) : d.name);

export function AccountDevicesCard() {
  const { list, error } = useAccountDevices(), [open, setOpen] = useState<string | null>(null), [busy, setBusy] = useState(false), [give, setGive] = useState(false), cloud = !!session()?.cloud, online = list?.filter((d) => d.online).length ?? 0, shown = list?.find((d) => d.ids[0] === open);
  const run = async (f: () => Promise<unknown>, done?: string) => { setBusy(true); try { await f(); if (done) toast(done, "success"); } catch (e) { toast((e as Error).message, "error"); } setBusy(false); };
  return (
    <Card title={t("Angemeldete Geräte")} icon={<MonitorSmartphone size={18} />} meta={list ? <span className="small muted">{t("{n} online", { n: online })}</span> : undefined}>
      {!cloud ? <div className="stack-sm"><p className="small muted" style={{ margin: 0 }}>{t("Melde dich mit deinem Cloud-Konto an, dann siehst du hier alle Geräte, die es benutzen.")}</p><Link className="btn sm primary" style={{ alignSelf: "flex-start" }} to="/profile">{t("Anmelden")}</Link></div>
        : !list ? <div className="small muted" role="status">{/falsch/i.test(error) ? <LoginStale /> : error ? t("Die Liste ist gerade nicht erreichbar.") : t("Geräte werden geladen …")}</div>
          : <div className="stack-sm">
            <p className="small" style={{ margin: 0 }}>{list.length === 1 ? t("Mit deinem Konto ist 1 Gerät verbunden.") : t("Mit deinem Konto sind {n} Geräte verbunden.", { n: list.length })}</p>
            <div className="lan-block">{list.map((d) => (
              <div key={d.ids[0]} className="lan-row"><button type="button" className="lan-main acc-dev" onClick={() => setOpen(d.ids[0])}>
                <DeviceArt kind={d.kind} on={d.online} size={46} />
                <span><b>{deviceTitle(d)}</b><small className={d.online ? "s-on" : "s-off"}><i aria-hidden />{[d.me ? t("Dieses Gerät") : d.online ? t("Online") : t("Zuletzt {w}", { w: relTime(new Date(d.seen).toISOString()) }), d.app].filter(Boolean).join(" · ")}</small></span><ChevronRight size={17} aria-hidden />
              </button></div>))}</div>
            <Button icon={<KeyRound size={16} />} onClick={() => setGive(true)}>{t("Weiteres Gerät anmelden")}</Button>
            {list.length > 1 && <button type="button" className="lan-remove" disabled={busy} onClick={async () => { if (await confirmDialog(t("Alle anderen Geräte abmelden?"), t("Nur dieses Gerät bleibt angemeldet. Auch dein PC muss sich danach neu anmelden."), { danger: true, ok: t("Abmelden") })) void run(() => dropDevice("others"), t("Alle anderen Geräte sind abgemeldet.")); }}>{t("Alle anderen abmelden")}</button>}
          </div>}
      {give && <GiveCode onClose={() => setGive(false)} />}
      {shown && <DeviceSheet d={shown} busy={busy} run={run} onClose={() => setOpen(null)} />}
    </Card>
  );
}

function DeviceSheet({ d, busy, run, onClose }: { d: AccountDevice; busy: boolean; run: (f: () => Promise<unknown>, done?: string) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState(d.name);
  const exact = (on: boolean) => run(async () => { const r = await setExactPlace(on); if (r) throw new Error(r === "denied" ? t("Der Standort ist für diese Seite nicht erlaubt. Erlaube ihn in den Einstellungen des Browsers oder der App.") : t("Der Ort ließ sich gerade nicht bestimmen.")); });
  const line = (l: string, v: string) => <div className="lan-line"><span>{l}</span><div className="val">{v}</div></div>;
  return (
    <Modal className="lan-dialog" title={d.me ? t("Dieses Gerät") : t("Gerät")} onClose={onClose} footer={<Button variant="primary" onClick={onClose}>{t("Fertig")}</Button>}>
      <div className="lan-form">
        <div className="lan-hero"><DeviceArt kind={d.kind} on={d.online} size={92} />{d.me ? <input className="lan-name" value={name} maxLength={40} aria-label={t("Name des Geräts")} onChange={(e) => setName(e.target.value)} onBlur={() => { if (name.trim() !== d.name) void run(() => renameOwn(name)); }} /> : <b className="lan-title">{d.name}</b>}</div>
        <div className="lan-block">
          {line(t("Ort"), d.place ? (d.exact ? d.place : t("{o} (ungefähr)", { o: d.place })) : t("unbekannt"))}
          {line(t("Status"), d.online ? t("Online") : t("Zuletzt {w}", { w: relTime(new Date(d.seen).toISOString()) }))}
          {d.app && line(t("Verwendet"), d.app)}
          {line(t("Angemeldet seit"), dateTime(new Date(d.since).toISOString()))}
        </div>
        {d.me ? <section><div className="lan-block lan-switch"><Switch checked={d.exact} disabled={busy} onChange={(v) => void exact(v)} label={t("Genauen Ort anzeigen")} hint={t("Fragt nach dem Standort und zeigt den Ortsnamen, z. B. Scharnebeck. Die Koordinaten bleiben auf diesem Gerät.")} /></div>
          <p><MapPin size={13} aria-hidden /> {t("Ohne das ist der Ort aus der Internetadresse geschätzt und liegt oft daneben, besonders im Mobilfunk. Ortsnamen: GeoNames.")}</p></section>
          : <button type="button" className="lan-remove" disabled={busy} onClick={async () => { if (await confirmDialog(t("„{n}“ abmelden?", { n: d.name }), t("Das Gerät verliert dein Konto und den Zugriff auf den PC, sobald es wieder online ist. Hast du es verloren, ändere zusätzlich dein Passwort."), { danger: true, ok: t("Abmelden") })) { await run(() => dropDevice(d), t("„{n}“ ist abgemeldet.", { n: d.name })); onClose(); } }}>{t("Gerät abmelden")}</button>}
      </div>
    </Modal>
  );
}
