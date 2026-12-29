import { SignInAgain } from "./hand-code";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Copy, KeyRound, LogIn, LogOut, Save, Trash2, UserPlus } from "lucide-react";
import { t } from "../lib/i18n";
import { toast, useConn } from "../lib/hooks";
import { relTime } from "../lib/format";
import { applyDesignCode, cloudMode, createProfile, cryptoAvailable, deleteProfile, designCode, saveNow, session, signIn, signOut, USER_RX } from "../lib/design-account";
import { Banner, Button, Card, confirmDialog, Field, Segmented } from "./ui";

/** Account (cloud, or the PC when no cloud is configured) and the design code – to take the own data elsewhere. */
export function DesignProfileCard() {
  return <Card title={t("Konto")} icon={<KeyRound size={18} />}><AccountPanel /></Card>;
}

/** Sign in / register – also in the account sheet behind the person icon at the top. */
export function AccountPanel({ onDone, forceForm }: { onDone?: () => void; /** Show the form even while an account is signed in (adding a second account). */ forceForm?: boolean }) {
  const conn = useConn();
  const online = conn.phase === "online" && conn.auth === "ok";
  const cloud = cloudMode();
  const [s, setS] = useState(session);
  const [mode, setMode] = useState<"login" | "create">("login");
  const [user, setUser] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [notInCloud, setNotInCloud] = useState(false);
  const [code, setCode] = useState("");
  const [byCode, setByCode] = useState(false);
  const refresh = () => setS(session());
  // Switching the account elsewhere (cloud page) must show up here as well.
  useEffect(() => {
    window.addEventListener("pgl-account", refresh);
    window.addEventListener("storage", refresh);
    return () => { window.removeEventListener("pgl-account", refresh); window.removeEventListener("storage", refresh); };
  }, []);
  const u = user.trim().toLowerCase();
  const valid = USER_RX.test(u) && pw.length >= 8 && (mode === "login" || pw === pw2);
  // In cloud mode the PC may stay off; the account on the PC still needs the connection.
  const allowed = cloud || online;

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    try { await fn(); setNotInCloud(false); toast(ok, "success"); setPw(""); setPw2(""); refresh(); window.dispatchEvent(new Event("pgl-account")); onDone?.(); }
    catch (e) {
      const nic = !!(e as { notInCloud?: boolean }).notInCloud;
      setNotInCloud(nic);
      // Not in the cloud and no PC: one tap creates the account right here (no hunting for a button below the form).
      if (nic && mode === "login" && cloud && valid && await confirmDialog(t("Konto „{u}“ nicht gefunden – oder Passwort falsch", { u }), t("Aus Sicherheitsgründen sagt die Cloud nicht, ob es den Namen gibt. Gibt es „{u}“ schon, ist dein Passwort falsch: dann brich ab und tippe es noch einmal ein. Ist das Konto neu, kannst du es jetzt mit diesem Passwort anlegen.", { u }), { ok: t("Neu anlegen") })) {
        try { await createProfile(u, pw); setNotInCloud(false); toast(t("Konto angelegt – deine Daten sind gespeichert"), "success"); setPw(""); setPw2(""); refresh(); window.dispatchEvent(new Event("pgl-account")); onDone?.(); }
        catch (e2) {
          // The name exists in the cloud: the login failed because the password there is a different one (e.g. changed on another device earlier).
          const taken = (e2 as { code?: string }).code === "conflict" || /gibt es schon/i.test((e2 as Error).message);
          toast(taken ? t("„{u}“ gibt es in der Cloud schon – aber mit einem anderen Passwort. Nimm das Passwort, das du zuletzt auf einem anderen Gerät benutzt hast; die Anzeige am PC kann ein älteres sein.", { u }) : (e2 as Error).message, "error");
        }
      } else toast((e as Error).message, "error");
    }
    finally { setBusy(false); }
  };

  return (
      <div className="stack">
        <p className="small muted" style={{ margin: 0 }}>{cloud
          ? t("Dein Konto liegt in der Cloud – nicht auf deinem PC. Deshalb kannst du dich auch anmelden, wenn der PC aus ist. Es kommt mit: Design, Startseite und Leiste, Sprache, Gamer-Pass, Zähler, Pausen-Erinnerung, der Ordner und die Regeln für JARVIS MEMORY, dein Wetter-Ort und die KI-Auswahl. Alles wird schon im Browser verschlüsselt, Passwort und Schlüssel bleiben auf dem Gerät. Spiele, Deck, Wunschliste und Kalender brauchen weiterhin den PC.")
          : t("Optional – ohne E-Mail: Mit Benutzername und Passwort nimmst du deine Daten in einen anderen Browser mit: Design, Startseite und Leiste, Sprache, Gamer-Pass, Zähler und Pausen-Erinnerung. Alles wird schon im Browser verschlüsselt und auf deinem PC gespeichert – der PC kann es nicht lesen, das Passwort verlässt dein Gerät nie. Spiele, Deck, Wunschliste und Kalender liegen ohnehin auf dem PC.")}</p>
        {!cryptoAvailable() ? <Banner kind="info">{t("Dieser Browser erlaubt die Verschlüsselung nur auf https-Seiten. Öffne die Website-Adresse (https) oder die PC-Ansicht am PC selbst.")}</Banner>
          : s && !forceForm ? (
            <div className="stack-sm">
              <div className="row between" style={{ gap: 8, flexWrap: "wrap" }}>
                <span><b>{s.user}</b> <span className="tiny muted">{s.savedAt ? t("· gespeichert {d}", { d: relTime(s.savedAt) }) : ""}</span></span>
                <div className="row" style={{ gap: 6 }}>
                  <Button size="sm" icon={<Save size={14} />} busy={busy} disabled={!s.cloud && !online} onClick={() => void run(saveNow, t("Daten im Konto gespeichert"))}>{t("Jetzt speichern")}</Button>
                  <Button size="sm" variant="ghost" icon={<LogOut size={14} />} onClick={async () => { await signOut(); refresh(); window.dispatchEvent(new Event("pgl-account")); }}>{t("Abmelden")}</Button>
                </div>
              </div>
              <p className="tiny muted" style={{ margin: 0 }}>{s.cloud
                ? t("Änderungen werden automatisch in der Cloud gespeichert – auch wenn dein PC aus ist.")
                : t("Änderungen werden automatisch ins Konto gespeichert, sobald der PC verbunden ist.")}</p>
              <Button size="sm" variant="danger" icon={<Trash2 size={14} />} disabled={!s.cloud && !online} onClick={async () => { if (await confirmDialog(t("Konto löschen?"), s.cloud ? t("Das Konto „{u}“ wird aus der Cloud gelöscht. Die Daten auf diesem Gerät bleiben.", { u: s.user }) : t("Das Konto „{u}“ wird vom PC gelöscht. Die Daten auf diesem Gerät bleiben.", { u: s.user }), { danger: true, ok: t("Löschen") })) void run(deleteProfile, t("Konto gelöscht")); }}>{t("Konto löschen")}</Button>
            </div>
          ) : (
            <>{cloud && !byCode && <Button icon={<KeyRound size={15} />} onClick={() => setByCode(true)}>{t("Mit Code anmelden")}</Button>}
            {byCode && <SignInAgain onClose={() => { setByCode(false); refresh(); if (session() !== null) onDone?.(); }} />}
            <form className="stack-sm" onSubmit={(e) => { e.preventDefault(); if (!valid || !allowed) return; void run(() => (mode === "login" ? signIn(u, pw) : createProfile(u, pw)), mode === "login" ? t("Angemeldet – deine Daten sind geladen") : t("Konto angelegt – deine Daten sind gespeichert")); }}>
              <Segmented value={mode} onChange={setMode} label={t("Konto")} options={[{ value: "login", label: t("Anmelden") }, { value: "create", label: t("Registrieren") }]} />
              <Field label={t("Benutzername")} hint={cloud ? t("Mit diesem Namen meldest du dich auf jedem Gerät an – jeden Namen gibt es nur einmal.") : t("3–24 Zeichen: a–z, Ziffern, Punkt, Minus, Unterstrich")} error={user && !USER_RX.test(u) ? t("Ungültiger Benutzername") : undefined}>
                <input className="input" value={user} maxLength={24} autoComplete="username" autoCapitalize="none" spellCheck={false} onChange={(e) => setUser(e.target.value)} />
              </Field>
              <Field label={t("Passwort")} hint={t("Mindestens 8 Zeichen. Ohne Passwort sind die Kontodaten nicht wiederherstellbar (sie sind verschlüsselt).")}>
                <input className="input" type="password" value={pw} autoComplete={mode === "login" ? "current-password" : "new-password"} onChange={(e) => setPw(e.target.value)} />
              </Field>
              {mode === "create" && <Field label={t("Passwort wiederholen")} error={pw2 && pw !== pw2 ? t("Passwörter sind verschieden") : undefined}>
                <input className="input" type="password" value={pw2} autoComplete="new-password" onChange={(e) => setPw2(e.target.value)} />
              </Field>}
              <Button type="submit" variant="primary" icon={mode === "login" ? <LogIn size={15} /> : <UserPlus size={15} />} busy={busy} disabled={!valid || !allowed}>{mode === "login" ? t("Anmelden") : t("Konto anlegen")}</Button>
              {notInCloud && mode === "login" && cloud && (
                <Banner kind="info" title={t("Ohne PC weitermachen")}>
                  <p className="small" style={{ margin: "0 0 8px" }}>{t("Konto nicht gefunden – oder das Passwort ist falsch. Gibt es „{u}“ schon, tippe das Passwort noch einmal ein. Ist das Konto neu, lege es mit diesem Passwort jetzt hier an – es geht sofort und überall ohne PC. Die Daten, die nur auf dem PC liegen (Spiele, Deck), bleiben dort.", { u })}</p>
                  <Button size="sm" variant="primary" icon={<UserPlus size={14} />} busy={busy} disabled={!valid} onClick={() => void run(() => createProfile(u, pw), t("Konto angelegt – deine Daten sind gespeichert"))}>{t("Konto jetzt hier anlegen")}</Button>
                </Banner>
              )}
              {!cloud && <Banner kind="info">{t("Cloud-Speicherung ist in dieser App-Version nicht eingerichtet. Deshalb liegt das Konto auf deinem PC.")}</Banner>}
              {!cloud && !online && <Banner kind="info">{t("Dein Konto liegt verschlüsselt auf deinem PC – es gibt keinen fremden Server. Verbinde diesen Browser deshalb einmal mit deinem PC, dann kannst du dich registrieren oder anmelden. Ganz ohne PC: Design-Code unten.")} <Link to="/connect" onClick={() => onDone?.()}>{t("PC verbinden")}</Link></Banner>}
            </form></>
          )}
        <details>
          <summary className="small">{t("Design-Code (ohne Konto und ohne PC)")}</summary>
          <div className="stack-sm" style={{ marginTop: 8 }}>
            <Button size="sm" icon={<Copy size={14} />} onClick={() => { const c = designCode(); navigator.clipboard?.writeText(c).then(() => toast(t("Design-Code kopiert – im anderen Browser hier einfügen"), "success"), () => setCode(c)); setCode(c); }}>{t("Design-Code kopieren")}</Button>
            <textarea className="input mono" rows={3} value={code} placeholder="NXD1:…" aria-label={t("Design-Code")} onChange={(e) => setCode(e.target.value)} />
            <Button size="sm" disabled={!code.trim().startsWith("NXD1:")} onClick={() => { const ok = applyDesignCode(code); toast(ok ? t("Design übernommen") : t("Der Code ist ungültig."), ok ? "success" : "error"); }}>{t("Code übernehmen")}</Button>
            <p className="tiny muted" style={{ margin: 0 }}>{t("Der Code enthält nur das Design und ist nicht verschlüsselt – teile ihn nur mit dir selbst.")}</p>
          </div>
        </details>
      </div>
  );
}
