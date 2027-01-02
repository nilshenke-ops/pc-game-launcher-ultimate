// A file straight from one device to another (WebRTC data channel): for clips in a group. Who wants it makes the offer, who has it answers and sends.
import { ICE_SERVERS } from "./friend-call";
import { gathered } from "./friend-direct";
const PIECE = 16 * 1024, HIGH = 1024 * 1024, WAIT = 20_000;
const fresh = () => new RTCPeerConnection({ iceServers: ICE_SERVERS });

export interface Fetching { sdp: string; answer: (sdp: string) => Promise<void>; done: Promise<Blob>; stop: () => void }
export async function wantFile(size: number, type: string, on: (part: number) => void): Promise<Fetching> {
  const pc = fresh(), ch = pc.createDataChannel("f"); ch.binaryType = "arraybuffer"; const parts: ArrayBuffer[] = []; let got = 0, timer = 0, ok!: (b: Blob) => void, no!: (e: Error) => void, over = false;
  const done = new Promise<Blob>((a, b) => { ok = a; no = b; }); done.catch(() => undefined);
  const end = (e?: Error) => { if (over) return; over = true; window.clearTimeout(timer); window.setTimeout(() => pc.close(), 300); if (e) no(e); else ok(new Blob(parts, { type })); };
  const alive = () => { window.clearTimeout(timer); timer = window.setTimeout(() => end(new Error("Die Übertragung ist stehen geblieben.")), WAIT); };
  ch.onmessage = (e) => { if (!(e.data instanceof ArrayBuffer) || over) return; parts.push(e.data); got += e.data.byteLength; alive(); on(Math.min(1, got / size)); if (got > size) end(new Error("Die Datei passt nicht.")); else if (got === size) { try { ch.send("ok"); } catch { /* closed */ } end(); } };
  ch.onclose = () => { if (got < size) end(new Error("Die Verbindung ist abgebrochen.")); };
  pc.onconnectionstatechange = () => { if (pc.connectionState === "failed") end(new Error("Die direkte Verbindung klappt in diesem Netz nicht.")); };
  await pc.setLocalDescription(await pc.createOffer()); await gathered(pc, 2500); alive();
  return { sdp: pc.localDescription!.sdp, answer: (sdp) => pc.setRemoteDescription({ type: "answer", sdp }), done, stop: () => end(new Error("")) };
}
/** Answers an offer and sends the file as soon as the line is there. */
export async function giveFile(offer: string, file: Blob): Promise<string> {
  const pc = fresh(); let t = window.setTimeout(() => pc.close(), 30_000);
  pc.ondatachannel = ({ channel: ch }) => {
    ch.binaryType = "arraybuffer"; ch.bufferedAmountLowThreshold = HIGH / 4; window.clearTimeout(t); ch.onclose = () => pc.close(); ch.onmessage = () => window.setTimeout(() => pc.close(), 500);
    const run = async () => { for (let i = 0; i < file.size; i += PIECE) { if (ch.readyState !== "open") return; if (ch.bufferedAmount > HIGH) await new Promise<void>((r) => { ch.onbufferedamountlow = () => r(); ch.addEventListener("close", () => r(), { once: true }); }); const b = await file.slice(i, i + PIECE).arrayBuffer(); if (ch.readyState !== "open") return; ch.send(b); } t = window.setTimeout(() => pc.close(), 60_000); };
    if (ch.readyState === "open") void run().catch(() => pc.close()); else ch.onopen = () => void run().catch(() => pc.close());
  };
  pc.onconnectionstatechange = () => { if (pc.connectionState === "failed") pc.close(); };
  await pc.setRemoteDescription({ type: "offer", sdp: offer }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc, 2500); return pc.localDescription!.sdp;
}
