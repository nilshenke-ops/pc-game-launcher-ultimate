// The film with the story: ten short scenes from the game itself. The picture has no words in it, so the texts follow
// the language and can be read aloud by the device. Without the film file the scenes stay as pages to leaf through.
import { useCallback, useEffect, useRef, useState } from "react";
import { language, settings, useSettings } from "../settings";
import { money, T } from "../i18n";
import { game } from "../game";
import { setUi } from "../store";
import { Icon } from "./icons";
import { Btn } from "./parts";

/** Length of the scenes in seconds, in the order of T.film.scenes. Made by absaufen-assets/film/record.mjs and cut.sh. */
export const SCENES = [6.5, 6.5, 5.5, 5.5, 6, 6.5, 5.5, 6.5, 6.5, 8];
const START = SCENES.map((_, i) => SCENES.slice(0, i).reduce((a, b) => a + b, 0)), LAST = SCENES.length - 1;
/** Till and bill as an example in the scenes that talk about money: from, to */
const TILL: Record<number, [number, number]> = { 3: [60, 140], 4: [140, 260], 6: [260, 320], 7: [320, 320] }, BILL = 300;
const BASE = `${import.meta.env.BASE_URL}absaufen/film/`;
/** The whole film from memory: the server sends no parts of files, and without them iPhones and iPads play nothing and nobody can jump. */
let file: Promise<string> | undefined;
export const loadFilm = () => file ??= fetch(`${BASE}story.mp4`).then(async (r) => { if (!r.ok) throw new Error(String(r.status)); return URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: "video/mp4" })); }).catch((e) => { file = undefined; throw e; });
/** So long the first scene waits for the film; after that its pages have to do. */
const PATIENCE = 12_000;
/** Languages with a recorded narrator (film/voice, see absaufen-assets/film/voice.py); the others are read by the device. */
const VOICED = new Set(["de", "en", "es", "es-419", "fr", "it", "ja", "pl", "pt-BR", "ru", "uk"]);
/** One recorded scene, played through the game's own sound so that it also starts on iPhones and iPads. */
function narrate(url: string, done: () => void) {
  const c = game.sound?.ctx; let node: AudioBufferSourceNode | null = null, data: AudioBuffer | null = null, at = 0, from = 0, paused = false, stopped = false;
  const start = () => {
    if (!c || !data || paused || stopped) return;
    const n = node = c.createBufferSource(); n.buffer = data; n.connect(game.sound!.voiceGain); n.onended = () => { if (node === n) done(); }; from = c.currentTime - at; n.start(0, at);
  };
  const cut = () => { const n = node; node = null; try { n?.stop(); } catch { /* it had not started */ } };
  if (!c) done(); else fetch(url).then((r) => r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))).then((b) => c.decodeAudioData(b)).then((b) => { data = b; start(); }).catch(() => { if (!stopped) done(); });
  return {
    pause() { if (paused) return; paused = true; if (node) at = c!.currentTime - from; cut(); },
    resume() { if (!paused) return; paused = false; start(); },
    stop() { stopped = true; cut(); },
  };
}
/** Only voices that work on the device itself: no text leaves it. */
const voiceFor = (lang: string) => { try { const l = speechSynthesis.getVoices().filter((v) => v.localService); return l.find((v) => v.lang.replace("_", "-").toLowerCase() === lang.toLowerCase()) ?? l.find((v) => v.lang.slice(0, 2).toLowerCase() === lang.slice(0, 2)); } catch { return undefined; } };

export function Film({ then }: { then?: () => void }) {
  const t = T.film, video = useRef<HTMLVideoElement>(null), [scene, setScene] = useState(0), [part, setPart] = useState(0), [still, setStill] = useState(false), [paused, setPaused] = useState(false), [over, setOver] = useState(false), [src, setSrc] = useState("");
  const voiceOn = useSettings((s) => s.filmVoice), [canSpeak, setCanSpeak] = useState(() => VOICED.has(language()) || !!voiceFor(language()));
  const clip = useRef<ReturnType<typeof narrate> | null>(null);
  const talking = useRef(false), at = useRef(0), held = useRef(false);
  const hush = () => { talking.current = false; game.sound?.soft(false); clip.current?.stop(); clip.current = null; try { speechSynthesis.cancel(); } catch { /* no voices here */ } };
  const end = useCallback(() => { hush(); useSettings.getState().set({ filmSeen: true }); setUi({ film: null }); then?.(); }, [then]);
  const go = useCallback((i: number) => {
    const to = Math.max(0, Math.min(LAST, i)), v = video.current; hush(); held.current = false; at.current = to; setScene(to); setPart(0); setOver(false); setPaused(false);
    if (v && src && !still) { v.currentTime = START[to] + 0.02; void v.play().catch(() => setPaused(true)); }
  }, [still, src]);
  const toggle = useCallback(() => {
    if (over) { go(0); return; }
    const v = video.current; setPaused((p) => { if (p) clip.current?.resume(); else clip.current?.pause(); try { if (p) speechSynthesis.resume(); else speechSynthesis.pause(); } catch { /* no voices here */ } if (v && src && !held.current) { if (p) void v.play().catch(() => undefined); else v.pause(); } return !p; });
  }, [over, go, src]);

  useEffect(() => {
    let on = true; const late = window.setTimeout(() => { if (on) { on = false; setStill(true); } }, PATIENCE);
    loadFilm().then((u) => { if (on) setSrc(u); }, () => { if (on) setStill(true); }).finally(() => clearTimeout(late));
    return () => { on = false; clearTimeout(late); };
  }, []);
  useEffect(() => {
    const look = () => setCanSpeak(VOICED.has(language()) || !!voiceFor(language())); try { speechSynthesis.addEventListener("voiceschanged", look); } catch { /* no voices here */ }
    return () => { hush(); game.sound?.score(null); try { speechSynthesis.removeEventListener("voiceschanged", look); } catch { /* no voices here */ } };
  }, []);
  // the band plays along: sad for the sinking ship, the tune of the ship for the game, cheerful at the end
  const theme = scene < 2 ? "sunk" : scene === LAST ? "saved" : scene === 8 ? "harbour" : "main";
  useEffect(() => { game.sound?.score(theme); }, [theme]);
  // one scene after the other; a scene waits until its text has been read aloud
  useEffect(() => {
    if (still) return; let id = 0;
    const step = () => {
      id = requestAnimationFrame(step); const v = video.current; if (!v) return;
      const i = at.current, stop = START[i] + SCENES[i]; setPart(Math.min(1, Math.max(0, (v.currentTime - START[i]) / SCENES[i])));
      if (v.currentTime < stop - 0.06) return;
      if (talking.current) { if (!held.current) { held.current = true; v.pause(); } return; }
      if (i === LAST) { v.pause(); setOver(true); cancelAnimationFrame(id); return; }
      at.current = i + 1; setScene(i + 1); setPart(0); if (held.current) { held.current = false; void v.play().catch(() => undefined); }
    };
    if (!over) id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [still, over]);
  useEffect(() => {
    if (!voiceOn || !canSpeak || over) return;
    const lang = language(), done = () => { if (at.current === scene) { talking.current = false; game.sound?.soft(false); } };
    // a voice that never reports back must not stop the film
    const guard = window.setTimeout(done, 14_000);
    if (VOICED.has(lang)) { talking.current = true; game.sound?.soft(true); clip.current = narrate(`${BASE}voice/${lang}-${scene}.mp3`, done); return () => { clearTimeout(guard); clip.current?.stop(); clip.current = null; }; }
    const voice = voiceFor(lang); if (!voice) { clearTimeout(guard); return; }
    const say = new SpeechSynthesisUtterance(t.scenes[scene].join(" "));
    say.voice = voice; say.lang = voice.lang; say.rate = 1.05; say.volume = Math.min(1, settings().voices); say.onend = say.onerror = done;
    talking.current = true; game.sound?.soft(true); try { speechSynthesis.cancel(); speechSynthesis.speak(say); } catch { done(); }
    return () => clearTimeout(guard);
  }, [scene, voiceOn, canSpeak, over, t]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = e.key, on = (document.activeElement as HTMLElement | null)?.tagName === "BUTTON";
      if (k === "Escape") end(); else if (k === "ArrowRight") go(at.current + 1); else if (k === "ArrowLeft") go(at.current - 1); else if (k === " " && !on) toggle(); else return;
      e.preventDefault(); e.stopPropagation();
    };
    window.addEventListener("keydown", key, true); return () => window.removeEventListener("keydown", key, true);
  }, [end, go, toggle]);

  const [title, text] = t.scenes[scene], till = TILL[scene], cash = till ? Math.round(till[0] + (till[1] - till[0]) * Math.min(1, (still ? 1 : part) * 1.4)) : 0, last = still && scene === LAST;
  return (
    <div className="ab-shade ab-film" role="dialog" aria-label={t.name} data-testid="film" data-scene={scene} data-over={over || last}>
      <div className="ab-film-picture" onClick={toggle}>
        {still ? <img src={`${BASE}poster.jpg`} alt="" /> : <video ref={video} src={src || undefined} poster={`${BASE}poster.jpg`} muted playsInline autoPlay preload="auto" aria-hidden="true" onLoadedMetadata={(e) => { const v = e.currentTarget; if (at.current) v.currentTime = START[at.current] + 0.02; if (paused) v.pause(); }} onError={() => { if (src) setStill(true); }} />}
      </div>
      {till && <div className="ab-till ab-film-till" aria-hidden="true"><div className="ab-till-box"><span className="ab-tag">{T.hud.box}</span><strong>{money(cash)}</strong></div><div className={`ab-till-bill ${cash >= BILL ? "ab-enough" : ""}`}><span className="ab-tag">{T.hud.bill}</span><Icon n={cash >= BILL ? "check" : "bill"} size={20} /><strong>{money(BILL)}</strong></div></div>}
      <div className="ab-film-text" key={scene} aria-live="polite"><h2>{title}</h2><p>{text}</p></div>
      <div className="ab-film-bar">
        <Btn kind="quiet" aria-label={over ? t.again : paused ? t.play : t.pause} data-testid="film-pause" disabled={still} onClick={toggle}><Icon n={over ? "repeat" : paused ? "play" : "pause"} size={24} /></Btn>
        {canSpeak && <Btn kind="quiet" aria-label={t.voice} aria-pressed={voiceOn} data-testid="film-voice" onClick={() => { if (voiceOn) hush(); useSettings.getState().set({ filmVoice: !voiceOn }); }}><Icon n={voiceOn ? "sound" : "mute"} size={24} /></Btn>}
        <div className="ab-film-dots">{t.scenes.map((s, i) => <button key={i} type="button" aria-label={s[0]} aria-current={i === scene ? "step" : undefined} onClick={() => go(i)}><i style={{ transform: `scaleX(${i < scene || over ? 1 : i > scene ? 0 : still ? 1 : part})` }} /></button>)}</div>
        {still && !last && <Btn kind="brass" data-testid="film-next" onClick={() => go(scene + 1)}>{t.play}</Btn>}
        <Btn kind={over || last ? "main" : "brass"} data-back data-testid="film-skip" onClick={end}>{over || last ? t.start : t.skip}</Btn>
      </div>
    </div>
  );
}
