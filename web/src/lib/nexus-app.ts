// The Nexus app for Android around this page (android/…/MainActivity.java): one message channel, only there and only for our own address.
export interface AppPort { postMessage(s: string): void; onmessage: ((e: { data: string }) => void) | null }
declare global { interface Window { NexusLan?: AppPort } }
export interface AppAnswer { id: number; ok: boolean; error?: string | null; ms?: number }
const wait = new Map<number, (a: AppAnswer) => void>(); let next = 1;
let push: ((m: { lan: string; d?: string }) => void) | null = null;
export const inApp = () => typeof window !== "undefined" && !!window.NexusLan;
/** What the app says by itself (the direct way to the PC). */
export const onAppPush = (f: typeof push) => { push = f; };
function port(): AppPort {
  const p = window.NexusLan!;
  p.onmessage = (e) => { try { const a = JSON.parse(e.data) as AppAnswer & { lan?: string; d?: string }; if (a.lan) push?.({ lan: a.lan, d: a.d }); else { wait.get(a.id)?.(a); wait.delete(a.id); } } catch { /* not ours */ } };
  return p;
}
export function askApp(q: Record<string, unknown>): Promise<AppAnswer> {
  const p = port(), id = next++;
  return new Promise((ok) => { wait.set(id, ok); p.postMessage(JSON.stringify({ ...q, id })); setTimeout(() => { if (wait.delete(id)) ok({ id, ok: false, error: "send" }); }, 15_000); });
}
export const tellApp = (q: Record<string, unknown>) => port().postMessage(JSON.stringify(q));

/** While a call runs the app shows a notice and may keep using the microphone with the screen off (from 1.8.0). */
export const appCall = (on: boolean, name = "") => { if (inApp()) { try { tellApp({ do: "call", on, name }); } catch { /* older app */ } } };

/** The app before 1.5.0 has no file chooser: a tap on "attach a picture" does nothing there. */
export const cannotPick = (app: { versionCode(): number } | undefined) => { try { return !!app && app.versionCode() < 8; } catch { return false; } };
/** In such an old app every file field says what to do and starts the update check, instead of staying silent. */
export function watchFilePicks(tell: () => void) {
  if (typeof window === "undefined" || !cannotPick(window.JarvisApp)) return;
  document.addEventListener("click", (e) => { const x = e.target; if (x instanceof HTMLInputElement && x.type === "file") { e.preventDefault(); tell(); window.JarvisApp?.checkForUpdates(); } }, true);
}
