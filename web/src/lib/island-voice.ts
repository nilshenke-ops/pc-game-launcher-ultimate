// Talking to JARVIS through the island: tap the microphone, say it, it is sent as a question – and the answer is read aloud
// (only for a spoken question, never by itself). The speech recognition is the browser's own (Web Speech API): in Chrome and Edge
// the audio of that one sentence is processed by the browser maker's service, nothing goes through this app. It runs only while the
// microphone button is active; there is no wake word and no listening in the background.

import { studioReady } from "./voice-studio";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { elevenDeviceReady, localAi, useLocalAi, whisperKeyReady } from "./local-ai";
import { elevenPcKeySet } from "./voice-eleven";
import { client } from "./rpc";

interface Recognition {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  start: () => void; stop: () => void; abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null;
}
type Ctor = new () => Recognition;
const ctor = (): Ctor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
export const voiceInputSupported = () => ctor() !== null;

// ---- Speech → text, which engine listens. "browser" = the browser's own recognition (Chrome, Edge, Safari – not Firefox); the others record one sentence and
// have a service turn it into text: "groq" (Whisper, own Groq key on this device), "eleven" (ElevenLabs Scribe: own key on this device, or the PC's key).
// "auto" (default) = the browser's own where it exists, otherwise a recorded engine that is ready – so the microphone also works in Firefox and others.
export type SttEngine = "auto" | "studio" | "browser" | "groq" | "eleven";
export type SttRoute = "studio" | "browser" | "groq" | "eleven-device" | "eleven-pc";
const STT_KEY = "pgl.sttEngine", WHISPER_KEY = "pgl.whisper";
const wl = new Set<() => void>();
export function sttEngine(): SttEngine {
  try {
    const v = localStorage.getItem(STT_KEY);
    if (v === "auto" || v === "studio" || v === "browser" || v === "groq" || v === "eleven") return v;
    if (localStorage.getItem(WHISPER_KEY) === "1") return "groq";            // the earlier on/off switch
  } catch { /* blocked */ }
  return "auto";
}
export const setSttEngine = (e: SttEngine) => { try { localStorage.setItem(STT_KEY, e); localStorage.removeItem(WHISPER_KEY); } catch { /* blocked */ } wl.forEach((l) => l()); };
export const useSttEngine = () => useSyncExternalStore((fn) => { wl.add(fn); return () => { wl.delete(fn); }; }, sttEngine);
const canRecord = () => typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";

/** What is ready right now (for the tiles): the browser's recognition, Groq Whisper, ElevenLabs Scribe with this device's key or the PC's key. */
export function sttReady(): { studio?: boolean; browser: boolean; groq: boolean; elevenDevice: boolean; elevenPc: boolean } {
  const rec = canRecord();
  return { studio: rec && studioReady(), browser: voiceInputSupported(), groq: rec && whisperKeyReady(), elevenDevice: rec && elevenDeviceReady(), elevenPc: rec && elevenPcKeySet() };
}
/** The way this device will really listen, or null if it cannot listen at all. */
export function resolveStt(engine: SttEngine = sttEngine(), r = sttReady()): SttRoute | null {
  const eleven = (): SttRoute | null => (r.elevenDevice ? "eleven-device" : r.elevenPc ? "eleven-pc" : null);
  if (r.studio && (engine === "studio" || engine === "auto")) return "studio";
  if (engine === "studio") return r.browser ? "browser" : r.groq ? "groq" : eleven();
  if (engine === "browser") return r.browser ? "browser" : null;
  if (engine === "groq") return r.groq ? "groq" : r.browser ? "browser" : eleven();
  if (engine === "eleven") return eleven() ?? (r.groq ? "groq" : r.browser ? "browser" : null);
  return r.browser ? "browser" : r.groq ? "groq" : null;                  // "auto" never uses ElevenLabs – only when chosen
}
export const whisperUsable = () => { const r = resolveStt(); return r !== null && r !== "browser"; };   // kept for older callers

async function toBase64(b: Blob): Promise<string> {
  const buf = new Uint8Array(await b.arrayBuffer()); let s = "";
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
}
async function transcribeVia(route: SttRoute, blob: Blob, lang: string): Promise<string> {
  if (route === "studio") {
    try { return (await client.call<{ text: string }>("studio.transcribe", { base64: await toBase64(blob), mime: blob.type, lang })).text; }
    catch (e) {
      const r = sttReady(), next: SttRoute | null = r.groq ? "groq" : null;
      if (!next) throw e;
      return transcribeVia(next, blob, lang);
    }
  }
  if (route === "groq") return (await localAi()).transcribeGroq(blob, lang);
  if (route === "eleven-device") {
    try { return await (await localAi()).transcribeEleven(blob, lang); }
    catch (e) {
      if ((e as { kind?: string }).kind !== "key") throw e;
      setSttEngine("auto");                                                  // a rejected key: back to "Automatisch"
      const r = resolveStt("auto");
      if (r === "studio" || r === "groq") return transcribeVia(r, blob, lang);
      throw new Error("Der ElevenLabs-Schlüssel wird abgelehnt – Spracherkennung steht jetzt auf „Automatisch“. Bitte noch einmal sprechen.");
    }
  }
  const r = await client.call<{ text: string }>("voice.transcribe", { base64: await toBase64(blob), mime: blob.type, lang });
  return r.text;
}

/** Voice activity: stops the recording after a pause once something was said, or when nothing is said at all. Pure, so it is tested. */
export interface Vad { speaking: boolean; lastLoud: number; startedAt: number }
export const VAD = { threshold: 0.02, silenceMs: 1300, noSpeechMs: 6000, maxMs: 15000 };
export function vadStep(s: Vad, rms: number, now: number): { state: Vad; stop: false | "silence" | "nospeech" | "max" } {
  const loud = rms >= VAD.threshold;
  const state: Vad = { speaking: s.speaking || loud, lastLoud: loud ? now : s.lastLoud, startedAt: s.startedAt };
  if (now - s.startedAt >= VAD.maxMs) return { state, stop: "max" };
  if (!state.speaking && now - s.startedAt >= VAD.noSpeechMs) return { state, stop: "nospeech" };
  if (state.speaking && !loud && now - state.lastLoud >= VAD.silenceMs) return { state, stop: "silence" };
  return { state, stop: false };
}

/** The next answer of JARVIS is read aloud because the question was spoken. */
let spoken = false;
export const markSpoken = () => { spoken = true; };
export const consumeSpoken = () => { const s = spoken; spoken = false; return s; };

/** "Gespräch": after the answer has been read aloud the microphone opens again by itself, until "Danke" / "Ende", the tap on the microphone, or two silences in a row. */
let convo = false;
const convoListeners = new Set<() => void>();
export const setConversation = (v: boolean) => { if (convo !== v) { convo = v; convoListeners.forEach((l) => l()); } };
export const useConversation = () => useSyncExternalStore((fn) => { convoListeners.add(fn); return () => { convoListeners.delete(fn); }; }, () => convo);

/** Whether this page may use the microphone ("granted" / "denied" / "prompt"); "unknown" where the browser cannot tell (Safari, home-screen apps). */
export async function micPermission(): Promise<"granted" | "denied" | "prompt" | "unknown"> {
  try {
    const p = await (navigator as unknown as { permissions?: { query: (d: { name: string }) => Promise<{ state: string }> } }).permissions?.query({ name: "microphone" });
    return p?.state === "granted" || p?.state === "denied" || p?.state === "prompt" ? p.state : "unknown";
  } catch { return "unknown"; }
}

/** Why the recognition stopped, in words for a person. */
export function voiceErrorText(code: string): string | null {
  switch (code) {
    case "aborted": case "no-speech": return null;
    case "not-allowed": case "service-not-allowed": return "Das Mikrofon ist nicht erlaubt (Browser-Einstellung der Seite).";
    case "audio-capture": return "Kein Mikrofon gefunden.";
    case "network": return "Die Spracherkennung des Browsers ist gerade nicht erreichbar.";
    default: return "Die Spracheingabe hat nicht geklappt.";
  }
}

export function useVoiceInput(onFinal: (text: string) => void, onProblem?: (text: string) => void, onEmpty?: () => void) {
  const rec = useRef<Recognition | null>(null);
  const wh = useRef<{ stop: () => void; abort: () => void } | null>(null);
  const done = useRef(onFinal), problem = useRef(onProblem), empty = useRef(onEmpty);
  done.current = onFinal; problem.current = onProblem; empty.current = onEmpty;
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  useLocalAi(); useSttEngine();                                         // re-render when a key is (un)locked or the engine changes
  const route = resolveStt();
  const whisper = route !== null && route !== "browser";
  const supported = route !== null;

  const startWhisper = useCallback(async () => {
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); }
    catch { problem.current?.("Das Mikrofon ist nicht erlaubt (Browser-Einstellung der Seite)."); return; }
    const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported?.(t));
    const mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const chunks: Blob[] = [];
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC(); const an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an);
    const buf = new Float32Array(an.fftSize);
    let aborted = false, vad: Vad = { speaking: false, lastLoud: 0, startedAt: performance.now() };
    // Live text: with Whisper on the PC the recording so far is recognised about every 1.2 s while speaking, so the words appear as they are said.
    const live = resolveStt() === "studio", lang = document.documentElement.lang === "en" ? "en" : "de";
    let liveText = "", liveBusy = false, liveAt = 0, liveCount = 0;
    const liveStep = (now: number) => {
      if (!live || liveBusy || !vad.speaking || now - liveAt < 1200 || chunks.length === liveCount || mr.state !== "recording") return;
      liveBusy = true; liveAt = now; liveCount = chunks.length;
      const b = new Blob(chunks, { type: mr.mimeType || type || "audio/webm" });
      void toBase64(b).then((base64) => client.call<{ text: string }>("studio.transcribe", { base64, mime: b.type, lang })).then((r) => r.text)
        .then((t) => { if (t && mr.state === "recording") { liveText = t; setInterim(t); } }, () => undefined)
        .finally(() => { liveBusy = false; });
    };
    const timer = window.setInterval(() => {
      an.getFloatTimeDomainData(buf);
      let sum = 0; for (const v of buf) sum += v * v;
      const r = vadStep(vad, Math.sqrt(sum / buf.length), performance.now());
      vad = r.state; if (!liveText) setInterim(vad.speaking ? "…" : "");
      liveStep(performance.now());
      if (r.stop && mr.state === "recording") mr.stop();
    }, 80);
    const cleanup = () => { window.clearInterval(timer); stream.getTracks().forEach((t) => t.stop()); void ctx.close().catch(() => {}); wh.current = null; setListening(false); setInterim(""); };
    mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    mr.onstop = async () => {
      const spoke = vad.speaking; cleanup();
      if (aborted || !spoke) { if (!aborted) empty.current?.(); return; }
      try {
        const text = await transcribeVia(resolveStt() as SttRoute, new Blob(chunks, { type: mr.mimeType || type || "audio/webm" }), document.documentElement.lang === "en" ? "en" : "de");
        if (text) done.current(text); else empty.current?.();
      } catch (e) { problem.current?.((e as Error).message || "Die Spracherkennung (Whisper) hat nicht geklappt."); }
    };
    wh.current = { stop: () => { if (mr.state === "recording") mr.stop(); }, abort: () => { aborted = true; if (mr.state === "recording") mr.stop(); else cleanup(); } };
    setListening(true); setInterim("");
    mr.start(250);
  }, []);

  const stop = useCallback(() => { rec.current?.stop(); wh.current?.stop(); }, []);
  const start = useCallback(() => {
    if (rec.current || wh.current) return;
    if (whisperUsable()) { void startWhisper(); return; }
    if (resolveStt() === null) return;
    const C = ctor();
    if (!C) return;
    const r = new C();
    r.lang = document.documentElement.lang === "en" ? "en-US" : "de-DE";
    r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    let finalText = "";
    r.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) finalText += t; else live += t; }
      setInterim((finalText + live).trim());
    };
    r.onerror = (e) => { const m = voiceErrorText(e.error); if (m) problem.current?.(m); };
    r.onend = () => {
      rec.current = null; setListening(false); setInterim("");
      const said = finalText.trim();
      if (said) done.current(said); else empty.current?.();
    };
    rec.current = r; setListening(true); setInterim("");
    try { r.start(); } catch { rec.current = null; setListening(false); }
  }, [startWhisper]);
  useEffect(() => () => { rec.current?.abort(); rec.current = null; wh.current?.abort(); }, []);
  return { supported, listening, interim, whisper, start, stop, toggle: () => (rec.current || wh.current ? stop() : start()) };
}
