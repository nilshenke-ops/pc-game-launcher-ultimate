// "Wer hat Zeit?" for all friends: asking, answering, and who said what.
import { useState } from "react";
import { CalendarClock, X } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { dropAsk, useAsks } from "../lib/asks";
import { answerAskTo, askFriends, friends } from "../lib/friends-live";
import type { Vote } from "../lib/group-core";
import { Button } from "./ui";

export const voteLabel = (v: Vote) => ({ yes: t("Ja"), later: t("Später"), no: t("Nein") })[v];
export function VoteButtons({ my, onVote }: { my?: Vote; onVote: (v: Vote) => void }) {
  return <div className="vote" role="group" aria-label={t("Antwort")}>{(["yes", "later", "no"] as const).map((v) => <button key={v} type="button" className={`chip ${my === v ? "on" : ""}`} aria-pressed={my === v} onClick={() => onVote(v)}>{voteLabel(v)}</button>)}</div>;
}
export function AskForm({ onSend }: { onSend: (text: string, when: string) => void }) {
  const [x, setX] = useState(""), [w, setW] = useState(""), WHEN = [t("Jetzt"), t("In 30 Minuten"), t("Heute Abend")];
  const when = w || WHEN[0];
  return <div className="ask-form"><input className="input" autoFocus value={x} maxLength={60} placeholder={t("Welches Spiel?")} aria-label={t("Welches Spiel?")} onChange={(e) => setX(e.target.value)} onKeyDown={(e) => e.key === "Enter" && x.trim() && onSend(`${x.trim()} · ${when}`, when)} /><div className="row" style={{ gap: 6, flexWrap: "wrap" }}>{WHEN.map((y) => <button key={y} type="button" className={`chip ${when === y ? "on" : ""}`} aria-pressed={when === y} onClick={() => setW(y)}>{y}</button>)}<Button variant="primary" disabled={!x.trim()} onClick={() => onSend(`${x.trim()} · ${when}`, when)}>{t("Fragen")}</Button></div></div>;
}
/** In the friends list. */
export function AskPanel() {
  const list = useAsks(), [open, setOpen] = useState(false); if (!friends().length) return null;
  return (
    <section className="vc" aria-label={t("Wer hat Zeit?")}>
      <div className="vc-row"><h3 className="grow"><CalendarClock size={17} aria-hidden /> {t("Wer hat Zeit?")}</h3><Button size="sm" variant="primary" aria-expanded={open} onClick={() => setOpen(!open)}>{t("Freunde fragen")}</Button></div>
      {open && <AskForm onSend={(x, when) => { const g = x.slice(0, x.length - when.length - 3), n = askFriends(g, when); setOpen(false); toast(n ? t("{n} Freunde gefragt. Die anderen bekommen es, sobald sie da sind.", { n }) : t("Gerade ist niemand erreichbar. Sie bekommen es, sobald sie da sind."), n ? "success" : "info"); }} />}
      {list.map((a) => <div key={a.id} className="ask-row"><div className="grow"><b>{a.g}</b> <small className="muted">{a.w} · {a.mine ? t("von dir") : t("von {n}", { n: a.n })}</small>{a.mine ? <small className="ask-got">{Object.values(a.a).length ? Object.values(a.a).map((x) => `${x.n}: ${voteLabel(x.v)}`).join(" · ") : t("Noch keine Antwort")}</small> : <VoteButtons my={a.my} onVote={(v) => answerAskTo(a, v)} />}</div><Button size="sm" variant="ghost" icon={<X size={15} />} aria-label={t("Entfernen")} onClick={() => dropAsk(a.id)} /></div>)}
    </section>
  );
}
/** Anywhere in the app, until it is answered. */
export function AskPopups() {
  const list = useAsks().filter((a) => !a.mine && !a.my), [gone, setGone] = useState<string[]>([]);
  return <>{list.filter((a) => !gone.includes(a.id)).slice(-2).map((a) => <div key={a.id} className="fl-invite" role="alertdialog" aria-label={t("Wer hat Zeit?")}><CalendarClock size={20} /><div className="grow"><b>{t("{n}: Hast du Zeit für {g}?", { n: a.n, g: a.g })}</b><small className="muted">{a.w}</small></div><VoteButtons onVote={(v) => answerAskTo(a, v)} /><Button size="sm" variant="ghost" icon={<X size={15} />} aria-label={t("Schließen")} onClick={() => setGone([...gone, a.id])} /></div>)}</>;
}
