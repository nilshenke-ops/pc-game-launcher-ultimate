// "Bericht": what this device knows about a problem, as text to send to somebody who helps. It is shown first; nothing goes out by itself.
import { useState } from "react";
import { ClipboardCopy, FileText, Share2 } from "lucide-react";
import { t } from "../lib/i18n";
import { toast, useConn } from "../lib/hooks";
import { session } from "../lib/design-account";
import { lanState } from "../lib/lan-link";
import { buildReport, deviceWords } from "../lib/report";
import { inApp } from "../lib/nexus-app";
import { friends } from "../lib/friends-live";
import { myRing } from "../lib/ring";
import { reachOn } from "../lib/reach";
import type { Step } from "../lib/why-not";
import { Button, Modal } from "./ui";

declare const __APP_VERSION__: string;
export function ReportButton({ steps }: { steps?: Step[] }) {
  const conn = useConn(), [text, setText] = useState("");
  const make = () => setText(buildReport({ version: typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "?", app: inApp() ? window.JarvisApp?.version() ?? "alt" : "", device: deviceWords(), steps: steps ?? [{ label: t("PC"), state: conn.auth === "ok" ? "ok" : "bad", text: conn.auth === "ok" ? t("verbunden") : conn.lastError ?? conn.phase }],
    more: [`Konto: ${session()?.cloud ? "angemeldet" : session() ? "nur am PC" : "nein"} · WLAN-Weg: ${lanState()} · Weg: ${conn.via ?? "–"}`, `Freunde: ${friends().length} · Klingeln: ${inApp() ? (reachOn() ? "an (App)" : "aus") : myRing() ? "an (Browser)" : "aus"} · Benachrichtigungen: ${typeof Notification === "undefined" ? "–" : Notification.permission}`] }));
  const copy = async () => { try { await navigator.clipboard.writeText(text); toast(t("Bericht kopiert"), "success"); } catch { toast(t("Markiere den Text und kopiere ihn."), "info"); } };
  return <><Button icon={<FileText size={16} />} onClick={make}>{t("Bericht erstellen")}</Button>{text && <Modal title={t("Bericht")} onClose={() => setText("")} footer={<>{typeof navigator.share === "function" && <Button icon={<Share2 size={16} />} onClick={() => void navigator.share({ title: "Nexus-Bericht", text }).catch(() => undefined)}>{t("Teilen")}</Button>}<Button variant="primary" icon={<ClipboardCopy size={16} />} onClick={() => void copy()}>{t("Kopieren")}</Button></>}>
    <p className="muted">{t("Das steht drin. Passwörter, Adressen und Codes sind entfernt. Schick es nur jemandem, der dir helfen soll.")}</p><textarea className="input" readOnly rows={14} value={text} aria-label={t("Bericht")} style={{ fontFamily: "monospace", fontSize: ".78rem" }} /></Modal>}</>;
}
