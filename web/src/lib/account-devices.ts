// "Angemeldete Geräte": every device that uses this account, with its own name, the place and when it was last there. The cloud keeps the list
// (cloud-account-worker/src/devices.js); name and exact place are sealed with the account's key.
import { useEffect, useSyncExternalStore } from "react";
import { client, readJson, writeJson } from "./rpc";
import { cloudCall, setDeviceReporter } from "./cloud-sync";
import { openBlob, sealBlob } from "./cloud-seal";
import { session } from "./design-account";
import { detectDevice, ownDevice, setOwnDevice } from "./device-id";
import { mergePcs, toDevice, type AccountDevice, type Info, type RawDevice } from "./device-list";
import { whereAmI } from "./place";

export type { AccountDevice } from "./device-list";
interface State { list: AccountDevice[] | null; error: string }
let state: State = { list: null, error: "" }, owner = ""; const listeners = new Set<() => void>();
const set = (p: Partial<State>) => { state = { ...state, ...p }; listeners.forEach((l) => l()); };

const LAST_KEY = "pgl.accountDevices";
let told = "", toldAt = 0;
async function ownInfo(): Promise<Info> {
  const auto = await detectDevice(), me = ownDevice();
  if (me.exact) { const p = await whereAmI(); if (p === "denied") setOwnDevice({ exact: false, place: undefined }); else if (p !== "unknown") setOwnDevice({ place: p }); }
  const now = ownDevice(), pc = client.status.me?.isLocal ? client.status.hello?.info?.pcName : undefined;
  return { ...auto, name: now.name || auto.name, ...(now.exact && now.place ? { place: now.place } : {}), ...(pc ? { pc: now.name || pc } : {}) };
}
async function call(force: boolean) {
  const s = session(); if (!s?.cloud) return;
  if (!force && Date.now() - toldAt < 600_000) return; toldAt = Date.now();
  const info = JSON.stringify(await ownInfo()), key = s.user + info, fresh = told !== key;
  const r = await cloudCall("devices", fresh ? { me: { dev: ownDevice().id, info: await sealBlob(s.enc, info) } } : {}) as unknown as { now: number; list: RawDevice[] };
  told = key;
  if (session()?.user !== s.user) return;
  const list = await Promise.all((Array.isArray(r.list) ? r.list : []).map(async (d) => { let i: Info | null = null; try { if (d.info) i = JSON.parse(await openBlob(s.enc, d.info)) as Info; } catch { /* sealed with an older password */ } return toDevice(d, i, r.now); }));
  owner = s.user; set({ list: mergePcs(list), error: "" }); writeJson(LAST_KEY, { user: s.user, list: state.list });
}
/** After a sync round: this device says who it is (once, when something changed, and every ten minutes). */
export const startDeviceReports = () => setDeviceReporter(() => { void call(false).catch(() => { toldAt = 0; }); });
export async function loadDevices() { try { await call(true); } catch (e) { set({ error: (e as Error).message }); } }
export async function dropDevice(d: AccountDevice | "others") { if (d === "others") await cloudCall("devicedrop", { others: true }); else for (const id of d.ids) await cloudCall("devicedrop", { id }); await loadDevices(); }
export async function renameOwn(name: string) { setOwnDevice({ name: name.trim().slice(0, 40) || undefined }); await loadDevices(); }
/** Turns the exact place on or off. Returns why it did not work. */
export async function setExactPlace(on: boolean): Promise<"" | "denied" | "unknown"> {
  if (on) { const p = await whereAmI(); if (p === "denied" || p === "unknown") return p; setOwnDevice({ exact: true, place: p }); } else setOwnDevice({ exact: false, place: undefined });
  await loadDevices(); return "";
}
export function useAccountDevices(): State {
  const s = useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => state), user = session()?.cloud ? session()!.user : "";
  useEffect(() => { if (!user) return; const go = () => { if (document.visibilityState === "visible") void loadDevices(); }; go(); const timer = window.setInterval(go, 30_000); document.addEventListener("visibilitychange", go); return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", go); }; }, [user]);
  if (user && owner === user) return s;
  // Without the cloud: the list as it was last seen here – nobody is called online then.
  const last = readJson<{ user: string; list: AccountDevice[] }>(LAST_KEY); return { list: user && s.error && !/falsch/i.test(s.error) && last?.user === user && Array.isArray(last.list) ? last.list.map((d) => ({ ...d, online: false })) : null, error: s.error };
}
