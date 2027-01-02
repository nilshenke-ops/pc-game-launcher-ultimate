// "Klingeln, wenn Nexus zu ist": in the Android app the phone stays reachable by itself, in a browser the push service wakes it.
import { useState } from "react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { inApp } from "../lib/nexus-app";
import { shareRing } from "../lib/friends-live";
import { appReach, reachOn, setReach } from "../lib/reach";
import { myRing, ringOff, ringOn, ringProblem } from "../lib/ring";
import { Switch } from "./ui";

export function ReachSwitch() {
  const app = appReach(), [on, setOn] = useState(() => (app ? reachOn() : !!myRing())), [busy, setBusy] = useState(false);
  const old = inApp() && !app, no = app ? null : old ? "Dafür braucht es die Nexus-App 1.10.0. Sie lädt sich von selbst." : ringProblem();
  const set = async (x: boolean) => {
    setBusy(true);
    try { if (app) { const may = await setReach(x); if (x && !may) toast(t("Erlaube Nexus in Android noch Benachrichtigungen."), "warning"); } else { if (x) await ringOn(); else await ringOff(); shareRing(); } setOn(x); if (x) toast(t("Freunde können dich jetzt auch anrufen, wenn Nexus zu ist."), "success"); }
    catch (e) { toast(t(e instanceof Error ? e.message : "Das hat nicht geklappt."), "error"); } finally { setBusy(false); }
  };
  return <Switch checked={on} disabled={busy || !!no} onChange={(x) => void set(x)} label={t("Klingeln, wenn Nexus zu ist")}
    hint={no ? t(no) : app ? t("Anrufe und Nachrichten von Freunden kommen auch bei geschlossener App an. Android zeigt dafür dauerhaft einen kleinen Hinweis, und es kostet etwas Akku.") : t("Anrufe und Nachrichten von Freunden kommen als Benachrichtigung, auch wenn die Seite zu ist. Der Browser selbst muss am PC laufen.")} />;
}
