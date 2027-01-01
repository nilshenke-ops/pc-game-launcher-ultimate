// Lock-screen notifications that work WITHOUT the PC and with the app closed: the rules are kept on this device and sent to the cloud worker
// (cloud-account-worker/src/push.js), whose cron job sends a standard Web Push message when something is due – weather at 8, a reminder, the live
// score of a team (pinned: it stays on the lock screen and is replaced at every goal). Needs the cloud account (the worker knows only the
// signed-in devices) and the browser's permission for notifications.
import { readJson, writeJson } from "./rpc";
import { b64, fromB64, pushSupport } from "./push";
import { cloudCall } from "./cloud-sync";
import { findTeam } from "./sports";
import { homePlace } from "./weather";
import { describeRule, parseReminder, type ClockRule, type Rule } from "./reminders-parse";
import { appNotices, appWatches, saveWatch, sendNotices, testNotice, watchSet } from "./app-notices";
import type { AssistantReply } from "./assistant";

const KEY = "pgl.notify.rules";
export const reminderRules = (): Rule[] => { const v = readJson<Rule[]>(KEY); return Array.isArray(v) ? v : []; };
const saveRules = (r: Rule[]) => { writeJson(KEY, r); try { window.dispatchEvent(new Event("pgl-reminders")); } catch { /* no window */ } };
export const signedInToCloud = () => !!readJson<{ cloud?: boolean }>("pgl.designAccount")?.cloud;
const newId = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toLocaleDateString("sv-SE");

export const supportProblem = (): string | null => {
  if (appNotices()) return null;                        // the phone itself shows them
  const s = pushSupport();
  return s === "ok" ? null : s === "ios-home-screen" ? "Auf dem iPhone geht das nur, wenn du die Website zum Home-Bildschirm hinzufügst (Teilen → Zum Home-Bildschirm) und von dort öffnest."
    : s === "denied" ? "Benachrichtigungen sind für diese Seite im Browser gesperrt – erlaube sie in den Website-Einstellungen."
    : s === "insecure" ? "Benachrichtigungen gehen nur über die https-Website, nicht über eine lokale Adresse." : "Dieser Browser kann keine Benachrichtigungen im Hintergrund empfangen.";
};

/** Permission + subscription with the cloud's key + the rules to the cloud. Throws a readable message. */
export async function syncReminders(): Promise<void> {
  if (appNotices()) { await sendNotices(reminderRules(), true); return; }
  const problem = supportProblem();
  if (problem) throw new Error(problem);
  if (Notification.permission !== "granted" && (await Notification.requestPermission()) !== "granted") throw new Error("Ohne deine Erlaubnis kann ich keine Benachrichtigungen schicken.");
  const { publicKey } = await cloudCall("notifyinfo", {}) as { publicKey: string };
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  const k = sub?.options.applicationServerKey;
  if (sub && k && b64(k) !== publicKey) { await sub.unsubscribe(); sub = null; }   // a subscription for another key (the PC's) cannot be reused
  sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: fromB64(publicKey) });
  await cloudCall("notifyset", { sub: { endpoint: sub.endpoint, p256dh: b64(sub.getKey("p256dh")), auth: b64(sub.getKey("auth")) }, rules: reminderRules(), tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Berlin" });
}
export const sendTestNotification = (): Promise<unknown> => (appNotices() ? testNotice() : cloudCall("notifytest", {}));
/** The app plans two weeks ahead: renewed at every start. */
export function refreshAppNotices() {
  if (appWatches()) { const w = watchSet(); if (w.pc || w.deals) window.setTimeout(() => void saveWatch().catch(() => undefined), 12_000); }
  if (appNotices() && reminderRules().length) window.setTimeout(() => void sendNotices(reminderRules()).catch(() => undefined), 9000); }
export async function removeRule(id: string) { saveRules(reminderRules().filter((r) => r.id !== id)); await syncReminders().catch(() => undefined); }

export async function addTeamRule(x: { id: number; name: string }) {
  if (!appNotices() && !signedInToCloud()) throw new Error(NEED_LOGIN);
  if (!reminderRules().some((r) => r.kind === "team" && r.teamId === x.id)) saveRules([...reminderRules(), { id: newId(), kind: "team", teamId: x.id, team: x.name }]);
  await syncReminders();
}

const rep = (text: string): AssistantReply => ({ text, actions: [], sources: ["Benachrichtigungen"], suggestions: [], mode: "device" });
const NEED_LOGIN = "Dafür musst du auf der Website angemeldet sein (Profil → Anmelden). Die Erinnerungen laufen über dein Konto – so kommen sie auch an, wenn der PC aus und die App zu ist.";

/** A JARVIS sentence that creates, lists or removes a notification rule – null when it is none. */
export async function reminderAnswer(question: string): Promise<AssistantReply | null> {
  const it = parseReminder(question);
  if (!it) return null;
  if (!appNotices() && !signedInToCloud()) return rep(NEED_LOGIN);
  const rules = reminderRules();

  if (it.type === "list") {
    return rep(rules.length ? `Deine Erinnerungen:\n${rules.map((r) => `• ${describeRule(r)}`).join("\n")}\nLöschen: „Lösch die Wetter-Erinnerung“ oder unter Benachrichtigungen.` : "Du hast noch keine Erinnerungen. Sag zum Beispiel: „Erinner mich jeden Morgen um 8 Uhr ans Wetter“ oder „Pin mir den Spielstand von Bayern“.");
  }
  if (it.type === "remove") {
    const keep = it.what === "all" ? [] : rules.filter((r) => r.kind !== it.what);
    const n = rules.length - keep.length;
    if (!n) return rep("Dazu habe ich keine Erinnerung gespeichert.");
    saveRules(keep); await syncReminders().catch(() => undefined);
    return rep(`Erledigt – ${n === 1 ? "eine Erinnerung gelöscht" : `${n} Erinnerungen gelöscht`}.`);
  }
  if (rules.length >= 12) return rep("Du hast schon 12 Erinnerungen – lösch erst eine.");

  let rule: Rule, said: string;
  if (it.type === "weather") {
    const place = it.place ?? homePlace();
    if (!place) return rep("Für welchen Ort? Sag zum Beispiel „… das Wetter in Hamburg“ – oder merk dir einmal „Ich wohne in Hamburg“, dann nehme ich den Ort immer.");
    rule = { id: newId(), kind: "weather", time: it.time, days: it.days, place, ...(it.startTomorrow ? { st: today() } : {}) } as ClockRule;
    said = `Alles klar: ${describeRule(rule)}.${it.defaultTime ? " (Ich habe 8 Uhr genommen – sag eine andere Zeit, wenn du magst.)" : ""}`;
  } else if (it.type === "remind") {
    rule = { id: newId(), kind: "remind", time: it.time, days: it.days, text: it.text, ...(it.startTomorrow ? { st: today() } : {}) } as ClockRule;
    said = `Alles klar: ${describeRule(rule)}.`;
  } else {
    const team = await findTeam(it.query);
    if (!team) return rep("Welches Team? Ich kenne Bundesliga, 2. und 3. Liga und die Champions League – sag zum Beispiel „Pin mir den Spielstand von Bayern“.");
    if (rules.some((r) => r.kind === "team" && r.teamId === team.id)) return rep(`${team.name} ist schon angepinnt.`);
    rule = { id: newId(), kind: "team", teamId: team.id, team: team.name };
    said = `Alles klar: Bei jedem Spiel von ${team.name} (egal gegen wen) bekommst du Anpfiff, jedes Tor und den Endstand – angepinnt auf dem Sperrbildschirm. Der Stand kann einige Minuten verzögert sein.`;
  }
  saveRules([...rules, rule]);
  try { await syncReminders(); } catch (e) { return rep(`${said}\n\nAber: ${e instanceof Error ? e.message : "Die Benachrichtigungen sind noch nicht eingeschaltet."} Öffne „Benachrichtigungen“ und tippe dort auf „Einschalten“.`); }
  return rep(`${said}\nDu bekommst es als Benachrichtigung auf dem Sperrbildschirm – auch bei geschlossener App und ausgeschaltetem PC.`);
}
