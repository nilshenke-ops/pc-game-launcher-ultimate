import { useEffect, useState } from "react";
import { BellRing, Trash2 } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { Banner, Button, Card, Switch } from "./ui";
import { describeRule } from "../lib/reminders-parse";
import { appNotices, appWatches, saveWatch, watchSet } from "../lib/app-notices";
import { reminderRules, removeRule, sendTestNotification, signedInToCloud, supportProblem, syncReminders } from "../lib/reminders";

/** Lock-screen notifications without the PC (weather, reminders, pinned live scores) – created by telling JARVIS, managed here. */
export function RemindersCard() {
  const [rules, setRules] = useState(reminderRules);
  const [busy, setBusy] = useState(false), [watch, setWatch] = useState(watchSet);
  const look = (p: Partial<typeof watch>) => { const on = Object.values(p)[0]; setWatch({ ...watch, ...p }); void saveWatch(p, !!on).then((may) => { if (on && !may) toast(t("Erlaube Nexus in Android noch Benachrichtigungen."), "warning"); }, (e: Error) => toast(e.message, "error")); };
  useEffect(() => { const f = () => setRules(reminderRules()); window.addEventListener("pgl-reminders", f); return () => window.removeEventListener("pgl-reminders", f); }, []);
  const signed = appNotices() || signedInToCloud(), problem = supportProblem();
  const run = (fn: () => Promise<unknown>, ok: string) => { setBusy(true); fn().then(() => toast(ok, "success"), (e: Error) => toast(e.message, "error")).finally(() => setBusy(false)); };
  return (
    <Card title={t("Erinnerungen auf dem Sperrbildschirm")} icon={<BellRing size={16} />}>
      <p className="sub">{t("Sag es JARVIS: „Erinner mich jeden Morgen um 8 Uhr ans Wetter“, „Pin mir den Spielstand von Bayern“ oder „Erinner mich um 18 Uhr an Training“. Es kommt als Benachrichtigung aufs Handy – auch bei ausgeschaltetem PC und geschlossener App.")}</p>
      {!signed && <Banner kind="warn">{t("Dafür musst du auf der Website mit deinem Cloud-Konto angemeldet sein.")}</Banner>}
      {signed && problem && <Banner kind="warn">{problem}</Banner>}
      {rules.length === 0 ? <p className="tiny muted">{t("Noch keine Erinnerungen.")}</p> : (
        <div className="list">
          {rules.map((r) => (
            <div key={r.id} className="list-item">
              <div className="grow">{describeRule(r)}</div>
              <Button size="sm" variant="ghost" icon={<Trash2 size={15} />} aria-label={t("Löschen")} disabled={busy} onClick={() => run(() => removeRule(r.id), t("Gelöscht"))} />
            </div>
          ))}
        </div>
      )}
      {appWatches() && (
        <div className="reach" style={{ marginTop: 10 }}>
          <Switch checked={watch.pc} onChange={(x) => look({ pc: x })} label={t("Wenn ein Gerät zu Hause angeht")} hint={t("Zum Beispiel „GAMING ist an“. Das Handy schaut im WLAN etwa alle 15 Minuten nach deinen Geräten aus „Wecken“.")} />
          <Switch checked={watch.deals} onChange={(x) => look({ deals: x })} label={t("Wenn ein Wunsch im Angebot ist")} hint={t("Für Spiele aus Deals mit Steam-Nummer und Zielpreis. Geprüft wird etwa viermal am Tag.")} />
        </div>
      )}
      {signed && !problem && (
        <div className="row" style={{ gap: 8, marginTop: 10 }}>
          <Button disabled={busy} onClick={() => run(syncReminders, t("Benachrichtigungen sind eingeschaltet."))}>{t("Einschalten")}</Button>
          <Button variant="ghost" disabled={busy} onClick={() => run(sendTestNotification, t("Test gesendet – schau auf den Sperrbildschirm."))}>{t("Test senden")}</Button>
        </div>
      )}
      <p className="tiny muted" style={{ marginTop: 8 }}>{t("Hinweis: Ein Gerät empfängt entweder diese Cloud-Benachrichtigungen oder die vom PC (unten) – beim Einschalten der einen wird die andere abgemeldet. Live-Stände kommen mit einigen Minuten Verzögerung.")}</p>
    </Card>
  );
}
