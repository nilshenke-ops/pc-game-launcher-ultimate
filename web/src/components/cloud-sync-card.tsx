// Cloud page: the state of the automatic sync in plain words – cloud, PC, what is running, what is still waiting – and the PC's own link to the account.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { CloudCog, RefreshCw } from "lucide-react";
import { t } from "../lib/i18n";
import { client } from "../lib/rpc";
import { toast, useConn, useRpc } from "../lib/hooks";
import { relTime } from "../lib/format";
import { describeSync, diagnoseCloud, flushOps, type CheckLine, linkPcNow, pullNow, setAutoLink, useCloudSync } from "../lib/cloud-sync";
import { session } from "../lib/design-account";
import { Banner, Button, Card, Modal } from "./ui";
import { AccountPanel } from "./design-profile";
import { connView } from "../lib/conn-state";

interface PcCloud { linked: boolean; user: string | null; state: string; lastPushAt: string | null; lastOkAt: string | null; lastError: string | null; conflicts: string[]; link?: { enabled: boolean; state: string; lastError: string | null; connectedAt: string | null } | null }

export function CloudSyncCard() {
  const conn = useConn();
  const s = useCloudSync();
  const pcOnline = conn.phase === "online" && conn.auth === "ok";
  const canAdmin = pcOnline && (!!conn.me?.isLocal || !!conn.me?.permissions.includes("admin"));
  const canLink = pcOnline && (canAdmin || !!conn.me?.permissions.includes("manage"));
  const pc = useRpc<PcCloud>("cloud.status", {}, ["cloud"], pcOnline);
  // Before the early return below: signing in on this very page must not change the number of hooks.
  const autostart = useRpc<{ supported: boolean; enabled: boolean }>("autostart.get", {}, [], pcOnline && !!conn.me?.isLocal);
  const [busy, setBusy] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [lines, setLines] = useState<CheckLine[] | null>(null);
  const [, setTick] = useState(0);
  // The card follows sign-in/sign-out at once (before it only changed when the next sync round ran).
  useEffect(() => { const f = () => setTick((n) => n + 1); window.addEventListener("pgl-account", f); window.addEventListener("storage", f); return () => { window.removeEventListener("pgl-account", f); window.removeEventListener("storage", f); }; }, []);
  const acct = session();
  if (!acct?.cloud) return (
    <Card title={t("Automatische Synchronisierung")} icon={<CloudCog size={18} />}>
      <div className="stack-sm">
        <p className="small muted" style={{ margin: 0 }}>{t("Melde dich oben mit deinem Cloud-Konto an – dann hält die Cloud den letzten Stand deines PCs für alle deine Geräte bereit, auch bei ausgeschaltetem PC.")}</p>
        <p className="small" style={{ margin: 0 }}>{t("Wichtig: Auch am PC selbst muss dieses Cloud-Konto angemeldet sein – ein Konto „am PC“ oder ein anderes Konto lädt nichts in die Cloud.")}</p>
        <p className="small muted" style={{ margin: 0 }}>{acct ? t("Dieses Gerät ist als „{u}“ nur lokal angemeldet (Konto am PC) – für die Cloud melde dich mit dem Cloud-Konto an.", { u: acct.user }) : t("Dieses Gerät ist noch nicht angemeldet.")}</p>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}><Button variant="primary" onClick={() => setLoginOpen(true)}>{t("Jetzt anmelden")}</Button><Button onClick={() => void diagnoseCloud().then(setLines)}>{t("Prüfen & reparieren")}</Button></div>
        {lines && <ul className="steps small" role="status" style={{ margin: 0 }}>{lines.map((l, i) => <li key={i}>{l.ok ? "✓ " : "✗ "}{l.text}</li>)}</ul>}
        {loginOpen && createPortal(<Modal title={t("Anmelden oder registrieren")} onClose={() => setLoginOpen(false)}><AccountPanel onDone={() => setLoginOpen(false)} /></Modal>, document.body)}
      </div>
    </Card>
  );
  const d = describeSync(s, pcOnline);
  const dot = (kind: "ok" | "warn" | "off") => <span className={`dot ${kind === "ok" ? "ok" : kind === "warn" ? "warn" : ""}`} aria-hidden style={{ display: "inline-block", marginRight: 8 }} />;
  const run = async (fn: () => Promise<unknown>, ok?: string) => { setBusy(true); try { await fn(); if (ok) toast(ok, "success"); } catch (e) { toast((e as Error).message, "error"); } finally { setBusy(false); } };
  const pcLinked = !!pc.data?.linked && pc.data.user === acct.user;
  const link = pc.data?.link ?? null, isLocal = !!conn.me?.isLocal;
  // How this device and the PC find each other: said from the real state of the connection (lib/conn-state.ts), never guessed.
  const view = connView(conn, { hasCredentials: !!client.credentials });
  return (
    <Card title={t("Automatische Synchronisierung")} icon={<CloudCog size={18} />}
      meta={<span className={`badge ${s.cloud === "ok" && s.pending === 0 ? "ok" : "warn"}`}>{s.syncing ? t("läuft") : s.pending > 0 ? t("ausstehend") : s.cloud === "ok" ? t("aktuell") : t("wartet")}</span>}>
      <div className="stack-sm">
        <div className="small" role="status" aria-live="polite">
          <div>{dot(s.cloud === "ok" ? "ok" : s.cloud === "unreachable" ? "warn" : "off")}{d.cloud}{s.okAt ? <span className="muted"> · {t("zuletzt {w}", { w: relTime(new Date(s.okAt).toISOString()) })}</span> : null}</div>
          <div>{dot(pcOnline ? "ok" : "off")}{d.pc}{pcOnline && conn.via === "cloud" ? <span className="muted"> · {t("über die Cloud")}</span> : pcOnline && conn.via === "lan" ? <span className="muted"> · {t("direkt im WLAN")}</span> : null}{!pcOnline ? <span className="muted"> · {view.label}</span> : null}</div>
          <div>{dot(s.syncing ? "warn" : s.pending > 0 ? "warn" : s.upToDate ? "ok" : "off")}{d.sync}</div>
        </div>
        <p className="small muted" style={{ margin: 0 }}>
          {s.pcSyncedAt
            ? t("Der PC „{n}“ hat seine Daten zuletzt {w} in die Cloud übertragen. Dieses Gerät zeigt genau diesen Stand – auch wenn der PC jetzt aus ist.", { n: s.pcName ?? "PC", w: relTime(new Date(s.pcSyncedAt).toISOString()) })
            : t("Noch hat kein PC Daten in die Cloud übertragen. Sobald der PC-Begleiter mit diesem Konto verbunden ist und läuft, geschieht das von selbst.")}
        </p>
        <div className="stack-sm">
          <b className="small">{t("Automatische PC-Verbindung")}</b>
          <p className="small muted" style={{ margin: 0 }}>{t("Läuft der Begleiter auf dem PC und ist dort dieses Konto angemeldet, hält der PC von sich aus eine Verbindung zur Cloud. Jedes Gerät in diesem Konto findet ihn darüber von selbst – ohne QR-Code, ohne Code, ohne Portfreigabe am Router. Die Cloud leitet nur weiter; angemeldet wird Ende-zu-Ende am PC.")}</p>
          {pcOnline && link && (
            <div className="small" role="status">{dot(link.state === "connected" ? "ok" : link.enabled ? "warn" : "off")}
              {!link.enabled ? t("Am PC ausgeschaltet") : link.state === "connected" ? t("Der PC ist mit der Cloud verbunden") : link.state === "disabled" ? t("Der PC ist noch nicht mit dem Konto verbunden") : t("Der PC baut die Verbindung zur Cloud auf …")}
              {link.enabled && link.state !== "connected" && link.lastError ? <span className="muted"> · {link.lastError}</span> : null}</div>
          )}
          {!pcOnline && <Link className="small" to="/settings?s=connection">{t("Ein- und ausschalten – auch ohne Verbindung")} →</Link>}
          {pcOnline && isLocal && link && (
            <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
              <Button busy={busy} onClick={() => run(async () => { await client.call("settings.saveSecurity", { cloudLink: !link.enabled }); pc.reload(); }, link.enabled ? t("Automatische PC-Verbindung ausgeschaltet") : t("Automatische PC-Verbindung eingeschaltet"))}>{link.enabled ? t("Ausschalten") : t("Einschalten")}</Button>
              {autostart.data?.supported && !autostart.data.enabled && <Button variant="primary" busy={busy} onClick={() => run(async () => { await client.call("autostart.set", { enabled: true }); autostart.reload(); }, t("Der Begleiter startet jetzt mit Windows"))}>{t("Mit Windows starten")}</Button>}
            </div>
          )}
          {pcOnline && isLocal && autostart.data?.supported && !autostart.data.enabled && <Banner kind="warn">{t("Der Begleiter startet noch nicht mit Windows. Erst mit Autostart findet dein Handy den PC nach dem Einschalten von selbst.")}</Banner>}
          {pcOnline && !isLocal && link && !link.enabled && <p className="tiny muted" style={{ margin: 0 }}>{t("Ein- und Ausschalten geht nur direkt am PC.")}</p>}
        </div>
        {s.pending > 0 && <Banner kind="info">{t("{n} Änderung(en) von diesem Gerät warten darauf, in die Cloud zu kommen. Sie werden automatisch gesendet, sobald die Verbindung da ist – nichts geht verloren.", { n: s.pending })}</Banner>}
        {s.error && <Banner kind="warn">{/falsch/i.test(s.error) ? <>{t("Dein Cloud-Passwort stimmt auf diesem Gerät nicht mehr. Alles andere geht weiter – für die Cloud melde dich einmal neu an.")}<br /><Button size="sm" variant="primary" onClick={() => setLoginOpen(true)}>{t("Neu anmelden")}</Button></> : s.error}</Banner>}
        {loginOpen && createPortal(<Modal title={t("Anmelden oder registrieren")} onClose={() => setLoginOpen(false)}><AccountPanel onDone={() => setLoginOpen(false)} /></Modal>, document.body)}
        {pcOnline && pc.data && (
          <div className="stack-sm">
            <div className="small">{pcLinked
              ? t("Dieser PC ist mit dem Konto „{u}“ verbunden und überträgt Änderungen automatisch (sofort nach einer Änderung, zusätzlich alle 30 Sekunden).", { u: acct.user })
              : t("Dieser PC ist noch nicht mit dem Konto verbunden – deshalb liegen seine Daten nicht in der Cloud.")}</div>
            {pcLinked && pc.data.lastPushAt && <div className="tiny muted">{t("Zuletzt vom PC übertragen {w}.", { w: relTime(pc.data.lastPushAt) })}</div>}
            {pc.data.lastError && <Banner kind="warn">{pc.data.lastError}</Banner>}
            {pc.data.conflicts.length > 0 && (
              <details className="small"><summary>{t("{n} Änderung(en) von anderen Geräten waren überholt", { n: pc.data.conflicts.length })}</summary>
                <ul className="steps small">{pc.data.conflicts.map((c) => <li key={c}>{c}</li>)}</ul>
                <p className="tiny muted">{t("Wurde dasselbe Feld am PC und auf einem anderen Gerät geändert, gilt der Stand vom PC.")}</p>
              </details>
            )}
          </div>
        )}
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <Button icon={<RefreshCw size={16} />} busy={busy} onClick={() => run(async () => { await flushOps(); await pullNow(); if (pcOnline) await client.call("cloud.syncNow").catch(() => undefined); }, t("Abgleich abgeschlossen"))}>{t("Jetzt abgleichen")}</Button>
          {canLink && !pcLinked && <Button variant="primary" busy={busy} onClick={() => run(async () => { setAutoLink(true); const r = await linkPcNow(true); if (r === "failed") throw new Error(t("Der PC konnte nicht mit der Cloud verbunden werden.")); }, t("PC mit dem Konto verbunden"))}>{t("PC mit diesem Konto verbinden")}</Button>}
          {canAdmin && pcLinked && <Button variant="ghost" busy={busy} onClick={() => run(async () => { setAutoLink(false); await client.call("cloud.unlink"); }, t("PC von der Cloud getrennt"))}>{t("PC von der Cloud trennen")}</Button>}
        </div>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <Button busy={busy} onClick={() => run(async () => { setLines(null); setLines(await diagnoseCloud()); })}>{t("Prüfen & reparieren")}</Button>
        </div>
        {lines && <ul className="steps small" role="status" style={{ margin: 0 }}>{lines.map((l, i) => <li key={i}>{l.ok ? "✓ " : "✗ "}{l.text}</li>)}</ul>}
        <p className="tiny muted" style={{ margin: 0 }}>{t("Nur Funktionen, die auf dem Windows-PC etwas ausführen (Spiel starten, Soundboard, Fernsteuerung …), brauchen eine aktive PC-Verbindung. Alles andere siehst und änderst du auch ohne PC.")}</p>
      </div>
    </Card>
  );
}


/**
 * Shown on pages that list the PC's data when this device is signed in to the cloud but the PC never uploaded anything:
 * says plainly why the lists are empty and what to do at the PC (instead of silently showing defaults).
 */
export function CloudEmptyHint() {
  const conn = useConn();
  const s = useCloudSync();
  if (!s.active || conn.phase === "online" && conn.auth === "ok" || s.pcSyncedAt || s.cloud === "unknown") return null;
  return (
    <Banner kind="info">
      {t("Dein PC hat noch nichts in die Cloud übertragen – darum siehst du hier noch keine Spiele und Apps. Öffne die Seite am PC, melde dich dort mit demselben Konto „{u}“ an (Profil) und lass den Begleiter laufen. Danach erscheint alles hier, auch bei ausgeschaltetem PC.", { u: s.user ?? "" })}
    </Banner>
  );
}
