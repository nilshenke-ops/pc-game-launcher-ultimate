// "Freunde finden": everybody with an account here who wants to be found, and friend requests (cloud-account-worker/src/people.js).
import { useEffect, useSyncExternalStore } from "react";
import { cloudCall } from "./cloud-sync";
import { addPerson, myCode, startFriendsLive } from "./friends-live";
import { setPlayerName } from "./play-online";
import { readJson } from "./rpc";

export interface Person { user: string; name: string }
export interface Ask extends Person { at: number }
export interface Me { name: string; hidden: boolean }
export const signedIn = () => !!readJson<{ cloud?: boolean }>("pgl.designAccount")?.cloud;

let box: Ask[] = []; const listeners = new Set<() => void>();
const setBox = (b: Ask[]) => { if (JSON.stringify(b) === JSON.stringify(box)) return; box = b; listeners.forEach((l) => l()); };
export const useAsks = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => box);

export async function findPeople(q: string): Promise<{ me: Me; list: Person[] }> { const r = await cloudCall("people", { q }) as unknown as { me: Me; list: Person[] }; setPlayerName(r.me.name); return r; }
export async function saveMe(p: Partial<Me>): Promise<Me> { const r = await cloudCall("peopleme", p) as unknown as Me; setPlayerName(r.name); startFriendsLive(); return { name: r.name, hidden: r.hidden }; }
export const askFriend = (to: string) => cloudCall("friendask", { to, code: myCode() });
/** Looks for new requests, and takes over the friends who said yes. Returns the names of new friends. */
export async function checkBox(): Promise<string[]> {
  if (!signedIn()) { setBox([]); return []; }
  const r = await cloudCall("friendbox", {}) as unknown as { in: Ask[]; done: (Person & { code: string })[] };
  setBox(Array.isArray(r.in) ? r.in : []);
  const got = (r.done ?? []).filter((d) => !addPerson(d.code, d.name, d.user));
  if (got.length) await cloudCall("friendbox", { got: got.map((d) => d.user) });
  return got.map((d) => d.name);
}
export async function answerAsk(a: Ask, ok: boolean) {
  const r = await cloudCall("friendreply", { who: a.user, ok, ...(ok ? { code: myCode() } : {}) }) as unknown as { code?: string; name?: string };
  if (ok && r.code) { const err = addPerson(r.code, r.name ?? a.name, a.user); if (err) throw new Error(err); }
  setBox(box.filter((x) => x.user !== a.user));
}
/** While the friends page is open: every 20 seconds. */
export function useFriendBox(onNew: (names: string[]) => void) {
  useEffect(() => { const go = () => { if (document.visibilityState === "visible" && signedIn()) void checkBox().then((n) => { if (n.length) onNew(n); }).catch(() => undefined); }; go(); const timer = window.setInterval(go, 20_000); return () => window.clearInterval(timer); }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
