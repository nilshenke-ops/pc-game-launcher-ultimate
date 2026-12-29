// Devices of the home network, woken directly – without cloud and account (see lib/lan-wake.ts). List with search, groups, icon on the home screen, settings.
import { useEffect, useMemo, useState } from "react";
import { Check, ChevronRight, Download, Plus, Power, Search, Settings2, Star } from "lucide-react";
import { t } from "../lib/i18n";
import { Link } from "react-router-dom";
import { client } from "../lib/rpc";
import { useConn, useNow, useRpc, toast } from "../lib/hooks";
import { APK } from "../components/android-app-card";
import { DeviceArt } from "../components/device-art";
import WakeReady from "../components/wake-ready";
import { inApp } from "../lib/nexus-app";
import { Banner, Button, confirmDialog, Field, Modal, PageHead, Switch } from "../components/ui";
import { adoptPc, cleanMac, DEFAULTS, homeIp, kindOf, lookAround, pinIcon, pinWidget, progress, removeDevice, saveDevice, saveSettings, useLan, wakeDevices, WAKE_MS, type DeviceKind, type LanDevice, type LanSettings } from "../lib/lan-wake";

type Draft = Omit<LanDevice, "id"> & { id?: string };
const NEW: Draft = { name: "", mac: "", addr: "", ip: "", port: 9, group: "", fav: false };
const KINDS: { id: DeviceKind; label: string }[] = [{ id: "pc", label: "PC" }, { id: "laptop", label: "Laptop" }, { id: "console", label: "Konsole" }, { id: "tv", label: "Fernseher" }, { id: "nas", label: "NAS" }];

export default function WakePage() {
  const { devices, settings, live, via } = useLan(), conn = useConn(), wol = useRpc<{ suggestedMac?: string | null; adapters: { mac: string; ip?: string | null }[] }>("wol.info", {}, []);
  const [q, setQ] = useState(""), [show, setShow] = useState<"all" | "on" | "off" | "fav">("all"), [edit, setEdit] = useState<Draft | null>(null), [set, setSet] = useState(false), [busy, setBusy] = useState("");
  const android = /Android/i.test(navigator.userAgent), ready = via === "app" || via === "pc";
  // The PC itself is there without typing: it said its address the last time it was connected.
  useEffect(() => { const m = wol.data?.suggestedMac; if (m) adoptPc(conn.hello?.info.pcName ?? client.credentials?.pcName ?? "PC", wol.data!.adapters.find((a) => a.mac === m) ?? { mac: m }); }, [wol.data, conn.hello?.info.pcName]);
  const waking = devices.some((d) => live.get(d.id)?.wake);
  useEffect(() => { if (!ready) return; const look = () => { if (document.visibilityState === "visible") void lookAround(); }; look(); const timer = window.setInterval(look, (waking ? 5 : settings.refresh) * 1000); return () => window.clearInterval(timer); }, [ready, via, settings.refresh, devices.length, waking]);

  const top = !q && show === "all" ? devices.find((d) => d.main) ?? (devices.length === 1 ? devices[0] : undefined) : undefined;
  const state = (d: LanDevice) => { const l = live.get(d.id); return l?.ms !== undefined && l.ms >= 0 ? "on" as const : l?.wake && Date.now() - l.wake < WAKE_MS ? "wake" as const : !d.ip || l?.ms === undefined ? "unknown" as const : "off" as const; };
  const count = (s: typeof show) => devices.filter((d) => s === "all" || (s === "fav" ? d.fav : s === "on" ? state(d) === "on" : state(d) !== "on")).length;
  const groups = useMemo(() => [...new Set(devices.map((d) => d.group).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [devices]);
  const seen = devices.filter((d) => d !== top && (show === "all" || (show === "fav" ? d.fav : show === "on" ? state(d) === "on" : state(d) !== "on")) && `${d.name} ${d.group} ${d.mac} ${d.ip}`.toLowerCase().includes(q.trim().toLowerCase()));
  const sections = [{ key: "*", title: t("Favoriten"), list: seen.filter((d) => d.fav) }, ...groups.map((g) => ({ key: g, title: g, list: seen.filter((d) => !d.fav && d.group === g) })), { key: "", title: groups.length || seen.some((d) => d.fav) ? t("Weitere") : t("Geräte"), list: seen.filter((d) => !d.fav && !d.group) }].filter((s) => s.list.length);

  const wake = async (key: string, name: string, list: LanDevice[]) => {
    if (settings.confirm && !(await confirmDialog(t("„{n}“ einschalten?", { n: name }), list.length > 1 ? t("{n} Geräte bekommen das Startsignal.", { n: list.length }) : t("Das Gerät bekommt das Startsignal."), { ok: t("Einschalten") }))) return;
    setBusy(key); try { await wakeDevices(list); } catch (e) { toast((e as Error).message, "error"); } setBusy("");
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

        {top && (() => { const st = state(top), on = st === "on" || (!!top.main && conn.phase === "online" && conn.auth === "ok"); return (
          <section className={`wake-hero ${on ? "on" : ""}`} aria-label={top.name}>
            <DeviceArt kind={kindOf(top)} on={on} size={132} />
            <button type="button" className="wake-hero-name" onClick={() => setEdit(top)} aria-label={t("{n} bearbeiten", { n: top.name })}><h2>{top.name}</h2><ChevronRight size={18} aria-hidden /></button>
            <p className={`s-${on ? "on" : st}`} role="status"><i aria-hidden />{on ? (st === "on" ? t("An · {n} ms", { n: live.get(top.id)?.ms ?? 0 }) : t("An und verbunden")) : st === "wake" ? t("Wird eingeschaltet …") : st === "off" ? t("Aus") : top.ip ? t("Status unbekannt") : t("Ohne IP-Adresse kein Status")}</p>
            {!on && st === "wake" && <WakeProgress d={top} from={live.get(top.id)?.wake ?? Date.now()} />}
            {!on && st !== "wake" && live.get(top.id)?.failed && <p className="wake-fail" role="alert">{t("Der PC hat auf mehrere Startsignale nicht reagiert.")}</p>}
            {on ? (top.main && conn.phase === "online" ? <Link className="btn primary wake-hero-go" to="/control">{t("PC steuern")}</Link> : null)
              : <button type="button" className="btn primary wake-hero-go" aria-label={t("{n} einschalten", { n: top.name })} disabled={!ready || busy === top.id || st === "wake"} onClick={() => wake(top.id, top.name, [top])}><Power size={20} />{st === "wake" ? t("Startet …") : live.get(top.id)?.failed ? t("Nochmal versuchen") : t("Einschalten")}</button>}
          </section>); })()}
        <WakeReady failed={devices.some((d) => d.main && !!live.get(d.id)?.failed)} />
        {devices.length > 3 && <label className="lan-search"><Search size={17} aria-hidden /><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Geräte suchen")} aria-label={t("Geräte suchen")} /></label>}
        {devices.length > 1 && <div className="chips">{([["all", t("Alle")], ["on", t("An")], ["off", t("Aus")], ["fav", t("Favoriten")]] as const).map(([k, l]) => <button key={k} type="button" className={`chip ${show === k ? "on" : ""}`} aria-pressed={show === k} onClick={() => setShow(k)}>{l} {count(k)}</button>)}</div>}

        {devices.length === 0 && <div className="lan-empty"><Power size={34} aria-hidden /><b>{t("Noch kein Gerät")}</b><p className="small muted">{t("Dein PC trägt sich selbst ein, sobald er einmal mit Nexus verbunden war. Andere Geräte fügst du mit Name und MAC-Adresse hinzu.")}</p><Button variant="primary" icon={<Plus size={16} />} onClick={() => setEdit(NEW)}>{t("Gerät hinzufügen")}</Button></div>}
        {sections.map((s) => (
          <section key={s.key} className="stack-sm" aria-label={s.title}>
            <div className="lan-head"><h2>{s.title}</h2>{s.list.length > 1 && <Button size="sm" variant="ghost" busy={busy === "g" + s.key} disabled={!ready} onClick={() => wake("g" + s.key, s.title, s.list)}>{t("Alle wecken")}</Button>}</div>
            <div className="lan-block">{s.list.map((d) => {
              const st = state(d), ms = live.get(d.id)?.ms;
              return (
                <div key={d.id} className="lan-row">
                  <button type="button" className="lan-main" onClick={() => setEdit(d)} aria-label={t("{n} bearbeiten", { n: d.name })}>
                    <DeviceArt kind={kindOf(d)} on={st === "on"} size={46} />
                    <span><b>{d.name}</b><small className={`s-${st}`}><i aria-hidden />{st === "on" ? t("An · {n} ms", { n: ms ?? 0 }) : st === "wake" ? t("Wird eingeschaltet …") : st === "off" ? t("Aus") : d.ip ? t("Status unbekannt") : t("Ohne IP-Adresse kein Status")}</small></span>
                  </button>
                  <button type="button" className="lan-power" aria-label={t("{n} einschalten", { n: d.name })} disabled={!ready || busy === d.id} onClick={() => wake(d.id, d.name, [d])}><Power size={20} /></button>
                </div>
              );
            })}</div>
          </section>
        ))}
        {devices.length > 0 && seen.length === 0 && !top && <p className="muted">{t("Nichts gefunden.")}</p>}
        <p className="tiny muted" style={{ margin: 0 }}>{t("Die Liste liegt nur auf diesem Gerät und nur in deinem Konto. Geweckt werden kann, was per LAN-Kabel am selben Netz hängt und Wake-on-LAN eingeschaltet hat.")}</p>
      </div>
      {edit && <EditDevice d={edit} groups={groups} app={via === "app"} all={devices} onClose={() => setEdit(null)} />}
      {set && <LanOptions s={settings} onClose={() => setSet(false)} />}
    </>
  );
}

/** The start as a bar – as long as this device usually takes, or without an end when that is not known yet. */
function WakeProgress({ d, from }: { d: LanDevice; from: number }) {
  const now = useNow(1000), p = progress(d, from, now);
  return <div className="wake-run"><span className={p ? "" : "open"} role="progressbar" aria-label={t("Wird eingeschaltet …")} aria-valuenow={p ? Math.round(p.part * 100) : undefined}><i style={p ? { width: `${p.part * 100}%` } : undefined} /></span>
    <small>{!p ? t("Das dauert meist ein bis zwei Minuten. Beim nächsten Mal weiß ich es genauer.") : p.left > 0 ? t("noch etwa {n} Sekunden", { n: p.left }) : t("gleich da …")}</small></div>;
}

/** One line of a block: name on the left, what is set on the right – like the settings of a phone. */
function Line({ label, children, id, bad }: { label: string; children: React.ReactNode; id?: string; bad?: string }) {
  return <div className={`lan-line ${bad ? "bad" : ""}`}><label htmlFor={id}>{label}</label><div>{children}</div>{bad && <small role="alert">{bad}</small>}</div>;
}

function EditDevice({ d, groups, app, all, onClose }: { d: Draft; groups: string[]; app: boolean; all: LanDevice[]; onClose: () => void }) {
  const [v, setV] = useState(d), [err, setErr] = useState(""), [more, setMore] = useState(!!d.addr || d.port !== 9), [fresh, setFresh] = useState(false), up = (p: Partial<Draft>) => { setV({ ...v, ...p }); setErr(""); };
  const save = () => { try { saveDevice(v); onClose(); } catch (e) { setErr((e as Error).message); } };
  const pin = async (name: string, list: LanDevice[]) => toast((await pinIcon(name, list)) ? t("Bestätige die Rückfrage, dann liegt das Symbol auf dem Startbildschirm.") : t("Dein Startbildschirm unterstützt das nicht."), "info");
  const widget = async (id: string) => toast((await pinWidget(id)) ? t("Bestätige die Rückfrage, dann liegt das Widget auf dem Startbildschirm.") : t("Das geht erst mit der neuen Nexus-App oder dein Startbildschirm unterstützt es nicht."), "info");
  const saved = d.id ? all.find((x) => x.id === d.id) : undefined, mates = saved?.group ? all.filter((x) => x.group === saved.group) : [], kind = kindOf(v), mac = cleanMac(v.mac);
  // Colons come by themselves while typing.
  const typeMac = (text: string) => { const h = text.replace(/[^0-9a-fA-F]/g, "").toUpperCase().slice(0, 12); up({ mac: h.match(/.{1,2}/g)?.join(":") ?? "" }); };
  return (
    <Modal className="lan-dialog" title={d.id ? t("Gerät bearbeiten") : t("Neues Gerät")} onClose={onClose} footer={<><Button onClick={onClose}>{t("Abbrechen")}</Button><Button variant="primary" disabled={!mac} onClick={save}>{t("Speichern")}</Button></>}>
      <form className="lan-form" onSubmit={(e) => { e.preventDefault(); if (mac) save(); }}>
        <div className="lan-hero">
          <DeviceArt kind={kind} on size={92} />
          <input className="lan-name" value={v.name} onChange={(e) => up({ name: e.target.value })} placeholder={t("Name des Geräts")} aria-label={t("Name")} maxLength={40} />
        </div>
        <div className="lan-kinds" role="radiogroup" aria-label={t("Art")}>{KINDS.map(({ id, label }) => <button key={id} type="button" role="radio" aria-checked={kind === id} onClick={() => up({ icon: id })}><DeviceArt kind={id} on={kind === id} size={38} /><span>{t(label)}</span></button>)}</div>

        <section><h3>{t("Verbindung")}</h3>
          <div className="lan-block">
            <Line label={t("MAC-Adresse")} id="lan-mac"><input id="lan-mac" className="num" value={v.mac} onChange={(e) => typeMac(e.target.value)} placeholder="A4:83:E7:5D:10:4C" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} />{mac && <Check size={17} className="lan-ok" aria-label={t("gültig")} />}</Line>
            <Line label={t("IP-Adresse")} id="lan-ip" bad={v.ip.length > 11 && !homeIp(v.ip) ? t("Bitte eine Adresse aus deinem Heimnetz.") : undefined}><input id="lan-ip" className="num" value={v.ip} onChange={(e) => up({ ip: e.target.value })} placeholder={t("optional")} inputMode="decimal" autoComplete="off" /></Line>
            {more ? <><Line label={t("Weck-Adresse")} id="lan-addr"><input id="lan-addr" className="num" value={v.addr} onChange={(e) => up({ addr: e.target.value })} placeholder={t("automatisch")} inputMode="decimal" autoComplete="off" /></Line>
              <Line label={t("Port")} id="lan-port"><input id="lan-port" className="num" value={v.port || ""} onChange={(e) => up({ port: Math.min(65535, Number(e.target.value.replace(/\D/g, ""))) })} onBlur={() => up({ port: v.port || 9 })} inputMode="numeric" /></Line></>
              : <button type="button" className="lan-line tap" onClick={() => setMore(true)}><span>{t("Erweitert")}</span><ChevronRight size={17} /></button>}
          </div>
          <p>{t("Beide Adressen stehen in der FRITZ!Box unter Heimnetz → Netzwerk. Mit der IP-Adresse siehst du, ob das Gerät an ist.")}</p>
        </section>

        <section><h3>{t("Gruppe")}</h3>
          <div className="lan-chips">{["", ...new Set([...groups, ...(v.group && !fresh ? [v.group] : [])])].map((g) => <button key={g} type="button" className="lan-chip" aria-pressed={!fresh && v.group === g} onClick={() => { setFresh(false); up({ group: g }); }}>{g || t("Keine")}</button>)}
            {fresh ? <input className="lan-chip edit" autoFocus value={v.group} onChange={(e) => up({ group: e.target.value })} placeholder={t("Name der Gruppe")} aria-label={t("Name der Gruppe")} maxLength={30} /> : <button type="button" className="lan-chip new" onClick={() => { setFresh(true); up({ group: "" }); }}><Plus size={15} />{t("Neue Gruppe")}</button>}</div>
        </section>

        <div className="lan-block">
          <button type="button" role="switch" aria-checked={v.fav} className="lan-line tap" onClick={() => up({ fav: !v.fav })}><span>{t("Als Favorit oben zeigen")}</span><Star size={19} className={v.fav ? "lan-fav" : ""} fill={v.fav ? "currentColor" : "none"} /></button>
          {app && saved && <button type="button" className="lan-line tap" onClick={() => widget(saved.id)}><span>{t("Widget auf den Startbildschirm")}</span><ChevronRight size={17} /></button>}
          {app && saved && <button type="button" className="lan-line tap" onClick={() => pin(saved.name, [saved])}><span>{t("Symbol auf den Startbildschirm")}</span><ChevronRight size={17} /></button>}
          {app && saved && mates.length > 1 && <button type="button" className="lan-line tap" onClick={() => pin(saved.group, mates)}><span>{t("Symbol für „{g}“", { g: saved.group })}</span><ChevronRight size={17} /></button>}
        </div>
        {err && <Banner kind="warn">{err}</Banner>}
        {d.id && <button type="button" className="lan-remove" onClick={async () => { if (await confirmDialog(t("„{n}“ entfernen?", { n: d.name }), t("Das Gerät verschwindet nur aus dieser Liste."), { danger: true, ok: t("Entfernen") })) { removeDevice(d.id!); onClose(); } }}>{t("Gerät entfernen")}</button>}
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
        <Switch checked={s.confirm} onChange={(confirm) => saveSettings({ confirm })} label={t("Vor dem Wecken fragen")} hint={t("Symbole und Widgets auf dem Startbildschirm wecken weiter sofort.")} />
        {inApp() && <Button onClick={async () => toast((await pinWidget()) ? t("Bestätige die Rückfrage, dann liegt das Widget auf dem Startbildschirm.") : t("Das geht erst mit der neuen Nexus-App oder dein Startbildschirm unterstützt es nicht."), "info")}>{t("Widget mit allen Geräten hinzufügen")}</Button>}
        <Field label={t("Status prüfen alle")}><select className="input" value={s.refresh} onChange={(e) => saveSettings({ refresh: Number(e.target.value) })}>{[10, 30, 60, 300].map((n) => <option key={n} value={n}>{n < 60 ? t("{n} Sekunden", { n }) : t("{n} Min.", { n: n / 60 })}</option>)}</select></Field>
        <Field label={t("Ports für den Status")} hint={t("Mit Komma getrennt. Antwortet keiner, wird das Gerät angepingt.")}><input className="input" value={ports} onChange={(e) => setPorts(e.target.value)} inputMode="numeric" /></Field>
      </div>
    </Modal>
  );
}
