import { useState } from "react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { Button } from "./ui";
import { TTSFF_VOICES, ttsffKey, ttsffLeftToday, ttsffVoice, setTtsffKey, setTtsffVoice, MAX_PER_DAY } from "../lib/voice-ttsff";
import { testVoice, setTtsEngine } from "../lib/jarvis-voice";
import { signedInToCloud } from "../lib/reminders";

/** Key + voice of the TTSForFree engine ("Realistische Stimme"). */
export function TtsffSettings() {
  const [key, setKey] = useState(ttsffKey), [voice, setVoice] = useState<string>(ttsffVoice), [, bump] = useState(0);
  const signed = signedInToCloud();
  return (
    <div className="aim-choice" style={{ flexDirection: "column", alignItems: "stretch", gap: 8, marginTop: 8 }}>
      <div className="tiny muted">{t("Realistische Stimme (TTSForFree, Gemini): eigener API-Schlüssel von ttsforfree.com. Jede Antwort verbraucht Guthaben – es werden höchstens 300 Zeichen und {n} Antworten pro Tag gesprochen, danach spricht die Browser-Stimme. Dafür musst du auf der Website angemeldet sein.", { n: MAX_PER_DAY })}</div>
      {!signed && <div className="tiny" role="status">{t("Dafür musst du auf der Website mit deinem Cloud-Konto angemeldet sein.")}</div>}
      <input className="input" type="password" autoComplete="off" value={key} placeholder={t("TTSForFree-API-Schlüssel")} aria-label={t("TTSForFree-API-Schlüssel")} onChange={(e) => setKey(e.target.value)} onBlur={() => setTtsffKey(key)} />
      <select className="input" value={voice} aria-label={t("Stimme")} onChange={(e) => { setVoice(e.target.value); setTtsffVoice(e.target.value); }}>
        {TTSFF_VOICES.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
      </select>
      <div className="row" style={{ gap: 8, alignItems: "center" }}>
        <Button size="sm" onClick={() => { setTtsffKey(key); setTtsEngine("ttsff"); bump((n) => n + 1); testVoice(); toast(t("Probe läuft – das kann ein paar Sekunden dauern."), "info"); }} disabled={key.trim().length < 16}>{t("Auswählen und Probe hören")}</Button>
        <span className="tiny muted">{t("Heute noch {n} Antworten", { n: ttsffLeftToday() })}</span>
      </div>
    </div>
  );
}
