// "Best within 20 seconds": the time counts from the moment the question was sent, whatever JARVIS does before he asks an AI.
import { sentences } from "./answer-fit";

/** 20 seconds are the aim; an answer that is not there by then may still come, up to LONGEST. */
export const MAX_ANSWER_MS = 20_000, LONGEST = 90_000;
let started = 0;
export const startClock = (now = Date.now()) => { started = now; };
/** What is left of the 20 seconds; a question that did not start the clock (the island) has all of them. */
export const timeLeft = (now = Date.now()) => (now - started > MAX_ANSWER_MS + 5000 ? MAX_ANSWER_MS : Math.max(3000, MAX_ANSWER_MS - (now - started)));

/** What was written until the limit, up to the last whole sentence; "" if there is none. */
export function wholeSentences(part: string): string {
  const l = sentences(part); if (l.length && !/[.!?…]["“”)]?$/.test(l[l.length - 1])) l.pop();
  return l.join(" ");
}
/** Runs a task with an end: after `ms` it is cancelled and `late(textSoFar)` answers instead. */
export async function within<T>(ms: number, outer: AbortSignal | undefined, run: (signal: AbortSignal, part: (text: string) => void) => Promise<T>, late: (soFar: string) => T): Promise<T> {
  const ctl = new AbortController(), stop = () => ctl.abort(); let soFar = "", timer: ReturnType<typeof setTimeout> | undefined;
  outer?.addEventListener("abort", stop, { once: true }); if (outer?.aborted) stop();
  const task = run(ctl.signal, (x) => { soFar = x; });
  task.catch(() => {});
  try { return await Promise.race([task, new Promise<T>((res, rej) => { timer = setTimeout(() => { try { res(late(soFar)); } catch (e) { rej(e); } stop(); }, ms); })]); }
  finally { clearTimeout(timer); outer?.removeEventListener("abort", stop); }
}
/** The first of the free services; if all of them fail – or none has answered after `hedge` ms – the stand-in is asked as well. */
export async function firstOf<T>(free: Promise<T>[], standIn: () => Promise<T>, hedge: number): Promise<T> {
  const any = Promise.any(free); let wake: ReturnType<typeof setTimeout> | undefined;
  const yes = Promise.race([any.then(() => true, () => false), new Promise<boolean>((r) => { wake = setTimeout(() => r(false), hedge); })]).finally(() => clearTimeout(wake));
  return Promise.any([any, yes.then((ok) => { if (ok) throw new Error("schon beantwortet"); return standIn(); })]);
}
/** All single errors of (nested) "nobody answered" errors. */
export const allErrors = (e: unknown): Error[] => (e instanceof AggregateError ? e.errors.flatMap(allErrors) : [e as Error]);
