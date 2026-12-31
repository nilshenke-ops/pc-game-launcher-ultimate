// On the PC itself "PC verbunden" says nothing: there the question is whether a phone or tablet is connected right now.
import { t } from "./i18n";
import { useConn, useRpc } from "./hooks";

export interface PhoneState { /** this window runs on the PC itself */ local: boolean; online: string[]; paired: number; title: string; text: string; ok: boolean; to: string }
export function phoneState(devices: { name: string; online?: boolean }[] | undefined): PhoneState {
  const online = (devices ?? []).filter((d) => d.online).map((d) => d.name), paired = devices?.length ?? 0;
  return {
    local: true, online, paired, ok: online.length > 0, to: paired ? "/devices" : "/pair",
    title: online.length > 1 ? t("{n} Geräte verbunden", { n: online.length }) : online.length ? t("Handy verbunden") : paired ? t("Wartet auf Handy-App") : t("Kein Handy verbunden"),
    text: online.length ? online.join(", ") : paired ? t("Öffne die App auf dem Handy – sie verbindet sich von selbst") : t("Jetzt Handy koppeln"),
  };
}
/** null everywhere but in the window on the PC. */
export function usePhones(): PhoneState | null {
  const conn = useConn(), local = !!conn.me?.isLocal && conn.auth === "ok";
  const q = useRpc<{ devices: { name: string; online?: boolean }[] }>("devices.list", {}, ["devices"], local);
  return local && q.data ? phoneState(q.data.devices) : null;
}
