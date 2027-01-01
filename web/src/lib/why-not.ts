// "Warum verbindet es nicht?": one reason instead of guessing. Built only from what is really known on this device; what is not known yet waits.
import { relTime } from "./format";
import { t } from "./i18n";

export interface Facts { net: boolean; /** does the cloud answer (undefined = being asked) */ cloud?: boolean; user: string | null;
  /** the PC in the account: how long ago it was last there (ms); null = no PC in this account, undefined = not known yet */ pc?: { name: string; seen: number } | null;
  phase: "connecting" | "online" | "offline"; cloudLink?: "waiting" | "down"; auth: string; lan: string; wifi: boolean }
export interface Step { id: "net" | "cloud" | "account" | "pc" | "way" | "auth"; label: string; state: "ok" | "bad" | "wait"; text: string; fix?: "login" | "wake" | "pair" | "retry" }
/** The PC reports at least every two minutes while it runs. */
export const PC_FRESH_MS = 5 * 60_000;

export function whyNot(f: Facts): Step[] {
  const on = f.phase === "online", done = on && f.auth === "ok", s = (id: Step["id"], label: string, state: Step["state"], text: string, fix?: Step["fix"]): Step => ({ id, label, state, text, ...(fix && state === "bad" ? { fix } : {}) });
  const fresh = !!f.pc && f.pc.seen < PC_FRESH_MS, ago = f.pc ? relTime(new Date(Date.now() - f.pc.seen).toISOString()) : "";
  return [
    s("net", t("Internet"), f.net || done ? "ok" : "bad", f.net || done ? t("Dieses Gerät ist online.") : t("Dieses Gerät hat gerade kein Netz. Prüfe WLAN oder mobile Daten.")),
    s("cloud", t("Cloud"), done || f.cloud ? "ok" : f.cloud === false ? "bad" : "wait", done || f.cloud ? t("Die Cloud antwortet.") : f.cloud === false ? t("Die Cloud antwortet nicht. Ein VPN, ein Werbeblocker oder „Privates DNS“ kann sie blockieren.") : t("Wird geprüft …"), "retry"),
    s("account", t("Konto"), f.user || done ? "ok" : "bad", f.user ? t("Angemeldet als „{u}“.", { u: f.user }) : done ? t("Ohne Konto verbunden.") : t("Hier ist niemand angemeldet. Melde dich mit demselben Konto an wie am PC."), "login"),
    s("pc", t("PC"), done || fresh ? "ok" : f.pc === undefined ? "wait" : "bad", done ? t("Der PC antwortet.") : fresh ? t("„{n}“ ist an und hat sich {w} gemeldet.", { n: f.pc!.name, w: ago }) : f.pc === undefined ? t("Wird geprüft …") : f.pc === null ? t("Der PC ist noch nicht mit deinem Konto verbunden. Melde dich dort im Nexus Gaming Hub mit demselben Konto an.")
      : t("„{n}“ hat sich zuletzt {w} gemeldet. Er ist aus, im Ruhezustand, oder der Nexus Gaming Hub läuft dort nicht.", { n: f.pc.name, w: ago }), f.pc === null ? "login" : "wake"),
    s("way", t("Weg zum PC"), on ? "ok" : fresh && f.cloudLink === "waiting" ? "bad" : "wait", on ? t("Die Verbindung steht.") : fresh && f.cloudLink === "waiting" ? t("Der PC ist an, lässt sich aber nicht über die Cloud verbinden. Schalte am PC unter Einstellungen → Verbindung „Unterwegs über die Cloud erreichbar“ ein.")
      : f.cloudLink === "waiting" ? t("Dieses Gerät wartet. Sobald der PC an ist, verbindet es sich von selbst.") : f.lan === "search" ? t("Sucht im WLAN und über die Cloud …") : t("Verbindung wird aufgebaut …"), "retry"),
    s("auth", t("Zugang"), done ? "ok" : f.auth === "revoked" || f.auth === "failed" ? "bad" : "wait", done ? t("Dieses Gerät darf den PC benutzen.") : f.auth === "revoked" || f.auth === "failed" ? t("Dieses Gerät wurde am PC entfernt. Kopple es einmal neu.") : f.auth === "paused" ? t("Am PC ist der Datenschutzmodus an. Danach geht es von selbst weiter.") : t("Kommt als Letztes, sobald der PC antwortet."), "pair"),
  ];
}
