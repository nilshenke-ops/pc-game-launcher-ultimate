// Quiz questions and answer choice for the Kahoot bots: only single-choice quiz blocks (including true/false).

export type BotColor = 0 | 1 | 2 | 3;
export type AnswerMode = "auto" | "manual";
export interface AnswerSettings { mode: AnswerMode; color: BotColor }
export const DEFAULT_ANSWER: AnswerSettings = { mode: "auto", color: 0 };

export interface KahootQuestion { index: number; layout: string; choices: number }

/**
 * Reads the content of a QuestionReady/QuestionStart packet. Only single-choice quiz blocks are answered – the ones
 * with colored answer buttons, including true/false. Other blocks (text, puzzle, multiple select …) return null.
 * The current kahoot.it controller reads type, layout, gameBlockIndex and numberOfChoices; older spellings
 * (gameBlockType, gameBlockLayout, questionIndex) are still supported.
 */
export function parseKahootQuestion(raw: unknown, quizChoiceCounts?: number[] | null): KahootQuestion | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Record<string, unknown>;
  const text = (v: unknown) => (typeof v === "string" ? v : "");
  if ((text(c.type) || text(c.gameBlockType)) !== "quiz") return null;
  const layout = (text(c.layout) || text(c.gameBlockLayout)).toUpperCase();
  const rawIndex = [c.gameBlockIndex, c.questionIndex, c.index].find((v): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0);
  const index = rawIndex === undefined ? 0 : Math.floor(rawIndex);
  const listed = (v: unknown) => (Array.isArray(v) && typeof v[index] === "number" ? Math.floor(v[index] as number) : 0);
  let choices = layout === "TRUE_FALSE" ? 2 : typeof c.numberOfChoices === "number" && Number.isFinite(c.numberOfChoices) ? Math.floor(c.numberOfChoices) : 0;
  if (choices < 1) choices = listed(c.quizQuestionAnswers) || listed(quizChoiceCounts) || 4;
  if (choices < 1) choices = 4;
  return { index, layout, choices: Math.min(4, choices) };
}

/** Color index (0 red, 1 blue, 2 yellow, 3 green) for one question: the chosen color in manual mode, else random. */
export function pickBotChoice(settings: AnswerSettings, choices: number, random: () => number): BotColor {
  const n = Math.max(1, Math.min(4, Math.floor(choices) || 1));
  if (settings.mode === "manual" && settings.color >= 0 && settings.color < n) return settings.color;
  return Math.min(n - 1, Math.max(0, Math.floor(random() * n))) as BotColor;
}
