import { sentences } from "./jarvis-voice";
// JARVIS's own voice from VoiceStudio on the PC (profile "JARVIS", an original designed voice). The text goes to the PC (studio.speak),
// VoiceStudio speaks it locally – no key, no cost, nothing leaves the PC. When the PC or VoiceStudio is off, the device speaks with the
// trained on-device JARVIS voice (Piper "jarvis"), so the voice stays the same.

import { client } from "./rpc";
import { playElevenBlob } from "./voice-eleven";

let ready: boolean | null = null;
let loading: Promise<void> | null = null;

export function refreshStudio(): Promise<void> {
  if (loading) return loading;
  if (client.demo) return Promise.resolve();
  loading = client.call<{ ready: boolean }>("studio.status").then((s) => { ready = !!s.ready; }).catch(() => { ready = false; }).finally(() => { loading = null; });
  return loading;
}

client.on("authenticated", () => { void refreshStudio(); });

/** Is VoiceStudio with the JARVIS voice running on a reachable PC? (last known state; speaking never waits for it) */
export function studioReady(): boolean {
  if (ready === null) { void refreshStudio(); return false; }
  return ready && client.status.phase === "online" && client.status.auth === "ok";
}

function blob(base64: string): Blob {
  const bin = atob(base64), b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return new Blob([b], { type: "audio/mpeg" });
}

/** Speak with VoiceStudio. Resolves false when the device should use its own voice instead. */
/** The first sentence is made and played at once while the PC already makes the rest – JARVIS starts talking much sooner on long answers. */
export async function speakStudio(text: string, isCurrent: () => boolean, onStart: () => void, onEnd: () => void): Promise<boolean> {
  const all = sentences(text), chunks = all.length > 1 ? [all[0], all.slice(1).join(" ")] : [text];
  const make = (t: string) => client.call<{ base64: string; mime: string; volume: number }>("studio.speak", { text: t });
  let next: Promise<{ base64: string; mime: string; volume: number }> | null = make(chunks[0]);
  try {
    for (let i = 0; i < chunks.length; i++) {
      const r = await next!;
      if (!isCurrent()) return true;
      next = i + 1 < chunks.length ? make(chunks[i + 1]) : null;
      next?.catch(() => undefined);
      const last = i === chunks.length - 1;
      const ended = new Promise<void>((res) => {
        void playElevenBlob(blob(r.base64), isCurrent, i === 0 ? onStart : () => undefined, () => { if (last) onEnd(); res(); }, r.volume).then((ok) => { if (!ok) res(); });
      });
      await ended;
      if (!isCurrent()) return true;
    }
    return true;
  } catch {
    ready = false;
    window.setTimeout(() => { void refreshStudio(); }, 30_000);
    return false;
  }
}
