// Who this device is – found out by the page itself: model of the phone, kind of computer, browser. No typing, no question.
const readJson = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? "null") as T | null; } catch { return null; } };
const writeJson = (k: string, v: unknown) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };

export type OwnKind = "phone" | "tablet" | "pc" | "laptop" | "console" | "tv" | "nas";
export interface OwnDevice { name: string; kind: OwnKind; app: string }
interface Hints { model?: string; platform?: string; platformVersion?: string; mobile?: boolean; formFactors?: string[] }

/** Samsung only says its order number; the well-known ones get their name. */
const SAMSUNG: [RegExp, string][] = [
  [/^SM-S93([1678])/, "Galaxy S25"], [/^SM-S92([168])/, "Galaxy S24"], [/^SM-S91([168])/, "Galaxy S23"], [/^SM-S90([168])/, "Galaxy S22"], [/^SM-G99([168])/, "Galaxy S21"],
];
const EXTRA: Record<string, string> = { 1: "", 6: "+", 8: " Ultra", 7: " Edge" };
const FOLD: Record<string, string> = { F966: "Galaxy Z Fold7", F766: "Galaxy Z Flip7", F956: "Galaxy Z Fold6", F741: "Galaxy Z Flip6", F946: "Galaxy Z Fold5", F731: "Galaxy Z Flip5", F936: "Galaxy Z Fold4", F721: "Galaxy Z Flip4" };
export function modelName(model: string): string {
  const m = model.trim(); if (!m || m === "K") return "";                      // "K" is what browsers say when they keep the model to themselves
  for (const [rx, name] of SAMSUNG) { const h = rx.exec(m); if (h) return name + (EXTRA[h[1]] ?? ""); }
  const a = /^SM-A(\d\d)\d/.exec(m); if (a) return `Galaxy A${Number(a[1])}`;
  const f = /^SM-(F\d{3})/.exec(m); if (f && FOLD[f[1]]) return FOLD[f[1]];
  if (/^SM-[XTP]\d/.test(m)) return "Galaxy Tab";
  return m.replace(/^(Google|Samsung) /i, "").slice(0, 40);
}

export function describeDevice(ua: string, h: Hints = {}, touch = 0): OwnDevice {
  const app = /NexusAndroid\//.test(ua) ? "Nexus-App" : /Edg(A|iOS)?\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /CriOS|Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) return { name: "iPad", kind: "tablet", app };
  if (/iPhone/.test(ua)) return { name: "iPhone", kind: "phone", app };
  if (/Android/.test(ua) || h.platform === "Android") {
    const model = modelName(h.model || (/Android [\d.]+; ([^;)]+?)(?: Build\/[^;)]*)?[;)]/.exec(ua)?.[1] ?? "").replace(/^(Mobile|Tablet|wv|rv:.*)$/, ""));
    const tablet = h.formFactors?.includes("Tablet") || /Tab|Pad|Tablet/.test(model) || (!/Mobile/.test(ua) && h.mobile !== true);
    return { name: model || (tablet ? "Android-Tablet" : "Android-Handy"), kind: tablet ? "tablet" : "phone", app };
  }
  if (/Xbox/.test(ua)) return { name: "Xbox", kind: "console", app };
  if (/PlayStation/.test(ua)) return { name: "PlayStation", kind: "console", app };
  if (/SMART-TV|SmartTV|Tizen|Web0S|HbbTV/.test(ua)) return { name: "Fernseher", kind: "tv", app };
  if (/Windows/.test(ua)) return { name: Number(h.platformVersion?.split(".")[0]) >= 13 ? "Windows 11-PC" : "Windows-PC", kind: "pc", app };
  if (/CrOS/.test(ua)) return { name: "Chromebook", kind: "laptop", app };
  if (/Macintosh/.test(ua)) return { name: "Mac", kind: "laptop", app };
  if (/Linux/.test(ua)) return { name: "Linux-PC", kind: "pc", app };
  return { name: "Browser", kind: "pc", app };
}

const KEY = "pgl.device";
interface Stored { id: string; auto?: OwnDevice; name?: string; exact?: boolean; place?: string }
function stored(): Stored {
  const s = readJson<Stored>(KEY); if (s && /^[0-9a-f]{32}$/.test(s.id)) return s;
  const n: Stored = { id: Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("") }; writeJson(KEY, n); return n;
}
export const ownDevice = () => stored();
export const setOwnDevice = (p: Partial<Stored>) => writeJson(KEY, { ...stored(), ...p });
/** Signed out from elsewhere: signing in again is a new start with a new number. */
export const newDeviceNumber = () => { const { auto, name } = stored(); writeJson(KEY, null); setOwnDevice({ auto, name }); };

/** Asks the browser for the details it does not say by itself (model, version). */
export async function detectDevice(): Promise<OwnDevice> {
  const d = (navigator as { userAgentData?: { platform?: string; mobile?: boolean; getHighEntropyValues(h: string[]): Promise<Hints> } }).userAgentData;
  let h: Hints = { platform: d?.platform, mobile: d?.mobile };
  try { h = { ...h, ...(await d?.getHighEntropyValues(["model", "platformVersion", "formFactors"])) }; } catch { /* the browser keeps it to itself */ }
  const auto = describeDevice(navigator.userAgent, h, navigator.maxTouchPoints); if (JSON.stringify(stored().auto) !== JSON.stringify(auto)) setOwnDevice({ auto }); return auto;
}
/** The name other parts of the app use for this device (pairing list, waiting changes). */
export const deviceNameNow = () => { if (typeof navigator === "undefined") return "Browser"; const s = stored(); return s.name || s.auto?.name || describeDevice(navigator.userAgent, {}, navigator.maxTouchPoints).name; };
