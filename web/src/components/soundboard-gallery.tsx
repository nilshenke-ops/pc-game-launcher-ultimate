// "Galerie" of the soundboard: ready-made boards (chess, Minecraft, talking with friends, popular) and community boards, plus publishing your own.
// Sounds stay at MyInstants – a board is only a list of links; adding one lets the PC load the sound from there (see lib/soundboard-gallery.ts).
import { useEffect, useState } from "react";
import { Flag, Plus, Play, Send, Trash2, Users } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { Banner, Button, Modal, Segmented } from "./ui";
import { addGallerySound, CATEGORIES, deleteBoard, GALLERY, listCommunity, parseSoundLines, preview, publishBoard, reportBoard, signedInToCloud, soundLines, type CommunityBoard, type GallerySound } from "../lib/soundboard-gallery";

function SoundRow({ s, online }: { s: GallerySound; online: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const add = async () => {
    setState("busy");
    try { await addGallerySound(s, online); setState("done"); }
    catch (e) { setState("idle"); toast((e as Error).message, "error"); }
  };
  return (
    <li className="row between" style={{ gap: 8 }}>
      <span className="ellipsis grow">{s.name}</span>
      <Button size="sm" variant="ghost" icon={<Play size={14} />} onClick={() => void preview(s.url)} aria-label={t("Probehören")} />
      <Button size="sm" icon={<Plus size={14} />} busy={state === "busy"} disabled={state === "done"} onClick={() => void add()}>{state === "done" ? t("Hinzugefügt") : t("Hinzufügen")}</Button>
    </li>
  );
}

function BoardCard({ title, desc, sounds, online, extra }: { title: string; desc: string; sounds: GallerySound[]; online: boolean; extra?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const all = async () => {
    setBusy(true); let ok = 0, bad = 0;
    for (const s of sounds) { try { await addGallerySound(s, online, title.replace(/^[^\p{L}\p{N}]+/u, "")); ok++; } catch { bad++; } }
    setBusy(false);
    toast(bad ? t("{n} Sounds hinzugefügt, {b} ließen sich nicht hinzufügen.", { n: ok, b: bad }) : t("{n} Sounds hinzugefügt.", { n: ok }), bad ? "warning" : "success");
  };
  return (
    <div className="card" style={{ padding: 12 }}>
      <div className="row between wrap" style={{ gap: 8 }}>
        <div><b>{title}</b><div className="tiny muted">{desc} · {t("{n} Sounds", { n: sounds.length })}</div></div>
        <div className="row" style={{ gap: 6 }}>
          {extra}
          <Button size="sm" variant="ghost" onClick={() => setOpen(!open)}>{open ? t("Zuklappen") : t("Ansehen")}</Button>
          <Button size="sm" variant="primary" icon={<Plus size={14} />} busy={busy} onClick={() => void all()}>{t("Alle hinzufügen")}</Button>
        </div>
      </div>
      {open && <ul className="list" style={{ marginTop: 8 }}>{sounds.map((s) => <SoundRow key={s.url} s={s} online={online} />)}</ul>}
    </div>
  );
}

function Community({ online, onUse }: { online: boolean; onUse: (b: { title: string; sounds: GallerySound[] }) => void }) {
  const [cat, setCat] = useState("");
  const [boards, setBoards] = useState<CommunityBoard[] | null>(null);
  const [err, setErr] = useState("");
  const load = () => { setBoards(null); listCommunity(cat || undefined).then(setBoards, (e: Error) => { setErr(e.message); setBoards([]); }); };
  useEffect(load, [cat]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!signedInToCloud()) return <Banner kind="info">{t("Die Community-Boards brauchen dein Cloud-Konto (Konto-Symbol oben → Anmelden). Das geht auch ohne PC.")}</Banner>;
  return (
    <div className="stack-sm">
      <div className="row wrap" style={{ gap: 6 }}>
        <Button size="sm" variant={cat ? "ghost" : "primary"} onClick={() => setCat("")}>{t("Alle")}</Button>
        {CATEGORIES.map((c) => <Button key={c.id} size="sm" variant={cat === c.id ? "primary" : "ghost"} onClick={() => setCat(c.id)}>{t(c.label)}</Button>)}
      </div>
      {err && <Banner kind="warn">{err}</Banner>}
      {boards === null ? <p className="muted">{t("Lade …")}</p> : boards.length === 0 && !err ? <p className="muted">{t("Hier ist noch nichts. Veröffentliche das erste Board!")}</p> : boards.map((b) => (
        <BoardCard key={b.id} title={b.title} desc={`${b.desc ? b.desc + " · " : ""}${t("von {u}", { u: b.by })}`} sounds={b.sounds} online={online}
          extra={<>
            <Button size="sm" variant="ghost" title={t("Als Vorlage für ein eigenes Board nehmen")} onClick={() => onUse({ title: b.title, sounds: b.sounds })}>{t("Als Vorlage")}</Button>
            {b.mine
              ? <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} aria-label={t("Board löschen")} onClick={() => void deleteBoard(b.id).then(load, (e: Error) => toast(e.message, "error"))} />
              : <Button size="sm" variant="ghost" icon={<Flag size={14} />} aria-label={t("Melden")} onClick={() => void reportBoard(b.id).then(() => toast(t("Danke – gemeldet."), "success"), (e: Error) => toast(e.message, "error"))} />}
          </>} />
      ))}
    </div>
  );
}

function Publish({ seed }: { seed: { title: string; sounds: GallerySound[] } | null }) {
  const [title, setTitle] = useState(seed ? `${seed.title} (mein Mix)`.slice(0, 40) : "");
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState("sonstiges");
  const [lines, setLines] = useState(seed ? soundLines(seed.sounds) : "");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (seed) { setTitle(`${seed.title} (mein Mix)`.slice(0, 40)); setLines(soundLines(seed.sounds)); } }, [seed]);
  const sounds = parseSoundLines(lines);
  if (!signedInToCloud()) return <Banner kind="info">{t("Zum Veröffentlichen brauchst du dein Cloud-Konto (Konto-Symbol oben → Anmelden). Das geht auch ohne PC.")}</Banner>;
  const send = async () => {
    setBusy(true);
    try { await publishBoard({ title, desc, category, sounds }); toast(t("Board veröffentlicht – es steht jetzt bei „Community“."), "success"); setLines(""); setTitle(""); setDesc(""); }
    catch (e) { toast((e as Error).message, "error"); }
    finally { setBusy(false); }
  };
  return (
    <div className="stack-sm">
      <p className="small muted" style={{ margin: 0 }}>{t("Stell dein eigenes Soundboard online. Es wird nur eine Liste von Links gespeichert – die Sounds bleiben bei MyInstants. Füge pro Zeile einen Sound ein: „Name | Link“ (Link zur MP3 oder zur Sound-Seite auf myinstants.com).")}</p>
      <input className="input" value={title} maxLength={40} placeholder={t("Name des Boards")} onChange={(e) => setTitle(e.target.value)} aria-label={t("Name des Boards")} />
      <input className="input" value={desc} maxLength={120} placeholder={t("Kurze Beschreibung (ohne Links)")} onChange={(e) => setDesc(e.target.value)} aria-label={t("Beschreibung")} />
      <select className="input" value={category} onChange={(e) => setCategory(e.target.value)} aria-label={t("Kategorie")}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{t(c.label)}</option>)}</select>
      <textarea className="input mono" rows={6} value={lines} placeholder={"Vine Boom | https://www.myinstants.com/media/sounds/vine-boom.mp3"} onChange={(e) => setLines(e.target.value)} aria-label={t("Sounds")} />
      <p className="tiny muted" style={{ margin: 0 }}>{t("{n} gültige Sounds erkannt (höchstens 40).", { n: sounds.length })}</p>
      <Banner kind="info">{t("Bitte nur Sounds teilen, die du nutzen darfst. Unpassende Boards können gemeldet werden und verschwinden nach mehreren Meldungen. Du kannst bis zu 5 Boards haben.")}</Banner>
      <Button variant="primary" icon={<Send size={15} />} busy={busy} disabled={title.trim().length < 3 || !sounds.length} onClick={() => void send()}>{t("Veröffentlichen")}</Button>
    </div>
  );
}

export function GalleryDialog({ online, onClose }: { online: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<"presets" | "community" | "publish">("presets");
  const [seed, setSeed] = useState<{ title: string; sounds: GallerySound[] } | null>(null);
  return (
    <Modal title={t("Soundboard-Galerie")} onClose={onClose} wide>
      <div className="stack">
        <Segmented value={tab} onChange={setTab} label={t("Galerie")} options={[{ value: "presets", label: t("Vorgefertigt") }, { value: "community", label: t("Community") }, { value: "publish", label: t("Eigenes online stellen") }]} />
        {!online && <p className="tiny muted" style={{ margin: 0 }}>{t("Der PC ist gerade nicht verbunden: hinzugefügte Sounds werden auf diesem Gerät gemerkt und über die Cloud an den PC geschickt, der sie von selbst lädt.")}</p>}
        {tab === "presets" && <div className="stack-sm">{GALLERY.map((b) => <BoardCard key={b.id} title={`${b.emoji} ${t(b.title)}`} desc={t(b.desc)} sounds={b.sounds} online={online} extra={<Button size="sm" variant="ghost" icon={<Users size={14} />} title={t("Als Vorlage für ein eigenes Board nehmen")} onClick={() => { setSeed({ title: b.title, sounds: b.sounds }); setTab("publish"); }}>{t("Als Vorlage")}</Button>} />)}
          <p className="tiny muted" style={{ margin: 0 }}>{t("Die Sounds kommen von MyInstants (myinstants.com) und werden nicht von uns gespeichert. Bitte nur nutzen, was du darfst.")}</p></div>}
        {tab === "community" && <Community online={online} onUse={(b) => { setSeed(b); setTab("publish"); }} />}
        {tab === "publish" && <Publish seed={seed} />}
      </div>
    </Modal>
  );
}
