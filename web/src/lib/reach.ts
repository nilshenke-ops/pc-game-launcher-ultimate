// "Erreichbar bleiben" in the Nexus app for Android (from 1.10.0): with the app closed the phone itself stays in our presence room (android/…/Reach.java),
// rings for calls and keeps messages until the page is open again. The same service shows messages of the PC ("Download fertig"): the PC sends them
// encrypted with a key only it and this phone have, through a room that only passes messages on.
import { askApp, inApp } from "./nexus-app";
import { newRoomCode } from "./play-online";
import { client, readJson, writeJson } from "./rpc";
const KEY = "pgl.app.reach", PC = "pgl.app.pcpush";
export const appReach = () => { try { return inApp() && (window.JarvisApp?.versionCode() ?? 0) >= 13; } catch { return false; } };
export const reachOn = () => readJson<boolean>(KEY) === true;
export interface PcPush { room: string; key: string; cats: string[] }
export const pcPush = () => readJson<PcPush>(PC);
interface Who { code: string; name: string; friends: { c: string; n: string }[] }
let who: Who | null = null, hidden = false;
/** "Online sichtbar" is off: then the phone does not show up either. */
export const hideReach = (h: boolean) => { hidden = h; };
/** Who we are and who may ring – the phone needs both while the page is closed. */
export async function tellReach(w: Who | null = who, ask = false): Promise<boolean> {
  who = w; const p = pcPush(); const a = await askApp({ do: "reach", ...(!reachOn() || hidden ? { on: false } : w ? { on: true } : {}), code: w?.code ?? "", name: w?.name ?? "", friends: w?.friends ?? [], pcRoom: p?.room ?? "", pcKey: p?.key ?? "", ask }); return a.may !== false;
}
export async function setReach(on: boolean): Promise<boolean> { writeJson(KEY, on); return tellReach(who, on); }
export interface Took { call: { m: unknown; from: number; take: boolean } | null; box: unknown[] }
export async function takeReach(): Promise<Took | null> { const a = await askApp({ do: "reach.take" }); try { const d = JSON.parse(a.data ?? "") as Took; return Array.isArray(d.box) ? d : null; } catch { return null; } }

const hex = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
/** Messages of the PC in the app. Needs the PC once, to give it the key. */
export async function pcPushOn(cats: string[]): Promise<boolean> {
  const p: PcPush = { room: pcPush()?.room ?? newRoomCode(), key: pcPush()?.key ?? hex(), cats };
  await client.call("push.subscribeApp", { room: p.room, key: p.key, categories: cats }); writeJson(PC, p); return tellReach(who, true);
}
export async function pcPushOff() { const p = pcPush(); writeJson(PC, null); await tellReach(); if (p) await client.call("push.unsubscribe", { endpoint: "app:" + p.room }).catch(() => undefined); }
