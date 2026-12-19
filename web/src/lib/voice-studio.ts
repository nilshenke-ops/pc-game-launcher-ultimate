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
export async function speakStudio(text: string, isCurrent: () => boolean, onStart: () => void, onEnd: () => void): Promise<boolean> {
  try {
    const r = await client.call<{ base64: string; mime: string; volume: number }>("studio.speak", { text });
    if (!isCurrent()) return true;
    return await playElevenBlob(blob(r.base64), isCurrent, onStart, onEnd, r.volume);
  } catch {
    ready = false;
    window.setTimeout(() => { void refreshStudio(); }, 30_000);
    return false;
  }
}
