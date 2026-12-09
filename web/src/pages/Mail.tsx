import { useEffect, useState } from "react";
import { Inbox as InboxIcon, Mail as MailIcon, Paperclip, Plus, RefreshCw, Trash2 } from "lucide-react";
import { client } from "../lib/rpc";
import { t } from "../lib/i18n";
import { toast, useCan, useRpc } from "../lib/hooks";
import { dateTime, relTime } from "../lib/format";
import { Banner, Button, Card, confirmDialog, Empty, Field, Loadable, Modal, PageHead } from "../components/ui";
import "./tools.css";

/** E-mail inbox (read only): the PC logs in over IMAP with an app password (see MailService in the PC program). */
interface Account { id: string; label: string; email: string; host: string }
interface Preset { name: string; host: string; hint: string }
interface Item { uid: number; from: string; subject: string; date?: string | null; unread: boolean }
interface MailList { items: Item[]; total: number; unread: number }
interface Body { uid: number; from: string; to: string; subject: string; date?: string | null; text: string; wasHtml: boolean; attachments: string[]; truncated: boolean }
const SEL_KEY = "pgl.mail.sel";

export default function Mail() {
  const q = useRpc<{ accounts: Account[]; presets: Preset[] }>("mail.accounts", {}, ["mail"]);
  const canLink = useCan("local");
  const [sel, setSel] = useState<string>(() => { try { return localStorage.getItem(SEL_KEY) ?? ""; } catch { return ""; } });
  const [link, setLink] = useState<{ label: string; email: string; host: string; user: string; password: string; hint: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const accounts = q.data?.accounts ?? [];
  const cur = accounts.find((a) => a.id === sel) ?? accounts[0];

  const save = async () => {
    if (!link) return;
    setBusy(true);
    try {
      const a = await client.call<Account>("mail.add", { label: link.label, email: link.email, host: link.host, user: link.user, password: link.password });
      setLink(null); setSel(a.id); toast(t("Postfach verknüpft."), "success");
    } catch (e) { toast((e as Error).message, "error"); } finally { setBusy(false); }
  };
  const remove = async (a: Account) => {
    if (!(await confirmDialog(t("Postfach entfernen?"), t("„{n}“ wird vom PC getrennt und das gespeicherte Passwort gelöscht. Deine Mails beim Anbieter bleiben unberührt.", { n: a.label }), { danger: true, ok: t("Entfernen") }))) return;
    try { await client.call("mail.remove", { id: a.id }); } catch (e) { toast((e as Error).message, "error"); }
  };

  return (
    <div className="stack">
      <PageHead eyebrow={t("Posteingang")} title={t("E-Mail")} text={t("Dein Postfach nur zum Lesen – der PC meldet sich per IMAP an. Es wird nichts gesendet, gelöscht oder als gelesen markiert.")}
        actions={canLink && accounts.length < 5 ? <Button variant="primary" icon={<Plus size={16} />} onClick={() => setLink({ label: "", email: "", host: "", user: "", password: "", hint: "" })}>{t("Postfach verknüpfen")}</Button> : undefined} />
      <Loadable loading={q.loading && !q.data} error={q.error} onRetry={q.reload}>
        {accounts.length === 0 ? (
          <Empty icon={<MailIcon size={22} />} title={t("Noch kein Postfach verknüpft")} text={t("Verknüpfe GMX, web.de, Gmail, iCloud oder Yahoo mit einem App-Passwort. Das Passwort bleibt verschlüsselt auf dem PC.")}
            action={canLink ? <Button variant="primary" icon={<Plus size={16} />} onClick={() => setLink({ label: "", email: "", host: "", user: "", password: "", hint: "" })}>{t("Postfach verknüpfen")}</Button> : <span className="tiny muted">{t("Verknüpfen kannst du nur direkt am PC.")}</span>} />
        ) : (
          <>
            <div className="chips" role="tablist" aria-label={t("Postfächer")}>
              {accounts.map((a) => <button key={a.id} role="tab" aria-selected={cur?.id === a.id} className={`chip ${cur?.id === a.id ? "on" : ""}`} onClick={() => { setSel(a.id); try { localStorage.setItem(SEL_KEY, a.id); } catch { /* */ } }}>{a.label}</button>)}
            </div>
            {cur && <Inbox key={cur.id} account={cur} onRemove={canLink ? () => void remove(cur) : undefined} />}
          </>
        )}
      </Loadable>
      {link && (
        <Modal title={t("Postfach verknüpfen")} onClose={() => !busy && setLink(null)}
          footer={<><Button variant="ghost" onClick={() => setLink(null)} disabled={busy}>{t("Abbrechen")}</Button><Button variant="primary" busy={busy} onClick={() => void save()}>{t("Verknüpfen")}</Button></>}>
          <div className="stack">
            <div className="chips">{(q.data?.presets ?? []).map((p) => <button key={p.host} type="button" className={`chip ${link.host === p.host ? "on" : ""}`} onClick={() => setLink({ ...link, host: p.host, hint: p.hint })}>{p.name}</button>)}</div>
            {link.hint && <Banner kind="info">{link.hint}</Banner>}
            <Field label={t("E-Mail-Adresse")}><input className="input" type="email" autoComplete="off" value={link.email} onChange={(e) => setLink({ ...link, email: e.target.value })} /></Field>
            <Field label={t("Server (IMAP)")} hint={t("Wird mit einem Knopf oben ausgefüllt. Verbindung immer verschlüsselt (Port 993).")}><input className="input" value={link.host} onChange={(e) => setLink({ ...link, host: e.target.value })} placeholder="imap.gmx.net" /></Field>
            <Field label={t("App-Passwort")} hint={t("Nicht dein normales Passwort, wenn dein Anbieter App-Passwörter verlangt. Es wird nur auf diesem PC verschlüsselt gespeichert.")}><input className="input" type="password" autoComplete="new-password" value={link.password} onChange={(e) => setLink({ ...link, password: e.target.value })} /></Field>
            <Field label={t("Name (optional)")}><input className="input" maxLength={40} value={link.label} onChange={(e) => setLink({ ...link, label: e.target.value })} /></Field>
            <Field label={t("Benutzername (nur falls nicht die E-Mail-Adresse)")}><input className="input" autoComplete="off" value={link.user} onChange={(e) => setLink({ ...link, user: e.target.value })} /></Field>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Inbox({ account, onRemove }: { account: Account; onRemove?: () => void }) {
  const [list, setList] = useState<MailList | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<Body | null>(null);
  const [reading, setReading] = useState<number | null>(null);
  const load = async () => {
    setLoading(true); setErr(null);
    try { setList(await client.call<MailList>("mail.list", { id: account.id, count: 30 })); } catch (e) { setErr((e as Error).message); } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, [account.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const read = async (uid: number) => {
    setReading(uid);
    try { setOpen(await client.call<Body>("mail.read", { id: account.id, uid })); } catch (e) { toast((e as Error).message, "error"); } finally { setReading(null); }
  };
  return (
    <Card title={<span className="row" style={{ gap: 8 }}><InboxIcon size={16} />{account.email}{list && list.unread > 0 && <span className="badge info">{list.unread} {t("ungelesen")}</span>}</span>}
      actions={<>
        <Button icon={<RefreshCw size={14} />} busy={loading} onClick={() => void load()}>{t("Aktualisieren")}</Button>
        {onRemove && <Button variant="ghost" icon={<Trash2 size={14} />} onClick={onRemove}>{t("Entfernen")}</Button>}
      </>}>
      {err && <Banner kind="error" actions={<Button onClick={() => void load()}>{t("Erneut versuchen")}</Button>}>{err}</Banner>}
      {!err && list && list.items.length === 0 && <p className="muted">{t("Der Posteingang ist leer.")}</p>}
      <ul className="tools-list" style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {list?.items.map((m) => (
          <li key={m.uid}>
            <button className="tools-item" style={{ fontWeight: m.unread ? 700 : 400, opacity: reading === m.uid ? 0.6 : 1 }} onClick={() => void read(m.uid)}>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span className="tiny muted" style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.from || t("Unbekannt")}</span>
                <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.subject || t("(ohne Betreff)")}</span>
              </span>
              <span className="tiny muted" style={{ flexShrink: 0 }}>{m.date ? relTime(m.date) : ""}</span>
            </button>
          </li>
        ))}
      </ul>
      {list && list.total > list.items.length && <p className="tiny muted">{t("Die neuesten {n} von {t} Mails.", { n: list.items.length, t: list.total })}</p>}
      {open && (
        <Modal title={open.subject || t("(ohne Betreff)")} wide onClose={() => setOpen(null)}>
          <div className="stack">
            <div className="tiny muted"><div>{t("Von")}: {open.from}</div><div>{t("An")}: {open.to}</div>{open.date && <div>{dateTime(open.date)}</div>}</div>
            {open.wasHtml && <Banner kind="info">{t("HTML-Mail als reiner Text – Bilder und Links aus dem Internet werden nicht geladen.")}</Banner>}
            <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", maxHeight: "55vh", overflow: "auto" }}>{open.text || t("(kein Text)")}</div>
            {open.truncated && <p className="tiny muted">{t("Die Mail ist sehr lang und wurde gekürzt.")}</p>}
            {open.attachments.length > 0 && <div className="tiny muted"><Paperclip size={12} style={{ verticalAlign: "-1px" }} /> {open.attachments.join(", ")} – {t("Anhänge werden hier nicht geöffnet.")}</div>}
          </div>
        </Modal>
      )}
    </Card>
  );
}
