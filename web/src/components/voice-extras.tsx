// In the voice channel: watching a YouTube video together, and JARVIS, whose answer everybody hears.
import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, Mic, Send, X, Tv } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { parseYouTube } from "../lib/embed-logic";
import { useVoiceInput } from "../lib/island-voice";
import { speak, stopSpeaking } from "../lib/jarvis-voice";
import { onVoiceJarvis, useVoice, voiceJarvis, voiceJarvisOff, voiceWatch } from "../lib/voice-room";
import { placeNow, shouldSeek, type Watch } from "../lib/watch-sync";
import { Button } from "./ui";

const YT = "https://www.youtube-nocookie.com";
/** The player is YouTube's own page in a frame; it is steered with messages, no script of YouTube runs in ours. */
function Player({ w }: { w: Watch }) {
  const frame = useRef<HTMLIFrameElement>(null), want = useRef(w), own = useRef(0), at = useRef({ t: 0, st: -1, seen: 0 }); want.current = w;
  const tell = (func: string, args: unknown[] = []) => { own.current = Date.now(); frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), YT); };
  const follow = () => { const x = want.current, t0 = placeNow(x); if (shouldSeek(at.current.t + (at.current.st === 1 ? (Date.now() - at.current.seen) / 1000 : 0), t0, x.p)) tell("seekTo", [t0, true]); if (x.p !== (at.current.st === 1 || at.current.st === 3)) tell(x.p ? "playVideo" : "pauseVideo"); };
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== YT || e.source !== frame.current?.contentWindow) return; let m: { event?: string; info?: { currentTime?: number; playerState?: number } | number }; try { m = JSON.parse(String(e.data)); } catch { return; }
      if (m.event === "onReady" || m.event === "initialDelivery") { follow(); }
      const i = typeof m.info === "object" && m.info ? m.info : m.event === "onStateChange" && typeof m.info === "number" ? { playerState: m.info } : null; if (!i) return;
      if (typeof i.currentTime === "number") { at.current.t = i.currentTime; at.current.seen = Date.now(); }
      if (typeof i.playerState !== "number" || i.playerState === at.current.st) return; const was = at.current.st; at.current.st = i.playerState;
      // Pressed in the player by this person (and not by us a moment ago): it counts for everybody.
      if (Date.now() - own.current > 1500 && was !== -1) { if (i.playerState === 2 && want.current.p) voiceWatch({ p: false, t: at.current.t }); else if (i.playerState === 1 && !want.current.p) voiceWatch({ p: true, t: at.current.t }); }
    };
    window.addEventListener("message", on);
    const hello = window.setInterval(() => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), YT), 1000), keep = window.setInterval(() => { if (at.current.st === 1 || at.current.st === 2) follow(); }, 4000);
    return () => { window.removeEventListener("message", on); window.clearInterval(hello); window.clearInterval(keep); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w.id]);
  useEffect(() => { if (at.current.st !== -1) follow(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [w.n]);
  const [src] = useState(() => `${YT}/embed/${w.id}?enablejsapi=1&autoplay=1&playsinline=1&rel=0&start=${Math.floor(placeNow(w))}&origin=${encodeURIComponent(location.origin)}`);
  return <iframe ref={frame} className="vx-video" title={t("Gemeinsames Video")} src={src} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />;
}

export function VoiceExtras() {
  const v = useVoice(), [open, setOpen] = useState<"" | "watch" | "jarvis">(""), [link, setLink] = useState(""), [q, setQ] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { onVoiceJarvis((a) => speak(a, undefined, true)); return () => { onVoiceJarvis(null); stopSpeaking(); }; }, []);
  const ask = async (text: string) => {
    const x = text.trim(); if (!x || busy) return; setBusy(true);
    try { const { jarvisAsk } = await import("../lib/jarvis-chat"), late = new Promise<null>((ok) => window.setTimeout(() => ok(null), 50_000)), r = await Promise.race([late, jarvisAsk(x, { online: false, conversationId: null, previousBingo: null, bingoProvider: null, lookup: true })]); voiceJarvis(x, r?.reply.text || t("Darauf habe ich gerade keine Antwort.")); setQ(""); }
    catch { toast(t("JARVIS antwortet gerade nicht."), "error"); } finally { setBusy(false); }
  };
  const mic = useVoiceInput((x) => void ask(x), (p) => toast(p, "warning"));
  const watch = () => { const r = parseYouTube(link); if (!r || r.kind !== "video") { toast(t("Das ist kein YouTube-Link zu einem Video."), "error"); return; } setLink(""); setOpen(""); voiceWatch({ id: r.id, p: true, t: 0 }); };
  return (
    <div className="vx">
      {v.watch?.id && <div className="vx-watch"><Player key={v.watch.id} w={v.watch} /><div className="row" style={{ gap: 6 }}><Button size="sm" onClick={() => voiceWatch({ p: !v.watch!.p })}>{v.watch.p ? t("Für alle anhalten") : t("Für alle weiter")}</Button><Button size="sm" variant="ghost" onClick={() => voiceWatch({ id: "", p: false, t: 0 })}>{t("Video beenden")}</Button></div></div>}
      {v.jarvis && <div className="vx-jarvis" role="status"><Bot size={18} aria-hidden /><div className="grow"><small className="muted">{v.jarvis.who ? t("{n} fragt: {q}", { n: v.jarvis.who, q: v.jarvis.q }) : v.jarvis.q}</small><p>{v.jarvis.a}</p></div><Button size="sm" variant="ghost" icon={<X size={15} />} aria-label={t("Antwort schließen")} onClick={() => { stopSpeaking(); voiceJarvisOff(); }} /></div>}
      <div className="vx-btns"><button type="button" className="chip" aria-expanded={open === "watch"} onClick={() => setOpen(open === "watch" ? "" : "watch")}><Tv size={15} aria-hidden /> {t("Zusammen schauen")}</button><button type="button" className="chip" aria-expanded={open === "jarvis"} onClick={() => setOpen(open === "jarvis" ? "" : "jarvis")}><Bot size={15} aria-hidden /> {t("JARVIS fragen")}</button></div>
      {open === "watch" && <div className="fl-add"><input className="input" autoFocus value={link} placeholder={t("YouTube-Link einfügen")} aria-label={t("YouTube-Link einfügen")} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => e.key === "Enter" && watch()} /><Button size="sm" variant="primary" disabled={!link.trim()} onClick={watch}>{t("Start")}</Button></div>}
      {open === "jarvis" && <div className="fl-add"><input className="input" autoFocus value={q} maxLength={200} placeholder={t("Alle hören die Antwort")} aria-label={t("Frage an JARVIS")} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && void ask(q)} />{mic.supported && <Button size="sm" variant={mic.listening ? "primary" : "ghost"} icon={<Mic size={16} />} aria-label={t("Frage sprechen")} onClick={mic.toggle} />}<Button size="sm" variant="primary" disabled={busy || !q.trim()} icon={busy ? <Loader2 size={15} className="spin" /> : <Send size={15} />} aria-label={t("Frage senden")} onClick={() => void ask(q)} /></div>}
    </div>
  );
}
