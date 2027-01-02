// The phone's screen in a call. A browser on a phone cannot give it out, the Nexus app for Android can (android/…/Screen.java): it hands over pictures
// (JPEG) and, from Android 10, the sound of games and videos (16 bit, 48 kHz, mono); here they become an ordinary screen share. One picture is asked
// for at a time, so a slow phone sends fewer pictures instead of falling behind.
import { askApp, inApp, onAppScreen, tellApp } from "./nexus-app";
export const appSharesScreen = () => { try { return inApp() && (window.JarvisApp?.versionCode() ?? 0) >= 13; } catch { return false; } };
interface Gen extends MediaStreamTrack { writable: WritableStream<unknown> }
const generator = (kind: "video" | "audio"): Gen | null => { const G = (globalThis as unknown as { MediaStreamTrackGenerator?: new (o: { kind: string }) => Gen }).MediaStreamTrackGenerator; try { return G ? new G({ kind }) : null; } catch { return null; } };

export async function pickAppScreen(): Promise<MediaStream> {
  const a = await askApp({ do: "screen.start" }, 120_000); if (!a.ok) throw new DOMException(a.error ?? "", a.error === "no" ? "NotAllowedError" : "NotReadableError");
  const gen = generator("video"), snd = generator("audio"), out = gen?.writable.getWriter(), ear = snd?.writable.getWriter();
  const canvas = gen ? null : document.createElement("canvas"), g = canvas?.getContext("2d"); if (canvas) { canvas.width = 720; canvas.height = 1280; }
  const track = gen ?? canvas!.captureStream(20).getVideoTracks()[0], stream = new MediaStream(snd ? [track, snd] : [track]);
  let last: ImageBitmap | null = null, over = false, at = 0, heard = 0;
  const show = () => { if (!last || over) return; at = performance.now(); if (out) { const f = new VideoFrame(last, { timestamp: Math.round(at * 1000) }); void out.write(f).catch(() => f.close()); } else if (canvas && g) { if (canvas.width !== last.width || canvas.height !== last.height) { canvas.width = last.width; canvas.height = last.height; } g.drawImage(last, 0, 0); } };
  const end = (tell: boolean) => { if (over) return; over = true; window.clearInterval(beat); onAppScreen(null); last?.close(); void out?.close().catch(() => undefined); void ear?.close().catch(() => undefined); if (tell) tellApp({ do: "screen.stop" }); else { const f = track.onended; track.stop(); f?.call(track, new Event("ended")); } };
  // A screen on which nothing moves sends nothing: whoever joins late still needs a picture. And a share that was stopped here stops the phone's recording.
  const beat = window.setInterval(() => { if (track.readyState === "ended") end(true); else if (performance.now() - at > 900) show(); }, 300);
  onAppScreen((kind, data) => {
    if (kind === "end") { end(false); return; }
    if (kind === "sound") { if (!ear || !data || over) return; const n = data.byteLength >> 1; if (!n) return; heard ||= performance.now() * 1000; try { void ear.write(new AudioData({ format: "s16", sampleRate: 48_000, numberOfChannels: 1, numberOfFrames: n, timestamp: Math.round(heard), data })).catch(() => undefined); heard += n / 0.048; } catch { /* without sound */ } return; }
    void createImageBitmap(new Blob([data!], { type: "image/jpeg" })).then((b) => { if (over) { b.close(); return; } last?.close(); last = b; show(); }, () => undefined).finally(() => { if (!over) tellApp({ do: "screen.next" }); });
  });
  tellApp({ do: "screen.next" }); return stream;
}
