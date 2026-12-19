// JARVIS's free, realistic voice that runs ON THIS DEVICE: Piper (open source neural text-to-speech, MIT) through ONNX in the browser.
// No account, no key, no per-answer cost and nothing is sent anywhere while speaking – the text stays on the device. The voice file (60–115 MB)
// is downloaded once, only after the person taps "Herunterladen", and kept in the browser's private storage. The runtime files come from public CDNs
// (jsDelivr, cdnjs) and the voices from Hugging Face. Where the page's security policy forbids that (the PC-hosted copy), it fails and the browser voice speaks.
import { setTtsProblem, stopEleven } from "./voice-eleven";
import { sentences } from "./jarvis-voice";

/** JARVIS's own trained voice (fine-tuned from Thorsten on VoiceStudio audio of the "JARVIS" profile). Empty = not published yet. */
export const JARVIS_BASE: string = "";
const JARVIS_ID = "de_DE-jarvis-medium";
const custom = (id: string) => (id === JARVIS_ID && JARVIS_BASE ? `${JARVIS_BASE}/${JARVIS_ID}.onnx` : null);

export const PIPER_VOICES = [
  ...(JARVIS_BASE ? [{ id: JARVIS_ID, label: "JARVIS (eigene Stimme, gleich wie am PC)", mb: 63 }] : []),
  { id: "de_DE-thorsten-medium", label: "Thorsten (männlich, natürlich)", mb: 63 },
  { id: "de_DE-thorsten-high", label: "Thorsten hoch (männlich, beste Qualität, langsamer)", mb: 110 },
  { id: "de_DE-thorsten_emotional-medium", label: "Thorsten emotional (männlich, lebendig)", mb: 77 },
  { id: "de_DE-kerstin-low", label: "Kerstin (weiblich)", mb: 63 },
  { id: "de_DE-ramona-low", label: "Ramona (weiblich)", mb: 63 },
] as const;
export type PiperVoiceId = (typeof PIPER_VOICES)[number]["id"];

const KEY = "pgl.piper";
interface Cfg { voice?: string; have?: string[] }
const read = (): Cfg => { try { return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Cfg; } catch { return {}; } };
const write = (c: Cfg) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* blocked */ } };

export const piperVoice = (): PiperVoiceId => PIPER_VOICES.find((v) => v.id === read().voice)?.id ?? PIPER_VOICES[0].id;
export const setPiperVoice = (id: string) => write({ ...read(), voice: id });
/** Voices whose file was downloaded to this device (remembered here; the file itself is in the browser's private storage). */
export const piperHave = (): string[] => read().have ?? [];
export const piperReady = () => piperHave().includes(piperVoice());
export const piperSupported = () => typeof window !== "undefined" && typeof WebAssembly === "object" && typeof Worker !== "undefined" && !!navigator.storage?.getDirectory;

// The library finds a voice through PATH_MAP and keeps files under their file name; the JARVIS voice is added under its own name.
const lib = () => import("@mintplex-labs/piper-tts-web").then((p) => { if (JARVIS_BASE) (p.PATH_MAP as Record<string, string>)[JARVIS_ID] = `custom/${JARVIS_ID}.onnx`; return p; });

/** Downloads a voice file once (progress 0–100) into the browser's private storage under the names the library reads. Throws a readable message. */
export async function piperDownload(id: string, onProgress: (pct: number) => void): Promise<void> {
  if (!piperSupported()) throw new Error("Dieser Browser kann die lokale Stimme nicht ausführen.");
  const p = await lib();
  const path = (p.PATH_MAP as Record<string, string>)[id];
  if (!path) throw new Error("Unbekannte Stimme.");
  try {
    const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle("piper", { create: true });
    // The library's own download() does not wait for its file writes, so the voice is fetched and written here (awaited, with progress and a size check).
    const onnx = custom(id) ?? `${p.HF_BASE}/${path}`;
    for (const url of [onnx, `${onnx}.json`]) {
      const res = await fetch(url);
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const total = +(res.headers.get("Content-Length") ?? 0);
      let loaded = 0;
      const file = await dir.getFileHandle(url.split("/").at(-1)!, { create: true });
      const w = await file.createWritable();
      await res.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({ transform(chunk, c) { loaded += chunk.length; if (url.endsWith(".onnx") && total) onProgress(Math.min(99, Math.round((loaded * 100) / total))); c.enqueue(chunk); } })).pipeTo(w);
      if (total && (await file.getFile()).size < total) throw new Error("Datei unvollständig");
    }
  } catch (e) { throw new Error(`Download fehlgeschlagen (${(e as Error).message || "Netzwerk oder Speicher"}).`); }
  onProgress(100);
  write({ ...read(), have: [...new Set([...piperHave(), id])] });
}
export async function piperRemove(id: string) {
  try { await (await lib()).remove(id); } catch { /* already gone */ }
  write({ ...read(), have: piperHave().filter((x) => x !== id) });
}

let audio: HTMLAudioElement | null = null;
export function stopPiper() { if (audio) { audio.pause(); audio.src = ""; audio = null; } }

const play = (blob: Blob, onStart: () => void) => new Promise<void>((resolve, reject) => {
  const url = URL.createObjectURL(blob), a = new Audio(url);
  audio = a;
  const end = () => { URL.revokeObjectURL(url); if (audio === a) audio = null; resolve(); };
  a.onended = end; a.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Wiedergabe fehlgeschlagen")); };
  a.play().then(onStart, (e) => { URL.revokeObjectURL(url); reject(e as Error); });
});

/** Speaks sentence by sentence: the next sentence is made while the current one plays, so it starts after the first one only. */
export async function speakPiper(text: string, isCurrent: () => boolean, onStart: () => void, onEnd: () => void): Promise<boolean> {
  if (!piperReady() || !piperSupported()) return false;
  try {
    const p = await lib(), voiceId = piperVoice(), parts = sentences(text).slice(0, 8);
    stopEleven(); stopPiper();
    let next = p.predict({ text: parts[0], voiceId });
    for (let i = 0; i < parts.length; i++) {
      const blob = await next;
      if (!isCurrent()) return true;
      if (i + 1 < parts.length) next = p.predict({ text: parts[i + 1], voiceId });
      await play(blob, i === 0 ? onStart : () => undefined);
      if (!isCurrent()) return true;
    }
    onEnd(); setTtsProblem(null);
    return true;
  } catch (e) { onEnd(); setTtsProblem(`Lokale Stimme: ${(e as Error).message || "Fehler"}`); return false; }
}
