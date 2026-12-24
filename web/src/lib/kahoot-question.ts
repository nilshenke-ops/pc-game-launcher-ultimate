// Questions and guessed answers for the Kahoot bots: single-choice quiz/poll blocks (colored buttons, incl. true/false),
// multiple select, slider, puzzle (jumble), open text/word cloud/brainstorm, scale/NPS and pin blocks (drop pin/pin it).
// Content blocks and unknown types are not answered.

export type BotColor = 0 | 1 | 2 | 3;
export type AnswerMode = "auto" | "manual";
export interface AnswerSettings { mode: AnswerMode; color: BotColor }
export const DEFAULT_ANSWER: AnswerSettings = { mode: "auto", color: 0 };

export type TextQuestionType = "open_ended" | "word_cloud" | "brainstorming";
export type ScaleQuestionType = "scale" | "nps";
export type PinQuestionType = "drop_pin" | "pin_it";

/** A question type the bots can answer; each kind gets a valid guessed answer. */
export type KahootQuestion =
  | { kind: "choice"; type: "quiz" | "survey" | "poll"; index: number; layout: string; choices: number }
  | { kind: "multi"; type: "multiple_select_quiz" | "multiple_select_poll"; index: number; choices: number }
  | { kind: "jumble"; type: "jumble"; index: number; tiles: number }
  | { kind: "slider"; type: "slider"; index: number; min: number; max: number; step: number }
  | { kind: "text"; type: TextQuestionType; index: number; maxLength: number }
  | { kind: "scale"; type: ScaleQuestionType; index: number; min: number; max: number }
  | { kind: "pin"; type: PinQuestionType; index: number };

/** The answer a bot sends for one question (also shown next to the bot in the list). */
export type BotAnswer =
  | { kind: "choice"; color: BotColor }
  | { kind: "multi"; choices: number[] }
  | { kind: "jumble"; order: number[] }
  | { kind: "slider"; value: number }
  | { kind: "text"; type: TextQuestionType; text: string }
  | { kind: "scale"; type: ScaleQuestionType; value: number }
  | { kind: "pin"; type: PinQuestionType; x: number; y: number };

const CHOICE_TYPES = new Set(["quiz", "survey", "poll"]);
const MULTI_TYPES = new Set(["multiple_select_quiz", "multiple_select_poll"]);
const TEXT_TYPES = new Set(["open_ended", "word_cloud", "brainstorming"]);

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
 * gameBlockIndex and numberOfChoices; slider packets carry minRange, maxRange, step, scale packets start, end and
 * scaleType. Older spellings (gameBlockType, gameBlockLayout, questionIndex) are still supported. Unknown blocks
 * (content, feedback, ...) return null.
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
  if (TEXT_TYPES.has(type)) {
    // The controller allows 20 characters for open text and word clouds and 75 for brainstorm answers.
    return { kind: "text", type: type as TextQuestionType, index, maxLength: type === "brainstorming" ? 75 : 20 };
  }
  if (type === "scale" || type === "nps") {
    if (type === "nps") return { kind: "scale", type: "nps", index, min: 0, max: 10 };
    // Scale: likert is always 1–5, custom uses start/end (0–10); without fields the controller falls back to 1–5.
    const nested = [c.scaleRange, c.range, c.scale].find((v): v is Record<string, unknown> => !!v && typeof v === "object") ?? {};
    const scaleType = (text(c.scaleType) || text(nested.type)).toLowerCase();
    let lo = firstNumber(c.start, c.min, nested.start, nested.min);
    let hi = firstNumber(c.end, c.max, nested.end, nested.max);
    if (scaleType === "likert") { lo = 1; hi = 5; }
    else if (scaleType === "nps") { lo = 0; hi = 10; }
    if (lo === null || hi === null) { lo = 1; hi = 5; }
    const from = Math.max(0, Math.min(10, Math.min(lo, hi)));
    const to = Math.max(from, Math.min(10, Math.max(lo, hi)));
    return { kind: "scale", type: "scale", index, min: from, max: to };
  }
  if (type === "drop_pin" || type === "pin_it") {
    return { kind: "pin", type, index };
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

/** Short common words the bots guess on open text, word cloud and brainstorm questions. */
const TEXT_GUESSES = ["Ja", "Nein", "Berlin", "Deutschland", "Wasser", "Sonne", "Mond", "Hund", "Katze", "Auto", "Haus", "Baum", "Rot", "Blau", "Grün", "Gelb", "1", "2", "3", "7", "10", "42", "100"];

/** Random short text guess that fits the answer's character limit (never empty). */
export function pickTextAnswer(maxLength: number, random: () => number): string {
  const cap = Number.isFinite(maxLength) && maxLength >= 1 ? Math.floor(maxLength) : 20;
  const pool = TEXT_GUESSES.filter((w) => w.length <= cap);
  const r = Math.min(1, Math.max(0, random()));
  return pool[Math.min(pool.length - 1, Math.floor(r * pool.length))] ?? "1";
}

/** Random whole number on a scale between min and max (inclusive). */
export function pickScaleValue(min: number, max: number, random: () => number): number {
  const a = Number.isFinite(min) ? Math.round(min) : 1;
  const b = Number.isFinite(max) ? Math.round(max) : a;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const r = Math.min(1, Math.max(0, random()));
  return lo + Math.min(hi - lo, Math.floor(r * (hi - lo + 1)));
}

/** Random point on the question image in percent (x and y from 0 to 100). */
export function pickPinPoint(random: () => number): { x: number; y: number } {
  const coord = () => Math.round(Math.min(1, Math.max(0, random())) * 1000) / 10;
  const x = coord();
  const y = coord();
  return { x, y };
}
