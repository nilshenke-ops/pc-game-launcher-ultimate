// "Ohne Schlüssel – für alle": the AIs everybody has by itself, in the order JARVIS asks them, with the one tap that loads the AI onto this device.
import { useEffect, useState, type ReactNode } from "react";
import { Cloud, Cpu, Download, Globe, type LucideIcon } from "lucide-react";
import { deviceAiState, loadDeviceAi, type DeviceAiState } from "../lib/device-ai";
import { t } from "../lib/i18n";
import { useFreeAiConsent } from "../lib/free-ai";
import { reserveOn, setReserveOn } from "../lib/reserve-ai";
import { toast } from "../lib/hooks";
import { Button } from "./ui";

export function FreeAis() {
  const consent = useFreeAiConsent();
  const [dev, setDev] = useState<DeviceAiState | null>(null), [part, setPart] = useState<number | null>(null), [reserve, setReserve] = useState(reserveOn);
  useEffect(() => { void deviceAiState().then(setDev); }, []);
  const load = async () => {
    setPart(0);
    try { await loadDeviceAi((p) => setPart(p)); toast(t("Die KI ist jetzt auf diesem Gerät."), "success"); } catch (e) { toast((e as Error).message || t("Das Laden hat nicht geklappt."), "error"); }
    setPart(null); setDev(await deviceAiState());
  };
  const devText = part !== null ? t("Wird geladen: {p} %", { p: Math.round(part * 100) }) : dev === "ready" ? t("Bereit. Antwortet auf diesem Gerät, auch ohne Internet.") : dev === "downloadable" ? t("Dieser Browser kann es. Das Modell ist mehrere GB groß.") : dev === "downloading" ? t("Der Browser lädt das Modell gerade.") : dev === null ? "…" : t("Dieser Browser hat keine eingebaute KI. Am PC geht es mit Chrome oder Edge und einer starken Grafikkarte.");
  const row = (Icon: LucideIcon, name: string, text: string, extra?: ReactNode) => <li key={name} className="fa-row"><Icon size={18} aria-hidden /><span className="grow"><b>{name}</b><span className="small muted">{text}</span></span>{extra}</li>;
  return (
    <section className="fas-card aim-card" aria-label={t("Ohne Schlüssel – für alle")}>
      <b>{t("Ohne Schlüssel – für alle")}</b>
      <p className="tiny muted">{t("Diese KIs hat jeder automatisch. JARVIS fragt sie von oben nach unten, deine eigenen Schlüssel kommen davor.")}</p>
      <ol className="fa-list">
        {row(Globe, t("Pollinations und LLM7"), consent === "yes" ? t("An. Direkt von deinem Gerät, ohne Konto.") : t("Auf diesem Gerät ausgeschaltet."))}
        {row(Cpu, t("KI auf diesem Gerät"), devText, dev === "downloadable" && part === null ? <Button size="sm" icon={<Download size={15} />} onClick={() => void load()}>{t("Laden")}</Button> : undefined)}
        {row(Cloud, t("Nexus-KI (Reserve)"), t("Mehrere offene Modelle auf dem eigenen Cloud-Dienst. Wird nur gefragt, wenn sonst keine KI antwortet."), <button type="button" role="switch" aria-checked={reserve} aria-label={t("Nexus-KI als Reserve benutzen")} className={`aim-switch${reserve ? " on" : ""}`} onClick={() => { setReserveOn(!reserve); setReserve(!reserve); }}><span /></button>)}
      </ol>
    </section>
  );
}
