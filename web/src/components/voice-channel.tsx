// The voice channel: the card that stays on the screen while you are in one, and the place in the friends list to open, share and join channels.
import { useEffect, useState } from "react";
import { Copy, Headphones, LogIn, Mic, MicOff, PhoneOff, RefreshCw, Share2, Trash2, Volume2, VolumeX } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { callSupported, useCall } from "../lib/friend-call";
import { friends, inviteToVoice, myName, useFriendsLive } from "../lib/friends-live";
import { channelLink, forgetChannel, joinVoice, leaveVoice, myChannel, parseChannel, renewChannel, savedChannels, useVoice, voiceDeaf, voiceFlip, voiceMute, voiceReact, voiceShare, voiceSound, voiceStopSounds, type Channel } from "../lib/voice-room";
import { VoiceExtras } from "./voice-extras";
import { myPics, picsOf, Stage, Tools } from "./call-stage";
import { Button, confirmDialog } from "./ui";

export async function enterVoice(c: Channel) { const err = await joinVoice(c, myName()); if (err) toast(t(err), "error"); }

export function VoiceCard() {
  const v = useVoice();
  useEffect(() => { if (v.error) toast(t(v.error), "error"); }, [v.error]);
  if (v.phase === "off" || !v.channel) return null;
  const pics = [...v.people.flatMap((p) => picsOf(String(p.seat), p.name, p.media.theirs)), ...myPics(v.mine)];
  return (
    <div className={`fl-invite fl-call live ${pics.length || v.watch?.id ? "pics" : ""}`} role="group" aria-label={t("Sprachkanal")}>
      <Stage all={pics} deaf={v.deaf} vol={100} />
      {v.react && <span key={v.react.id} className={`fl-react ${v.react.who ? "" : "mine"}`} role="status">{v.react.e}{v.react.who && <small>{v.react.who}</small>}</span>}
      <Headphones size={20} aria-hidden />
      <div className="grow"><b>{v.channel.group ? v.channel.name : t("Kanal von {n}", { n: v.channel.name })}</b><small className="muted">{v.phase === "joining" ? t("Verbinde …") : v.people.length ? t("{n} im Kanal", { n: v.people.length + 1 }) : t("Noch niemand da. Hol Freunde dazu oder teile den Link.")}</small></div>
      {v.people.length > 0 && <ul className="vc-people">{[{ seat: -1, name: t("Du"), up: true, talks: v.talks, muted: v.muted }, ...v.people].map((p) => <li key={p.seat} className={`${p.talks ? "talks" : ""} ${p.up ? "" : "wait"}`}><span className="fl-avatar" aria-hidden>{p.name.slice(0, 1).toUpperCase()}</span>{p.name}{p.muted && <MicOff size={13} aria-label={t("stumm")} />}{!p.up && <small>{t("verbindet …")}</small>}</li>)}</ul>}
      <div className="fl-call-btns">
        <button type="button" className={`fl-cb ${v.muted ? "off" : ""} ${v.talks ? "talks" : ""}`} aria-pressed={v.muted} aria-label={t("Stummschalten")} onClick={voiceMute}>{v.muted ? <MicOff size={19} /> : <Mic size={19} />}<small>{v.muted ? t("Du bist stumm") : t("Mikrofon an")}</small></button>
        <button type="button" className={`fl-cb ${v.deaf ? "off" : ""}`} aria-pressed={v.deaf} aria-label={t("Ton aus")} onClick={voiceDeaf}>{v.deaf ? <VolumeX size={19} /> : <Volume2 size={19} />}<small>{v.deaf ? t("Ton aus") : t("Ton an")}</small></button>
        <button type="button" className="fl-cb end" aria-label={t("Kanal verlassen")} onClick={leaveVoice}><PhoneOff size={19} /><small>{t("Verlassen")}</small></button>
      </div>
      {v.phase === "in" && <Tools mine={v.mine} share={voiceShare} flip={() => void voiceFlip()} play={voiceSound} stop={voiceStopSounds} react={voiceReact} />}
      {v.phase === "in" && <VoiceExtras />}
    </div>
  );
}

/** In the friends list: the own channel, channels of friends, and a field for a link. */
export function VoicePanel() {
  const v = useVoice(), call = useCall(), live = useFriendsLive(), [params, setParams] = useSearchParams(), [text, setText] = useState(""), [, again] = useState(0);
  const [mine, setMine] = useState(() => myChannel(myName())), here = v.phase !== "off" ? v.channel?.room : "", asked = params.get("voice");
  const linked = asked ? parseChannel(`voice=${asked}&n=${encodeURIComponent(params.get("n") ?? "")}`, params.get("n") ?? "") : null;
  if (!callSupported()) return null;
  const share = async () => { const url = channelLink(mine); try { if (navigator.share && window.matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: t("Komm in meinen Sprachkanal"), url }); return; } } catch { /* cancelled */ } try { await navigator.clipboard.writeText(url); toast(t("Link kopiert"), "success"); } catch { toast(url, "info"); } };
  const go = async (c: Channel) => { if (call.phase !== "idle") { toast(t("Leg zuerst auf, dann kannst du in den Kanal."), "warning"); return; } await enterVoice(c); again((n) => n + 1); };
  const join = () => { const c = parseChannel(text); if (!c) { toast(t("Das ist kein Kanal-Link."), "error"); return; } setText(""); void go({ ...c, name: c.name || t("Freund") }); };
  const on = friends().filter((f) => live.status[f.code]?.online);
  return (
    <section className="vc" aria-label={t("Sprachkanäle")}>
      <h3><Headphones size={17} aria-hidden /> {t("Sprachkanäle")}</h3>
      {linked && linked.room !== here && <div className="vc-row ask"><b>{t("Kanal von {n}", { n: linked.name || t("Freund") })}</b><Button size="sm" variant="primary" icon={<LogIn size={15} />} onClick={() => { void go({ ...linked, name: linked.name || t("Freund") }); setParams({ tab: "live" }, { replace: true }); }}>{t("Beitreten")}</Button></div>}
      <div className="vc-row"><b>{t("Dein Kanal")}</b>
        {here === mine.room ? <span className="badge ok">{t("Du bist drin")}</span> : <Button size="sm" variant="primary" icon={<LogIn size={15} />} onClick={() => void go(mine)}>{t("Beitreten")}</Button>}
        <Button size="sm" icon={<Share2 size={15} />} onClick={() => void share()}>{t("Link teilen")}</Button>
        <Button size="sm" variant="ghost" icon={<RefreshCw size={15} />} aria-label={t("Neuer Link")} title={t("Neuer Link – der alte gilt dann nicht mehr")} onClick={async () => { if (await confirmDialog(t("Neuen Link machen?"), t("Der bisherige Link zu deinem Kanal funktioniert dann nicht mehr."), { ok: t("Neuer Link") })) setMine(renewChannel(myName())); }} /></div>
      {here && on.length > 0 && <div className="vc-row"><span className="muted">{t("Dazuholen")}:</span>{on.map((f) => <button key={f.code} type="button" className="chip" onClick={() => { const ok = v.channel && inviteToVoice(f.code, v.channel); toast(ok ? t("{n} ist eingeladen.", { n: f.nick || f.name }) : t("{n} ist gerade nicht online.").replace("{n}", f.nick || f.name), ok ? "success" : "warning"); }}>{f.nick || f.name}</button>)}</div>}
      {savedChannels().map((c) => <div key={c.room} className="vc-row"><b>{t("Kanal von {n}", { n: c.name })}</b>{here === c.room ? <span className="badge ok">{t("Du bist drin")}</span> : <Button size="sm" icon={<LogIn size={15} />} onClick={() => void go(c)}>{t("Beitreten")}</Button>}<Button size="sm" variant="ghost" icon={<Trash2 size={15} />} aria-label={t("Kanal entfernen")} onClick={() => { forgetChannel(c.room); again((n) => n + 1); }} /></div>)}
      <div className="fl-add"><input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Kanal-Link einfügen")} aria-label={t("Kanal-Link einfügen")} onKeyDown={(e) => e.key === "Enter" && text.trim() && join()} /><Button size="sm" icon={<Copy size={15} />} disabled={!text.trim()} onClick={join}>{t("Öffnen")}</Button></div>
      <p className="muted tiny">{t("Bis zu 8 Leute sprechen direkt miteinander, mit Bildschirm, Kamera und Soundboard. Wer den Link hat, kann beitreten.")}</p>
    </section>
  );
}
