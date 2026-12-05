import { useMemo, useState } from "react";
import { Download, ExternalLink, Gamepad2, Loader2, Pencil, Play, Plus, RefreshCw, Trash2 } from "lucide-react";
import { client } from "../lib/rpc";
import { t } from "../lib/i18n";
import { toast, useCan, useEvent, useRpc } from "../lib/hooks";
import { dateTime, gradientFor, initials, relTime } from "../lib/format";
import { Banner, Button, Card, confirmDialog, Empty, Field, Loadable, Modal } from "../components/ui";

/** "Meine Spiele": self-developed games with an always-the-same download link (see OwnGamesService in the PC program). */
export interface OwnGameRow {
  game: {
    id: string; name: string; description: string; imageUrl?: string | null; kind: "download" | "web"; url: string; manifestUrl?: string | null; exePath?: string | null;
    version?: string | null; news?: string | null; newsAt?: string | null; installedVersion?: string | null; installedAt?: string | null; checkedAt?: string | null; checkError?: string | null; sha256?: string | null;
  };
  status: "web" | "notInstalled" | "installed" | "update";
  busy: boolean;
}
interface Draft { id?: string; name: string; description: string; imageUrl: string; kind: "download" | "web"; url: string; manifestUrl: string; exePath: string; news: string }
const EMPTY: Draft = { name: "", description: "", imageUrl: "", kind: "download", url: "", manifestUrl: "", exePath: "", news: "" };

export const ownStatusLabel = (s: OwnGameRow["status"]) =>
  s === "web" ? t("Im Browser spielen") : s === "notInstalled" ? t("Nicht geladen") : s === "update" ? t("Update verfügbar") : t("Aktuell");
export const ownActionLabel = (s: OwnGameRow["status"]) =>
  s === "web" ? t("Öffnen") : s === "notInstalled" ? t("Herunterladen & spielen") : s === "update" ? t("Aktualisieren & spielen") : t("Spielen");

export function OwnGamesView({ search }: { search: string }) {
  const q = useRpc<{ games: OwnGameRow[] }>("owngames.list", {}, ["owngames"]);
  const canEdit = useCan("local");
  const canLaunch = useCan("launch");
  const [progress, setProgress] = useState<Record<string, { received: number; total: number | null }>>({});
  const [working, setWorking] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [checking, setChecking] = useState(false);
  useEvent<{ id: string; received: number; total: number | null; done?: boolean }>("owngames.progress", (p) => setProgress((m) => ({ ...m, [p.id]: { received: p.received, total: p.total } })));

  const rows = useMemo(() => (q.data?.games ?? []).filter((r) => !search.trim() || (r.game.name + " " + r.game.description).toLowerCase().includes(search.trim().toLowerCase())), [q.data, search]);
  const current = open ? q.data?.games.find((r) => r.game.id === open) ?? null : null;
  const setBusy = (id: string, on: boolean) => setWorking((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; });

  const play = async (r: OwnGameRow) => {
    if (!canLaunch) return;
    if (r.game.kind === "web") { window.open(r.game.url, "_blank", "noopener,noreferrer"); return; }
    if (r.status !== "installed" && !(await confirmDialog(r.status === "update" ? t("„{n}“ aktualisieren?", { n: r.game.name }) : t("„{n}“ herunterladen?", { n: r.game.name }),
      t("Der PC lädt das Spiel von deinem Link ({u}) und startet danach die Datei darin. Lade nur Spiele, denen du vertraust – Windows kann dabei noch eine eigene Sicherheitsabfrage zeigen.", { u: new URL(r.game.url).host }), { ok: r.status === "update" ? t("Aktualisieren & spielen") : t("Herunterladen & spielen") }))) return;
    setBusy(r.game.id, true);
    try {
      const res = await client.call<{ started?: boolean; installed?: boolean; updateAvailable?: boolean }>("owngames.play", { id: r.game.id, update: r.status === "update" });
      if (res.updateAvailable) toast(t("Für „{n}“ gibt es ein Update – tippe auf „Aktualisieren & spielen“.", { n: r.game.name }), "info");
      else toast(res.installed ? t("„{n}“ geladen und gestartet", { n: r.game.name }) : t("„{n}“ gestartet", { n: r.game.name }), "success");
    } catch (e) { toast((e as Error).message, "error"); }
    finally { setBusy(r.game.id, false); setProgress((m) => { const n = { ...m }; delete n[r.game.id]; return n; }); }
  };
  const checkAll = async () => {
    setChecking(true);
    const list = (q.data?.games ?? []).map((r) => r.game.id);
    const res = await Promise.allSettled(list.map((id) => client.call("owngames.check", { id })));
    setChecking(false);
    const bad = res.filter((r) => r.status === "rejected").length;
    toast(bad ? t("Geprüft – bei {n} Spiel(en) war der Server nicht erreichbar", { n: bad }) : t("Auf Neuigkeiten geprüft"), bad ? "error" : "success");
  };
  const save = async () => {
    if (!draft) return;
    const body = { name: draft.name, description: draft.description, imageUrl: draft.imageUrl, kind: draft.kind, url: draft.url, manifestUrl: draft.manifestUrl, exePath: draft.exePath, news: draft.news };
    try {
      if (draft.id) await client.call("owngames.update", { id: draft.id, ...body }); else await client.call("owngames.add", body);
      setDraft(null); toast(t("Gespeichert"), "success");
    } catch (e) { toast((e as Error).message, "error"); }
  };
  const remove = async (r: OwnGameRow) => {
    if (!(await confirmDialog(t("„{n}“ entfernen?", { n: r.game.name }), t("Der Eintrag verschwindet aus „Meine Spiele“. Die geladenen Dateien kannst du behalten oder mit löschen."), { danger: true, ok: t("Nur Eintrag entfernen") }))) return;
    const files = r.status !== "web" && r.status !== "notInstalled" && (await confirmDialog(t("Auch die geladenen Dateien löschen?"), t("Das Spiel und alles in seinem Ordner (auch Spielstände, die dort liegen) wird gelöscht."), { danger: true, ok: t("Dateien löschen") }));
    try { await client.call("owngames.remove", { id: r.game.id, deleteFiles: files }); setOpen(null); } catch (e) { toast((e as Error).message, "error"); }
  };
  const edit = (r: OwnGameRow) => setDraft({ id: r.game.id, name: r.game.name, description: r.game.description, imageUrl: r.game.imageUrl ?? "", kind: r.game.kind, url: r.game.url, manifestUrl: r.game.manifestUrl ?? "", exePath: r.game.exePath ?? "", news: r.game.news ?? "" });
  const pct = (id: string) => { const p = progress[id]; return p?.total ? Math.min(100, Math.round((p.received / p.total) * 100)) : null; };

  return (
    <Loadable loading={q.loading && !q.data} error={q.data ? null : q.error} onRetry={q.reload}>
      {(
        <div className="stack">
          <div className="row between wrap" style={{ gap: 8 }}>
            <p className="muted tiny" style={{ margin: 0 }}>{t("Deine selbst entwickelten Spiele. Tippe auf ein Bild für Beschreibung und Neuigkeiten.")}</p>
            <div className="row" style={{ gap: 8 }}>
              {rows.length > 0 && <Button size="sm" icon={checking ? <Loader2 size={14} className="spin" /> : <RefreshCw size={14} />} onClick={() => void checkAll()} disabled={checking}>{t("Auf Updates prüfen")}</Button>}
              {canEdit && <Button size="sm" variant="primary" icon={<Plus size={14} />} onClick={() => setDraft({ ...EMPTY })}>{t("Spiel hinzufügen")}</Button>}
            </div>
          </div>
          {!canEdit && (q.data?.games.length ?? 0) === 0 && <Banner kind="info">{t("Spiele hinzufügen kannst du direkt am PC (Sicherheit: ein Link, der Programme lädt, wird nicht aus der Ferne eingetragen).")}</Banner>}
          {rows.length === 0 ? (
            <Card><Empty icon={<Gamepad2 size={26} />} title={(q.data?.games.length ?? 0) ? t("Keine Treffer") : t("Noch keine eigenen Spiele")} text={(q.data?.games.length ?? 0) ? undefined : t("Trage den Download-Link deines Spiels ein, dazu Bild und Beschreibung – dann lädt, aktualisiert und startet der PC es mit einem Tipp.")} /></Card>
          ) : (
            <div className="lib-grid">
              {rows.map((r) => {
                const g = r.game, busy = r.busy || working.has(g.id), p = pct(g.id);
                return (
                  <article key={g.id} className={`game-card tappable ${busy ? "busy" : ""}`} role="button" tabIndex={0} aria-label={t("{name}: Details", { name: g.name })}
                    onClick={() => setOpen(g.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(g.id); } }}>
                    {busy && <span className="tile-busy"><Loader2 size={28} className="spin" />{p != null && <small>{p} %</small>}</span>}
                    <div className="cover" style={{ background: gradientFor(g.name) }}>{g.imageUrl && <img src={g.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(e) => (e.currentTarget.style.display = "none")} />}</div>
                    {!g.imageUrl && <div className="initials">{initials(g.name)}</div>}
                    <div className="shade" />
                    <div className="top">
                      <span className={`badge ${r.status === "update" ? "warn" : r.status === "installed" ? "ok" : ""}`}>{ownStatusLabel(r.status)}</span>
                      {g.version && <span className="badge info">{g.version}</span>}
                    </div>
                    <div className="bottom">
                      <b>{g.name}</b>
                      {canLaunch && <Button variant="primary" size="sm" className="play" icon={r.status === "web" ? <ExternalLink size={14} /> : r.status === "installed" ? <Play size={14} /> : <Download size={14} />} disabled={busy}
                        onClick={(e) => { e.stopPropagation(); void play(r); }}>{ownActionLabel(r.status)}</Button>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <p className="tiny muted">{t("Aktualisiert wird über denselben Link: Der PC fragt vor jedem Start, ob es etwas Neueres gibt, und lädt es dann nach. Mit einer Info-Datei (JSON) neben dem Spiel oder einem GitHub-Release erscheinen auch Version und Neuigkeiten automatisch.")}</p>

          {current && (
            <Modal title={current.game.name} onClose={() => setOpen(null)} wide
              footer={<>
                {canEdit && <Button variant="ghost" icon={<Trash2 size={14} />} onClick={() => void remove(current)}>{t("Entfernen")}</Button>}
                {canEdit && <Button variant="ghost" icon={<Pencil size={14} />} onClick={() => edit(current)}>{t("Bearbeiten")}</Button>}
                <Button icon={<RefreshCw size={14} />} onClick={() => void client.call("owngames.check", { id: current.game.id }).catch((e: Error) => toast(e.message, "error"))}>{t("Neuigkeiten prüfen")}</Button>
                {canLaunch && <Button variant="primary" icon={current.status === "installed" ? <Play size={14} /> : <Download size={14} />} busy={current.busy || working.has(current.game.id)} onClick={() => void play(current)}>{ownActionLabel(current.status)}</Button>}
              </>}>
              <div className="stack">
                {current.game.imageUrl && <img src={current.game.imageUrl} alt="" referrerPolicy="no-referrer" style={{ width: "100%", maxHeight: 280, objectFit: "cover", borderRadius: 12 }} onError={(e) => (e.currentTarget.style.display = "none")} />}
                <div className="row wrap" style={{ gap: 8 }}>
                  <span className={`badge ${current.status === "update" ? "warn" : current.status === "installed" ? "ok" : ""}`}>{ownStatusLabel(current.status)}</span>
                  {current.game.version && <span className="badge info">{t("Neueste Version")}: {current.game.version}</span>}
                  {current.game.installedVersion && current.status !== "web" && <span className="badge">{t("Geladen")}: {current.game.installedVersion}</span>}
                </div>
                <div>
                  <h4 style={{ margin: "0 0 4px" }}>{t("Über das Spiel")}</h4>
                  <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{current.game.description || t("Noch keine Beschreibung.")}</p>
                </div>
                <div>
                  <h4 style={{ margin: "0 0 4px" }}>{t("Neueste Infos")}{current.game.newsAt ? ` · ${dateTime(current.game.newsAt)}` : ""}</h4>
                  <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{current.game.news || t("Noch keine Neuigkeiten. Sie erscheinen hier, sobald du sie einträgst oder die Info-Datei / das GitHub-Release des Spiels welche liefert.")}</p>
                </div>
                {current.game.checkError && <Banner kind="warn">{current.game.checkError}</Banner>}
                <p className="tiny muted" style={{ margin: 0 }}>
                  {current.game.checkedAt ? t("Zuletzt geprüft: {w}", { w: relTime(current.game.checkedAt) }) : t("Noch nicht auf Neuigkeiten geprüft.")}
                  {current.game.installedAt ? ` · ${t("Geladen am {d}", { d: dateTime(current.game.installedAt) })}` : ""}
                  {current.game.sha256 ? ` · SHA-256 ${current.game.sha256.slice(0, 12)}…` : ""}
                </p>
              </div>
            </Modal>
          )}

          {draft && (
            <Modal title={draft.id ? t("Spiel bearbeiten") : t("Spiel hinzufügen")} onClose={() => setDraft(null)}
              footer={<><Button variant="ghost" onClick={() => setDraft(null)}>{t("Abbrechen")}</Button><Button variant="primary" onClick={() => void save()}>{t("Speichern")}</Button></>}>
              <div className="stack">
                <Field label={t("Name")}><input className="input" value={draft.name} maxLength={80} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
                <Field label={t("Art")} hint={t("„Download“ lädt eine ZIP- oder EXE-Datei und startet sie am PC. „Im Browser“ öffnet nur den Link.")}>
                  <select className="input" value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as Draft["kind"] })}><option value="download">{t("Download (ZIP oder EXE)")}</option><option value="web">{t("Im Browser spielen")}</option></select>
                </Field>
                <Field label={draft.kind === "web" ? t("Spiel-Link") : t("Download-Link")} hint={t("Muss mit https:// beginnen. Bleibt der Link gleich, holt der PC bei jedem Start die neueste Datei. Auch ein GitHub-Repository (github.com/…) geht – dann wird das neueste Release geladen.")}>
                  <input className="input" type="text" inputMode="url" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="https://…" />
                </Field>
                <Field label={t("Bild (Adresse)")} hint={t("Link zu einem Bild des Spiels, https://…")}><input className="input" type="text" inputMode="url" value={draft.imageUrl} onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })} placeholder="https://…" /></Field>
                <Field label={t("Beschreibung")}><textarea className="input" rows={4} maxLength={4000} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></Field>
                <Field label={t("Neueste Infos (optional)")} hint={t("Von Hand eintragen – oder leer lassen und unten eine Info-Datei angeben.")}><textarea className="input" rows={3} maxLength={8000} value={draft.news} onChange={(e) => setDraft({ ...draft, news: e.target.value })} /></Field>
                <Field label={t("Info-Datei (optional)")} hint={t("Link zu einer JSON-Datei neben deinem Spiel, z. B. {\"version\":\"0.3\",\"description\":\"…\",\"image\":\"https://…\",\"news\":\"Was ist neu\"}. Beschreibung, Bild, Version und Neuigkeiten werden dann automatisch aktuell gehalten.")}>
                  <input className="input" type="text" inputMode="url" value={draft.manifestUrl} onChange={(e) => setDraft({ ...draft, manifestUrl: e.target.value })} placeholder="https://…/game.json" />
                </Field>
                {draft.kind === "download" && <Field label={t("Start-Datei im ZIP (optional)")} hint={t("Nur nötig, wenn mehrere .exe-Dateien drin sind, z. B. Spiel/Spiel.exe.")}><input className="input" value={draft.exePath} onChange={(e) => setDraft({ ...draft, exePath: e.target.value })} /></Field>}
              </div>
            </Modal>
          )}
        </div>
      )}
    </Loadable>
  );
}
