// "Clip": one tap saves the last seconds of the game at the PC and brings them here – to send into a group, to share or to keep.
import { useState } from "react";
import { Download, Film, Send, Share2 } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { bytes, dateTime } from "../lib/format";
import { client } from "../lib/rpc";
import { readCapture, type Capture, type CaptureList } from "../lib/captures";
import { saveToDevice } from "../lib/transfer";
import { Button, Meter, Modal } from "./ui";

const nap = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
/** The clip that was not there before. Asks the PC to look again until it shows up. */
export async function freshClip(before: Set<string>, tries = 16, pause = 1500): Promise<Capture | null> {
  for (let i = 0; i < tries; i++) { if (i % 3 === 0) await client.call("captures.scan").catch(() => undefined); await nap(pause); const l = await client.call<CaptureList>("captures.list").catch(() => null); const c = l?.items.filter((x) => x.kind === "video" && !before.has(x.id)).sort((a, b) => (a.taken < b.taken ? 1 : -1))[0]; if (c) return c; } return null;
}
export function ClipButton({ small, disabled, onClip }: { small?: boolean; disabled?: boolean; onClip?: (b: Blob, name: string) => Promise<void> }) {
  const [open, setOpen] = useState(false), [list, setList] = useState<Capture[] | null>(null), [what, setWhat] = useState(""), [c, setC] = useState<Capture | null>(null), [p, setP] = useState<number | null>(null), [blob, setBlob] = useState<Blob | null>(null);
  const look = async () => { const l = await client.call<CaptureList>("captures.list"); const v = l.items.filter((x) => x.kind === "video").sort((a, b) => (a.taken < b.taken ? 1 : -1)); setList(v.slice(0, 8)); return new Set(v.map((x) => x.id)); };
  const start = async () => { setOpen(true); setC(null); setBlob(null); setWhat(""); try { await look(); } catch (e) { setWhat((e as Error).message); } };
  const save = async () => {
    try { const before = await look(); setWhat(t("Der PC speichert die letzten Sekunden …")); await client.call("capture.replaySave"); const n = await freshClip(before); if (!n) { setWhat(t("Der PC hat den Clip gespeichert, er ist aber noch nicht in „Aufnahmen“ zu sehen. Prüfe dort den Ordner.")); return; } setWhat(""); await look(); setC(n); }
    catch (e) { setWhat((e as Error).message); }
  };
  const fetchIt = async () => { if (blob) return blob; if (!c) return null; if (c.size > 300 * 1024 * 1024) { toast(t("Der Clip ist zu groß (höchstens 300 MB)."), "error"); return null; } setP(0); try { const b = await readCapture(c, setP); setBlob(b); return b; } catch (e) { toast((e as Error).message, "error"); return null; } finally { setP(null); } };
  const act = (fn: (b: Blob) => Promise<unknown>) => async () => { const b = await fetchIt(); if (b) { try { await fn(b); } catch (e) { if ((e as Error).name !== "AbortError") toast(t("Das hat nicht geklappt."), "error"); return; } setOpen(false); } };
  return (<>
    <Button size={small ? "sm" : undefined} variant={small ? "ghost" : "primary"} disabled={disabled} title={disabled ? t("Dafür muss der PC verbunden sein.") : undefined} icon={<Film size={17} />} onClick={() => void start()}>{t("Clip")}</Button>
    {open && <Modal title={t("Clip vom PC")} onClose={() => setOpen(false)}>
      <div className="stack">
        {!c && <><Button variant="primary" icon={<Film size={17} />} onClick={() => void save()}>{t("Die letzten Sekunden speichern")}</Button>
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}><Button size="sm" onClick={() => client.call<{ message: string }>("capture.replayToggle").then((r) => setWhat(r.message), (e: Error) => setWhat(e.message))}>{t("Mitschnitt an oder aus")}</Button></div>
          <p className="muted tiny">{t("Dafür muss am PC der Mitschnitt laufen (OBS, NVIDIA, Xbox Game Bar …). Wie viele Sekunden es sind, stellst du dort ein.")}</p></>}
        {what && <p role="status">{what}</p>}
        {!c && list && list.length > 0 && <><b>{t("Oder einen vorhandenen Clip nehmen")}</b><ul className="clip-list">{list.map((x) => <li key={x.id}><button type="button" onClick={() => { setC(x); setWhat(""); }}><Film size={16} aria-hidden /><span className="grow">{x.game ?? x.name}</span><small className="muted">{dateTime(x.taken)} · {bytes(x.size)}</small></button></li>)}</ul></>}
        {c && <><b>{c.game ?? c.name}</b><small className="muted">{dateTime(c.taken)} · {bytes(c.size)}</small>{blob && <ClipView b={blob} />}{/\.mkv$/i.test(c.name) && <small className="muted">{t("Dieser Clip ist eine mkv-Datei, die nicht jedes Handy abspielt. Stell in OBS unter Ausgabe „mp4“ ein.")}</small>}{p != null && <Meter value={p * 100} />}
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>{onClip && <Button variant="primary" busy={p != null} icon={<Send size={16} />} onClick={act((b) => onClip(b, c.name))}>{t("In die Gruppe")}</Button>}{!blob && <Button busy={p != null} onClick={() => void fetchIt()}>{t("Ansehen")}</Button>}{typeof navigator.canShare === "function" && <Button busy={p != null} icon={<Share2 size={16} />} onClick={act((b) => navigator.share({ files: [new File([b], c.name, { type: b.type })] }))}>{t("Teilen")}</Button>}<Button busy={p != null} icon={<Download size={16} />} onClick={act((b) => saveToDevice(c.name, b))}>{t("Speichern")}</Button></div></>}
      </div>
    </Modal>}
  </>);
}
function ClipView({ b }: { b: Blob }) { const [u] = useState(() => URL.createObjectURL(b)); return <video src={u} controls playsInline style={{ width: "100%", borderRadius: 12 }} />; }
