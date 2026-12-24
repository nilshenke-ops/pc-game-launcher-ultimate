// Quiz data for the Kahoot bots: the quiz of the running game with its solutions. Every player receives the game id
// when joining; the worker resolves it to the quiz id and loads the quiz from Kahoot. The bot page shows the quiz
// with the answers and the bots use the known solutions instead of guessing.
import { cloudApi } from "./cloud-account";
import { DEFAULT_ANSWER, type AnswerSettings, type BotAnswer, type BotColor, type KahootQuestion } from "./kahoot-question";

/** One answer choice of a quiz question. */
export interface QuizChoice { answer: string; correct: boolean }
/** One question of the quiz as shown on the bot page and used for the bots' answers. */
export interface QuizQuestion {
  index: number;
  /** Kahoot's question type: quiz, survey, poll, multiple_select_quiz, multiple_select_poll, jumble, slider,
   *  open_ended, word_cloud, brainstorming, scale, nps, drop_pin, pin_it or content. */
  type: string;
  /** Upper-case layout; TRUE_FALSE is a true/false question (type "quiz", choice 0 = True, choice 1 = False). */
  layout: string;
  /** Question text (title for content slides), plain text without HTML. */
  question: string;
  /** Extra text of content slides. */
  description: string;
  /** Choices in display order (for jumble this order is the solution). Only scored types keep their correct flags. */
  choices: QuizChoice[];
  /** Accepted answers of an open text question. */
  correctTexts: string[];
  /** Slider range with the correct value. */
  slider: { min: number; max: number; step: number; correct: number } | null;
  /** A point inside the target area of a pin_it question in percent of the image (0–100 each). */
  pin: { x: number; y: number } | null;
  /** Brainstorming: how many answers a player may send. */
  maxAnswers: number;
}
export interface KahootQuiz { id: string; title: string; description: string; questions: QuizQuestion[] }

function num(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}

/** Plain text of a Kahoot HTML string (brainstorm prompts and imported slides may contain tags). */
function plain(v: unknown): string {
  return str(v)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** Area centroid of a polygon; falls back to the middle vertex when the area is zero. */
function centroid(points: { x: number; y: number }[]): { x: number; y: number } | null {
  if (!points.length) return null;
  let area = 0, cx = 0, cy = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i], q = points[(i + 1) % points.length];
    const f = p.x * q.y - q.x * p.y;
    area += f;
    cx += (p.x + q.x) * f;
    cy += (p.y + q.y) * f;
  }
  area /= 2;
  if (Math.abs(area) > 1e-6) return { x: cx / (6 * area), y: cy / (6 * area) };
  return points[Math.floor(points.length / 2)];
}

/**
 * A point inside the target area of a pin_it question, in percent. Kahoot checks pins in the pixel coordinate
 * system of the (possibly cropped) question image: the shapes and the viewBox use the crop size or the image size.
 */
function pinTarget(q: Record<string, unknown>): { x: number; y: number } | null {
  const shapes = Array.isArray(q.choiceShapes) ? q.choiceShapes : [];
  const meta = q.imageMetadata && typeof q.imageMetadata === "object" ? (q.imageMetadata as Record<string, unknown>) : {};
  const crop = meta.crop && typeof meta.crop === "object" ? (meta.crop as Record<string, unknown>) : null;
  const target = crop?.target && typeof crop.target === "object" ? (crop.target as Record<string, unknown>) : null;
  const width = num(target?.x) ?? num(meta.width);
  const height = num(target?.y) ?? num(meta.height);
  if (!width || !height || width <= 0 || height <= 0) return null;
  const percent = (n: number) => Math.min(100, Math.max(0, Math.round(n * 10) / 10));
  for (const rawShape of shapes) {
    if (!rawShape || typeof rawShape !== "object") continue;
    const shape = rawShape as Record<string, unknown>;
    let c: { x: number; y: number } | null = null;
    if (Array.isArray(shape.points)) {
      const pts: { x: number; y: number }[] = [];
      for (const p of shape.points) {
        if (!p || typeof p !== "object") continue;
        const x = num((p as Record<string, unknown>).x), y = num((p as Record<string, unknown>).y);
        if (x !== null && y !== null) pts.push({ x, y });
      }
      c = centroid(pts);
    } else if (num(shape.x) !== null && num(shape.y) !== null) {
      const x = num(shape.x) as number, y = num(shape.y) as number;
      const w = num(shape.width), h = num(shape.height);
      c = w !== null && h !== null ? { x: x + w / 2, y: y + h / 2 } : { x, y };
    }
    if (c) return { x: percent((c.x / width) * 100), y: percent((c.y / height) * 100) };
  }
  return null;
}

function parseQuestion(raw: unknown, index: number): QuizQuestion {
  const q = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const type = str(q.type).toLowerCase();
  const layout = str(q.layout).toUpperCase();
  const rawChoices = Array.isArray(q.choices) ? q.choices : [];
  // Only scored types carry meaningful "correct" flags; poll/survey data marks arbitrary choices as correct.
  const scored = type === "quiz" || type === "multiple_select_quiz" || type === "open_ended";
  const choices: QuizChoice[] = rawChoices.map((c) => {
    const o = c && typeof c === "object" ? (c as Record<string, unknown>) : {};
    return { answer: plain(o.answer), correct: scored && o.correct === true };
  });
  let slider: QuizQuestion["slider"] = null;
  if (type === "slider") {
    const r = q.choiceRange && typeof q.choiceRange === "object" ? (q.choiceRange as Record<string, unknown>) : q;
    const a = num(r.start), b = num(r.end), correct = num(r.correct);
    if (a !== null && b !== null && correct !== null) {
      const step = num(r.step);
      slider = { min: Math.min(a, b), max: Math.max(a, b), step: step !== null && step > 0 ? step : 1, correct };
    }
  }
  return {
    index,
    type,
    layout,
    question: plain(q.question) || plain(q.title),
    description: plain(q.description),
    choices,
    correctTexts: type === "open_ended" ? choices.filter((c) => c.correct && c.answer).map((c) => c.answer) : [],
    slider,
    pin: type === "pin_it" ? pinTarget(q) : null,
    maxAnswers: Math.max(1, Math.floor(num(q.numberOfAnswersAllowed) ?? 1)),
  };
}

/** Reads the quiz data of Kahoot's quiz details (uuid, title, questions) or returns null when it is not a quiz. */
export function parseKahootQuiz(raw: unknown): KahootQuiz | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.questions)) return null;
  return {
    id: str(r.uuid),
    title: plain(r.title) || "Quiz",
    description: plain(r.description),
    questions: r.questions.map((q, i) => parseQuestion(q, i)),
  };
}

/**
 * The correct answer for one started question from the loaded quiz, or null when the quiz has no usable solution
 * (no quiz loaded yet, poll, word cloud, scale, jumble, drop pin, …). A manual colour choice stays manual.
 */
export function pickQuizAnswer(
  q: KahootQuestion,
  quiz: KahootQuiz | null | undefined,
  settings: AnswerSettings = DEFAULT_ANSWER,
  random: () => number = Math.random,
): BotAnswer | null {
  const item = quiz?.questions[q.index];
  if (!item) return null;
  const r = Math.min(1, Math.max(0, random()));
  switch (q.kind) {
    case "choice": {
      if (q.type !== "quiz" || settings.mode === "manual") return null;
      const max = Math.min(4, q.choices);
      const ok = item.choices.map((c, i) => (c.correct ? i : -1)).filter((i) => i >= 0 && i < max);
      if (!ok.length) return null;
      const idx = ok[Math.min(ok.length - 1, Math.floor(r * ok.length))];
      // True/false shows choice 0 (True) as the blue diamond and choice 1 (False) as the red triangle, but Kahoot still
      // expects the plain choice index as answer (0 = True, 1 = False) – checked live against the host's answer counts.
      if (idx < 0 || idx >= max) return null;
      return { kind: "choice", color: idx as BotColor };
    }
    case "multi": {
      if (q.type !== "multiple_select_quiz") return null;
      const ok = item.choices.map((c, i) => (c.correct ? i : -1)).filter((i) => i >= 0 && i < q.choices);
      if (!ok.length) return null;
      return { kind: "multi", choices: ok };
    }
    case "slider": {
      const s = item.slider;
      if (!s || s.correct < q.min || s.correct > q.max) return null;
      return { kind: "slider", value: s.correct };
    }
    case "text": {
      if (q.type !== "open_ended") return null;
      const pool = item.correctTexts.filter((s) => s.length > 0 && s.length <= q.maxLength);
      if (!pool.length) return null;
      return { kind: "text", type: "open_ended", text: pool[Math.min(pool.length - 1, Math.floor(r * pool.length))] };
    }
    case "pin": {
      if (q.type !== "pin_it" || !item.pin) return null;
      return { kind: "pin", type: "pin_it", x: item.pin.x, y: item.pin.y };
    }
    default:
      // Jumble (the game shuffles the tiles, the quiz only has the right order) and scale have no usable solution.
      return null;
  }
}

const GAME_ID_RX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type QuizLoad =
  | { status: "ready"; quiz: KahootQuiz }
  | { status: "pending" }
  | { status: "error"; code: "not-found" | "rate-limited" | "service" };

/**
 * Loads the quiz of a running game through the worker. "pending" means the game has no answers yet, so Kahoot
 * does not tell which quiz is played; the caller tries again in a moment.
 */
export async function fetchKahootQuiz(gameId: string, fetchImpl: typeof fetch = fetch, base: string | null = cloudApi()): Promise<QuizLoad> {
  if (!GAME_ID_RX.test(gameId)) return { status: "error", code: "not-found" };
  if (!base) return { status: "error", code: "service" };
  let res: Response;
  try {
    res = await fetchImpl(`${base}/api/kahoot/quiz?gameId=${encodeURIComponent(gameId)}`, { headers: { Accept: "application/json" } });
  } catch {
    return { status: "error", code: "service" };
  }
  let data: { ok?: boolean; pending?: boolean; quiz?: unknown; error?: string } = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  if (res.status === 429 || data.error === "rate-limited") return { status: "error", code: "rate-limited" };
  if (res.status === 404 || data.error === "not-found") return { status: "error", code: "not-found" };
  if (!res.ok || data.ok !== true) return { status: "error", code: "service" };
  if (data.pending === true) return { status: "pending" };
  const quiz = parseKahootQuiz(data.quiz);
  return quiz ? { status: "ready", quiz } : { status: "error", code: "service" };
}
