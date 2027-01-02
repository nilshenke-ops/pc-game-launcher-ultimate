// Groups of friends: chat with pictures, clips, "Wer hat Zeit?" and an own voice channel (lib/groups.ts).
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CalendarClock, Film, Headphones, ImagePlus, LogOut, Pencil, Plus, Send, Share2, UserPlus, Users } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { t } from "../lib/i18n";
import { toast, useConn } from "../lib/hooks";
import { bytes } from "../lib/format";
import { groupLink, newGroup, parseGroup, tally, voiceOf, type Entry, type Vote } from "../lib/group-core";
import { askGroup, clipToGroup, groupFile, groupPicture, hasFile, joinGroup, leaveGroup, lookAt, memberName, pictureToGroup, renameGroup, startGroups, useGroups, voteGroup, writeGroup, type GroupView } from "../lib/groups";
import { friends, inviteToGroup, myCode, myName, startFriendsLive } from "../lib/friends-live";
import { setPlayerName } from "../lib/play-online";
import { callSupported, useCall } from "../lib/friend-call";
import { useVoice } from "../lib/voice-room";
import { saveToDevice } from "../lib/transfer";
import { enterVoice } from "../components/voice-channel";
import { ClipButton } from "../components/clip-button";
import { AskForm, VoteButtons } from "../components/ask-cards";
import { Button, Card, confirmDialog, Empty, Meter, PageHead } from "../components/ui";

export default function GroupsPage() {
  const all = useGroups(), [params, setParams] = useSearchParams(), [name, setName] = useState(""), [code, setCode] = useState(""), [me, setMe] = useState(myName() === "Gast" ? "" : myName());
  useEffect(() => { startGroups(); startFriendsLive(); }, []);
  const join = params.get("join"), asked = join ? parseGroup(`join=${join}&n=${encodeURIComponent(params.get("n") ?? "")}`) : null, cur = all.find((v) => v.g.room === params.get("g"));
  const open = (room: string) => setParams({ g: room });
  const enter = (g: { room: string; key: string; name: string }) => { const err = joinGroup(g); if (err) toast(t(err), "error"); else open(g.room); };
  if (cur) return <GroupChat key={cur.g.room} v={cur} onBack={() => setParams({})} />;
  const make = () => { if (!name.trim()) return; const g = newGroup(name); setName(""); enter(g); };
  const use = () => { const g = parseGroup(code, t("Gruppe")); if (!g) { toast(t("Das ist kein Gruppen-Link."), "error"); return; } setCode(""); enter({ ...g, name: g.name || t("Gruppe") }); };
  return (
    <div className="stack">
      <PageHead title={t("Gruppen")} text={t("Chat, Bilder, Clips und ein eigener Sprachkanal für euch. Alles ist verschlüsselt und liegt nur auf euren Geräten.")} />
      {asked && <Card title={t("Einladung: {n}", { n: asked.name || t("Gruppe") })} icon={<Users size={18} />}><Button variant="primary" onClick={() => enter({ ...asked, name: asked.name || t("Gruppe") })}>{t("Gruppe beitreten")}</Button></Card>}
      {all.length > 0 && <ul className="gr-list">{all.map((v) => { const last = v.entries.filter((e) => e.k !== "v").at(-1); return <li key={v.g.room}><button type="button" onClick={() => open(v.g.room)}><span className="fl-avatar" aria-hidden>{v.g.name.slice(0, 1).toUpperCase()}</span><span className="grow"><b>{v.g.name}</b><small className="muted">{last ? `${last.c === myCode() ? t("Du") : memberName(last)}: ${short(last)}` : t("Noch keine Nachrichten")}</small></span>{v.online.length > 0 && <small className="gr-on">{t("{n} da", { n: v.online.length })}</small>}{v.unread > 0 && <span className="fl-badge">{v.unread}</span>}</button></li>; })}</ul>}
      {!all.length && !asked && <Empty icon={<Users size={26} />} title={t("Noch keine Gruppe")} text={t("Gib ihr einen Namen und lade deine Freunde ein.")} />}
      <Card title={t("Neue Gruppe")} icon={<Plus size={18} />}>
        {myName() === "Gast" && <label className="fl-name"><span>{t("Dein Name")}</span><input className="input" value={me} maxLength={24} placeholder={t("z. B. Nils")} onChange={(e) => setMe(e.target.value)} onBlur={() => { setPlayerName(me); startFriendsLive(); }} /></label>}
        <div className="fl-add"><input className="input" value={name} maxLength={30} placeholder={t("Name, z. B. Die Jungs")} aria-label={t("Name der Gruppe")} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && make()} /><Button variant="primary" disabled={!name.trim()} onClick={make}>{t("Erstellen")}</Button></div>
        <div className="fl-add"><input className="input" value={code} placeholder={t("Oder Gruppen-Link einfügen")} aria-label={t("Gruppen-Link einfügen")} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && use()} /><Button disabled={!code.trim()} onClick={use}>{t("Beitreten")}</Button></div>
      </Card>
    </div>
  );
}
const short = (e: Entry) => (e.k === "p" ? t("Wer hat Zeit? {x}", { x: e.x ?? "" }) : e.k === "c" ? t("Clip") : e.pic && !e.x ? t("Bild") : (e.x ?? "")).slice(0, 60);

function GroupChat({ v, onBack }: { v: GroupView; onBack: () => void }) {
  const [text, setText] = useState(""), [side, setSide] = useState<"" | "invite" | "ask">(""), [busy, setBusy] = useState(false), box = useRef<HTMLDivElement>(null), pick = useRef<HTMLInputElement>(null);
  const voice = useVoice(), call = useCall(), conn = useConn(), room = v.g.room, chan = voiceOf(v.g), inside = voice.phase !== "off" && voice.channel?.room === chan.room, shown = v.entries.filter((e) => e.k !== "v");
  useEffect(() => { lookAt(room); return () => lookAt(""); }, [room]);
  // The newest message stays in sight, also when a picture or clip above it gets its size – unless somebody scrolled up to read.
  const low = useRef(true), down = () => { const b = box.current; if (b && low.current) b.scrollTop = b.scrollHeight; };
  useEffect(() => { down(); const b = box.current; if (!b) return; const o = new ResizeObserver(down); for (const c of b.children) o.observe(c); return () => o.disconnect(); }, [shown.length]);
  const send = () => { if (!text.trim()) return; low.current = true; void writeGroup(room, text); setText(""); };
  const picture = async (f?: File | null) => { if (!f) return; setBusy(true); try { if (!(await pictureToGroup(room, f, text))) throw new Error(); setText(""); } catch { toast(t("Das Bild ließ sich nicht senden."), "error"); } finally { setBusy(false); } };
  const share = async () => { const url = groupLink(v.g); try { if (navigator.share && window.matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: t("Komm in unsere Gruppe"), url }); return; } } catch { return; } try { await navigator.clipboard.writeText(url); toast(t("Link kopiert"), "success"); } catch { toast(url, "info"); } };
  const talk = async () => { if (call.phase !== "idle") { toast(t("Leg zuerst auf, dann kannst du in den Kanal."), "warning"); return; } await enterVoice(chan); };
  return (
    <section className="gr" aria-label={v.g.name}>
      <header className="gr-head">
        <Button variant="ghost" icon={<ArrowLeft size={18} />} aria-label={t("Zurück zu den Gruppen")} onClick={onBack} />
        <div className="grow"><h1>{v.g.name}</h1><small className="muted">{v.online.length ? t("Da: {n}", { n: v.online.map((c) => { const m = v.members.find((x) => x.c === c); return m ? memberName(m) : ""; }).filter(Boolean).join(", ") }) : v.open ? t("Gerade ist sonst niemand da") : t("Verbinde …")}</small></div>
        {callSupported() && <Button variant={inside ? undefined : "primary"} disabled={inside} icon={<Headphones size={16} />} onClick={() => void talk()}>{inside ? t("Du bist drin") : t("Sprachkanal")}</Button>}
        <Button variant="ghost" icon={<UserPlus size={18} />} aria-label={t("Einladen")} aria-expanded={side === "invite"} onClick={() => setSide(side === "invite" ? "" : "invite")} />
        <Button variant="ghost" icon={<Pencil size={17} />} aria-label={t("Umbenennen")} onClick={() => { const n = window.prompt(t("Wie soll die Gruppe bei dir heißen?"), v.g.name); if (n) renameGroup(room, n); }} />
        <Button variant="ghost" icon={<LogOut size={17} />} aria-label={t("Gruppe verlassen")} onClick={async () => { if (await confirmDialog(t("Gruppe verlassen?"), t("Der Verlauf wird auf diesem Gerät gelöscht. Mit dem Link kommst du wieder hinein."), { danger: true, ok: t("Verlassen") })) { leaveGroup(room); onBack(); } }} />
      </header>
      {side === "invite" && <div className="gr-side"><Button variant="primary" icon={<Share2 size={16} />} onClick={() => void share()}>{t("Link teilen")}</Button>{friends().filter((f) => !v.members.some((m) => m.c === f.code)).map((f) => <button key={f.code} type="button" className="chip" onClick={() => { const ok = inviteToGroup(f.code, v.g), n = f.nick || f.name; toast(ok ? t("{n} ist eingeladen.", { n }) : t("{n} ist gerade nicht online. Schick den Link.", { n }), ok ? "success" : "warning"); }}>{f.nick || f.name}</button>)}<p className="muted tiny">{t("Wer den Link hat, kann beitreten und den Verlauf lesen.")}</p></div>}
      <div className="gr-msgs" ref={box} role="log" aria-live="polite" onScroll={(e) => { const b = e.currentTarget; low.current = b.scrollHeight - b.scrollTop - b.clientHeight < 80; }}>
        {!shown.length && <p className="muted">{t("Schreib die erste Nachricht oder lade jemanden ein.")}</p>}
        {shown.map((e, i) => <Line key={e.id} e={e} v={v} head={shown[i - 1]?.c !== e.c || e.at - shown[i - 1].at > 600_000} />)}
      </div>
      {side === "ask" && <AskForm onSend={(x) => { void askGroup(room, x); setSide(""); }} />}
      <div className="gr-tools">
        <input ref={pick} type="file" accept="image/*" hidden onChange={(e) => { void picture(e.target.files?.[0]); e.target.value = ""; }} />
        <Button size="sm" variant="ghost" busy={busy} icon={<ImagePlus size={17} />} onClick={() => pick.current?.click()}>{t("Bild")}</Button>
        <ClipButton small disabled={conn.auth !== "ok"} onClip={async (b, n) => { const err = await clipToGroup(room, b, n); if (err) toast(t(err), "error"); }} />
        <Button size="sm" variant="ghost" icon={<CalendarClock size={17} />} aria-expanded={side === "ask"} onClick={() => setSide(side === "ask" ? "" : "ask")}>{t("Wer hat Zeit?")}</Button>
      </div>
      <div className="fl-add"><input className="input" value={text} maxLength={500} placeholder={t("Nachricht schreiben …")} aria-label={t("Nachricht an die Gruppe")} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} onPaste={(e) => { const f = [...e.clipboardData.files].find((x) => x.type.startsWith("image/")); if (f) { e.preventDefault(); void picture(f); } }} /><Button variant="primary" icon={<Send size={16} />} disabled={!text.trim()} onClick={send}>{t("Senden")}</Button></div>
    </section>
  );
}
function Line({ e, v, head }: { e: Entry; v: GroupView; head: boolean }) {
  const mine = e.c === myCode();
  return (
    <div className={`gr-line ${mine ? "mine" : ""}`}>
      {head && <small className="gr-who">{mine ? t("Du") : memberName(e)} · {new Date(e.at).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}</small>}
      {e.pic && <Picture room={v.g.room} pic={e.pic} here={v.online.length} />}
      {e.k === "c" && e.file && <Clip room={v.g.room} f={e.file} />}
      {e.k === "p" && <Poll e={e} v={v} />}
      {e.x && e.k === "m" && <span className="gr-text"><Linked x={e.x} /></span>}
    </div>
  );
}
function Linked({ x }: { x: string }) { return <>{x.split(/(https?:\/\/[^\s]+)/).map((p, i) => (i % 2 ? <a key={i} href={p} target="_blank" rel="noopener noreferrer">{p}</a> : p))}</>; }
function Poll({ e, v }: { e: Entry; v: GroupView }) {
  const r = tally(v.entries, e.id), my = [...v.entries].reverse().find((x) => x.k === "v" && x.ask === e.id && x.c === myCode())?.v;
  const row = (k: Vote, l: string) => r[k].length > 0 && <small key={k}><b>{l}:</b> {r[k].join(", ")}</small>;
  return <div className="gr-poll"><b><CalendarClock size={16} aria-hidden /> {t("Wer hat Zeit?")}</b><span>{e.x}</span><VoteButtons my={my} onVote={(x) => void voteGroup(v.g.room, e.id, x)} />{row("yes", t("Dabei"))}{row("later", t("Später"))}{row("no", t("Nein"))}</div>;
}
function Picture({ room, pic, here }: { room: string; pic: NonNullable<Entry["pic"]>; here: number }) {
  const [url, setUrl] = useState<string | null>(null), [no, setNo] = useState(false), [big, setBig] = useState(false);
  useEffect(() => { let on = true, u = ""; void groupPicture(room, pic.id).then((b) => { if (!on) return; if (b) { u = URL.createObjectURL(b); setUrl(u); setNo(false); } else setNo(true); }); return () => { on = false; if (u) URL.revokeObjectURL(u); }; }, [room, pic.id, here]);
  if (!url) return <span className="gr-pic empty" style={{ aspectRatio: `${pic.w}/${pic.h}` }}>{no ? t("Das Bild kommt, sobald jemand da ist, der es hat.") : t("Bild wird geladen …")}</span>;
  return <button type="button" className={`gr-pic ${big ? "big" : ""}`} aria-label={big ? t("Verkleinern") : t("Groß anzeigen")} onClick={() => setBig(!big)}><img src={url} alt={t("Bild aus der Gruppe")} style={{ aspectRatio: `${pic.w}/${pic.h}` }} /></button>;
}
function Clip({ room, f }: { room: string; f: NonNullable<Entry["file"]> }) {
  const [url, setUrl] = useState(""), [blob, setBlob] = useState<Blob | null>(null), [p, setP] = useState<number | null>(null);
  useEffect(() => { let on = true; void hasFile(f.id).then((b) => { if (on && b) setBlob(b); }); return () => { on = false; }; }, [f.id]);
  useEffect(() => { if (!blob) return; const u = URL.createObjectURL(blob); setUrl(u); return () => URL.revokeObjectURL(u); }, [blob]);
  const load = async () => { setP(0); try { setBlob(await groupFile(room, f, setP)); } catch (e) { toast(t((e as Error).message || "Das hat nicht geklappt."), "error"); } finally { setP(null); } };
  return <div className="gr-clip">{url ? (f.type.startsWith("image/") ? <img src={url} alt={f.name} /> : <video src={url} controls playsInline preload="metadata" />) : <Button icon={<Film size={16} />} busy={p != null} onClick={() => void load()}>{t("Clip laden ({s})", { s: bytes(f.size) })}</Button>}{p != null && <Meter value={p * 100} />}<small className="muted">{f.name}{blob && <> · <button type="button" className="linkish" onClick={() => void saveToDevice(f.name, blob)}>{t("Speichern")}</button></>}</small></div>;
}
