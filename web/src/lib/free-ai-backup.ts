// A second free AI without account for the moments when the first one (Pollinations) is busy: LLM7 (https://api.llm7.io, OpenAI-compatible,
// open to browsers, the token "unused" is the anonymous access). Only the question, the last turns and – for a picture question – the
// shrunk pictures are sent; no key, no PC data. It only answers when the first service could not (limit / down).

import { buildMessages, cleanAnswer, FreeAiError, freeAiConsent, looksLikePaymentNotice, type Turn } from "./free-ai";

export const BACKUP_URL = "https://api.llm7.io/v1/chat/completions";
export const BACKUP_NAME = "LLM7 (kostenlos, ohne Konto)";
let pausedUntil = 0;
export const resetBackupPause = () => { pausedUntil = 0; };

export async function askBackupAi(question: string, opts: { history?: Turn[]; images?: string[]; fetcher?: typeof fetch; signal?: AbortSignal; timeoutMs?: number; now?: number } = {}): Promise<{ text: string; model: string }> {
  if (freeAiConsent() !== "yes") throw new FreeAiError("Die freie KI ohne PC ist auf diesem Gerät nicht erlaubt.");
  if (pausedUntil > (opts.now ?? Date.now())) throw new FreeAiError("Der zweite freie Dienst (LLM7) ist gerade aufgebraucht.");
  const messages: { role: string; content: unknown }[] = buildMessages(question, opts.history);
  const seeing = !!opts.images?.length;
  if (seeing) { const last = messages[messages.length - 1]; messages[messages.length - 1] = { role: last.role, content: [{ type: "text", text: question }, ...opts.images!.map((url) => ({ type: "image_url", image_url: { url } }))] }; }
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), opts.timeoutMs ?? (seeing ? 45_000 : 20_000));
  opts.signal?.addEventListener("abort", () => ctl.abort(), { once: true });
  let res: Response;
  try {
    res = await (opts.fetcher ?? fetch)(BACKUP_URL, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer unused" }, body: JSON.stringify({ model: "default", messages, max_tokens: seeing ? 700 : 400 }), signal: ctl.signal, referrerPolicy: "no-referrer", credentials: "omit" });
  } catch {
    if (opts.signal?.aborted) throw new FreeAiError("Abgebrochen.");
    throw new FreeAiError(ctl.signal.aborted ? "Der zweite freie Dienst (LLM7) hat zu lange gebraucht." : "Der zweite freie Dienst (LLM7) ist nicht erreichbar.");
  } finally { clearTimeout(timer); }
  if (res.status === 429 || res.status === 402) { pausedUntil = (opts.now ?? Date.now()) + 10 * 60_000; throw new FreeAiError("Der zweite freie Dienst (LLM7) ist gerade ausgelastet.", res.status); }
  if (!res.ok) throw new FreeAiError(`Der zweite freie Dienst (LLM7) hat nicht geantwortet (Fehler ${res.status}).`, res.status);
  let data: { choices?: { message?: { content?: unknown } }[]; model?: unknown; usage?: { completion_tokens?: unknown } };
  try { data = await res.json(); } catch { throw new FreeAiError("Unerwartete Antwort des zweiten freien Dienstes (LLM7)."); }
  const c = data.choices?.[0]?.message?.content;
  const text = typeof c === "string" ? cleanAnswer(c) : "";
  const used = data.usage?.completion_tokens;
  if (!text || looksLikePaymentNotice(text, typeof used === "number" ? used : -1)) throw new FreeAiError("Der zweite freie Dienst (LLM7) hat keine Antwort geliefert.");
  return { text, model: typeof data.model === "string" ? data.model.slice(0, 40) : "" };
}
