// Signing in with a one-time code instead of the password: shown by a device that is signed in, typed on the new one (lib/handover.ts).
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { KeyRound } from "lucide-react";
import { t } from "../lib/i18n";
import { toast, useNow } from "../lib/hooks";
import { session } from "../lib/design-account";
import { cleanCode, makeCode, showCode, signInByCode } from "../lib/handover";
import { AccountPanel } from "./design-profile";
import { Button, Modal } from "./ui";

/** On the device that is signed in. */
export function GiveCode({ onClose }: { onClose: () => void }) {
  const [c, setC] = useState<{ code: string; until: number } | null>(null), [err, setErr] = useState(""), now = useNow(1000), left = c ? Math.max(0, Math.ceil((c.until - now) / 1000)) : 0;
  const make = () => { setC(null); setErr(""); makeCode().then(setC).catch((e: Error) => setErr(e.message)); };
  useEffect(make, []);
  return createPortal(
    <Modal title={t("Weiteres Gerät anmelden")} onClose={onClose} footer={<Button variant="primary" onClick={onClose}>{t("Fertig")}</Button>}>
      <div className="hand-code">
        <p>{t("Öffne Nexus auf dem anderen Gerät, tippe auf „Mit Code anmelden“ und gib diesen Code ein.")}</p>
        {err ? <p role="alert">{err}</p> : c && left > 0 ? <output aria-label={t("Code")}>{showCode(c.code)}</output> : <output className="muted">{c ? t("Abgelaufen") : "…"}</output>}
        {c && left > 0 ? <small>{t("Gilt noch {n} Min. und nur einmal.", { n: Math.min(10, Math.ceil(left / 60)) })}</small> : c || err ? <Button onClick={make}>{t("Neuer Code")}</Button> : null}
        <small>{t("Wer den Code hat, kommt in dein Konto. Gib ihn nur auf deinen eigenen Geräten ein.")}</small>
      </div>
    </Modal>, document.body);
}

/** On the device that wants in: by code, or as before by password. */
export function SignInAgain({ onClose, start = "code" }: { onClose: () => void; start?: "code" | "password" }) {
  const [way, setWay] = useState(start), [code, setCode] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const go = async () => { setBusy(true); setErr(""); try { const u = await signInByCode(code); window.dispatchEvent(new Event("pgl-account")); toast(t("Angemeldet als „{u}“", { u }), "success"); onClose(); } catch (e) { setErr((e as Error).message); setBusy(false); } };
  return createPortal(
    <Modal title={way === "code" ? t("Mit Code anmelden") : t("Mit Passwort anmelden")} onClose={onClose}>
      {way === "password" ? <AccountPanel forceForm onDone={onClose} /> : (
        <form className="hand-code" onSubmit={(e) => { e.preventDefault(); void go(); }}>
          <ol><li>{t("Öffne Nexus am PC oder auf einem Gerät, das angemeldet ist.")}</li><li>{t("Dort: Einstellungen → Verbindung & Geräte → „Weiteres Gerät anmelden“.")}</li><li>{t("Gib den Code hier ein.")}</li></ol>
          <input className="input" value={showCode(code)} onChange={(e) => { setCode(cleanCode(e.target.value)); setErr(""); }} placeholder="ABCD-EFGH-JKLM" aria-label={t("Code")} autoCapitalize="characters" autoComplete="one-time-code" autoCorrect="off" spellCheck={false} />
          {err && <p role="alert">{err}</p>}
          <Button type="submit" variant="primary" busy={busy} disabled={code.length !== 12}>{t("Anmelden")}</Button>
          <Button type="button" variant="ghost" onClick={() => setWay("password")}>{t("Lieber mit Passwort")}</Button>
        </form>)}
    </Modal>, document.body);
}

/** "This device still has an old login" – what is known, without claiming that somebody changed the password. */
export function LoginStale() {
  const [open, setOpen] = useState<"code" | "password" | null>(null), u = session()?.user ?? "";
  return <>
    {t("Auf diesem Gerät ist noch eine alte Anmeldung für „{u}“ gespeichert. Dein Konto selbst ist in Ordnung. Melde dieses Gerät einmal neu an.", { u })}
    <span className="row" style={{ gap: 8, flexWrap: "wrap", marginTop: 10 }}><Button size="sm" variant="primary" icon={<KeyRound size={15} />} onClick={() => setOpen("code")}>{t("Mit Code anmelden")}</Button><Button size="sm" onClick={() => setOpen("password")}>{t("Mit Passwort anmelden")}</Button></span>
    {open && <SignInAgain start={open} onClose={() => setOpen(null)} />}
  </>;
}
