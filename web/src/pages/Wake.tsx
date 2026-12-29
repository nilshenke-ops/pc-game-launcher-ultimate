// Devices of the home network, woken directly – without cloud and account (see lib/lan-wake.ts). List with search, groups, icon on the home screen, settings.
import { useEffect, useMemo, useState } from "react";
import { Download, Plus, Power, Search, Settings2, Star, Trash2 } from "lucide-react";
import { t } from "../lib/i18n";
import { client } from "../lib/rpc";
import { useConn, useRpc, toast } from "../lib/hooks";
import { APK } from "../components/android-app-card";
import { Banner, Button, confirmDialog, Field, Modal, PageHead, Switch } from "../components/ui";
import { adoptPc, cleanMac, COLORS, DEFAULTS, homeIp, lookAround, pinIcon, removeDevice, saveDevice, saveSettings, useLan, wakeDevices, type LanDevice, type LanSettings } from "../lib/lan-wake";

type Draft = Omit<LanDevice, "id"> & { id?: string };
const NEW: Draft = { name: "", mac: "", addr: "", ip: "", port: 9, group: "", fav: false, color: COLORS[1] };
const letter = (s: string) => [...s.trim()][0]?.toUpperCase() ?? "?";

export default function WakePage() {
  const { devices, settings, live, via } = useLan(), conn = useConn(), wol = useRpc<{ suggestedMac?: string | null; adapters: { mac: string; ip?: string | null }[] }>("wol.info", {}, []);
  const [q, setQ] = useState(""), [show, setShow] = useState<"all" | "on" | "off" | "fav">("all"), [edit, setEdit] = useState<Draft | null>(null), [set, setSet] = useState(false), [busy, setBusy] = useState("");
  const android = /Android/i.test(navigator.userAgent), ready = via === "app" || via === "pc";
  // The PC itself is there without typing: it said its address the last time it was connected.
  useEffect(() => { const m = wol.data?.suggestedMac; if (m) adoptPc(conn.hello?.info.pcName ?? client.credentials?.pcName ?? "PC", wol.data!.adapters.find((a) => a.mac === m) ?? { mac: m }); }, [wol.data, conn.hello?.info.pcName]);
  const waking = devices.some((d) => live.get(d.id)?.wake);
  useEffect(() => { if (!ready) return; const look = () => { if (document.visibilityState === "visible") void lookAround(); }; look(); const timer = window.setInterval(look, (waking ? 5 : settings.refresh) * 1000); return () => window.clearInterval(timer); }, [ready, via, settings.refresh, devices.length, waking]);

  const state = (d: LanDevice) => { const l = live.get(d.id); return l?.ms !== undefined && l.ms >= 0 ? "on" as const : l?.wake && Date.now() - l.wake < 180_000 ? "wake" as const : !d.ip || l?.ms === undefined ? "unknown" as const : "off" as const; };
  const count = (s: typeof show) => devices.filter((d) => s === "all" || (s === "fav" ? d.fav : s === "on" ? state(d) === "on" : state(d) !== "on")).length;
  const groups = useMemo(() => [...new Set(devices.map((d) => d.group).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [devices]);
  const seen = devices.filter((d) => (show === "all" || (show === "fav" ? d.fav : show === "on" ? state(d) === "on" : state(d) !== "on")) && `${d.name} ${d.group} ${d.mac} ${d.ip}`.toLowerCase().includes(q.trim().toLowerCase()));
  const sections = [{ key: "*", title: t("Favoriten"), list: seen.filter((d) => d.fav) }, ...groups.map((g) => ({ key: g, title: g, list: seen.filter((d) => !d.fav && d.group === g) })), { key: "", title: groups.length || seen.some((d) => d.fav) ? t("Weitere") : t("Geräte"), list: seen.filter((d) => !d.fav && !d.group) }].filter((s) => s.list.length);

  const wake = async (key: string, name: string, list: LanDevice[]) => {
    if (settings.confirm && !(await confirmDialog(t("„{n}“ einschalten?", { n: name }), list.length > 1 ? t("{n} Geräte bekommen das Startsignal.", { n: list.length }) : t("Das Gerät bekommt das Startsignal."), { ok: t("Einschalten") }))) return;
    setBusy(key); try { await wakeDevices(list); toast(t("Startsignal gesendet: {n}", { n: name }), "success"); } catch (e) { toast((e as Error).message, "error"); } setBusy("");
  };

  return (
    <>
      <PageHead eyebrow={t("Steuerung")} title={t("Geräte wecken")} text={t("PC, Laptop, Fernseher oder NAS direkt im Heimnetz einschalten – ohne Cloud und ohne Konto.")}
        actions={<><Button icon={<Settings2 size={16} />} onClick={() => setSet(true)}>{t("Einstellungen")}</Button><Button variant="primary" icon={<Plus size={16} />} onClick={() => setEdit(NEW)}>{t("Gerät")}</Button></>} />
      <div className="stack">
        {via === null && <Banner kind="info" title={t("Im Browser geht das Einschalten nicht direkt")} actions={android ? <a className="btn sm primary" href={APK}><Download size={15} />{t("Nexus-App laden")}</a> : undefined}>
          {android ? t("Android lässt nur Apps Wecksignale senden, keine Webseiten. Mit der Nexus-App – dieselbe Seite, eine Installation – geht es sofort.") : t("Browser dürfen keine Wecksignale senden, und fürs iPhone gibt es keine Nexus-App. Nimm „PC einschalten“ über die FRITZ!Box, oder ein Android-Handy mit der Nexus-App.")}</Banner>}
        {via === "old" && <Banner kind="warn" title={t("Bitte die Nexus-App aktualisieren")} actions={<Button size="sm" variant="primary" onClick={() => (window as { JarvisApp?: { checkForUpdates(): void } }).JarvisApp?.checkForUpdates()}>{t("Update suchen")}</Button>}>{t("Ab Version 1.1.0 weckt sie Geräte direkt im WLAN.")}</Banner>}
        {via === "pc" && <p className="small muted" style={{ margin: 0 }}>{t("Gerade sendet dein verbundener PC die Signale. Den PC selbst weckst du, wenn er aus ist, mit der Nexus-App oder über „PC einschalten“.")}</p>}

        {devices.length > 3 && <label className="lan-search"><Search size={17} aria-hidden /><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Geräte suchen")} aria-label={t("Geräte suchen")} /></label>}
        {devices.length > 1 && <div className="chips">{([["all", t("Alle")], ["on", t("An")], ["off", t("Aus")], ["fav", t("Favoriten")]] as const).map(([k, l]) => <button key={k} type="button" className={`chip ${show === k ? "on" : ""}`} aria-pressed={show === k} onClick={() => setShow(k)}>{l} {count(k)}</button>)}</div>}

        {devices.length === 0 && <div className="lan-empty"><Power size={34} aria-hidden /><b>{t("Noch kein Gerät")}</b><p className="small muted">{t("Dein PC trägt sich selbst ein, sobald er einmal mit Nexus verbunden war. Andere Geräte fügst du mit Name und MAC-Adresse hinzu.")}</p><Button variant="primary" icon={<Plus size={16} />} onClick={() => setEdit(NEW)}>{t("Gerät hinzufügen")}</Button></div>}
        {sections.map((s) => (
          <section key={s.key} className="stack-sm" aria-label={s.title}>
            <div className="lan-head"><h2>{s.title}</h2>{s.list.length > 1 && <Button size="sm" variant="ghost" icon={<Power size={15} />} busy={busy === "g" + s.key} disabled={!ready} onClick={() => wake("g" + s.key, s.title, s.list)}>{t("Alle wecken")}</Button>}</div>
            {s.list.map((d) => {
              const st = state(d), ms = live.get(d.id)?.ms;
              return (
                <div key={d.id} className="lan-row">
                  <button type="button" className="lan-main" onClick={() => setEdit(d)} aria-label={t("{n} bearbeiten", { n: d.name })}>
                    <span className="lan-dot" style={{ background: d.color }} aria-hidden>{letter(d.name)}</span>
                    <span><b>{d.name}</b><small className={`s-${st}`}><i aria-hidden />{st === "on" ? t("An · {n} ms", { n: ms ?? 0 }) : st === "wake" ? t("Wird eingeschaltet …") : st === "off" ? t("Aus") : d.ip ? t("Status unbekannt") : t("Ohne IP-Adresse kein Status")}</small></span>
                  </button>
                  <button type="button" className="lan-power" aria-label={t("{n} einschalten", { n: d.name })} disabled={!ready || busy === d.id} onClick={() => wake(d.id, d.name, [d])}><Power size={20} /></button>
                </div>
              );
            })}
          </section>
        ))}
        {devices.length > 0 && seen.length === 0 && <p className="muted">{t("Nichts gefunden.")}</p>}
        <p className="tiny muted" style={{ margin: 0 }}>{t("Die Liste liegt nur auf diesem Gerät und nur in deinem Konto. Geweckt werden kann, was per LAN-Kabel am selben Netz hängt und Wake-on-LAN eingeschaltet hat.")}</p>
      </div>
      {edit && <EditDevice d={edit} groups={groups} app={via === "app"} all={devices} onClose={() => setEdit(null)} />}
      {set && <LanOptions s={settings} onClose={() => setSet(false)} />}
    </>
  );
}

function EditDevice({ d, groups, app, all, onClose }: { d: Draft; groups: string[]; app: boolean; all: LanDevice[]; onClose: () => void }) {
  const [v, setV] = useState(d), [err, setErr] = useState(""), up = (p: Partial<Draft>) => { setV({ ...v, ...p }); setErr(""); };
  const save = () => { try { saveDevice(v); onClose(); } catch (e) { setErr((e as Error).message); } };
  const pin = async (name: string, list: LanDevice[]) => toast((await pinIcon(name, v.color, list)) ? t("Bestätige die Rückfrage, dann liegt das Symbol auf dem Startbildschirm.") : t("Dein Startbildschirm unterstützt das nicht."), "info");
  const saved = d.id ? all.find((x) => x.id === d.id) : undefined, mates = saved?.group ? all.filter((x) => x.group === saved.group) : [];
  return (
    <Modal title={d.id ? t("Gerät bearbeiten") : t("Gerät hinzufügen")} onClose={onClose} footer={<>{d.id && <Button variant="ghost" icon={<Trash2 size={16} />} onClick={async () => { if (await confirmDialog(t("„{n}“ entfernen?", { n: d.name }), t("Das Gerät verschwindet nur aus dieser Liste."), { danger: true, ok: t("Entfernen") })) { removeDevice(d.id!); onClose(); } }}>{t("Entfernen")}</Button>}<Button variant="primary" onClick={save}>{t("Speichern")}</Button></>}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div className="row nowrap" style={{ gap: 12, alignItems: "flex-end" }}><span className="lan-dot big" style={{ background: v.color }} aria-hidden>{letter(v.name)}</span><div className="grow"><Field label={t("Name")}><input className="input" value={v.name} onChange={(e) => up({ name: e.target.value })} placeholder={t("z. B. Gaming-PC")} maxLength={40} /></Field></div></div>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }} role="group" aria-label={t("Farbe")}>{COLORS.map((c) => <button key={c} type="button" className={`lan-color ${v.color === c ? "on" : ""}`} style={{ background: c }} aria-label={c} aria-pressed={v.color === c} onClick={() => up({ color: c })} />)}</div>
        <Field label={t("MAC-Adresse")} hint={t("Steht in der FRITZ!Box unter Heimnetz → Netzwerk beim Gerät. Es muss die vom LAN-Anschluss sein.")} error={v.mac.length > 11 && !cleanMac(v.mac) ? t("Form: AA:BB:CC:DD:EE:FF") : undefined}><input className="input" value={v.mac} onChange={(e) => up({ mac: e.target.value })} onBlur={() => up({ mac: cleanMac(v.mac) ?? v.mac })} placeholder="A4:83:E7:5D:10:4C" autoCapitalize="characters" autoCorrect="off" spellCheck={false} /></Field>
        <Field label={t("IP-Adresse (für an/aus)")} hint={t("Damit siehst du, ob das Gerät an ist. Kann leer bleiben.")} error={v.ip.length > 7 && !homeIp(v.ip) ? t("Eine Adresse aus deinem Heimnetz, z. B. 192.168.178.20") : undefined}><input className="input" value={v.ip} onChange={(e) => up({ ip: e.target.value })} placeholder="192.168.178.20" inputMode="decimal" /></Field>
        <Field label={t("Gruppe")} hint={t("Eine ganze Gruppe lässt sich auf einmal wecken.")}><input className="input" value={v.group} onChange={(e) => up({ group: e.target.value })} list="lan-groups" placeholder={t("z. B. Wohnzimmer")} maxLength={30} /></Field><datalist id="lan-groups">{groups.map((g) => <option key={g} value={g} />)}</datalist>
        <Switch checked={v.fav} onChange={(fav) => up({ fav })} label={t("Favorit – steht ganz oben")} />
        <details><summary className="small">{t("Weck-Adresse und Port")}</summary><div className="stack-sm" style={{ marginTop: 10 }}>
          <Field label={t("Weck-Adresse")} hint={t("Leer lassen: Das Signal geht automatisch ins ganze WLAN. Nur bei besonderen Netzen nötig.")}><input className="input" value={v.addr} onChange={(e) => up({ addr: e.target.value })} placeholder="192.168.178.255" inputMode="decimal" /></Field>
          <Field label={t("Port")}><input className="input" value={v.port || ""} onChange={(e) => up({ port: Math.min(65535, Number(e.target.value.replace(/\D/g, ""))) })} onBlur={() => up({ port: v.port || 9 })} inputMode="numeric" style={{ maxWidth: 120 }} /></Field></div></details>
        {app && saved && <div className="row" style={{ gap: 8, flexWrap: "wrap" }}><Button type="button" size="sm" icon={<Star size={15} />} onClick={() => pin(saved.name, [saved])}>{t("Symbol auf den Startbildschirm")}</Button>{mates.length > 1 && <Button type="button" size="sm" icon={<Star size={15} />} onClick={() => pin(saved.group, mates)}>{t("Symbol für „{g}“", { g: saved.group })}</Button>}</div>}
        {err && <Banner kind="warn">{err}</Banner>}
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

function LanOptions({ s, onClose }: { s: LanSettings; onClose: () => void }) {
  const [ports, setPorts] = useState(s.ports.join(", "));
  const done = () => { const l = ports.split(/[^0-9]+/).map(Number).filter((n) => n > 0 && n < 65536).slice(0, 8); saveSettings({ ports: l.length ? l : DEFAULTS.ports }); onClose(); };
  return (
    <Modal title={t("Wecken: Einstellungen")} onClose={done} footer={<Button variant="primary" onClick={done}>{t("Fertig")}</Button>}>
      <div className="stack">
        <Field label={t("Signale pro Wecken")} hint={t("Mehrere helfen, falls eins verloren geht.")}><select className="input" value={s.count} onChange={(e) => saveSettings({ count: Number(e.target.value) })}>{[1, 3, 5, 10].map((n) => <option key={n} value={n}>{n}</option>)}</select></Field>
        <Switch checked={s.confirm} onChange={(confirm) => saveSettings({ confirm })} label={t("Vor dem Wecken fragen")} hint={t("Symbole auf dem Startbildschirm wecken weiter sofort.")} />
        <Field label={t("Status prüfen alle")}><select className="input" value={s.refresh} onChange={(e) => saveSettings({ refresh: Number(e.target.value) })}>{[10, 30, 60, 300].map((n) => <option key={n} value={n}>{n < 60 ? t("{n} Sekunden", { n }) : t("{n} Min.", { n: n / 60 })}</option>)}</select></Field>
        <Field label={t("Ports für den Status")} hint={t("Mit Komma getrennt. Antwortet keiner, wird das Gerät angepingt.")}><input className="input" value={ports} onChange={(e) => setPorts(e.target.value)} inputMode="numeric" /></Field>
      </div>
    </Modal>
  );
}
