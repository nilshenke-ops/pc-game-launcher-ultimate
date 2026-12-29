// The direct way to the PC in the same Wi-Fi when phone and PC are signed in to the same account – without the cloud. The network part is done by the
// Nexus app (android/…/LanLink.java) and the companion (Hosting/LanLink.cs); a browser cannot do it: pages may not listen in the network.
import { useSyncExternalStore } from "react";
import { hmacSha256, toHex, utf8 } from "./sha256";
import { askApp, inApp, onAppPush, tellApp } from "./nexus-app";

/** Looks like a WebSocket for lib/rpc.ts. */
export class LanSocket {
  readyState = 1; onmessage: ((e: { data: unknown }) => void) | null = null; onclose: ((e: { reason?: string }) => void) | null = null;
  send(d: string) { if (this.readyState === 1) tellApp({ do: "lan.send", d }); }
  close() { if (this.readyState !== 1) return; tellApp({ do: "lan.drop" }); this.gone(); }
  gone() { if (this.readyState === 3) return; this.readyState = 3; queueMicrotask(() => this.onclose?.({})); }
}
/** The network key: derived from the account's data key, which itself never leaves this place. Same rule as LanLink.KeyOf in the companion. */
export const lanKeyOf = (enc: string) => toHex(hmacSha256(utf8(enc), utf8("nexus-lan-v1")));

/** browser = no app; old = app without this function; off = nobody signed in; search = looking for the PC; on = connected. */
export type LanState = "browser" | "old" | "off" | "search" | "on";
let state: LanState = "browser"; const listeners = new Set<() => void>();
const set = (s: LanState) => { if (s !== state) { state = s; listeners.forEach((l) => l()); } };
export const lanState = () => state;
export const useLanState = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => state);

export function startLanLink(account: () => string | null, open: (s: LanSocket) => void) {
  if (!inApp()) return; let live: LanSocket | null = null, key = "";
  onAppPush((m) => {
    if (m.lan === "open") { live?.gone(); live = new LanSocket(); set("on"); open(live); }
    else if (m.lan === "msg" && m.d !== undefined) live?.onmessage?.({ data: m.d });
    else if (m.lan === "closed") { const s = live; live = null; set(key ? "search" : "off"); s?.gone(); }
  });
  const apply = () => {
    const enc = account(), k = enc ? lanKeyOf(enc) : ""; if (k === key && state !== "browser") return; key = k;
    if (live) { const s = live; live = null; s.gone(); }
    if (!k) { set("off"); tellApp({ do: "lan.off" }); return; }
    set("search"); void askApp({ do: "lan.on", key: k }).then((a) => { if (!a.ok && k === key) set("old"); });
  };
  apply(); window.addEventListener("pgl-account", apply);
}
