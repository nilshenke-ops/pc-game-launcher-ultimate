// JARVIS's "realistic voice": TTSForFree (Gemini voices). The text goes through the signed-in cloud account to the worker (cloud-account-worker/src/tts.js),
// which asks TTSForFree with the person's own API key and returns a hosted MP3 that plays here. Used only when the person chose it – the key's
// credits are the person's own, so there are caps (short answers, a few per day) and anything that goes wrong falls back to the browser voice.
import { readJson, writeJson } from "./rpc";
import { setTtsProblem, stopEleven } from "./voice-eleven";

export const TTSFF_VOICES = [
  { id: "v1:onUCMyXIXauuA_oSzUDdmqC96GuOyPRrSD1cXYrbB9ZBXVFHpK5ejiDtD-bbcsWNy88", label: "Deutsch · Berater (männlich, klar)" },
  { id: "v1:gjgxWH-hn5gIf_nX45FMRxm6Xfh3G-2VipWDWxRoTng2YRduqjQHuuSCz6auFYj362TORyXH", label: "Deutsch · Erzähler (männlich, warm)" },
  { id: "v1:QDya_rTA8ALCgj4bzYAMRVgKmNLpdfNJ6uaQy4KXt_3sPCNq06u13u5u", label: "Erinome (weiblich, klar)" },
  { id: "v1:-NPkz4o78tA9EXfgnLB1OtergJqUDJaQfd3HXwEbPSqtFrSiR1VHDAI", label: "Charon (männlich, informativ)" },
] as const;

const KEY = "pgl.tts";
interface Cfg { key?: string; voice?: string; used?: { d: string; n: number } }
const read = (): Cfg => readJson<Cfg>(KEY) ?? {};
export const MAX_SAY = 300;           // characters per answer (credits are charged per character)
export const MAX_PER_DAY = 10;        // the free plan allows 10 requests a day
const today = () => new Date().toISOString().slice(0, 10);

export const ttsffKey = () => read().key ?? "";
export const ttsffVoice = () => TTSFF_VOICES.find((v) => v.id === read().voice)?.id ?? TTSFF_VOICES[0].id;
export const setTtsffKey = (k: string) => writeJson(KEY, { ...read(), key: k.trim() || undefined });
export const setTtsffVoice = (v: string) => writeJson(KEY, { ...read(), voice: v });
export const ttsffReady = () => ttsffKey().length >= 16;
export function ttsffLeftToday(cfg: Cfg = read(), day = today()) { return Math.max(0, MAX_PER_DAY - (cfg.used?.d === day ? cfg.used.n : 0)); }
const count = () => { const c = read(), d = today(); writeJson(KEY, { ...c, used: { d, n: (c.used?.d === d ? c.used.n : 0) + 1 } }); };

/** A short spoken version: the first sentences up to MAX_SAY characters. */
export function shortSay(text: string): string {
  if (text.length <= MAX_SAY) return text;
  const cut = text.slice(0, MAX_SAY), end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > 60 ? cut.slice(0, end + 1) : cut;
}

let audio: HTMLAudioElement | null = null;
export function stopTtsff() { if (audio) { audio.pause(); audio.src = ""; audio = null; } }

/** Speaks `text` with TTSForFree. Resolves true when it played, false when the browser voice should take over (the reason is shown in the AI management). */
export async function speakTtsff(text: string, isCurrent: () => boolean, onStart: () => void, onEnd: () => void): Promise<boolean> {
  if (!ttsffReady()) return false;
  if (ttsffLeftToday() <= 0) { setTtsProblem("TTSForFree: heutiges Limit erreicht – die Browser-Stimme übernimmt."); return false; }
  try {
    const { cloudCall } = await import("./cloud-sync");
    const r = await cloudCall("ttsff", { key: ttsffKey(), text: shortSay(text), voice: ttsffVoice() }) as { url?: string };
    count();
    if (!r.url || !isCurrent()) return !!r.url && !isCurrent();
    stopEleven(); stopTtsff();
    const a = new Audio(r.url); a.volume = 0.95; audio = a;
    const done = () => { if (audio === a) audio = null; onEnd(); };
    a.onended = done; a.onerror = done;
    await a.play(); onStart(); setTtsProblem(null);
    return true;
  } catch (e) { setTtsProblem(`TTSForFree: ${(e as Error).message || "nicht erreichbar"}`); return false; }
}
