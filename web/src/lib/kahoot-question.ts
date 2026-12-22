// Questions and guessed answers for the Kahoot bots: single-choice quiz/poll blocks (colored buttons, incl. true/false),
// multiple select, slider and puzzle (jumble). Open text, pin, scale and content blocks are not answered.

export type BotColor = 0 | 1 | 2 | 3;
export type AnswerMode = "auto" | "manual";
export interface AnswerSettings { mode: AnswerMode; color: BotColor }
export const DEFAULT_ANSWER: AnswerSettings = { mode: "auto", color: 0 };

/** A question type the bots can answer; each kind gets a valid guessed answer. */
export type KahootQuestion =
  | { kind: "choice"; type: "quiz" | "survey" | "poll"; index: number; layout: string; choices: number }
  | { kind: "multi"; type: "multiple_select_quiz" | "multiple_select_poll"; index: number; choices: number }
  | { kind: "jumble"; type: "jumble"; index: number; tiles: number }
  | { kind: "slider"; type: "slider"; index: number; min: number; max: number; step: number };

/** The answer a bot sends for one question (also shown next to the bot in the list). */
export type BotAnswer =
  | { kind: "choice"; color: BotColor }
  | { kind: "multi"; choices: number[] }
  | { kind: "jumble"; order: number[] }
  | { kind: "slider"; value: number };

const CHOICE_TYPES = new Set(["quiz", "survey", "poll"]);
const MULTI_TYPES = new Set(["multiple_select_quiz", "multiple_select_poll"]);

function numberValue(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function firstNumber(...values: unknown[]): number | null {
  for (const v of values) {
    const n = numberValue(v);
    if (n !== null) return n;
  }
  return null;
}

/**
 * Reads the content of a QuestionReady/QuestionStart packet. The current kahoot.it controller reads type, layout,
 * gameBlockIndex and numberOfChoices; slider packets carry minRange, maxRange and step. Older spellings
 * (gameBlockType, gameBlockLayout, questionIndex) are still supported. Unknown blocks return null.
 */
export function parseKahootQuestion(raw: unknown, quizChoiceCounts?: number[] | null): KahootQuestion | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Record<string, unknown>;
  const text = (v: unknown) => (typeof v === "string" ? v : "");
  const type = text(c.type) || text(c.gameBlockType);
  const layout = (text(c.layout) || text(c.gameBlockLayout)).toUpperCase();
  const rawIndex = [c.gameBlockIndex, c.questionIndex, c.index].find((v): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0);
  const index = rawIndex === undefined ? 0 : Math.floor(rawIndex);
  const listed = (v: unknown) => (Array.isArray(v) && typeof v[index] === "number" ? Math.floor(v[index] as number) : 0);
  const count = (v: unknown) => {
    const n = numberValue(v);
    return n !== null && n >= 1 ? Math.floor(n) : 0;
  };
  const fallbackCount = () => listed(c.quizQuestionAnswers) || listed(quizChoiceCounts) || 0;

  if (CHOICE_TYPES.has(type)) {
    let choices = layout === "TRUE_FALSE" ? 2 : count(c.numberOfChoices);
    if (choices < 1) choices = fallbackCount() || 4;
    return { kind: "choice", type: type as "quiz" | "survey" | "poll", index, layout, choices: Math.min(4, Math.max(1, choices)) };
  }
  if (MULTI_TYPES.has(type)) {
    const choices = count(c.numberOfChoices) || fallbackCount() || 4;
    return { kind: "multi", type: type as "multiple_select_quiz" | "multiple_select_poll", index, choices: Math.min(6, Math.max(1, choices)) };
  }
  if (type === "jumble") {
    const list = Array.isArray(c.choices) ? c.choices.length : 0;
    const tiles = count(c.numberOfChoices) || list || fallbackCount() || 4;
    return { kind: "jumble", type: "jumble", index, tiles: Math.min(6, Math.max(1, tiles)) };
  }
  if (type === "slider") {
    const candidates = [c.choiceRange, c.range, c.slider, c];
    const nested = candidates.find((v): v is Record<string, unknown> => !!v && typeof v === "object") ?? {};
    const lo = firstNumber(c.minRange, c.min, nested.min, nested.start, nested.minRange, c.start) ?? 0;
    const hi = firstNumber(c.maxRange, c.max, nested.max, nested.end, nested.maxRange, c.end) ?? 100;
    const step = firstNumber(c.step, nested.step) ?? 1;
    return { kind: "slider", type: "slider", index, min: Math.min(lo, hi), max: Math.max(lo, hi), step: step > 0 ? step : 1 };
  }
  return null;
}

/** Color index (0 red, 1 blue, 2 yellow, 3 green) for one question: the chosen color in manual mode, else random. */
export function pickBotChoice(settings: AnswerSettings, choices: number, random: () => number): BotColor {
  const n = Math.max(1, Math.min(4, Math.floor(choices) || 1));
  if (settings.mode === "manual" && settings.color >= 0 && settings.color < n) return settings.color;
  return Math.min(n - 1, Math.max(0, Math.floor(random() * n))) as BotColor;
}

/** Random value on the slider's step grid between min and max. */
export function pickSliderValue(min: number, max: number, step: number, random: () => number): number {
  const lo = Number.isFinite(min) ? min : 0;
  const hi = Number.isFinite(max) && max >= lo ? max : lo;
  const st = Number.isFinite(step) && step > 0 ? step : 1;
  const steps = Math.max(0, Math.floor((hi - lo) / st + 1e-9));
  const r = Math.min(1, Math.max(0, random()));
  const k = Math.min(steps, Math.floor(r * (steps + 1)));
  const value = lo + k * st;
  const decimalsOf = (n: number) => {
    const s = String(n);
    const i = s.indexOf(".");
    return i < 0 ? 0 : s.length - i - 1;
  };
  const d = Math.min(6, Math.max(decimalsOf(lo), decimalsOf(st)));
  return d > 0 ? Number(value.toFixed(d)) : Math.round(value);
}

/** Random tile order for a puzzle: a permutation of 0..tiles-1. */
export function pickJumbleOrder(tiles: number, random: () => number): number[] {
  const n = Math.max(1, Math.min(6, Math.floor(tiles) || 4));
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const r = Math.min(1, Math.max(0, random()));
    const j = Math.min(i, Math.floor(r * (i + 1)));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** Random non-empty subset of the answer choices for a multiple-select question. */
export function pickMultiChoices(choices: number, random: () => number): number[] {
  const n = Math.max(1, Math.min(6, Math.floor(choices) || 4));
  const picked: number[] = [];
  for (let i = 0; i < n; i++) {
    const r = Math.min(1, Math.max(0, random()));
    if (r < 0.5) picked.push(i);
  }
  if (picked.length === 0) {
    const r = Math.min(1, Math.max(0, random()));
    picked.push(Math.min(n - 1, Math.floor(r * n)));
  }
  return picked;
}
