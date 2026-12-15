// Power saving (3.117): the glass blur, glows and endless background animations keep the phone's GPU busy all the time –
// open for a while (or next to a game) the phone gets hot and the battery drains fast. So the light rendering switches on by
// itself on touch devices, with "data saver" and when the battery is low and not charging. Per device: Settings → "Leistung".
export type PerfMode = "auto" | "full" | "save";
const KEY = "pgl.perf";
let batteryLow = false;
let started = false;
const listeners = new Set<() => void>();

export function perfMode(): PerfMode {
  try { const v = localStorage.getItem(KEY); return v === "full" || v === "save" ? v : "auto"; } catch { return "auto"; }
}
export function setPerfMode(m: PerfMode) {
  try { if (m === "auto") localStorage.removeItem(KEY); else localStorage.setItem(KEY, m); } catch { /* blocked */ }
  listeners.forEach((l) => l());
}
export const onPerfChange = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

/** Is this a phone or tablet (touch first, no mouse)? */
export const touchDevice = () => typeof matchMedia === "function" && matchMedia("(hover: none) and (pointer: coarse)").matches;
const dataSaver = () => !!(navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;

/** True when the light rendering should be on because of the device, whatever the design setting says. */
export function perfLite(): boolean {
  const m = perfMode();
  if (m === "full") return false;
  if (m === "save") return true;
  return touchDevice() || dataSaver() || batteryLow;
}

/** Watches the battery (where the browser tells) and calls `fn` when "low" changes. Call once. */
export function startPerfWatch(fn: () => void) {
  if (started) return; started = true;
  listeners.add(fn);
  try {
    const nav = navigator as unknown as { getBattery?: () => Promise<{ level: number; charging: boolean; addEventListener: (e: string, f: () => void) => void }> };
    void nav.getBattery?.().then((b) => {
      const upd = () => { const low = !b.charging && b.level <= 0.4; if (low !== batteryLow) { batteryLow = low; listeners.forEach((l) => l()); } };
      upd(); b.addEventListener("levelchange", upd); b.addEventListener("chargingchange", upd);
    }).catch(() => undefined);
  } catch { /* no battery API */ }
}
