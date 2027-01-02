// "Einrichtung": one thing after the other, and at the end what works and what does not (lib/setup-steps.ts).
import { useEffect, useState } from "react";
import { Check, Clock, LogIn, MonitorSmartphone, PartyPopper, Share2, UserPlus, UserRound, BellRing, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { t } from "../lib/i18n";
import { toast, useConn } from "../lib/hooks";
import { client } from "../lib/rpc";
import { session } from "../lib/design-account";
import { addFriend, friendLink, friends, myCode, startFriendsLive, useFriendsLive } from "../lib/friends-live";
import { playerName } from "../lib/play-online";
import { appReach, reachOn } from "../lib/reach";
import { myRing, ringProblem } from "../lib/ring";
import { setSetup, useSetup } from "../lib/setup";
import { setupSteps, type SetupId, type SetupStep } from "../lib/setup-steps";
import { ReachSwitch } from "../components/reach-switch";
import { ReportButton } from "../components/report-button";
import { Button, Card, PageHead } from "../components/ui";

const ICON = { account: UserRound, pc: MonitorSmartphone, ring: BellRing, friends: UserPlus };
const title = (id: SetupId) => ({ account: t("Konto"), pc: t("PC verbinden"), ring: t("Klingeln und Nachrichten"), friends: t("Erster Freund") })[id];
function stateText(s: SetupStep, who: string | null) {
  if (s.state === "skip") return t("Übersprungen");
  if (s.id === "account") return s.state === "ok" ? t("Angemeldet als „{u}“.", { u: who ?? "" }) : t("Noch nicht angemeldet.");
  if (s.id === "pc") return s.state === "ok" ? t("Der PC ist verbunden.") : s.state === "wait" ? t("Bereit. Sobald der PC an ist, verbindet sich dieses Gerät von selbst.") : t("Noch nicht verbunden.");
  if (s.id === "ring") return s.state === "ok" ? t("Freunde erreichen dich auch, wenn Nexus zu ist.") : s.state === "no" ? t(ringProblem() ?? "") : t("Noch aus.");
  return s.state === "ok" ? t("{n} auf deiner Liste.", { n: friends().length }) : t("Noch niemand auf deiner Liste.");
}
export default function SetupPage() {
  const conn = useConn(), st = useSetup(), nav = useNavigate(), [, look] = useState(0); useFriendsLive();
  useEffect(() => { setSetup({ on: true }); startFriendsLive(); const i = window.setInterval(() => look((n) => n + 1), 1500); return () => window.clearInterval(i); }, []);
  const who = session()?.user ?? null, app = appReach(), ring = app ? reachOn() : !!myRing(), pc = conn.auth === "ok";
  const { steps, next } = setupSteps({ account: session()?.cloud ? who : null, pc, paired: !!client.credentials || !!session()?.cloud, ring, ringProblem: app ? null : ringProblem(), friends: friends().length, skipped: st.skipped });
  const [at, setAt] = useState<SetupId | null>(null), cur = at ?? next, n = cur ? steps.findIndex((s) => s.id === cur) + 1 : 0, now = steps.find((s) => s.id === cur), good = now?.state === "ok";
  const on = () => setAt(null), skip = () => { if (cur) setSetup({ skipped: [...new Set([...st.skipped, cur])] }); on(); };
  const finish = () => { setSetup({ done: true, on: false }); nav("/"); };
  return (
    <div className="stack setup">
      <PageHead title={t("Einrichtung")} text={cur ? t("Schritt {n} von {m}", { n, m: steps.length }) : t("Fertig. Das ist der Stand auf diesem Gerät.")} />
      {cur && <div className="setup-bar" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={n}><i style={{ width: `${(n / steps.length) * 100}%` }} /></div>}
      {cur && now && <Card title={title(cur)} icon={(() => { const I = ICON[cur]; return <I size={20} />; })()}>
        <div className="stack">
          {cur === "account" && <><p>{t("Mit demselben Konto am PC und am Handy finden sich beide von selbst. Deine Einstellungen kommen mit.")}</p><Button variant="primary" icon={<LogIn size={17} />} onClick={() => nav("/profile")}>{t("Anmelden oder Konto anlegen")}</Button></>}
          {cur === "pc" && <><p>{t("Auf dem PC muss der Nexus Gaming Hub laufen. Mit demselben Konto verbindet er sich von selbst, sonst mit einem Code.")}</p><div className="row" style={{ gap: 8, flexWrap: "wrap" }}><Button variant="primary" onClick={() => nav("/connect")}>{t("PC verbinden")}</Button><Button onClick={() => nav("/updates")}>{t("Programm für den PC laden")}</Button></div></>}
          {cur === "ring" && <><p>{t("Damit dich Freunde erreichen, auch wenn Nexus zu ist.")}</p><ReachSwitch /></>}
          {cur === "friends" && <FriendStep />}
          {now.state !== "todo" && <p className={good ? "setup-ok" : "muted"} role="status">{good && <Check size={17} aria-hidden />} {stateText(now, who)}</p>}
          <div className="row" style={{ gap: 8 }}>{now.state === "todo" ? <Button variant="ghost" onClick={skip}>{t("Überspringen")}</Button> : <Button variant="primary" onClick={on}>{t("Weiter")}</Button>}</div>
        </div>
      </Card>}
      {!cur && <Card title={steps.every((s) => s.state === "ok") ? t("Alles klappt") : t("Dein Stand")} icon={<PartyPopper size={20} />}>
        <ul className="setup-list">{steps.map((s) => <li key={s.id} className={s.state}><span aria-hidden>{s.state === "ok" ? <Check size={16} /> : s.state === "wait" ? <Clock size={16} /> : <X size={16} />}</span><div className="grow"><b>{title(s.id)}</b><small className="muted">{stateText(s, who)}</small></div>{s.state !== "ok" && s.state !== "no" && <Button size="sm" onClick={() => { setSetup({ skipped: st.skipped.filter((x) => x !== s.id) }); setAt(s.id); }}>{t("Öffnen")}</Button>}</li>)}</ul>
        <div className="row" style={{ gap: 8, flexWrap: "wrap", marginTop: 14 }}><Button variant="primary" onClick={finish}>{t("Zur Startseite")}</Button><ReportButton /></div>
      </Card>}
    </div>
  );
}
function FriendStep() {
  const [code, setCode] = useState("");
  const add = () => { const e = addFriend(code); if (e) toast(t(e), "error"); else setCode(""); };
  const share = async () => { const url = friendLink(myCode(), playerName()); try { if (navigator.share) { await navigator.share({ title: t("Füg mich als Freund hinzu"), url }); return; } } catch { return; } try { await navigator.clipboard.writeText(url); toast(t("Link kopiert"), "success"); } catch { toast(url, "info"); } };
  return <><p>{t("Schick deinen Link, oder gib den Code deines Freundes ein.")}</p><div className="row" style={{ gap: 8 }}><b className="setup-code">{myCode()}</b><Button icon={<Share2 size={16} />} onClick={() => void share()}>{t("Link teilen")}</Button></div><div className="fl-add"><input className="input" value={code} placeholder={t("Freundescode oder Link")} aria-label={t("Freundescode oder Link")} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} /><Button disabled={!code.trim()} onClick={add}>{t("Hinzufügen")}</Button></div></>;
}
