// The fast lane of the online rooms (3.213): action games send where everything is 30 times a second. That goes straight
// from device to device over an unordered WebRTC channel – a lost packet is simply replaced by the next one. The room of the
// cloud only introduces the two devices to each other and carries everything while (or where) no direct way exists.

/** Resolves when all own addresses are known (or after a few seconds with those found so far). */
export const gathered = (p: RTCPeerConnection, ms = 4000) => new Promise<void>((res) => {
  if (p.iceGatheringState === "complete") return res();
  const done = () => { clearTimeout(t); p.removeEventListener("icegatheringstatechange", chk); res(); };
  const chk = () => { if (p.iceGatheringState === "complete") done(); };
  const t = setTimeout(done, ms);
  p.addEventListener("icegatheringstatechange", chk);
});

export interface Signal { k: "o" | "a"; id: number; sdp: string }
export interface MeshPeer { seat: number; j?: number }
interface Link { seat: number; j?: number; id: number; pc: RTCPeerConnection; dc: RTCDataChannel; heard: number; tries: number; ping: number }
const ICE: RTCIceServer[] = [{ urls: "stun:stun.cloudflare.com:3478" }];
/** Nothing heard for this long: the direct way counts as dead and the room takes over. */
export const STALE_MS = 1500;
const now = () => Date.now();

export class PeerMesh {
  private links = new Map<number, Link>(); private me = -1; private peers: MeshPeer[] = []; private timer = 0; private closed = false;
  constructor(private signal: (to: number, s: Signal) => void, private onData: (from: number, text: string) => void) {}

  /** Who is in the room now. Of two devices the one with the lower seat makes the offer. */
  sync(peers: MeshPeer[], me: number) {
    if (typeof RTCPeerConnection === "undefined" || this.closed) return;
    this.me = me; this.peers = peers.filter((p) => p.seat !== me);
    for (const l of [...this.links.values()]) { const p = this.peers.find((x) => x.seat === l.seat); if (!p || p.j !== l.j) this.drop(l); }
    for (const p of this.peers) if (me < p.seat && !this.links.has(p.seat)) void this.offer(p, 0);
    if (!this.timer) this.timer = window.setInterval(() => this.beat(), 500);
  }
  up(seat: number) { const l = this.links.get(seat); return !!l && l.dc.readyState === "open" && now() - l.heard < STALE_MS; }
  /** Sends over the direct way; false when there is none right now. */
  send(seat: number, text: string): boolean { if (!this.up(seat)) return false; try { this.links.get(seat)!.dc.send(text); return true; } catch { return false; } }
  close() { this.closed = true; window.clearInterval(this.timer); this.timer = 0; for (const l of [...this.links.values()]) this.drop(l); }

  private drop(l: Link) { if (this.links.get(l.seat) === l) this.links.delete(l.seat); try { l.pc.close(); } catch { /* gone */ } }
  private beat() {
    for (const l of [...this.links.values()]) {
      if (l.dc.readyState === "open") { try { l.dc.send(""); } catch { /* closing */ } }
      if (now() - l.heard < (l.dc.readyState === "open" ? 6000 : 12_000)) continue;
      const p = this.peers.find((x) => x.seat === l.seat); this.drop(l);
      if (p && this.me < p.seat && l.tries < 3) void this.offer(p, l.tries + 1); // e.g. from WLAN to mobile data: find a new way
    }
  }
  private make(p: MeshPeer, id: number, tries: number): Link {
    const pc = new RTCPeerConnection({ iceServers: ICE }), dc = pc.createDataChannel("play", { negotiated: true, id: 9, ordered: false, maxRetransmits: 0 });
    const l: Link = { seat: p.seat, j: p.j, id, pc, dc, heard: now(), tries, ping: 0 };
    dc.onopen = () => { l.heard = now(); };
    dc.onmessage = (e) => { l.heard = now(); if (e.data && typeof e.data === "string" && e.data.length < 16_384 && this.links.get(p.seat) === l) this.onData(p.seat, e.data); };
    this.links.set(p.seat, l); return l;
  }
  private async offer(p: MeshPeer, tries: number) {
    const l = this.make(p, now() + Math.random(), tries);
    try { await l.pc.setLocalDescription(await l.pc.createOffer()); await gathered(l.pc, 2500); if (this.links.get(p.seat) === l) this.signal(p.seat, { k: "o", id: l.id, sdp: l.pc.localDescription!.sdp }); } catch { /* the room keeps carrying everything */ }
  }
  async take(from: number, s: Signal) {
    if (this.closed || typeof RTCPeerConnection === "undefined" || typeof s?.sdp !== "string" || !s.sdp.startsWith("v=0")) return;
    try {
      if (s.k === "a") { const l = this.links.get(from); if (l && l.id === s.id && l.pc.signalingState === "have-local-offer") { l.heard = now(); await l.pc.setRemoteDescription({ type: "answer", sdp: s.sdp }); } return; }
      if (s.k !== "o") return;
      const old = this.links.get(from); if (old) this.drop(old);
      const l = this.make(this.peers.find((x) => x.seat === from) ?? { seat: from }, s.id, 0);
      await l.pc.setRemoteDescription({ type: "offer", sdp: s.sdp }); await l.pc.setLocalDescription(await l.pc.createAnswer()); await gathered(l.pc, 2500);
      if (this.links.get(from) === l) this.signal(from, { k: "a", id: s.id, sdp: l.pc.localDescription!.sdp });
    } catch { /* the room keeps carrying everything */ }
  }
}
