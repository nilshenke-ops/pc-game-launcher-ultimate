// The last things that went wrong in this window. They are kept in memory only and are shown in the report a person can copy.
const seen: string[] = [];
export const KEPT = 8;
/** Addresses are cut: the link of a room must never end up in a report. */
export const plain = (x: string) => x.replace(/\b(?:https?|wss?|blob):\/\/\S+/g, (u) => u.split(/[?#]/)[0].split("/").pop() || "…").slice(0, 200);
export function trouble(what: unknown) {
  const text = plain(what instanceof Error ? `${what.name}: ${what.message}` : String(what)); if (!text || seen.at(-1) === text) return;
  seen.push(text); if (seen.length > KEPT) seen.shift();
}
export const troubles = (): readonly string[] => seen;
export function watchTrouble() {
  const a = (e: ErrorEvent) => trouble(e.error ?? e.message), b = (e: PromiseRejectionEvent) => trouble(e.reason);
  window.addEventListener("error", a); window.addEventListener("unhandledrejection", b);
  return () => { window.removeEventListener("error", a); window.removeEventListener("unhandledrejection", b); };
}
