// The pictures of a friend call (screen, camera), the soundboard and the reactions – like on Discord, straight between the two devices.
import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Maximize2, Minimize2, MonitorUp, MonitorX, Music2, Smile, SwitchCamera, Square } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { canShareScreen } from "../lib/call-media";
import { callSounds } from "../lib/call-sounds";
import { useSoundCache } from "../lib/sound-cache";
import { flipCamera, playInCall, REACTIONS, sendReaction, setFriendVolume, stopCallSounds, toggleShare, type CallSnap } from "../lib/friend-call";

/** One picture. Its sound (the friend's screen) plays along; the own pictures stay silent. */
function Pic({ stream, mine, main, deaf, vol, label, flip, onClick }: { stream: MediaStream; mine?: boolean; main?: boolean; deaf?: boolean; vol?: number; label: string; flip?: boolean; onClick?: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const v = ref.current; if (!v) return; if (v.srcObject !== stream) v.srcObject = stream; void v.play().catch(() => { v.muted = true; void v.play().catch(() => undefined); }); }, [stream]);
  useEffect(() => { const v = ref.current; if (v) { v.muted = !!mine || !!deaf; v.volume = (vol ?? 100) / 100; } }, [mine, deaf, vol, stream]);
  return <video ref={ref} className={`${main ? "main" : "small"} ${flip ? "flip" : ""}`} playsInline autoPlay muted={mine} aria-label={label} onClick={onClick} />;
}

export function CallStage({ call }: { call: CallSnap }) {
  const [big, setBig] = useState(false), [pick, setPick] = useState<string | null>(null);
  const { mine, theirs } = call.media;
  useEffect(() => { if (!big) return; const on = (e: KeyboardEvent) => { if (e.key === "Escape") setBig(false); }; window.addEventListener("keydown", on); return () => window.removeEventListener("keydown", on); }, [big]);
  const all = [
    ...(theirs.screen ? [{ k: "ts", s: theirs.screen, label: t("Bildschirm von {n}", { n: call.name }), mine: false }] : []), ...(theirs.cam ? [{ k: "tc", s: theirs.cam, label: t("Kamera von {n}", { n: call.name }), mine: false }] : []),
    ...(mine.screen ? [{ k: "ms", s: mine.screen, label: t("Dein Bildschirm"), mine: true }] : []), ...(mine.cam ? [{ k: "mc", s: mine.cam, label: t("Deine Kamera"), mine: true }] : []),
  ];
  if (!all.length) return null;
  const main = all.find((x) => x.k === pick) ?? all[0];
  return (
    <div className={`fl-stage ${big ? "big" : ""}`}>
      <div className="fl-stage-main">
        <Pic key={main.k} main stream={main.s} mine={main.mine} deaf={call.deaf} vol={call.vol} label={main.label} flip={main.k === "mc"} />
        <span className="fl-stage-name">{main.label}</span>
        <button type="button" className="fl-stage-big" onClick={() => setBig(!big)} aria-label={big ? t("Verkleinern") : t("Groß anzeigen")}>{big ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button>
      </div>
      {all.length > 1 && <div className="fl-stage-row">{all.filter((x) => x !== main).map((x) => <Pic key={x.k} stream={x.s} mine={x.mine} deaf={call.deaf} vol={call.vol} label={t("{n} groß anzeigen", { n: x.label })} flip={x.k === "mc"} onClick={() => setPick(x.k)} />)}</div>}
    </div>
  );
}

export function CallTools({ call }: { call: CallSnap }) {
  const [open, setOpen] = useState<"" | "sounds" | "react">(""), [busy, setBusy] = useState(false), [q, setQ] = useState("");
  const cache = useSoundCache(), sounds = open === "sounds" ? callSounds(cache.cached).filter((s) => !q || (s.own ? s.name : t(s.name)).toLowerCase().includes(q.toLowerCase())) : [];
  const { mine } = call.media, screen = canShareScreen();
  const share = async (k: "screen" | "cam") => { if (busy) return; setBusy(true); const err = await toggleShare(k); setBusy(false); if (err) toast(t(err), "error"); };
  return (
    <>
      <div className="fl-call-btns tools">
        {screen && <button type="button" className={`fl-cb ${mine.screen ? "act" : ""}`} aria-pressed={!!mine.screen} aria-label={mine.screen ? t("Übertragung beenden") : t("Bildschirm teilen")} onClick={() => void share("screen")}>{mine.screen ? <MonitorX size={19} /> : <MonitorUp size={19} />}<small>{mine.screen ? t("Beenden") : t("Bildschirm")}</small></button>}
        <button type="button" className={`fl-cb ${mine.cam ? "act" : ""}`} aria-pressed={!!mine.cam} aria-label={mine.cam ? t("Kamera aus") : t("Kamera an")} onClick={() => void share("cam")}>{mine.cam ? <CameraOff size={19} /> : <Camera size={19} />}<small>{t("Kamera")}</small></button>
        {mine.cam && /Android|iPhone|iPad/.test(navigator.userAgent) && <button type="button" className="fl-cb" aria-label={t("Kamera wechseln")} onClick={() => void flipCamera()}><SwitchCamera size={19} /><small>{t("Wechseln")}</small></button>}
        <button type="button" className={`fl-cb ${open === "sounds" ? "act" : ""}`} aria-expanded={open === "sounds"} aria-label={t("Soundboard im Anruf")} onClick={() => setOpen(open === "sounds" ? "" : "sounds")}><Music2 size={19} /><small>{t("Sounds")}</small></button>
        <button type="button" className={`fl-cb ${open === "react" ? "act" : ""}`} aria-expanded={open === "react"} aria-label={t("Reaktion schicken")} onClick={() => setOpen(open === "react" ? "" : "react")}><Smile size={19} /><small>{t("Reaktion")}</small></button>
      </div>
      {open === "react" && <div className="fl-reacts" role="group" aria-label={t("Reaktion")}>{REACTIONS.map((e) => <button key={e} type="button" aria-label={e} onClick={() => sendReaction(e)}>{e}</button>)}</div>}
      {open === "sounds" && (
        <div className="fl-sounds" role="group" aria-label={t("Soundboard")}>
          <div className="fl-sounds-top">
            {callSounds(cache.cached).length > 12 && <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Sound suchen")} aria-label={t("Sound suchen")} />}
            <button type="button" className="chip" onClick={stopCallSounds}><Square size={13} aria-hidden /> {t("Alle stoppen")}</button>
          </div>
          <div className="fl-sounds-grid">{sounds.slice(0, 60).map((s) => <button key={s.id} type="button" onClick={() => void playInCall(s).then((ok) => { if (!ok) toast(t("Der Sound ließ sich nicht abspielen."), "error"); })}><span aria-hidden>{s.icon.length <= 4 ? s.icon : "🔊"}</span>{s.own ? s.name : t(s.name)}</button>)}</div>
          <label className="fl-vol"><span>{t("Lautstärke von {n}", { n: call.name })}</span><input type="range" min={0} max={100} value={call.vol} onChange={(e) => setFriendVolume(Number(e.target.value))} /></label>
          {!sounds.some((s) => s.own) && !q && <p className="tiny muted">{t("Deine eigenen Sounds erscheinen hier, sobald dieses Gerät sie einmal vom PC geladen hat (Seite Soundboard öffnen).")}</p>}
        </div>
      )}
    </>
  );
}
