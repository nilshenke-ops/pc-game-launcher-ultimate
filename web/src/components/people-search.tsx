// "Freunde finden": search everybody with an account here, send a request, answer requests. Own name and "not in the search" at the bottom.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Search, UserPlus, X } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { friends } from "../lib/friends-live";
import { answerAsk, askFriend, findPeople, saveMe, signedIn, useAsks, useFriendBox, type Me, type Person } from "../lib/people";
import { Button, Switch } from "./ui";

export function FriendAsks() {
  const asks = useAsks(), [busy, setBusy] = useState("");
  useFriendBox((names) => toast(t("{n} hat deine Anfrage angenommen.", { n: names.join(", ") }), "success"));
  if (!asks.length) return null;
  const answer = async (a: (typeof asks)[number], ok: boolean) => { setBusy(a.user); try { await answerAsk(a, ok); if (ok) toast(t("Ihr seid jetzt Freunde: {n}", { n: a.name }), "success"); } catch (e) { toast((e as Error).message, "error"); } setBusy(""); };
  return (
    <section className="people" aria-label={t("Freundschaftsanfragen")}><b>{t("Freundschaftsanfragen")}</b>
      <ul className="fl-list">{asks.map((a) => <li key={a.user}><span className="fl-avatar" aria-hidden>{a.name.slice(0, 1).toUpperCase()}</span><div className="grow"><b>{a.name}</b>{a.name.toLowerCase() !== a.user && <small className="muted">@{a.user}</small>}</div>
        <Button size="sm" variant="primary" icon={<Check size={15} />} busy={busy === a.user} onClick={() => void answer(a, true)}>{t("Annehmen")}</Button><Button size="sm" variant="ghost" icon={<X size={15} />} disabled={!!busy} onClick={() => void answer(a, false)}>{t("Ablehnen")}</Button></li>)}</ul>
    </section>
  );
}

export function PeopleSearch() {
  const [q, setQ] = useState(""), [list, setList] = useState<Person[] | null>(null), [me, setMe] = useState<Me | null>(null), [name, setName] = useState(""), [err, setErr] = useState(""), [sent, setSent] = useState<Set<string>>(new Set()), [busy, setBusy] = useState(""), on = signedIn();
  useEffect(() => { if (!on) return; let gone = false; const timer = window.setTimeout(() => { findPeople(q).then((r) => { if (gone) return; setList(r.list); setErr(""); setMe((m) => { if (!m) setName(r.me.name); return r.me; }); }, (e: Error) => { if (!gone) setErr(e.message); }); }, q ? 300 : 0); return () => { gone = true; window.clearTimeout(timer); }; }, [q, on]);
  if (!on) return <section className="people"><b>{t("Freunde finden")}</b><p className="muted small">{t("Melde dich an, dann findest du hier alle, die ein Konto haben, und kannst ihnen eine Anfrage schicken.")}</p><Link className="btn sm primary" style={{ alignSelf: "flex-start" }} to="/profile">{t("Anmelden")}</Link></section>;
  const known = new Set(friends().map((f) => f.user).filter(Boolean));
  const ask = async (p: Person) => { setBusy(p.user); try { await askFriend(p.user); setSent(new Set([...sent, p.user])); toast(t("Anfrage an {n} geschickt.", { n: p.name }), "success"); } catch (e) { toast((e as Error).message, "error"); } setBusy(""); };
  const save = async (p: Partial<Me>) => { try { const m = await saveMe(p); setMe(m); setName(m.name); toast(t("Gespeichert"), "success"); } catch (e) { toast((e as Error).message, "error"); if (me) setName(me.name); } };
  return (
    <section className="people" aria-label={t("Freunde finden")}><b>{t("Freunde finden")}</b>
      <label className="lan-search"><Search size={17} aria-hidden /><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Namen suchen")} aria-label={t("Namen suchen")} autoCapitalize="none" autoCorrect="off" /></label>
      {err ? <p className="muted small" role="alert">{err}</p> : !list ? <p className="muted small" role="status">{t("Wird geladen …")}</p> : list.length === 0 ? <p className="muted small">{q ? t("Niemand gefunden.") : t("Noch niemand sonst ist hier angemeldet.")}</p>
        : <ul className="fl-list">{list.map((p) => <li key={p.user}><span className="fl-avatar" aria-hidden>{p.name.slice(0, 1).toUpperCase()}</span><div className="grow"><b>{p.name}</b>{p.name.toLowerCase() !== p.user && <small className="muted">@{p.user}</small>}</div>
          {known.has(p.user) ? <span className="badge ok">{t("Freund")}</span> : sent.has(p.user) ? <span className="badge">{t("Angefragt")}</span> : <Button size="sm" icon={<UserPlus size={15} />} busy={busy === p.user} aria-label={t("{n} anfragen", { n: p.name })} onClick={() => void ask(p)}>{t("Anfragen")}</Button>}</li>)}</ul>}
      {me && <div className="people-me"><label className="fl-name"><span>{t("So heißt du für andere")}</span><input className="input" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} onBlur={() => { if (name.trim() !== me.name) void save({ name }); }} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} /></label>
        <Switch checked={!me.hidden} onChange={(v) => void save({ hidden: !v })} label={t("In der Suche zu finden")} hint={t("Andere angemeldete Personen sehen dann deinen Namen, sonst nichts.")} /></div>}
    </section>
  );
}
