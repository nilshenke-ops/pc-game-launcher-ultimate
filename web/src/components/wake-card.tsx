// "PC einschalten" in the PC control: the state in one line, the start button, the set-up in one step, and who may do it. Nothing here pretends:
// "sent" is shown as "PC wird gestartet", "connected" only when the PC really answers. What is visible is what the cloud lets this device see.
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, CircleHelp, Copy, Laptop, Power, Settings2, ShieldCheck, Smartphone, UserPlus, Wand2, X } from "lucide-react";
import { t } from "../lib/i18n";
import { client } from "../lib/rpc";
import { useConn, useRpc, toast } from "../lib/hooks";
import { session } from "../lib/design-account";
import { canWakePc } from "../lib/lan-wake";
import { relTime } from "../lib/format";
import { Banner as PlainBanner, Button, Card, confirmDialog, Field, Modal } from "./ui";
import {
  acceptInvite, approveAtPc, approveDevice, askAccess, autoSetup, dropDevice, hostLooksRight, joinPc, loadAccess, MAC_RX, normalizeMac, removeWake, runWakeTest, saveWakeConfig, sendWake, sharedInfo,
  sharedWake, shareWith, splitAddress, unshare, useWake, wakeDone, wakeHostInfo, wakeLabel, wakeReset, type SharedPc, type WakeAccess, type WakeConfig, type WakeHostInfo,
} from "../lib/wake";

interface WolInfo {
  adapters: { name: string; description?: string | null; kind: string; mac: string; up: boolean; ip?: string | null }[];
  suggestedMac?: string | null; windows: boolean; checkedAt: string;
  checks: { id: string; ok: boolean | null; text: string; hint?: string | null }[];
}
const GUIDE = "https://github.com/nilshenke-ops/pc-game-launcher-ultimate/blob/main/docs/WAKE-ON-LAN.md";
const when = (at: number) => relTime(new Date(at).toISOString());
/** A notice with its buttons below the text – next to it there is no room for them on a phone. */
const Banner = ({ actions, children, ...p }: Parameters<typeof PlainBanner>[0]) => <PlainBanner {...p}>{children}{actions && <span className="row" style={{ gap: 8, flexWrap: "wrap", marginTop: 10 }}>{actions}</span>}</PlainBanner>;
/** Runs an action with a busy mark and says plainly what went wrong. */
function useRun(): [string | null, (id: string, f: () => Promise<unknown>, done?: string) => Promise<void>] {
  const [busy, setBusy] = useState<string | null>(null);
  return [busy, async (id, f, done) => { setBusy(id); try { await f(); if (done) toast(done, "success"); } catch (e) { toast((e as Error).message, "error"); } setBusy(null); }];
}

export function WakeCard() {
  const conn = useConn(), online = conn.phase === "online" && conn.auth === "ok", w = useWake();
  const [open, setOpen] = useState<"setup" | "access" | null>(null), [, bump] = useState(0), [busy, run] = useRun(), [params, setParams] = useSearchParams(), invite = params.get("pc");
  useEffect(() => { const f = () => bump((n) => n + 1); window.addEventListener("pgl-account", f); return () => window.removeEventListener("pgl-account", f); }, []);
  const s = session(), signedIn = !!s?.cloud, a = w.access, local = !!conn.me?.isLocal;
  useEffect(() => { if (online) wakeDone(); }, [online]);
  // Fresh every time the page is opened or comes back to the front – a right taken away or given shows without reloading.
  useEffect(() => {
    if (!signedIn) return; void loadAccess(); const f = () => { if (document.visibilityState === "visible") void loadAccess(); };
    document.addEventListener("visibilitychange", f); const timer = window.setInterval(f, 20_000); return () => { document.removeEventListener("visibilitychange", f); window.clearInterval(timer); };
  }, [signedIn, s?.user]);
  useEffect(() => { if (online && a?.state === "ok") void joinPc(); }, [online, a?.state]);
  // Not connected and set up: ask the FRITZ!Box once whether the PC is in the home network (honest "off" vs. "not reachable").
  useEffect(() => { if (!online && w.configured && w.phase === "idle" && (!w.infoAt || Date.now() - w.infoAt > 60_000)) void wakeHostInfo().catch(() => undefined); }, [online, w.configured, w.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const label = wakeLabel(w, online, signedIn), waiting = a?.devices.filter((d) => d.state === "wait") ?? [];
  const starting = w.phase !== "idle" && w.phase !== "failed", step = w.phase === "sent" || w.phase === "sending" ? 1 : w.phase === "booting" ? 2 : w.phase === "connecting" ? 3 : 0;
  const direct = canWakePc(), stale = !!w.accessError && /falsch/i.test(w.accessError);
  const closeInvite = () => { params.delete("pc"); setParams(params, { replace: true }); };

  return (
    <Card title={t("PC einschalten")} icon={<Power size={18} />} className="wake-card">
      <div className="stack-sm">
        {invite && (
          <Banner kind="info" title={t("Einladung")} actions={<><Button size="sm" variant="primary" busy={busy === "invite"} disabled={!signedIn} onClick={() => run("invite", async () => { await acceptInvite(invite); closeInvite(); }, t("Angenommen – du kannst den PC jetzt einschalten."))}>{t("Annehmen")}</Button><Button size="sm" variant="ghost" onClick={closeInvite}>{t("Ablehnen")}</Button></>}>
            {signedIn ? t("Jemand möchte dir erlauben, seinen PC einzuschalten.") : t("Melde dich zuerst mit dem Konto an, das eingeladen wurde. Danach den Link noch einmal öffnen.")}
          </Banner>
        )}
        <div className={`wake-status k-${label.key}`} role="status" aria-live="polite"><span className="wake-dot" aria-hidden />{label.text}</div>

        {step > 0 && (
          <ol className="wake-steps" aria-label={t("Fortschritt")}>
            <li className={step >= 1 ? "on" : ""}>{t("Startsignal gesendet")}</li>
            <li className={step >= 2 ? "on" : ""}>{t("PC startet")}</li>
            <li className={step >= 3 ? "on" : ""}>{t("Verbindung")}</li>
          </ol>
        )}
        {w.phase === "testing" && <p className="tiny muted" style={{ margin: 0 }}>{t("Sobald der PC aus ist, wird er automatisch geweckt. Lass diese Seite offen.")}</p>}
        {w.phase === "sent" && <p className="tiny muted" style={{ margin: 0 }}>{t("Das Wecksignal ist raus. Ob der PC wirklich startet, zeigt sich in den nächsten ein bis zwei Minuten.")}</p>}
        {w.phase === "failed" && w.error && <Banner kind="warn">{w.error}</Banner>}
        {w.accessError && !a && signedIn && !direct && <Banner kind="warn" actions={stale ? <Link className="btn sm primary" to="/profile">{t("Neu anmelden")}</Link> : <Button size="sm" onClick={() => void loadAccess()}>{t("Nochmal versuchen")}</Button>}>{stale ? t("Dein Cloud-Passwort wurde geändert oder stimmt auf diesem Gerät nicht mehr. Melde dich einmal neu an – oder wecke den PC ohne Cloud im WLAN.") : w.accessError}</Banner>}

        {waiting.map((d) => (
          <Banner key={d.id} kind="info" title={t("„{n}“ möchte den PC einschalten dürfen", { n: d.name })} actions={<><Button size="sm" variant="primary" busy={busy === d.id} onClick={() => run(d.id, () => approveDevice(d.id), t("Freigegeben"))}>{t("Erlauben")}</Button><Button size="sm" variant="ghost" onClick={() => run(d.id, () => dropDevice(d.id))}>{t("Ablehnen")}</Button></>}>
            {t("Angefragt {w}. Erlaube es nur, wenn das dein Gerät ist.", { w: when(d.at) })}
          </Banner>
        ))}

        {!signedIn && !direct && <p className="small muted" style={{ margin: 0 }}>{t("Melde dich mit deinem Cloud-Konto an. Danach entscheidest du, welche Geräte den PC starten dürfen. Im WLAN geht es auch ganz ohne Konto.")}</p>}
        {!direct && (a?.state === "blocked" || a?.state === "wait") && (
          <>
            <p className="small muted" style={{ margin: 0 }}>{a.state === "wait" ? t("Öffne diese Seite auf einem Gerät, das schon freigegeben ist, oder am PC – und tippe dort auf „Erlauben“.") : t("Angemeldet zu sein reicht nicht: Dein Konto lässt nur Geräte den PC einschalten, die du freigegeben hast.")}</p>
            <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
              {online && local ? <Button variant="primary" icon={<ShieldCheck size={16} />} busy={busy === "pc"} onClick={() => run("pc", approveAtPc, t("Freigegeben"))}>{t("Hier am PC freigeben")}</Button>
                : a.state === "blocked" && <Button variant="primary" icon={<ShieldCheck size={16} />} busy={busy === "ask"} onClick={() => run("ask", askAccess, t("Angefragt"))}>{t("Freigabe anfragen")}</Button>}
              <Button variant="ghost" onClick={() => setOpen("setup")}>{t("Neu einrichten")}</Button>
            </div>
          </>
        )}
        {!direct && a?.state === "none" && <p className="small muted" style={{ margin: 0 }}>{online ? t("Der PC läuft – jetzt lässt es sich in einem Schritt einrichten. Du brauchst nur das Kennwort deiner FRITZ!Box.") : t("Am schnellsten geht es, wenn der PC läuft: Dann richtet er sich selbst ein.")}</p>}

        {direct && !online && (
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <Button variant="primary" className={`wake-btn ${starting ? "busy" : ""}`} icon={<Power size={17} />} disabled={starting} onClick={() => void sendWake()}>{starting ? t("Wird gestartet …") : w.phase === "failed" ? t("Nochmal versuchen") : t("PC einschalten")}</Button>
            {w.phase === "failed" && <Button variant="ghost" onClick={wakeReset}>{t("Schließen")}</Button>}
          </div>
        )}
        {!direct && signedIn && a && (a.state === "none" || a.state === "ok") && (!online || a.state === "none") && (
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            {a.state === "ok"
              ? <Button variant="primary" className={`wake-btn ${starting ? "busy" : ""}`} icon={<Power size={17} />} disabled={starting} onClick={() => void sendWake()}>{starting ? t("Wird gestartet …") : w.phase === "failed" ? t("Nochmal versuchen") : t("PC einschalten")}</Button>
              : <Button variant="primary" icon={<Wand2 size={16} />} onClick={() => setOpen("setup")}>{t("Jetzt einrichten")}</Button>}
            {w.phase === "failed" && <Button variant="ghost" onClick={wakeReset}>{t("Schließen")}</Button>}
          </div>
        )}
        {online && a?.state === "ok" && !starting && <p className="small muted" style={{ margin: 0 }}>{t("Eingerichtet. Ist der PC aus, erscheint hier „PC einschalten“.")}</p>}
        {a?.state === "ok" && <div className="row" style={{ gap: 8, flexWrap: "wrap" }}><Button size="sm" variant="ghost" icon={<ShieldCheck size={15} />} onClick={() => setOpen("access")}>{t("Zugriff")}</Button><Button size="sm" variant="ghost" icon={<Settings2 size={15} />} onClick={() => setOpen("setup")}>{t("Einrichten")}</Button></div>}
        <Link className="small" to="/wake">{direct ? t("Alle Geräte im Heimnetz wecken") : t("Ohne Cloud im WLAN wecken")} →</Link>
        {a?.shared.map((p) => <SharedRow key={p.id} pc={p} />)}
      </div>
      {open === "setup" && <WakeSetup onClose={() => setOpen(null)} online={online} local={local} access={a} />}
      {open === "access" && a && <WakePeople onClose={() => setOpen(null)} a={a} />}
    </Card>
  );
}

/** The PC of somebody else who allowed this account: start it, see on or off – nothing more. */
function SharedRow({ pc }: { pc: SharedPc }) {
  const [on, setOn] = useState<boolean | null | undefined>(undefined), [sent, setSent] = useState(0), [busy, run] = useRun();
  const look = useCallback(() => { void sharedInfo(pc).then((x) => { setOn(x); if (x) setSent(0); }, () => setOn(null)); }, [pc]);
  useEffect(() => { look(); const timer = window.setInterval(() => { if (document.visibilityState === "visible") look(); }, sent ? 6000 : 45_000); return () => window.clearInterval(timer); }, [pc.id, sent]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!sent) return; const timer = window.setTimeout(() => { setSent(0); toast(t("Der PC ist nicht gestartet."), "error"); }, 240_000); return () => window.clearTimeout(timer); }, [sent]);
  return (
    <div className="wake-row">
      <Laptop size={18} aria-hidden /><span><b>{pc.name}</b><small>{t("von {u}", { u: pc.owner })} · {sent ? t("wird gestartet") : on === undefined ? t("Wird geprüft …") : on === null ? t("Status unbekannt") : on ? t("an") : t("aus")}</small></span>
      {!on && <Button size="sm" variant="primary" icon={<Power size={15} />} busy={busy === "w"} disabled={!!sent} onClick={() => run("w", async () => { await sharedWake(pc); setSent(Date.now()); })}>{t("Einschalten")}</Button>}
      <Button size="sm" variant="ghost" aria-label={t("Freigabe zurückgeben")} icon={<X size={15} />} onClick={async () => { if (await confirmDialog(t("Freigabe zurückgeben?"), t("Du kannst den PC von {u} dann nicht mehr einschalten.", { u: pc.owner }), { ok: t("Ja") })) void run("d", () => unshare(pc.id)); }} />
    </div>
  );
}

/** Who may start the PC: devices of the own account, one by one, and other accounts by invitation. */
function WakePeople({ onClose, a }: { onClose: () => void; a: WakeAccess }) {
  const [busy, run] = useRun(), [name, setName] = useState(""), [link, setLink] = useState<{ user: string; url: string } | null>(null);
  const copy = async (url: string) => { try { await navigator.clipboard.writeText(url); toast(t("Kopiert"), "success"); } catch { toast(t("Kopieren ging nicht – bitte den Link markieren."), "error"); } };
  const drop = async (id: string, text: string, me: boolean, f: () => Promise<unknown>) => { if (await confirmDialog(t("Zugriff entziehen?"), me ? t("Das ist dieses Gerät. Du kannst den PC danach von hier aus nicht mehr einschalten.") : t("„{n}“ kann den PC danach nicht mehr einschalten. Das gilt sofort.", { n: text }), { danger: true, ok: t("Entziehen") })) await run(id, f, t("Zugriff entzogen")); };
  return (
    <Modal title={t("Wer darf den PC einschalten?")} onClose={onClose} wide footer={<Button onClick={onClose}>{t("Fertig")}</Button>}>
      <div className="stack">
        <section className="stack-sm"><b>{t("Deine Geräte")}</b>
          <p className="tiny muted" style={{ margin: 0 }}>{t("Nur diese Geräte. Meldet sich jemand woanders mit deinem Konto an, muss das Gerät hier erst erlaubt werden.")}</p>
          {a.devices.map((d) => (
            <div className="wake-row" key={d.id}>{d.kind === "pc" ? <Laptop size={18} aria-hidden /> : <Smartphone size={18} aria-hidden />}
              <span><b>{d.name}</b><small>{d.me ? t("dieses Gerät") : d.kind === "pc" ? t("der PC selbst – hier kannst du neue Geräte erlauben") : d.state === "wait" ? t("wartet auf Freigabe") : d.usedAt ? t("zuletzt benutzt {w}", { w: when(d.usedAt) }) : t("erlaubt {w}", { w: when(d.at) })}</small></span>
              {d.state === "wait" && <Button size="sm" variant="primary" busy={busy === d.id} onClick={() => run(d.id, () => approveDevice(d.id), t("Freigegeben"))}>{t("Erlauben")}</Button>}
              <Button size="sm" variant="ghost" onClick={() => drop(d.id, d.name, d.me, () => dropDevice(d.id))}>{d.state === "wait" ? t("Ablehnen") : t("Entziehen")}</Button></div>
          ))}
        </section>
        <section className="stack-sm"><b>{t("Andere Konten")}</b>
          <p className="tiny muted" style={{ margin: 0 }}>{t("Eingeladene können deinen PC einschalten und sehen, ob er an ist – mehr nicht. Deine Spiele, Daten und die FRITZ!Box bleiben für sie unsichtbar.")}</p>
          {a.shares.map((x) => (
            <div className="wake-row" key={x.id}><UserPlus size={18} aria-hidden /><span><b>{x.user}</b><small>{x.state === "invited" ? t("eingeladen – Link noch nicht geöffnet") : x.usedAt ? t("zuletzt benutzt {w}", { w: when(x.usedAt) }) : t("darf einschalten")}</small></span>
              <Button size="sm" variant="ghost" onClick={() => drop(x.id, x.user, false, () => unshare(x.id))}>{t("Entziehen")}</Button></div>
          ))}
          <form className="row" style={{ gap: 8, flexWrap: "wrap" }} onSubmit={(e) => { e.preventDefault(); void run("share", async () => { const user = name.trim().toLowerCase(); setLink({ user, url: await shareWith(user) }); setName(""); }); }}>
            <input className="input" style={{ flex: "1 1 180px" }} value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Kontoname")} aria-label={t("Kontoname")} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
            <Button type="submit" icon={<UserPlus size={16} />} busy={busy === "share"} disabled={name.trim().length < 3}>{t("Einladen")}</Button>
          </form>
          {link && <Banner kind="ok" title={t("Schick diesen Link an {u}", { u: link.user })} actions={<Button size="sm" icon={<Copy size={15} />} onClick={() => copy(link.url)}>{t("Link kopieren")}</Button>}><span className="tiny" style={{ wordBreak: "break-all" }}>{link.url}</span><br /><span className="tiny muted">{t("Er gilt 7 Tage und nur für dieses Konto. Für andere ist er wertlos.")}</span></Banner>}
        </section>
        {a.log.length > 0 && <section className="stack-sm"><b>{t("Zuletzt eingeschaltet")}</b><ul className="steps small" style={{ margin: 0 }}>{a.log.map((x) => <li key={x.at}>{when(x.at)} · {x.who}</li>)}</ul></section>}
      </div>
    </Modal>
  );
}

function WakeSetup({ onClose, online, local, access }: { onClose: () => void; online: boolean; local: boolean; access: WakeAccess | null }) {
  const wol = useRpc<WolInfo>("wol.info", {}, []), [busy, run] = useRun(), had = access?.state === "ok", canAuto = online && !!wol.data?.windows;
  const [user, setUser] = useState(""), [pass, setPass] = useState(""), [email, setEmail] = useState(""), [need, setNeed] = useState<{ user?: boolean; users?: string[]; email?: boolean }>({});
  const [msg, setMsg] = useState<{ kind: "ok" | "warn" | "info"; text: string } | null>(null), [done, setDone] = useState(false), [checks, setChecks] = useState<WolInfo | null>(null);
  const info = checks ?? wol.data, bad = info?.checks.filter((k) => k.ok === false) ?? [], fixable = bad.some((k) => ["magic", "armed", "faststartup", "hibernate"].includes(k.id));

  const auto = () => run("auto", async () => {
    setMsg({ kind: "info", text: t("Der PC spricht mit deiner FRITZ!Box …") });
    try {
      const r = await autoSetup({ pass, user, email });
      if (r.state === "ok") { setDone(true); setPass(""); setMsg(r.warning ? { kind: "warn", text: t("Eingerichtet. Von außen klappt es noch nicht: {m}", { m: r.warning }) } : { kind: "ok", text: t("Fertig. Die FRITZ!Box ist auch von unterwegs erreichbar und kennt deinen PC.") }); return; }
      setNeed({ user: r.state === "user", users: r.users ?? [], email: r.state === "email" }); setMsg({ kind: r.state === "mail-sent" ? "info" : "warn", text: r.message });
      if (r.state === "user" && !user && r.users?.[0]) setUser(r.users[0]);
    } catch (e) { setMsg({ kind: "warn", text: (e as Error).message }); }
  });
  const recheck = async () => setChecks(await client.call<WolInfo>("wol.info", { fresh: true }));
  const fix = () => run("fix", async () => {
    await client.call("wol.fix"); toast(t("Am PC fragt Windows jetzt nach: bitte mit „Ja“ bestätigen."), "info");
    // The network adapter restarts for a moment; then the PC is asked again until it is right (or two minutes are over).
    for (let i = 0; i < 12; i++) { await new Promise((r) => setTimeout(r, 10_000)); try { const x = await client.call<WolInfo>("wol.info", { fresh: true }); setChecks(x); if (!x.checks.some((k) => k.ok === false && ["magic", "armed", "faststartup", "hibernate"].includes(k.id))) return; } catch { /* the connection comes back by itself */ } }
  });
  const test = async (how: "shutdown" | "hibernate") => {
    if (!(await confirmDialog(how === "shutdown" ? t("PC herunterfahren und wecken?") : t("PC in den Ruhezustand schicken und wecken?"), t("Speichere vorher offene Arbeit. Startet der PC danach nicht von selbst, musst du ihn einmal am Einschaltknopf starten."), { ok: t("Test starten") }))) return;
    onClose(); void runWakeTest(how);
  };

  return (
    <Modal title={t("PC einschalten einrichten")} onClose={onClose} wide
      footer={<>{had && <Button variant="ghost" onClick={async () => { if (await confirmDialog(t("Einrichtung entfernen?"), t("Danach kann kein Gerät und kein Konto den PC mehr einschalten."), { danger: true, ok: t("Entfernen") })) await run("off", async () => { await removeWake(); onClose(); }); }}>{t("Einrichtung entfernen")}</Button>}<Button onClick={onClose}>{done ? t("Fertig") : t("Schließen")}</Button></>}>
      <div className="stack">
        {access && access.state !== "none" && !had && <Banner kind="warn">{t("Eine neue Einrichtung ersetzt die alte. Alle bisher erlaubten Geräte und Konten verlieren dabei den Zugriff.")}</Banner>}
        <section className="stack-sm">
          <b><span className="wake-num">1</span> {t("FRITZ!Box")}</b>
          {canAuto ? (
            <>
              <p className="small muted" style={{ margin: 0 }}>{t("Gib das Kennwort ein, mit dem du die FRITZ!Box öffnest (steht oft unten auf dem Gerät). Der PC legt dort einen eigenen kleinen Zugang an. Dein Kennwort wird nicht gespeichert.")}</p>
              <form className="stack-sm" onSubmit={(e) => { e.preventDefault(); if (pass) void auto(); }}>
                {need.user && <Field label={t("FRITZ!Box-Benutzer")}><input className="input" value={user} onChange={(e) => setUser(e.target.value)} list="wake-users" autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="off" /></Field>}<datalist id="wake-users">{need.users?.map((u) => <option key={u} value={u} />)}</datalist>
                <Field label={t("FRITZ!Box-Kennwort")}><input className="input" type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="off" /></Field>
                {need.email && <Field label={t("E-Mail-Adresse für MyFRITZ!")}><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>}
                <Button type="submit" variant="primary" icon={<Wand2 size={16} />} busy={busy === "auto"} disabled={!pass || (need.email && !email)}>{t("Automatisch einrichten")}</Button>
              </form>
            </>
          ) : <Banner kind="info">{online ? t("Dieser Begleiter kann die FRITZ!Box nicht selbst einrichten. Bitte von Hand eintragen.") : t("Der PC ist gerade nicht verbunden. Mach ihn an, dann richtet er alles selbst ein – oder trag die Daten von Hand ein.")}</Banner>}
          {msg && <Banner kind={msg.kind}>{msg.text}</Banner>}
          <details open={!canAuto && !wol.loading ? true : undefined}><summary className="small">{t("Von Hand eintragen")}</summary><Manual mac={info?.suggestedMac ?? ""} adapters={info?.adapters ?? []} name={client.status.hello?.info.pcName} onSaved={() => { setDone(true); setMsg({ kind: "ok", text: t("Gespeichert. Dieses Gerät darf den PC jetzt einschalten.") }); }} /></details>
        </section>

        <section className="stack-sm">
          <b><span className="wake-num">2</span> {t("Windows")}</b>
          {!info ? <p className="small muted" style={{ margin: 0 }}>{online ? t("Wird gelesen …") : t("Noch nicht bekannt – der PC muss einmal mit dem aktuellen Begleiter verbunden gewesen sein.")}</p> : (
            <ul className="wake-checks">
              {info.checks.map((k) => (
                <li key={k.id} className={k.ok === true ? "ok" : k.ok === false ? "bad" : "unknown"}>
                  {k.ok === true ? <Check size={15} /> : k.ok === false ? <X size={15} /> : <CircleHelp size={15} />}
                  <span><span>{k.text}</span>{k.hint && <small>{k.hint}</small>}</span>
                </li>
              ))}
            </ul>
          )}
          {canAuto && <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            {fixable && <Button variant="primary" icon={<Wand2 size={16} />} busy={busy === "fix"} onClick={fix}>{t("Windows einstellen")}</Button>}
            <Button variant="ghost" busy={busy === "check"} onClick={() => run("check", recheck)}>{t("Neu prüfen")}</Button></div>}
        </section>

        <section className="stack-sm">
          <b><span className="wake-num">3</span> {t("Testen")}</b>
          <p className="small muted" style={{ margin: 0 }}>{t("Ob dein PC das Signal ausgeschaltet annimmt, entscheidet sein BIOS. Das zeigt nur der echte Test: Netzteil und LAN-Kabel anschließen, dann starten.")}</p>
          {had && online && !local ? <div className="row" style={{ gap: 8, flexWrap: "wrap" }}><Button onClick={() => void test("shutdown")}>{t("Herunterfahren und wecken")}</Button><Button variant="ghost" onClick={() => void test("hibernate")}>{t("Ruhezustand und wecken")}</Button></div>
            : <p className="tiny muted" style={{ margin: 0 }}>{local ? t("Den Test startest du am Handy oder Tablet – dieser PC ist dabei ja aus.") : t("Der Test geht, sobald Schritt 1 fertig ist und der PC läuft.")}</p>}
          <a className="small" href={GUIDE} target="_blank" rel="noreferrer">{t("Ausführliche Anleitung mit BIOS-Einstellungen")}</a>
        </section>
      </div>
    </Modal>
  );
}

function Manual({ mac: suggested, adapters, name, onSaved }: { mac: string; adapters: WolInfo["adapters"]; name?: string; onSaved: () => void }) {
  const [c, setC] = useState<WakeConfig>({ host: "", port: 0, fbUser: "", fbPass: "", mac: "" }), [result, setResult] = useState<{ ok: boolean; text: string } | null>(null), [busy, setBusy] = useState(false);
  useEffect(() => { if (suggested) setC((x) => (x.mac ? x : { ...x, mac: suggested })); }, [suggested]);
  const mac = normalizeMac(c.mac), valid = hostLooksRight(c.host) && c.port > 0 && c.port < 65536 && !!c.fbUser && !!c.fbPass && MAC_RX.test(mac);
  const describe = (i: WakeHostInfo) => !i.known
    ? t("Die FRITZ!Box ist erreichbar, kennt aber kein Gerät mit dieser MAC-Adresse. Der PC muss einmal per LAN-Kabel an der FRITZ!Box gewesen sein.")
    : t("Die FRITZ!Box ist erreichbar und kennt den PC „{n}“ ({k}) – er ist gerade {a}.", { n: i.name || "?", k: i.iface === "Ethernet" ? t("per LAN-Kabel") : i.iface ? t("zuletzt per WLAN – Wecken geht nur per LAN-Kabel") : t("Anschluss unbekannt"), a: i.active ? t("im Heimnetz") : t("nicht im Heimnetz (aus)") });
  const save = async () => {
    setBusy(true); setResult(null);
    try { const i = await wakeHostInfo({ ...c, mac }); if (i.known) { await saveWakeConfig({ ...c, mac }, i.name || name || "PC"); onSaved(); } setResult({ ok: i.known, text: describe(i) }); }
    catch (e) { setResult({ ok: false, text: (e as Error).message }); }
    setBusy(false);
  };
  const onAddress = (v: string) => { const a = splitAddress(v); setC((x) => ({ ...x, host: v.includes("/") || v.includes(":") ? a.host : v, port: a.port ?? x.port })); };
  return (
    <div className="stack-sm" style={{ marginTop: 10 }}>
      <Field label={t("MyFRITZ!-Adresse der FRITZ!Box")} hint={t("FRITZ!Box → Internet → MyFRITZ!-Konto. Die ganze Adresse mit Port einfügen geht auch (https://….myfritz.net:12345).")}
        error={c.host && !hostLooksRight(c.host) ? t("Das ist keine MyFRITZ!-Adresse (sie endet auf .myfritz.net).") : undefined}>
        <input className="input" value={c.host} onChange={(e) => onAddress(e.target.value)} placeholder="abcdefgh1234.myfritz.net" autoCapitalize="off" autoCorrect="off" spellCheck={false} inputMode="url" />
      </Field>
      <Field label={t("HTTPS-Port")} hint={t("FRITZ!Box → Internet → Freigaben → FRITZ!Box-Dienste → „TCP-Port für HTTPS“.")}>
        <input className="input" value={c.port || ""} onChange={(e) => setC({ ...c, port: Number(e.target.value.replace(/\D/g, "").slice(0, 5)) })} inputMode="numeric" placeholder="z. B. 44321" style={{ maxWidth: 160 }} />
      </Field>
      <div className="grid-2">
        <Field label={t("FRITZ!Box-Benutzer")} hint={t("Am besten ein eigener Benutzer nur dafür (System → FRITZ!Box-Benutzer).")}>
          <input className="input" value={c.fbUser} onChange={(e) => setC({ ...c, fbUser: e.target.value })} autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="off" />
        </Field>
        <Field label={t("Kennwort dieses Benutzers")}>
          <input className="input" type="password" value={c.fbPass} onChange={(e) => setC({ ...c, fbPass: e.target.value })} autoComplete="new-password" />
        </Field>
      </div>
      <Field label={t("MAC-Adresse des LAN-Anschlusses am PC")} hint={suggested ? t("Vom PC gelesen. Es muss die Adresse des LAN-Anschlusses sein, nicht die vom WLAN.") : t("Steht in der FRITZ!Box unter Heimnetz → Netzwerk beim PC, oder wird vom PC gelesen, sobald er einmal verbunden war.")}
        error={c.mac && !MAC_RX.test(mac) ? t("Form: AA:BB:CC:DD:EE:FF") : undefined}>
        <input className="input" value={c.mac} onChange={(e) => setC({ ...c, mac: e.target.value })} placeholder="AA:BB:CC:DD:EE:FF" autoCapitalize="characters" autoCorrect="off" spellCheck={false} style={{ maxWidth: 260 }} />
      </Field>
      {adapters.length > 0 && <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>{adapters.map((x) => <button key={x.mac} type="button" className={`chip ${mac === x.mac ? "on" : ""}`} onClick={() => setC({ ...c, mac: x.mac })} title={x.description ?? x.name}>{x.kind === "ethernet" ? t("LAN") : x.kind === "wifi" ? t("WLAN") : x.name} · {x.mac}</button>)}</div>}
      {result && <Banner kind={result.ok ? "ok" : "warn"}>{result.text}</Banner>}
      <div><Button variant="primary" onClick={save} busy={busy} disabled={!valid}>{t("Prüfen und speichern")}</Button></div>
    </div>
  );
}
