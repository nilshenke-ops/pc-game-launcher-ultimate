import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import QRCode from "qrcode";
import { CheckCircle2, Clock, Eye, KeyRound, Link2, LogOut, MonitorSmartphone, Palette, QrCode, ShieldCheck, Smartphone, XCircle } from "lucide-react";
import { savedPcs, client, accountLinkTarget, enterDemo, HOSTED, readJson, rememberLanPc, RpcError, serverConfigured, serverUrl, setServerUrl, writeJson } from "../lib/rpc";
import { directPairUrl, pcAddressToWs, wsToPcAddress, isLoopbackAddress } from "../lib/address";
import { t } from "../lib/i18n";
import { useConn, useEvent, useNow, useRpc, toast } from "../lib/hooks";
import { Banner, Button, Card, Field, Modal, PageHead } from "../components/ui";
import { createPortal } from "react-dom";
import { Cloud } from "lucide-react";
import { session } from "../lib/design-account";
import { AccountPanel } from "../components/design-profile";

/** Website without Tailscale: the PC and this device meet at the account's cloud link – no address, no VPN, no router setting. */
function AccountConnect({ onUse }: { onUse: () => void }) {
  const [, setTick] = useState(0);
  const [login, setLogin] = useState(false);
  useEffect(() => { const f = () => setTick((n) => n + 1); window.addEventListener("pgl-account", f); window.addEventListener("storage", f); return () => { window.removeEventListener("pgl-account", f); window.removeEventListener("storage", f); }; }, []);
  const link = accountLinkTarget();
  const acct = session();
  return (
    <Banner kind="info" title={t("Ohne Tailscale: über dein Cloud-Konto verbinden")}>
      {link ? <>
        <p className="small" style={{ margin: "4px 0 8px" }}>{t("Dieses Gerät ist als „{u}“ angemeldet. Ist am PC im Nexus Gaming Hub unter „Cloud“ dasselbe Konto angemeldet, findet die Seite deinen PC darüber – in jedem Netz, ohne Adresse und ohne Code.", { u: link.user })}</p>
        <Button variant="primary" block icon={<Cloud size={17} />} onClick={onUse}>{t("Über mein Konto verbinden")}</Button>
      </> : <>
        <p className="small" style={{ margin: "4px 0 8px" }}>{acct ? t("Dieses Gerät ist als „{u}“ nur lokal angemeldet. Melde dich mit deinem Cloud-Konto an – demselben wie am PC unter „Cloud“. Dann findet die Seite deinen PC in jedem Netz, ohne Adresse und ohne Code.", { u: acct.user }) : t("Melde dich mit deinem Cloud-Konto an – demselben wie am PC im Nexus Gaming Hub unter „Cloud“. Dann findet die Seite deinen PC in jedem Netz, ohne Adresse und ohne Code.")}</p>
        <Button variant="primary" block icon={<Cloud size={17} />} onClick={() => setLogin(true)}>{t("Mit Cloud-Konto anmelden")}</Button>
      </>}
      <p className="small muted" style={{ margin: "8px 0 0" }}>{t("Ohne Konto: Einmal koppeln reicht – mit Tailscale oder im selben WLAN über den QR-Code. Danach findet dieses Gerät deinen PC in jedem Netz von selbst über die Cloud.")}</p>
      {login && createPortal(<Modal title={t("Anmelden oder registrieren")} onClose={() => setLogin(false)}><AccountPanel onDone={() => { setLogin(false); client.linkChanged(); }} /></Modal>, document.body)}
    </Banner>
  );
}

const PENDING_KEY = "pgl.pairing";

function guessDeviceName() {
  const ua = navigator.userAgent;
  const dev = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "iPad" : /iPhone/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows-PC" : /Mac/.test(ua) ? "Mac" : t("Browser");
  const br = /Edg\//.test(ua) ? "Edge" : /CriOS|Chrome\//.test(ua) ? "Chrome" : /FxiOS|Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "";
  return `${dev}${br ? " · " + br : ""}`;
}

type PairState = { step: "form" } | { step: "sending" } | { step: "waiting"; requestId: string } | { step: "approved" } | { step: "denied" };

/** Pairing on a new device (phone, tablet, other browser). */
export function DevicePairScreen({ embedded = false }: { embedded?: boolean }) {
  const conn = useConn();
  const [params] = useSearchParams();
  const [code, setCode] = useState(params.get("code") ?? "");
  const [name, setName] = useState(guessDeviceName());
  const [state, setState] = useState<PairState>(() => {
    const p = readJson<{ requestId: string }>(PENDING_KEY, "session");
    return p ? { step: "waiting", requestId: p.requestId } : { step: "form" };
  });
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  // A newly scanned QR code (same tab, new URL) replaces whatever was typed before.
  const urlCode = params.get("code");
  useEffect(() => { if (urlCode) { setCode(urlCode); setError(null); } }, [urlCode]);
  // Hosted web app: the PC address comes from the QR code ("pc" parameter) or is typed in.
  const [address, setAddress] = useState(params.get("pc") ?? (HOSTED && serverConfigured() ? wsToPcAddress(serverUrl()) : ""));
  const urlPc = params.get("pc");
  useEffect(() => { if (urlPc) setAddress(urlPc); }, [urlPc]);
  const [connecting, setConnecting] = useState(false);
  // The QR link also carries the PC's home-network address ("lan"): when the https name cannot be reached (e.g. Tailscale
  // is not running on this iPad), one tap leads to the PC's own page in the Wi-Fi, where pairing works and stays signed in.
  const lanParam = params.get("lan");
  useEffect(() => { if (HOSTED && lanParam) rememberLanPc(lanParam); }, [lanParam]);

  const navigate = useNavigate();
  const finish = useCallback(async (token: string, deviceId: string) => {
    writeJson(PENDING_KEY, null, "session");
    setState({ step: "approved" });
    navigate("/", { replace: true }); // after pairing, land on the dashboard instead of the pairing page
    await client.savePairing(token, deviceId);
  }, [navigate]);

  useEvent<{ approved: boolean; token?: string; deviceId?: string }>("pairing.result", (r) => {
    if (r.approved && r.token && r.deviceId) finish(r.token, r.deviceId);
    else { writeJson(PENDING_KEY, null, "session"); setState({ step: "denied" }); }
  });

  // After a reconnect (or page reload) the decision is fetched with the one-time claim secret.
  useEffect(() => {
    if (state.step !== "waiting" || conn.phase !== "online") return;
    const p = readJson<{ requestId: string; claimSecret: string }>(PENDING_KEY, "session");
    if (!p) return;
    const poll = async () => {
      try {
        const r = await client.call<{ state: string; token?: string; deviceId?: string }>("pairing.claim", p);
        if (r.state === "approved" && r.token && r.deviceId) finish(r.token, r.deviceId);
        else if (r.state === "denied") { writeJson(PENDING_KEY, null, "session"); setState({ step: "denied" }); }
        else if (r.state === "unknown") { writeJson(PENDING_KEY, null, "session"); setState({ step: "form" }); setError({ code: "expired", message: t("Die Anfrage ist abgelaufen. Bitte erneut koppeln.") }); }
      } catch { /* retry */ }
    };
    poll();
    const id = setInterval(poll, 4000);
    return () => clearInterval(id);
  }, [state.step, conn.phase, finish]);

  const request = useCallback(async () => {
    setState({ step: "sending" });
    try {
      const r = await client.call<{ requestId: string; claimSecret: string }>("pairing.request", { code, deviceName: name, platform: navigator.platform || "web" });
      writeJson(PENDING_KEY, { requestId: r.requestId, claimSecret: r.claimSecret }, "session");
      setState({ step: "waiting", requestId: r.requestId });
    } catch (err) {
      const x = err as RpcError;
      setError({ code: x.code, message: x.message });
      setState({ step: "form" });
    }
  }, [code, name]);

  // The typed/stale PC address (e.g. a Tailscale name) is dropped: the connection then goes straight to the account's cloud link.
  const useAccount = () => {
    writeJson(PENDING_KEY, null, "session");
    setServerUrl(null);
    setError(null);
    client.restart();
    toast(t("Verbinde über dein Konto …"), "info");
    navigate("/", { replace: true });
  };

  const home = useCallback(() => { writeJson(PENDING_KEY, null, "session"); toast(t("Verbunden"), "success"); navigate("/", { replace: true }); }, [navigate]);
  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    if (HOSTED) {
      const ws = pcAddressToWs(address, location.protocol === "https:");
      if (!ws) { setError({ code: "address", message: t("Bitte eine gültige PC-Adresse eingeben, z. B. gaming-pc.tail1234.ts.net") }); return; }
      if (isLoopbackAddress(ws) && !isLoopbackAddress(location.hostname)) { setError({ code: "address", message: t("127.0.0.1 und localhost bedeuten immer „dieses Gerät“ – damit sucht das iPad sich selbst, nicht deinen PC. Nimm die Adresse aus dem Nexus Gaming Hub unter „Gerät koppeln“ (z. B. https://gaming-pc.tail1234.ts.net) oder scanne den QR-Code.") }); return; }
      if (location.protocol === "https:" && ws.startsWith("ws:")) {
        // An https page may not talk to http in the home network (the browser blocks it) – the PC's own page may.
        // So we go there with the code; the pairing then lives on that page (bookmark it / add it to the home screen).
        const direct = directPairUrl(address, code);
        if (direct) { rememberLanPc(direct); location.href = direct; return; }
      }
      if (ws !== serverUrl() || conn.phase !== "online") {
        setServerUrl(ws);
        setConnecting(true);
        setState({ step: "sending" });
        client.restart();
        return; // the effect below sends the request once the PC answers
      }
    }
    await request();
  };

  // Hosted: continue as soon as the connection to the entered PC address is up – or explain why it failed.
  useEffect(() => {
    if (!connecting) return;
    // An access this PC gave before is still good: nothing to pair, nothing to confirm.
    if (conn.phase === "online" && conn.auth === "ok") { setConnecting(false); home(); }
    else if (conn.phase === "online" && conn.hello && conn.auth !== "checking") { setConnecting(false); request(); }
    else if (conn.phase === "offline" && conn.lastError) {
      setConnecting(false);
      setState({ step: "form" });
      setError({ code: "unreachable", message: t("Der PC ist unter dieser Adresse nicht erreichbar. Prüfe: Ist der PC an und läuft der Nexus Gaming Hub? Bei einer …ts.net-Adresse: Ist die Tailscale-App am Handy an und mit demselben Konto angemeldet (sonst findet das Handy den Namen nicht – Fehler „ERR_NAME_NOT_RESOLVED“)? Stimmt die Adresse mit der im Nexus Gaming Hub unter „Gerät koppeln“ überein? Ohne Tailscale: oben „Über dein Cloud-Konto verbinden“ (am PC muss dasselbe Konto unter „Cloud“ angemeldet sein) – oder im selben WLAN den QR-Code am PC scannen.") });
    }
  }, [connecting, conn.phase, conn.auth, conn.hello, conn.lastError, request, home]);

  // Scanned again on a device that was connected before: it simply goes through. By itself only for an address this device already knows – a link
  // from somewhere else still needs the tap on "PC verbinden".
  const went = useRef("");
  useEffect(() => {
    if (!urlCode || went.current === urlCode || connecting || state.step !== "form") return;
    const ws = HOSTED ? pcAddressToWs(urlPc ?? "", location.protocol === "https:") : null, ours = [serverConfigured() ? serverUrl() : "", ...savedPcs().map((p) => p.server ?? "")];
    if (HOSTED && (!ws || !ours.includes(ws))) return;
    if (!client.credentials && savedPcs().length === 0 && conn.auth !== "revoked") return;       // a new device: name and way are chosen first
    if (conn.phase === "online" && conn.auth === "ok") { went.current = urlCode; home(); return; }
    if (HOSTED ? location.protocol === "https:" && ws!.startsWith("ws:") : conn.phase !== "online" || conn.auth === "checking") return;
    went.current = urlCode; void submit();
  }, [urlCode, urlPc, conn.phase, conn.auth, connecting, state.step]); // eslint-disable-line react-hooks/exhaustive-deps

  const pc = conn.hello?.info.pcName;
  // Website (https) + PC address in the home network (http): only the PC's own page can connect.
  const direct = HOSTED && location.protocol === "https:" ? directPairUrl(address, code) : null;
  const lanDirect = HOSTED && location.protocol === "https:" && lanParam && !direct ? directPairUrl(lanParam, code) : null;
  return (
    <div className={embedded ? "" : "center-screen"}>
      <div className={embedded ? "stack fade-in connect-panel" : "center-card stack fade-in"}>
        <div style={{ textAlign: "center" }} className="stack-sm">
          <div className="state-icon">{HOSTED ? <MonitorSmartphone size={34} /> : <Link2 size={34} />}</div>
          <h1>{HOSTED ? t("PC verbinden") : t("Gerät koppeln")}</h1>
          <p className="muted">{HOSTED
            ? t("Öffne am PC den Nexus Gaming Hub → „Gerät koppeln“ → „Neuen Code erzeugen“. Scanne den QR-Code mit der Kamera oder gib Code und PC-Adresse hier ein.")
            : pc ? t("Verbunden mit „{pc}“. Gib den Code ein, der im Companion am PC angezeigt wird.", { pc }) : t("Gib den Code ein, der im Companion am PC angezeigt wird.")}</p>
        </div>
        {conn.auth === "revoked" && !urlCode && <Banner kind="warn" title={t("Kopplung wurde aufgehoben")}>{conn.authError ?? t("Dieses Gerät wurde am PC entfernt.")}</Banner>}
        {conn.auth === "failed" && !urlCode && <Banner kind="warn" title={t("Anmeldung nicht mehr gültig")}>{conn.authError}</Banner>}
        {conn.relayCompanion === "offline" && <Banner kind="error" title={t("Relay erreichbar – PC nicht verbunden")}>{t("Starte den Companion auf dem PC und prüfe die Relay-Einstellungen.")}</Banner>}

        <Card>
          {(state.step === "form" || state.step === "sending") && (
            <form className="stack" onSubmit={submit}>
              {HOSTED && <AccountConnect onUse={useAccount} />}
              <Field label={t("Kopplungscode")} error={error?.message}>
                <input className="input code-input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="XXXX-XXXX" maxLength={9} autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} required aria-invalid={!!error} />
              </Field>
              {HOSTED && (
                <Field label={t("PC-Adresse")} hint={t("Steht im Nexus Gaming Hub unter dem QR-Code. Beim Scannen wird sie automatisch ausgefüllt.")}>
                  <input className="input mono" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="gaming-pc.tail1234.ts.net" inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} required />
                </Field>
              )}
              {lanDirect && (
                <Banner kind={error?.code === "unreachable" ? "warn" : "info"} title={t("Klappt es hier nicht? Im WLAN direkt koppeln")}>
                  <a className="btn primary block" href={lanDirect} onClick={() => rememberLanPc(lanDirect)} style={{ margin: "8px 0" }}>{t("Im WLAN beim PC koppeln")}</a>
                  {t("Dafür muss das Gerät im selben WLAN wie der PC sein. Die Kopplung bleibt auf dieser PC-Seite gespeichert – du musst dich nicht erneut anmelden.")}
                </Banner>
              )}
              {direct && (
                <Banner kind="info" title={t("Im Heimnetz direkt beim PC koppeln")}>
                  <a className="btn primary block" href={direct} onClick={() => rememberLanPc(direct)} style={{ margin: "8px 0" }}>{t("Beim PC öffnen und koppeln")}</a>
                  {t("Die Adresse beginnt mit http:// – damit kann sich nur die Seite verbinden, die dein PC selbst anbietet (die github.io-Seite darf das nicht, das blockiert der Browser). „PC verbinden“ bringt dich mit dem Code direkt dorthin; Handy und PC müssen im selben WLAN sein. Danach diese PC-Seite zum Startbildschirm hinzufügen – dann bleibt das Handy dauerhaft gekoppelt, ohne Tailscale. Nur von unterwegs (anderes Netz) braucht es eine https-Adresse des PCs, z. B. Tailscale.")}
                </Banner>
              )}
              <Field label={t("Name dieses Geräts")} hint={t("So erscheint das Gerät später in der Geräteliste am PC.")}>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
              </Field>
              <Button variant="primary" size="lg" block busy={state.step === "sending"} disabled={code.replace(/[^A-Z0-9]/gi, "").length < 8 || (HOSTED && !address.trim())} type="submit" icon={HOSTED ? <MonitorSmartphone size={18} /> : <KeyRound size={18} />}>{HOSTED ? t("PC verbinden") : t("Koppeln")}</Button>
              {state.step === "sending" && connecting && <p className="small muted" style={{ textAlign: "center" }}>{t("Verbinde mit deinem PC …")}</p>}
            </form>
          )}
          {state.step === "waiting" && (
            <div className="stack" style={{ textAlign: "center" }}>
              <div className="state-icon"><Clock size={32} className="dot pulse" style={{ background: "none", boxShadow: "none", width: "auto", height: "auto" }} /></div>
              <h2>{t("Bestätigung am PC ausstehend")}</h2>
              <p className="muted">{t("Am PC ist jetzt ein Fenster „Neue Kopplungsanfrage“ geöffnet. Klicke dort auf „Erlauben“.")}</p>
              <Button onClick={() => { writeJson(PENDING_KEY, null, "session"); setState({ step: "form" }); }}>{t("Abbrechen")}</Button>
            </div>
          )}
          {state.step === "approved" && (
            <div className="stack" style={{ textAlign: "center" }}>
              <div className="state-icon"><CheckCircle2 size={34} /></div>
              <h2>{t("Kopplung erfolgreich")}</h2>
              <p className="muted">{t("Anmeldung läuft …")}</p>
            </div>
          )}
          {state.step === "denied" && (
            <div className="stack" style={{ textAlign: "center" }}>
              <div className="state-icon error"><XCircle size={34} /></div>
              <h2>{t("Anfrage abgelehnt")}</h2>
              <p className="muted">{t("Die Kopplung wurde am PC abgelehnt.")}</p>
              <Button onClick={() => setState({ step: "form" })}>{t("Neuer Versuch")}</Button>
            </div>
          )}
        </Card>
        {HOSTED && !embedded && (state.step === "form" || state.step === "denied") && (
          <div className="row" style={{ justifyContent: "center" }}>
            <Button size="sm" icon={<Palette size={15} />} onClick={() => client.openOffline()}>{t("Erst Design & Layout einstellen")}</Button>
            <Button size="sm" variant="ghost" icon={<Eye size={15} />} onClick={enterDemo}>{t("Demo ansehen")}</Button>
          </div>
        )}
        <p className="tiny muted" style={{ textAlign: "center" }}>
          <ShieldCheck size={13} style={{ verticalAlign: -2 }} /> {t("Der Code ist 5 Minuten gültig und nur einmal verwendbar. Ohne Bestätigung am PC erhält kein Gerät Zugriff.")}
        </p>
      </div>
    </div>
  );
}

/** Pairing page inside the app: generates codes on the PC, explains the process on other devices. */
export function PairPage() {
  const conn = useConn();
  const now = useNow(1000);
  const [code, setCode] = useState<{ code: string; expiresAt: string; urls: string[]; pcAddress?: string; addresses?: { url: string; kind: string }[] } | null>(null);
  const [qr, setQr] = useState<string>("");
  const [urlIndex, setUrlIndex] = useState(0);
  const [big, setBig] = useState(false);
  const isLocal = !!conn.me?.isLocal;

  const load = useCallback(() => {
    if (!isLocal) return;
    client.call<{ code?: string; expiresAt?: string; urls?: string[]; pcAddress?: string; addresses?: { url: string; kind: string }[] }>("pairing.pending").then((r) => setCode(r.code ? { code: r.code, expiresAt: r.expiresAt!, urls: r.urls ?? [], pcAddress: r.pcAddress, addresses: r.addresses } : null)).catch(() => {});
  }, [isLocal]);
  useEffect(load, [load]);
  useEvent<{ topic: string }>("changed", (d) => { if (d.topic === "pairing") load(); });
  useEvent("pairing.pending", load);

  // Paired phones only find the PC after a restart if the companion starts with Windows.
  const autostart = useRpc<{ supported: boolean; enabled: boolean }>("autostart.get", {}, ["autostart"], isLocal);
  const enableAutostart = () => client.call("autostart.set", { enabled: true }).then(() => { toast(t("Autostart aktiviert"), "success"); autostart.reload(); }, (e: Error) => toast(e.message, "error"));
  const url = code?.urls[urlIndex] ?? code?.urls[0];
  useEffect(() => {
    if (!url) { setQr(""); return; }
    // Vector graphic with the full quiet zone (4 modules): crisp at any size, no blurry or uneven squares that a phone camera cannot read.
    QRCode.toString(url, { type: "svg", margin: 4, errorCorrectionLevel: "M" })
      .then((svg) => setQr("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)))
      .catch(() => setQr(""));
  }, [url]);

  const create = async () => {
    try { setCode(await client.call("pairing.create")); setUrlIndex(0); }
    catch (e) { toast((e as Error).message, "error"); }
  };
  const left = code ? Math.max(0, Math.floor((Date.parse(code.expiresAt) - now) / 1000)) : 0;
  const expired = code && left <= 0;

  if (!isLocal) {
    return (
      <>
        <PageHead eyebrow={t("Verbindung")} title={t("Gerät koppeln")} />
        <div className="grid-2">
          <Card title={t("Dieses Gerät ist gekoppelt")} icon={<Smartphone size={18} />}>
            <div className="stack">
              <p className="muted">{t("Angemeldet als „{n}“.", { n: conn.me?.device?.name ?? "" })}</p>
              <Banner kind="info">{t("Neue Geräte werden aus Sicherheitsgründen nur direkt am PC gekoppelt: Companion öffnen → „Gerät koppeln“ → Code erzeugen.")}</Banner>
              <div><Button variant="danger" icon={<LogOut size={16} />} onClick={() => client.logout()}>{t("Dieses Gerät abmelden")}</Button></div>
            </div>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead eyebrow={t("Verbindung")} title={t("Gerät koppeln")} text={t("Verbinde iPhone, iPad, Android oder einen anderen Browser sicher mit diesem PC.")} />
      {autostart.data?.supported && !autostart.data.enabled && (
        <div style={{ marginBottom: 16 }}>
          <Banner kind="warn" title={t("Autostart ist aus")} actions={<Button variant="primary" onClick={enableAutostart}>{t("Mit Windows starten")}</Button>}>
            {t("Einmal koppeln reicht – aber nach einem Neustart des PCs findet dein Handy ihn erst, wenn der Begleiter wieder läuft. Mit Autostart ist er nach dem Einschalten sofort erreichbar.")}
          </Banner>
        </div>
      )}
      <NetworkAccessBanner />
      <div className="grid-2">
        <Card title={t("Kopplungscode")} icon={<KeyRound size={18} />} className={code && !expired ? "glow" : ""}>
          <div className="stack">
            {code && !expired ? (
              <>
                <div className="code-display" aria-label={t("Kopplungscode")}>{code.code}</div>
                {code.pcAddress && (
                  <div className="stack-sm" style={{ textAlign: "center" }}>
                    <span className="label">{t("PC-Adresse (zum Abschreiben)")}</span>
                    <code style={{ fontSize: "1rem" }}>{code.pcAddress}</code>
                  </div>
                )}
                <div className="row between small">
                  <span className="muted">{t("Gültig noch {m}:{s}", { m: Math.floor(left / 60), s: String(left % 60).padStart(2, "0") })}</span>
                  <Button size="sm" onClick={() => client.call("pairing.cancel").then(load)}>{t("Code verwerfen")}</Button>
                </div>
              </>
            ) : (
              <div className="empty">
                <div className="icon-wrap"><QrCode size={28} /></div>
                <b>{expired ? t("Code abgelaufen") : t("Noch kein Code aktiv")}</b>
                <p>{t("Erzeuge einen einmaligen Code. Er ist 5 Minuten gültig.")}</p>
              </div>
            )}
            <Button variant="primary" size="lg" block onClick={create} icon={<KeyRound size={18} />}>{t("Neuen Code erzeugen")}</Button>
            <ol className="steps small">
              <li>{t("QR-Code mit der Handykamera scannen oder die Adresse im Browser öffnen.")}</li>
              <li>{t("Code eingeben (wird beim Scannen automatisch ausgefüllt).")}</li>
              <li>{t("Anfrage hier am PC mit „Erlauben“ bestätigen.")}</li>
            </ol>
          </div>
        </Card>

        <ManualCard code={code && !expired ? code.code : null} addresses={code?.addresses ?? []} />
        <Card title={t("QR-Code & Adresse")} icon={<QrCode size={18} />}>
          {code && !expired && url ? (
            <div className="stack">
              <div className="qr">{qr ? <img src={qr} alt={t("QR-Code zur Kopplung")} /> : null}</div>
              {big && qr && (
                <div className="qr-big" role="dialog" aria-label={t("QR-Code zur Kopplung")} onClick={() => setBig(false)}>
                  <img src={qr} alt={t("QR-Code zur Kopplung")} />
                  <p>{t("Handykamera darauf halten – zum Schließen tippen.")}</p>
                </div>
              )}
              {code.urls.length > 1 && (
                <div className="chips">{code.urls.map((u, i) => <button key={u} className={`chip ${i === urlIndex ? "on" : ""}`} onClick={() => setUrlIndex(i)}>{new URL(u).host}</button>)}</div>
              )}
              <div className="row" style={{ justifyContent: "center" }}><Button size="sm" onClick={() => setBig(true)}>{t("QR-Code größer anzeigen")}</Button></div>
              <code style={{ textAlign: "center" }}>{url.split("#")[0]}</code>
              <p className="tiny muted">{t("Der QR-Code enthält nur die Adresse und den einmaligen Code – keinen dauerhaften Zugang. Ohne deine Bestätigung passiert nichts.")}</p>
              <details className="small">
                <summary>{t("Seite öffnet sich am Handy nicht?")}</summary>
                <ul className="steps small" style={{ marginTop: 8 }}>
                  <li>{t("PC per Kabel, Handy per WLAN ist kein Problem – beide müssen nur am selben Router hängen.")}</li>
                  <li>{t("Am Handy WLAN an und mit dem normalen WLAN verbunden – nicht mit dem Gast-WLAN (das trennt die Geräte) und nicht über mobile Daten.")}</li>
                  <li>{t("VPN am Handy kurz ausschalten – viele VPNs sperren das Heimnetz.")}</li>
                  <li>{t("Oben auf dieser Seite muss „Windows-Firewall: … dürfen diesen PC erreichen“ stehen – sonst „Für Handys im Heimnetz freigeben“ antippen.")}</li>
                  <li>{t("Unter dem QR-Code eine andere Adresse wählen (z. B. die Nummer statt des Namens) und erneut scannen.")}</li>
                  <li>{t("Ohne Tailscale am Handy oder iPad und wenn das WLAN nicht klappt: Einstellungen → Verbindung → „Für Handys ohne Tailscale einschalten“ (Funnel). Dann geht der QR-Code mit github.io von überall.")}</li>
                </ul>
              </details>
            </div>
          ) : (
            <div className="stack">
              <p className="muted small">{t("Nach dem Erzeugen eines Codes erscheint hier der QR-Code.")}</p>
              {code?.urls.length === 0 && <Banner kind="warn">{t("Keine WLAN-Adresse gefunden. Ist „Im WLAN erreichbar“ in den Einstellungen aktiv?")}</Banner>}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}

interface NetworkAccess { supported: boolean; state: string; detail: string; networks: { id: string; name: string; category: number }[]; canFix: boolean }

/** Before scanning: does Windows let a phone in the home network reach this PC? (Firewall, network classified as public.) */
function NetworkAccessBanner() {
  const st = useRpc<NetworkAccess>("network.access", {}, [], true);
  const [busy, setBusy] = useState(false);
  const d = st.data;
  if (!d?.supported || d.state === "allowed" || d.state === "firewall-off") {
    return d?.supported ? <div className="small muted" style={{ marginBottom: 12 }}>✓ {t("Windows-Firewall: Handys im Heimnetz dürfen diesen PC erreichen (auch wenn der PC per Kabel und das Handy per WLAN verbunden ist).")}</div> : null;
  }
  const makePrivate = d.state === "public-network" || d.networks.some((n) => n.category === 0);
  const fix = async () => {
    setBusy(true);
    try {
      await client.call("network.allowLan", { makePrivate });
      toast(t("Windows fragt jetzt nach Erlaubnis – bitte „Ja“ wählen."), "info");
      // Check again while the person answers the Windows question.
      for (let i = 0; i < 20; i++) {
        await new Promise((r) => setTimeout(r, 3000));
        const r = await client.call<NetworkAccess>("network.access").catch(() => null);
        if (r && (r.state === "allowed" || r.state === "firewall-off")) { toast(t("Freigegeben – jetzt den QR-Code scannen."), "success"); break; }
      }
      st.reload();
    } catch (e) { toast((e as Error).message, "error"); }
    finally { setBusy(false); }
  };
  return (
    <div style={{ marginBottom: 16 }}>
      <Banner kind="warn" title={t("Handys können diesen PC noch nicht erreichen")} actions={d.canFix ? <Button variant="primary" busy={busy} onClick={fix}>{t("Für Handys im Heimnetz freigeben")}</Button> : undefined}>
        {d.detail}{" "}
        {makePrivate ? t("Die Freigabe stuft das verbundene Netzwerk als „privat“ ein und erlaubt nur diesen Begleiter auf seinem Port – Windows fragt einmal nach Erlaubnis. Nur zu Hause verwenden, nicht im Café-WLAN.") : t("Die Freigabe erlaubt nur diesen Begleiter auf seinem Port in privaten Netzwerken – Windows fragt einmal nach Erlaubnis.")}
      </Banner>
    </div>
  );
}

/** "Handy manuell verbinden": what to type on the phone – the PC's own page (works in the home network without
 * Tailscale and stays paired), the code, and how the address stays the same for good. */
function ManualCard({ code, addresses }: { code: string | null; addresses: { url: string; kind: string }[] }) {
  const lan = addresses.filter((a) => a.url.startsWith("http://") && a.kind !== "tailscale");
  const stable = lan.find((a) => a.kind === "router") ?? lan.find((a) => a.kind === "mdns");
  const ip = lan.find((a) => a.kind === "lan");
  const https = addresses.find((a) => a.url.startsWith("https://"));
  const best = stable ?? ip;
  const copy = (s: string) => navigator.clipboard?.writeText(s).then(() => toast(t("Kopiert"), "success"), () => {});
  return (
    <Card title={t("Handy manuell verbinden")} icon={<Smartphone size={18} />}>
      <div className="stack">
        <ol className="steps small">
          <li>{t("Handy ins selbe WLAN wie diesen PC.")}</li>
          <li>{t("Im Handy-Browser (Chrome, Safari) diese Adresse eintippen – nicht die github.io-Seite:")}
            {best ? <button type="button" className="manual-addr" onClick={() => copy(best.url)} title={t("Kopieren")}>{best.url.replace(/^http:\/\//, "")}</button> : <span className="bad-text"> {t("keine WLAN-Adresse gefunden")}</span>}
          </li>
          <li>{code ? <>{t("Dort den Code eingeben:")} <b className="mono">{code}</b></> : t("Dort den Code eingeben – oben „Neuen Code erzeugen“.")}</li>
          <li>{t("Hier am PC „Erlauben“ klicken.")}</li>
          <li>{t("Am Handy die Seite zum Startbildschirm hinzufügen (Browser-Menü). Ab dann ist das Handy dauerhaft gekoppelt – ohne Tailscale, ohne neuen Code.")}</li>
        </ol>
        {stable && ip && <p className="tiny muted">{t("Geht der Name nicht, nimm die Nummer: {ip}", { ip: ip.url.replace(/^http:\/\//, "") })}</p>}
        {!stable && <Banner kind="info" title={t("Damit die Adresse gleich bleibt")}>{t("Dein Router vergibt die Nummer {ip} – sie kann sich ändern, dann ist die Kopplung unter der alten Nummer weg. In der FRITZ!Box: Heimnetz → Netzwerk → diesen PC bearbeiten → „Diesem Netzwerkgerät immer die gleiche IPv4-Adresse zuweisen“. Danach erkennt der Nexus Gaming Hub meist auch den Namen ….fritz.box von selbst.", { ip: ip ? ip.url.replace(/^http:\/\/|:\d+$/g, "") : "–" })}</Banner>}
        <p className="tiny muted">{https
          ? t("Von unterwegs und auf der github.io-Seite: {u} (https).", { u: https.url })
          : t("Die github.io-Seite und der Zugriff von unterwegs brauchen eine https-Adresse des PCs (z. B. Tailscale, kostenlos – Einstellungen → Verbindung). Zu Hause im WLAN geht es ohne.")}</p>
      </div>
    </Card>
  );
}
