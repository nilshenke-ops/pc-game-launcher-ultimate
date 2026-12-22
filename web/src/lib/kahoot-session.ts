// Session reservation and addresses for the Kahoot bots: the browser asks our worker for the Kahoot session
// token/challenge (it cannot read Kahoot's session header cross-origin and needs CORS for the disconnect call).
// The bot WebSocket itself goes directly to kahoot.it: browsers may open WebSockets cross-origin and Kahoot accepts
// the app's origin. The worker relay is not used for the bots because outbound Worker WebSockets lost Kahoot's
// login frames in production.
import { cloudApi } from "./cloud-account";

export const validPin = (pin: string) => /^\d{4,10}$/.test(pin);

export interface KahootSession { token: string; challenge: string; namerator: boolean }
export type SessionErrorCode = "service" | "not-found" | "invalid-pin" | "rate-limited";

export class BotError extends Error {
  constructor(public readonly code: SessionErrorCode, message?: string) { super(message || code); this.name = "BotError"; }
}

/** Reserves a Kahoot session through the worker (the only call that cannot happen directly in the browser). */
export async function fetchKahootSession(pin: string, fetchImpl: typeof fetch = fetch, base: string | null = cloudApi()): Promise<KahootSession> {
  if (!validPin(pin)) throw new BotError("invalid-pin");
  if (!base) throw new BotError("service");
  let res: Response;
  try {
    res = await fetchImpl(`${base}/api/kahoot/session?pin=${encodeURIComponent(pin)}`, { headers: { Accept: "application/json" } });
  } catch {
    throw new BotError("service");
  }
  let data: { ok?: boolean; token?: string; challenge?: string; namerator?: boolean; error?: string } = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  if (res.status === 404 || data.error === "not-found") throw new BotError("not-found");
  if (res.status === 400 || data.error === "invalid-pin") throw new BotError("invalid-pin");
  if (res.status === 429 || data.error === "rate-limited") throw new BotError("rate-limited");
  if (!res.ok || data.ok !== true || typeof data.token !== "string" || typeof data.challenge !== "string") throw new BotError("service");
  return { token: data.token, challenge: data.challenge, namerator: !!data.namerator };
}

/**
 * Asks the worker to release the old controller at Kahoot after a lost connection; without it a relogin is rejected
 * with RESTART while the old registration still exists. Best effort: a failed request must not stop the reconnect.
 */
export async function disconnectKahootSession(
  pin: string,
  token: string,
  cid: string,
  cometSessionId: string,
  fetchImpl: typeof fetch = fetch,
  base: string | null = cloudApi(),
): Promise<void> {
  if (!base) throw new BotError("service");
  let res: Response;
  try {
    res = await fetchImpl(`${base}/api/kahoot/disconnect`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ pin, token, cid, cometSessionId }),
    });
  } catch {
    throw new BotError("service");
  }
  if (!res.ok) throw new BotError(res.status === 429 ? "rate-limited" : "service");
}

/** Direct WebSocket address of Kahoot's CometD endpoint for one bot. */
export function kahootSocketUrl(pin: string, token: string): string {
  return `wss://kahoot.it/cometd/${encodeURIComponent(pin)}/${encodeURIComponent(token)}`;
}

/** WebSocket address of the worker relay: <base>/api/kahoot/ws?pin=…&token=… (ws:// for an http base). */
export function botSocketUrl(base: string | null, pin: string, token: string): string | null {
  if (!base) return null;
  let u: URL;
  try { u = new URL(base); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  u.protocol = u.protocol === "http:" ? "ws:" : "wss:";
  u.pathname = `${u.pathname.replace(/\/+$/, "")}/api/kahoot/ws`;
  u.search = `?pin=${encodeURIComponent(pin)}&token=${encodeURIComponent(token)}`;
  u.hash = "";
  return u.toString();
}
