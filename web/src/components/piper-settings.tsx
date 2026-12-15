import { useState } from "react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { Button } from "./ui";
import { PIPER_VOICES, piperDownload, piperHave, piperRemove, piperSupported, piperVoice, setPiperVoice } from "../lib/voice-piper";
import { setTtsEngine, testVoice } from "../lib/jarvis-voice";

/** The free local voice (Piper): pick one, download it once, listen. */
export function PiperSettings() {
  const [voice, setVoice] = useState<string>(piperVoice), [pct, setPct] = useState<number | null>(null), [, bump] = useState(0);
  const have = piperHave().includes(voice), meta = PIPER_VOICES.find((v) => v.id === voice)!;
  if (!piperSupported()) return <div className="tiny muted" style={{ marginTop: 8 }}>{t("Die kostenlose lokale Stimme braucht einen aktuellen Browser (Chrome, Edge, Safari 16+).")}</div>;
  const download = () => { setPct(0); piperDownload(voice, setPct).then(() => { setTtsEngine("piper"); bump((n) => n + 1); toast(t("Stimme geladen – JARVIS spricht jetzt damit."), "success"); testVoice(); }, (e: Error) => toast(e.message, "error")).finally(() => setPct(null)); };
  return (
    <div className="aim-choice" style={{ flexDirection: "column", alignItems: "stretch", gap: 8, marginTop: 8 }}>
      <div className="tiny muted">{t("Kostenlose Stimme auf diesem Gerät (Piper): kein Konto, kein Schlüssel, nichts wird beim Sprechen gesendet. Einmal laden ({mb} MB), danach spricht JARVIS damit – auch ohne Internet.", { mb: meta.mb })}</div>
      <select className="input" value={voice} aria-label={t("Stimme")} onChange={(e) => { setVoice(e.target.value); setPiperVoice(e.target.value); }}>
        {PIPER_VOICES.map((v) => <option key={v.id} value={v.id}>{v.label}{piperHave().includes(v.id) ? " ✓" : ` · ${v.mb} MB`}</option>)}
      </select>
      <div className="row" style={{ gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        {have ? <>
          <Button size="sm" onClick={() => { setTtsEngine("piper"); bump((n) => n + 1); testVoice(); }}>{t("Verwenden und Probe hören")}</Button>
          <Button size="sm" variant="ghost" onClick={() => void piperRemove(voice).then(() => bump((n) => n + 1))}>{t("Von diesem Gerät löschen")}</Button>
        </> : <Button size="sm" disabled={pct !== null} onClick={download}>{pct === null ? t("Herunterladen ({mb} MB)", { mb: meta.mb }) : t("Lädt … {p} %", { p: pct })}</Button>}
      </div>
    </div>
  );
}
