// Decides how much the 3D picture may cost on this device, and steps down when the browser drops the picture.
// Phones do that when the graphics driver crashes or takes too long; without help the page would stay white.
import { settings, type Quality } from "./settings";

/** What the engine draws with. "safe" is never offered in the settings: it is the last step after two breakdowns. */
export type Level = Quality | "safe";
export const fancy = (l: Level) => l === "medium" || l === "high";

const KEY = "pgl.absaufen.graphics", KEEP = 7 * 24 * 3600_000;
interface Trouble { steps: number; at: number }

/** Name of the graphics chip ("" = hidden by the browser), or null when no 3D picture can be started. */
export function probe(): string | null {
  try {
    const g = document.createElement("canvas").getContext("webgl2");
    if (!g || g.isContextLost()) return null;
    const info = g.getExtension("WEBGL_debug_renderer_info");
    const name = info ? String(g.getParameter(info.UNMASKED_RENDERER_WEBGL) ?? "") : "";
    g.getExtension("WEBGL_lose_context")?.loseContext();
    return name;
  } catch { return null; }
}

/** First guess from the device; the engine lowers the resolution later if the frame rate is poor. */
export function guess(chip: string, phone: boolean): Quality {
  const name = chip.toLowerCase();
  if (/swiftshader|llvmpipe|software|basic render/.test(name)) return "low";
  // Android drivers differ too much to trust them with the full picture unasked
  if (phone) return /apple/.test(name) ? "medium" : "low";
  if (/nvidia|geforce|radeon rx|radeon pro|apple m\d/.test(name)) return "high";
  return "medium";
}

/** Each breakdown takes one step: the simple picture first, then the safe one. */
export function stepDown(wanted: Quality, steps: number): Level {
  if (steps <= 0) return wanted;
  return steps === 1 && wanted !== "low" ? "low" : "safe";
}

function trouble(): number {
  try { const t = JSON.parse(localStorage.getItem(KEY) ?? "null") as Trouble | null; return t && Date.now() - t.at < KEEP ? t.steps : 0; } catch { return 0; }
}
export function noteTrouble() { try { localStorage.setItem(KEY, JSON.stringify({ steps: Math.min(2, trouble() + 1), at: Date.now() } satisfies Trouble)); } catch { /* private mode */ } }
/** Somebody picked a picture quality by hand: that choice gets a fresh chance. */
export function forgetTrouble() { try { localStorage.removeItem(KEY); } catch { /* private mode */ } }

export function chooseLevel(chip: string): Level {
  const q = settings().quality;
  return stepDown(q === "auto" ? guess(chip, matchMedia("(pointer: coarse)").matches) : q, trouble());
}
