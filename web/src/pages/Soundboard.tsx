import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Library, MonitorSmartphone, Download, FileAudio, Headphones, Link2, ListMusic, Music, Pause, Pencil, Play, Plus, Search, Shuffle, Square, Star, Trash2, Upload, Volume2 } from "lucide-react";
import { client } from "../lib/rpc";
import { t } from "../lib/i18n";
import { useConn, useEvent, useRpc, toast, useCan } from "../lib/hooks";

const fail = (e: unknown) => toast((e as Error).message, "error");
import { bytes } from "../lib/format";
import type { AudioSettings, PlayingState, Sound, SoundCollection, SoundsFile } from "../lib/types";
import { Banner, Button, Card, confirmDialog, Empty, Field, Loadable, Modal, PageHead, Segmented } from "../components/ui";
import { playLocal, setLocalVolume, stopAllLocal, useLocalPlaying, useLocalVolume } from "../lib/local-sounds";
import { syncSoundCache, useSoundCache } from "../lib/sound-cache";
import { GalleryDialog } from "../components/soundboard-gallery";
import { groupPending } from "../lib/pending-groups";
import { addPendingFiles, addPendingUrl, dedupePending, MAX_SOUND_BYTES, previewPending, removePending, retryPending, uploadBytes, usePendingSounds } from "../lib/pending-sounds";

const COLORS = ["#22d3ee", "#a78bfa", "#f472b6", "#34d399", "#fbbf24", "#fb923c", "#f87171", "#60a5fa"];
/** Emoji for the tiles (no free text: only these). */
const ICONS = ["🔥", "😂", "💀", "👻", "🎃", "💥", "🎉", "👏", "📢", "🚨", "🐔", "🐐", "🤖", "⚔️", "🛡️", "🎮", "🏆", "💎", "⛏️", "🧟", "🎵", "😱", "🤡", "❤️"];
/** Suggestions for soundboard profiles (collections). */
const PROFILE_NAMES = ["Minecraft", "Elden Ring", "Discord", "Horror-Gaming", "Lustige Sounds", "Eigene Sammlung"];
/** Uploads a local audio file to the PC (used by the import dialog while connected). */
export async function uploadSound(file: File, onProgress?: (p: number) => void) {
  if (file.size > MAX_SOUND_BYTES) throw new Error(t("{f}: Datei ist zu groß (max. 20 MB).", { f: file.name }));
  return uploadBytes(file.name, new Uint8Array(await file.arrayBuffer()), onProgress);
}

/** Sounds added on this device that the PC does not have yet. */
function PendingCard() {
  const { items, syncing, available } = usePendingSounds();
  const conn = useConn();
  const online = conn.phase === "online" && conn.auth === "ok";
  if (!available) return <div style={{ marginBottom: 16 }}><Banner kind="warn">{t("Dieser Browser erlaubt keinen Gerätespeicher (privater Modus?). Sounds können nur bei verbundenem PC hinzugefügt werden.")}</Banner></div>;
  useEffect(() => { void dedupePending(); }, []);
  const groups = useMemo(() => groupPending(items), [items]);
  if (!items.length) return null;
  return (
    <Card title={online ? t("Wartet auf PC ({n})", { n: items.length }) : t("Auf diesem Gerät ({n})", { n: items.length })} icon={<Clock size={18} />} style={{ marginBottom: 16 }}
      meta={syncing ? t("Wird übertragen …") : undefined}>
      <p className="small muted" style={{ marginTop: 0 }}>{online
        ? t("Diese Sounds werden gerade bzw. wurden nicht übertragen. Abspielen auf dem PC geht erst nach der Übertragung.")
        : t("Diese Sounds kannst du hier sofort abspielen (Tipp auf die Kachel) – auch ohne PC. Sobald dein PC verbunden ist, werden sie automatisch übertragen.")}</p>
      {online && !conn.me?.permissions.includes("manage") && <Banner kind="warn">{t("Zum Übertragen braucht dieses Gerät die Berechtigung „Verwalten“ (am PC unter Geräte).")}</Banner>}
      {groups.map((g) => (
        <section key={g.name} style={{ marginBottom: 14 }}>
          <h3 className="small" style={{ margin: "10px 0 8px", display: "flex", gap: 8, alignItems: "baseline" }}>{g.name} <span className="muted tiny">{g.items.length}</span></h3>
        <div className="pads">
        {g.items.map((p, i) => (
          <button key={p.id} className={`pad ${p.error ? "missing" : ""}`} style={{ ["--pad" as string]: COLORS[i % COLORS.length], ["--dur" as string]: "2s" }} onClick={() => previewPending(p)} aria-label={t("{n} abspielen", { n: p.name })} title={p.error ?? undefined}>
            <b style={{ overflowWrap: "anywhere" }}>{p.name}</b>
            <span className="pad-meta">{p.error ? <b className="pad-missing">{t("Fehler")}</b> : <><Headphones size={12} /> {p.viaCloud ? t("Cloud") : p.kind === "url" ? t("Link") : bytes(p.size)} · {t("wartet auf PC")}</>}</span>
            <span className="pad-edit btn ghost icon sm" role="button" tabIndex={0} aria-label={t("Entfernen")} onClick={(e) => { e.stopPropagation(); removePending(p.id); }} onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); removePending(p.id); } }}><Trash2 size={13} /></span>
            {p.error && online && <span className="pad-edit btn ghost sm" style={{ right: 34 }} role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); retryPending(p.id); }}>{t("Erneut")}</span>}
          </button>
        ))}
        </div>
        </section>
      ))}
      {!online && <div style={{ marginTop: 12 }}><Link to="/connect" className="btn primary sm"><MonitorSmartphone size={15} />{t("PC verbinden")}</Link></div>}
    </Card>
  );
}

export default function Soundboard() {
  const q = useRpc<{ data: SoundsFile; playing: PlayingState; supported: boolean; reason?: string; missing?: string[] }>("sounds.list", {}, ["sounds"]);
  const missing = new Set(q.data?.missing ?? []);
  const audio = useRpc<{ settings: AudioSettings }>("audio.state", {}, ["audio"]);
  const conn = useConn();
  const canManage = useCan("manage");
  const online = conn.phase === "online" && conn.auth === "ok";
  // Without a PC, sounds can still be added: they wait on this device and are uploaded once the PC is connected.
  const canAdd = online ? !!canManage : true;
  const pending = usePendingSounds();
  // No PC and no data: show only what works offline (add sounds, waiting list) instead of empty search/filters.
  const offlineView = !online && !q.data;
  const [playing, setPlaying] = useState<PlayingState | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("__all");
  const [importing, setImporting] = useState(false);
  const [gallery, setGallery] = useState(false);
  const [editing, setEditing] = useState<Sound | null>(null);
  const [colEdit, setColEdit] = useState<SoundCollection | null>(null);
  const [volume, setVolume] = useState<number | null>(null);
  const volTimer = useRef<number | undefined>(undefined);
  useEvent<PlayingState>("sounds.playing", setPlaying);

  const data = q.data?.data;
  const now = playing ?? q.data?.playing ?? { playing: [], queued: 0 };
  const activeCol = data?.collections.find((c) => c.id === data.activeCollectionId);
  const cats = useMemo(() => [...new Set((data?.sounds ?? []).flatMap((s) => s.categories))].sort(), [data]);
  const shown = useMemo(() => {
    const s = search.toLowerCase();
    return (data?.sounds ?? []).filter((x) =>
      (!activeCol || activeCol.soundIds.includes(x.id)) && (!s || x.name.toLowerCase().includes(s)) &&
      (filter === "__all" || (filter === "__fav" ? x.favorite : x.categories.includes(filter))),
    ).sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name));
  }, [data, search, filter, activeCol]);

  // Without the PC the sounds play on this device from the copy kept in its storage; connected, the PC plays them (and the copy is refreshed in the background).
  const local = useLocalPlaying();
  const cache = useSoundCache();
  useEffect(() => { if (online && data) void syncSoundCache(data.sounds, new Set(q.data?.missing ?? [])); }, [online, data]); // eslint-disable-line react-hooks/exhaustive-deps
  const play = (s: Sound) => {
    if (online) return client.call("sounds.play", { id: s.id }).catch((e) => toast(e.message, "error"));
    return playLocal(s).then((err) => { if (err) toast(err, "warning"); });
  };
  // Connected: the slider is the PC's soundboard volume. Without the PC it is the volume of this device's own playback (kept on this device).
  const deviceVol = useLocalVolume();
  const vol = online ? volume ?? audio.data?.settings.soundboardVolume ?? 80 : deviceVol;
  const saveVolume = (v: number) => {
    const s = audio.data?.settings;
    if (s) client.call("audio.save", { ...s, soundboardVolume: v }).catch((e) => toast(e.message, "error"));
  };
  const playingIds = new Set([...now.playing.map((p) => p.soundId), ...local]);

  return (
    <>
      <PageHead eyebrow={t("Audio")} title={t("Soundboard")} text={online ? t("Sounds werden auf dem PC abgespielt – mit virtuellem Audiokabel auch für alle im Discord-Sprachkanal hörbar.") : t("Ohne PC spielen die Sounds auf diesem Gerät. Sobald der PC verbunden ist, wandern sie dorthin und sind auch im Discord-Sprachkanal zu hören.")}
        actions={<><Button icon={<Library size={17} />} onClick={() => setGallery(true)}>{t("Galerie")}</Button>{canAdd && !(offlineView && !pending.items.length) && <Button variant="primary" icon={<Plus size={17} />} onClick={() => setImporting(true)}>{online ? t("Sounds importieren") : t("Sounds hinzufügen")}</Button>}</>} />

      {q.data && !q.data.supported && <div style={{ marginBottom: 16 }}><Banner kind="warn" title={t("Wiedergabe auf diesem Server nicht möglich")}>{q.data.reason}</Banner></div>}

      {(online ? !!audio.data : (data?.sounds.length ?? 0) > 0) && <Card className="nowplaying" style={{ marginBottom: 16, padding: 14 }}>
        <div className="row">
          <div className="row nowrap grow" style={{ minWidth: 220 }}>
            <Volume2 size={18} className="muted" />
            {online
              ? <input type="range" min={0} max={100} value={vol} disabled={!canManage} title={canManage ? undefined : t("Lautstärke ändern braucht die Berechtigung „Verwalten“ (am PC unter Geräte).")} onChange={(e) => { const v = +e.target.value; setVolume(v); volTimer.current && window.clearTimeout(volTimer.current); volTimer.current = window.setTimeout(() => saveVolume(v), 120); }} aria-label={t("Lautstärke Soundboard")} style={{ flex: 1 }} />
              : <input type="range" min={0} max={100} value={vol} onChange={(e) => setLocalVolume(+e.target.value)} aria-label={t("Lautstärke auf diesem Gerät")} title={t("Lautstärke auf diesem Gerät")} style={{ flex: 1 }} />}
            <b className="small" style={{ width: 44, textAlign: "right" }}>{vol}%</b>
          </div>
          <div className="row nowrap">
            {online
              ? (now.playing.length > 0 ? <span className="badge ok"><span className="dot ok pulse" />{t("{n} aktiv", { n: now.playing.length })}{now.queued ? ` · ${t("{n} in Warteschlange", { n: now.queued })}` : ""}</span> : <span className="badge">{t("Ruhe")}</span>)
              : (local.size > 0 ? <span className="badge ok"><span className="dot ok pulse" />{t("{n} aktiv", { n: local.size })}</span> : <span className="badge">{t("Ruhe")}</span>)}
            {online
              ? <Button variant="danger" size="sm" icon={<Square size={14} />} disabled={!now.playing.length && !now.queued} onClick={() => client.call("sounds.stopAll").catch(fail)}>{t("Alle stoppen")}</Button>
              : <Button variant="danger" size="sm" icon={<Square size={14} />} disabled={!local.size} onClick={stopAllLocal}>{t("Alle stoppen")}</Button>}
          </div>
        </div>
        {!online && <p className="tiny muted" style={{ margin: "8px 0 0" }}>{t("Ohne PC regelst du hier die Lautstärke auf diesem Gerät. Die Lautstärke am PC bleibt, wie sie ist.")}</p>}
        {online && now.playing.length > 0 && (
          <div className="row" style={{ marginTop: 10 }}>
            {now.playing.map((p) => (
              <span key={p.playbackId} className="badge info" style={{ gap: 8 }}>
                {p.name}
                <button className="btn ghost icon sm" style={{ width: 22, minHeight: 22 }} onClick={() => client.call(p.paused ? "sounds.resume" : "sounds.pause", { playbackId: p.playbackId }).catch(fail)} aria-label={p.paused ? t("Fortsetzen") : t("Pause")}>{p.paused ? <Play size={12} /> : <Pause size={12} />}</button>
                <button className="btn ghost icon sm" style={{ width: 22, minHeight: 22 }} onClick={() => client.call("sounds.stop", { playbackId: p.playbackId }).catch(fail)} aria-label={t("Stopp")}><Square size={12} /></button>
              </span>
            ))}
          </div>
        )}
      </Card>}

      {offlineView ? (
        <>
          <PendingCard />

          {!pending.items.length && pending.available && (
            <Card><Empty icon={<Music size={28} />} title={t("PC nicht verbunden")}
              text={t("Du kannst schon Sounds hinzufügen. Sie werden auf diesem Gerät gespeichert und automatisch übertragen, sobald dein PC verbunden ist.")}
              action={<div className="row" style={{ justifyContent: "center" }}>
                <Button variant="primary" icon={<Plus size={16} />} onClick={() => setImporting(true)}>{t("Sounds hinzufügen")}</Button>
                <Button icon={<Library size={16} />} onClick={() => setGallery(true)}>{t("Galerie")}</Button>
                <Link to="/connect" className="btn"><MonitorSmartphone size={16} />{t("PC verbinden")}</Link>
              </div>} /></Card>
          )}
        </>
      ) : (<>
      <div className="stack" style={{ marginBottom: 16 }}>
        <div className="row">
          <div className="input-icon grow" style={{ minWidth: 200 }}><Search size={17} /><input className="input" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("Sounds durchsuchen …")} aria-label={t("Suche")} /></div>
          <select className="input" style={{ width: "auto", minWidth: 180 }} value={data?.activeCollectionId ?? ""} onChange={(e) => client.call("sounds.setActiveCollection", { id: e.target.value || null })} aria-label={t("Sammlung")}>
            <option value="">{t("Alle Sounds")}</option>
            {data?.collections.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.soundIds.length})</option>)}
          </select>
          <Button icon={<Shuffle size={16} />} disabled={!shown.some((x) => !missing.has(x.id))} onClick={() => { const pool = shown.filter((x) => !missing.has(x.id)); const r = pool[Math.floor(Math.random() * pool.length)]; if (r) { play(r); toast(t("Zufallssound: {n}", { n: r.name }), "info"); } }}>{t("Zufallssound")}</Button>
          {canManage && <Button icon={<ListMusic size={16} />} onClick={() => setColEdit(activeCol ? structuredClone(activeCol) : { id: "", name: "", soundIds: [] })}>{activeCol ? t("Sammlung bearbeiten") : t("Neue Sammlung")}</Button>}
        </div>
        <div className="chips">
          {[["__all", t("Alle")], ["__fav", "★ " + t("Favoriten")], ...cats.map((c) => [c, c])].map(([k, l]) => <button key={k} className={`chip ${filter === k ? "on" : ""}`} onClick={() => setFilter(k)}>{l}</button>)}
        </div>
      </div>

      <PendingCard />

      {!online && (data?.sounds.length ?? 0) > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Banner kind="info" title={t("Ohne PC: die Sounds spielen auf diesem Gerät")}>
            <div className="row between" style={{ gap: 8, flexWrap: "wrap" }}>
              <span>{t("Auf diesem Gerät gespeichert: {n} von {m}. Die anderen sind wieder da, sobald du einmal mit dem PC verbunden bist.", { n: (data?.sounds ?? []).filter((x) => cache.cached.has(x.id)).length, m: data?.sounds.length ?? 0 })}</span>
              {local.size > 0 && <Button size="sm" variant="danger" icon={<Square size={14} />} onClick={stopAllLocal}>{t("Alle stoppen")}</Button>}
            </div>
          </Banner>
        </div>
      )}
      {online && cache.busy && <p className="tiny muted" style={{ marginBottom: 8 }}>{t("Sounds werden für die Wiedergabe ohne PC auf dem Gerät gespeichert … {d}/{n}", { d: cache.done, n: cache.total })}</p>}

      <Loadable loading={q.loading && !q.data} error={q.data ? null : q.error} onRetry={q.reload}>
        {(data?.sounds.length ?? 0) === 0 ? (
          <Card><Empty icon={<Music size={28} />} title={t("Noch keine Sounds")} text={t("Importiere MP3/WAV-Dateien vom Gerät oder füge einen MyInstants-Link ein.")} action={canManage && <Button variant="primary" onClick={() => setImporting(true)}>{t("Sounds importieren")}</Button>} /></Card>
        ) : shown.length === 0 ? <Card><Empty icon={<Search size={26} />} title={t("Keine Treffer")} /></Card> : (
          <>
          {missing.size > 0 && <Banner kind="warn" title={t("{n} Sounds ohne Audiodatei", { n: missing.size })}>{t("Die Datei wurde auf dem PC gelöscht oder verschoben. Diese Sounds sind gestrichelt markiert – neu importieren oder löschen.")}</Banner>}
          <div className="pads">
            {shown.map((s, i) => {
              const live = now.playing.find((p) => p.soundId === s.id);
              return (
                <button key={s.id} className={`pad ${playingIds.has(s.id) ? "playing" : ""} ${online && missing.has(s.id) ? "missing" : ""}`} style={{ ["--pad" as string]: s.color ?? COLORS[i % COLORS.length], ["--dur" as string]: `${(live?.durationMs ?? 2000) / 1000}s` }} onClick={() => play(s)} aria-label={t("{n} abspielen", { n: s.name })}>
                  <span className="pad-key" aria-hidden>{s.icon ? <span className="pad-icon">{s.icon}</span> : <span className="pad-letter">{(s.name.trim()[0] ?? "♪").toUpperCase()}</span>}</span>
                  <b>{s.name}</b>
                  <span className="pad-meta">{s.favorite && <Star size={12} fill="currentColor" color="#fde047" />}{missing.has(s.id) ? <b className="pad-missing">{t("Datei fehlt")}</b> : <>{s.categories[0] ?? s.format.toUpperCase()}{s.volume !== 100 ? ` · ${s.volume}%` : ""}{s.loop ? " · ↻" : ""}</>}</span>
                  {canManage && <span className="pad-edit btn ghost icon sm" role="button" tabIndex={0} aria-label={t("Bearbeiten")} onClick={(e) => { e.stopPropagation(); setEditing(s); }} onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); setEditing(s); } }}><Pencil size={13} /></span>}
                </button>
              );
            })}
          </div>
          </>
        )}
      </Loadable>

      </>)}

      <p className="tiny muted" style={{ marginTop: 18 }}>{t("Andere in Discord hören die Sounds nur, wenn die Soundboard-Ausgabe auf ein virtuelles Kabel geht.")} <Link to="/audio">{t("Audio einrichten")}</Link></p>

      {gallery && <GalleryDialog online={online} onClose={() => setGallery(false)} />}
      {importing && <ImportDialog offline={!online} onClose={() => setImporting(false)} />}
      {editing && <EditSound sound={editing} onClose={() => setEditing(null)} />}
      {colEdit && data && <CollectionEditor col={colEdit} sounds={data.sounds} onClose={() => setColEdit(null)} />}
    </>
  );
}

function ImportDialog({ onClose, offline }: { onClose: () => void; offline: boolean }) {
  const [tab, setTab] = useState<"file" | "url" | "config">("file");
  const [progress, setProgress] = useState<{ name: string; p: number }[]>([]);
  const [results, setResults] = useState<{ name: string; ok: boolean; msg: string }[]>([]);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const uploadAll = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    if (offline) { setResults((r) => [...r]); const res = await addPendingFiles(Array.from(files)); setResults((r) => [...r, ...res]); setBusy(false); return; }
    const res: typeof results = [];
    for (const f of Array.from(files)) {
      setProgress([{ name: f.name, p: 0 }]);
      try { const s = await uploadSound(f, (p) => setProgress([{ name: f.name, p }])); res.push({ name: f.name, ok: true, msg: t("Importiert als „{n}“", { n: s.name }) }); }
      catch (e) { res.push({ name: f.name, ok: false, msg: (e as Error).message }); }
      setResults([...res]);
    }
    setProgress([]);
    setBusy(false);
  };
  const importUrl = async () => {
    setBusy(true);
    if (offline) {
      try { await addPendingUrl(url); setResults((r) => [...r, { name: url, ok: true, msg: t("Gespeichert – der Link geht über die Cloud an den PC, der ihn von selbst lädt") }]); setUrl(""); }
      catch (e) { setResults((r) => [...r, { name: url, ok: false, msg: (e as Error).message }]); }
      setBusy(false);
      return;
    }
    try { const s = await client.call<Sound>("sounds.importUrl", { url }); setResults((r) => [...r, { name: url, ok: true, msg: t("Importiert als „{n}“", { n: s.name }) }]); setUrl(""); }
    catch (e) { setResults((r) => [...r, { name: url, ok: false, msg: (e as Error).message }]); }
    setBusy(false);
  };
  const exportCfg = async () => {
    const cfg = await client.call("sounds.exportConfig");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(cfg, null, 2)], { type: "application/json" }));
    a.download = "soundboard-konfiguration.json";
    a.click();
  };
  const importCfg = async (file?: File) => {
    if (!file) return;
    try { const r = await client.call<{ applied: number }>("sounds.importConfig", { config: JSON.parse(await file.text()) }); toast(t("{n} Sounds aktualisiert", { n: r.applied }), "success"); }
    catch (e) { toast((e as Error).message, "error"); }
  };

  return (
    <Modal title={offline ? t("Sounds hinzufügen") : t("Sounds importieren")} onClose={onClose} wide>
      {offline && <Banner kind="info" title={t("PC nicht verbunden")}>{t("Die Sounds werden auf diesem Gerät gespeichert und automatisch auf den PC übertragen, sobald er verbunden ist. Abspielen über den PC geht erst danach.")}</Banner>}
      <Segmented value={tab} onChange={setTab} options={[{ value: "file", label: t("Dateien") }, { value: "url", label: t("Link / MyInstants") }, ...(offline ? [] : [{ value: "config" as const, label: t("Konfiguration") }])]} />
      {tab === "file" && (
        <div className="stack">
          <label className="card flat" style={{ borderStyle: "dashed", textAlign: "center", cursor: "pointer", padding: 30 }}
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); uploadAll(e.dataTransfer.files); }}>
            <Upload size={28} style={{ color: "var(--primary)" }} />
            <div><b>{t("Dateien auswählen oder hierher ziehen")}</b></div>
            <div className="small muted">{t("Unterstützt: MP3, WAV, FLAC, M4A, WMA · nicht: OGG/Opus (fehlt Windows) · max. 20 MB pro Datei · Duplikate werden erkannt")}</div>
            <input ref={fileRef} type="file" accept="audio/*,.mp3,.wav,.flac,.m4a,.wma" multiple hidden onChange={(e) => uploadAll(e.target.files)} />
          </label>
          {progress.map((p) => <div key={p.name} className="stack-sm"><span className="small">{p.name}</span><div className="progress-bar"><i style={{ width: `${p.p * 100}%` }} /></div></div>)}
        </div>
      )}
      {tab === "url" && (
        <div className="stack">
          <Field label={t("Link")} hint={t("Direkter Audio-Link (.mp3/.wav) oder eine MyInstants-Seite (myinstants.com/…/instant/…).")}>
            <div className="row nowrap">
              <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.myinstants.com/de/instant/…" inputMode="url" />
              <Button variant="primary" busy={busy} disabled={!url} icon={<Link2 size={16} />} onClick={importUrl}>{t("Importieren")}</Button>
            </div>
          </Field>
          <Banner kind="info">{t("Bitte nur Sounds verwenden, die du nutzen darfst. Links, die keinen öffentlichen Audio-Link enthalten, werden abgelehnt – dann die Datei herunterladen und als Datei importieren.")}</Banner>
        </div>
      )}
      {tab === "config" && (
        <div className="stack">
          <p className="small muted">{t("Exportiert Namen, Kategorien, Favoriten, Lautstärken und Sammlungen (ohne Audiodateien). Beim Import werden vorhandene Sounds über ihre Prüfsumme zugeordnet. Komplett mit Audiodateien: Einstellungen → Backup.")}</p>
          <div className="row">
            <Button icon={<Download size={16} />} onClick={exportCfg}>{t("Konfiguration exportieren")}</Button>
            <label className="btn"><FileAudio size={16} />{t("Konfiguration importieren")}<input type="file" accept="application/json,.json" hidden onChange={(e) => importCfg(e.target.files?.[0])} /></label>
          </div>
        </div>
      )}
      {results.length > 0 && (
        <div className="list">
          {results.map((r, i) => <div key={i} className="list-item"><span className={`dot ${r.ok ? "ok" : "error"}`} /><div className="grow"><div className="title small ellipsis">{r.name}</div><div className="sub">{r.msg}</div></div></div>)}
        </div>
      )}
    </Modal>
  );
}

function EditSound({ sound, onClose }: { sound: Sound; onClose: () => void }) {
  const [s, setS] = useState({ ...sound, cats: sound.categories.join(", ") });
  const save = async () => {
    try { await client.call("sounds.update", { id: s.id, name: s.name, favorite: s.favorite, volume: s.volume, loop: !!s.loop, color: s.color ?? "", icon: s.icon ?? "", categories: s.cats.split(",").map((x) => x.trim()).filter(Boolean) }); onClose(); }
    catch (e) { toast((e as Error).message, "error"); }
  };
  const remove = async () => {
    if (!(await confirmDialog(t("Sound löschen?"), t("„{n}“ und die Audiodatei werden vom PC gelöscht.", { n: sound.name }), { danger: true, ok: t("Löschen") }))) return;
    try { await client.call("sounds.remove", { id: sound.id }); onClose(); }
    catch (e) { fail(e); }
  };
  return (
    <Modal title={t("Sound bearbeiten")} onClose={onClose} footer={<>
      <Button variant="danger" icon={<Trash2 size={16} />} onClick={remove} style={{ marginRight: "auto" }}>{t("Löschen")}</Button>
      <Button onClick={() => client.call("sounds.play", { id: sound.id }).catch((e) => toast(e.message, "error"))} icon={<Play size={15} />}>{t("Vorschau")}</Button>
      <Button variant="primary" onClick={save}>{t("Speichern")}</Button>
    </>}>
      <Field label={t("Name")}><input className="input" value={s.name} maxLength={60} onChange={(e) => setS({ ...s, name: e.target.value })} /></Field>
      <Field label={t("Kategorien")} hint={t("Kommagetrennt")}><input className="input" value={s.cats} onChange={(e) => setS({ ...s, cats: e.target.value })} /></Field>
      <Field label={t("Eigene Lautstärke: {v} %", { v: s.volume })}><input type="range" min={0} max={200} value={s.volume} onChange={(e) => setS({ ...s, volume: +e.target.value })} /></Field>
      <Field label={t("Farbe")}>
        <div className="row">{COLORS.map((c) => <button key={c} type="button" onClick={() => setS({ ...s, color: c })} aria-label={c} style={{ width: 34, height: 34, borderRadius: 10, background: c, border: s.color === c ? "3px solid var(--text)" : "1px solid var(--border)", cursor: "pointer" }} />)}</div>
      </Field>
      <Field label={t("Icon")}>
        <div className="row" style={{ gap: 6 }}>
          <button type="button" className={`chip ${!s.icon ? "on" : ""}`} onClick={() => setS({ ...s, icon: null })}>{t("Ohne")}</button>
          {ICONS.map((ic) => <button key={ic} type="button" className={`chip ${s.icon === ic ? "on" : ""}`} aria-label={ic} aria-pressed={s.icon === ic} onClick={() => setS({ ...s, icon: ic })} style={{ fontSize: 18 }}>{ic}</button>)}
        </div>
      </Field>
      <label className="checkbox"><input type="checkbox" checked={s.favorite} onChange={(e) => setS({ ...s, favorite: e.target.checked })} />{t("Favorit")}</label>
      <label className="checkbox"><input type="checkbox" checked={!!s.loop} onChange={(e) => setS({ ...s, loop: e.target.checked })} />{t("Wiederholen, bis gestoppt (↻)")}</label>
      <p className="tiny muted">{sound.format.toUpperCase()} · {bytes(sound.size)}{sound.sourceUrl ? ` · ${t("Quelle")}: ${sound.sourceUrl}` : ""}</p>
    </Modal>
  );
}

function CollectionEditor({ col, sounds, onClose }: { col: SoundCollection; sounds: Sound[]; onClose: () => void }) {
  const [c, setC] = useState(col);
  const toggle = (id: string) => setC({ ...c, soundIds: c.soundIds.includes(id) ? c.soundIds.filter((x) => x !== id) : [...c.soundIds, id] });
  const save = async () => {
    try { const saved = await client.call<SoundCollection>("sounds.saveCollection", c); await client.call("sounds.setActiveCollection", { id: saved.id }); onClose(); }
    catch (e) { toast((e as Error).message, "error"); }
  };
  const remove = async () => { try { await client.call("sounds.removeCollection", { id: c.id }); onClose(); } catch (e) { fail(e); } };
  return (
    <Modal title={c.id ? t("Sammlung bearbeiten") : t("Neue Sammlung")} onClose={onClose} footer={<>
      {c.id && <Button variant="danger" onClick={remove} style={{ marginRight: "auto" }}>{t("Löschen")}</Button>}
      <Button variant="primary" disabled={!c.name.trim()} onClick={save}>{t("Speichern")}</Button>
    </>}>
      <Field label={t("Name")}><input className="input" value={c.name} maxLength={40} onChange={(e) => setC({ ...c, name: e.target.value })} placeholder={t("z. B. Memes")} /></Field>
      {!c.id && <div className="chips" role="group" aria-label={t("Vorschläge")}>{PROFILE_NAMES.map((n) => <button key={n} type="button" className={`chip ${c.name === t(n) ? "on" : ""}`} onClick={() => setC({ ...c, name: t(n) })}>{t(n)}</button>)}</div>}
      <p className="tiny muted">{t("Eine Sammlung ist ein Soundboard-Profil: nur ihre Sounds werden gezeigt. Gaming-Profile können beim Spielstart automatisch die passende Sammlung wählen.")}</p>
      <div className="list" style={{ maxHeight: "45vh", overflow: "auto" }}>
        {sounds.map((s) => <label key={s.id} className="list-item checkbox"><input type="checkbox" checked={c.soundIds.includes(s.id)} onChange={() => toggle(s.id)} />{s.name}</label>)}
      </div>
    </Modal>
  );
}
