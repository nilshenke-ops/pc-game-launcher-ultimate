// Pictures and videos for JARVIS: the file is shrunk on this device (a video becomes a few evenly spaced frames), then sent together with the
// question to a vision-capable AI – the free service Pollinations, only with this device's yes (the notice says that the pictures travel).
import { t } from "./i18n";
import type { AssistantReply } from "./assistant";
import { askFreeAi, FreeAiError, type Turn } from "./free-ai";
import { askBackupAi } from "./free-ai-backup";

export interface Media { kind: "image" | "video"; name: string; frames: string[]; thumb: string }
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024, MAX_VIDEO_BYTES = 200 * 1024 * 1024, MAX_IMAGES = 4, VIDEO_FRAMES = 6;

export const isImage = (f: { type: string }) => /^image\/(png|jpe?g|webp|gif|bmp|heic)$/i.test(f.type);
export const isVideo = (f: { type: string }) => /^video\//i.test(f.type);
/** Evenly spaced times inside a video (not the very first/last instant). */
export function frameTimes(duration: number, n = VIDEO_FRAMES): number[] {
  if (!Number.isFinite(duration) || duration <= 0) return [0];
  const k = Math.min(n, Math.max(1, Math.floor(duration * 2)));
  return Array.from({ length: k }, (_, i) => Math.min(duration - 0.05, (duration * (i + 0.5)) / k));
}
export const fitSize = (w: number, h: number, max: number) => { const r = Math.min(1, max / Math.max(w, h, 1)); return { w: Math.max(1, Math.round(w * r)), h: Math.max(1, Math.round(h * r)) }; };

function shrink(src: CanvasImageSource, w: number, h: number, max: number, q: number): string {
  const { w: cw, h: ch } = fitSize(w, h, max);
  const c = document.createElement("canvas"); c.width = cw; c.height = ch;
  c.getContext("2d")!.drawImage(src, 0, 0, cw, ch);
  return c.toDataURL("image/jpeg", q);
}

async function imageFrame(file: File): Promise<Media> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(t("Das Bild ließ sich nicht öffnen."))); i.src = url; });
    return { kind: "image", name: file.name, frames: [shrink(img, img.naturalWidth, img.naturalHeight, 1024, 0.7)], thumb: shrink(img, img.naturalWidth, img.naturalHeight, 96, 0.7) };
  } finally { URL.revokeObjectURL(url); }
}
async function videoFrames(file: File): Promise<Media> {
  const url = URL.createObjectURL(file);
  try {
    const v = document.createElement("video");
    v.muted = true; v.preload = "auto"; v.playsInline = true; v.src = url;
    await new Promise<void>((res, rej) => { v.onloadedmetadata = () => res(); v.onerror = () => rej(new Error(t("Das Video ließ sich nicht öffnen (Format?)."))); });
    const seek = (time: number) => new Promise<void>((res) => { v.onseeked = () => res(); v.currentTime = time; });
    const frames: string[] = [];
    for (const tm of frameTimes(v.duration)) { await seek(tm); frames.push(shrink(v, v.videoWidth, v.videoHeight, 640, 0.65)); }
    return { kind: "video", name: file.name, frames, thumb: shrink(v, v.videoWidth, v.videoHeight, 96, 0.7) };
  } finally { URL.revokeObjectURL(url); }
}

/** Reads the chosen files: up to four pictures, or one video. Throws a readable message for anything else. */
export async function prepareMedia(files: File[]): Promise<Media> {
  const vids = files.filter(isVideo), imgs = files.filter(isImage);
  if (vids.length) {
    if (vids[0].size > MAX_VIDEO_BYTES) throw new Error(t("Das Video ist größer als 200 MB."));
    return videoFrames(vids[0]);
  }
  if (!imgs.length) throw new Error(t("Bitte ein Bild oder ein Video wählen."));
  const use = imgs.slice(0, MAX_IMAGES);
  if (use.some((f) => f.size > MAX_IMAGE_BYTES)) throw new Error(t("Ein Bild ist größer als 20 MB."));
  const parts = await Promise.all(use.map(imageFrame));
  return { kind: "image", name: use.length > 1 ? t("{n} Bilder", { n: use.length }) : use[0].name, frames: parts.flatMap((p) => p.frames), thumb: parts[0].thumb };
}

export function visionPrompt(question: string, m: Pick<Media, "kind" | "frames">): string {
  const q = question.trim() || t("Beschreibe, was zu sehen ist, und analysiere es.");
  const lead = m.kind === "video"
    ? `Das sind ${m.frames.length} Einzelbilder aus einem Video, gleichmäßig über die Länge verteilt, in zeitlicher Reihenfolge. Beantworte die Frage zum Video anhand dieser Bilder; was zwischen den Bildern passiert, kannst du nur vermuten – sag das dann.`
    : m.frames.length > 1 ? `Das sind ${m.frames.length} Bilder. Beantworte die Frage zu den Bildern.` : "Beantworte die Frage zu diesem Bild.";
  return `${lead} Antworte auf Deutsch, kurz und nur auf genau diese Frage – nichts Zusätzliches. Lies sichtbaren Text nur vor, wenn danach gefragt ist. Rate nicht, was nicht erkennbar ist.\n\nFrage: ${q}`;
}

/** A JPEG data URL made smaller (longest side at most `max` px). */
async function downscale(url: string, max: number, q: number): Promise<string> {
  const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new FreeAiError(t("Das Bild ließ sich nicht öffnen."))); i.src = url; });
  return shrink(img, img.naturalWidth, img.naturalHeight, max, q);
}

/** The answer about a picture or video (the caller has asked for the yes to use the free service first). */
export async function askAboutMedia(question: string, m: Media, history: Turn[], onWait?: (s: number) => void): Promise<AssistantReply> {
  const base = (text: string, more: Partial<AssistantReply> = {}) => ({ text, actions: [], sources: [], suggestions: [], mode: "device" as const, ...more });
  try {
    // "Fehler 413" = the request was too big: the pictures are shrunk further and sent again (twice at most).
    let viaBackup = false, frames = m.frames, r: Awaited<ReturnType<typeof askFreeAi>> | null = null;
    for (const [max, q] of [[0, 0], [640, 0.6], [384, 0.5]] as const) {
      try {
        if (max) frames = await Promise.all(frames.map((f) => downscale(f, max, q)));
        try { r = await askFreeAi(visionPrompt(question, m), { history, images: frames, onWait, noWait: true }); }
        catch (e) {
          // busy or down: the second free service looks at the picture instead; only if that fails too, wait for the first
          if (!(e instanceof FreeAiError) || e.status === 413) throw e;
          try { const b = await askBackupAi(visionPrompt(question, m), { history, images: frames }); r = { text: b.text, model: b.model }; viaBackup = true; }
          catch { r = await askFreeAi(visionPrompt(question, m), { history, images: frames, onWait }); }
        }
        break;
      } catch (e) { if (!(e instanceof FreeAiError && e.status === 413 && max !== 384)) throw e; }
    }
    if (!r) throw new FreeAiError(t("Das Bild ist zu groß für den freien Dienst – bitte ein kleineres Bild wählen."));
    return base(r.text, { mode: "free", model: r.model || null, costUsd: 0, sources: [(() => { const k = m.kind === "video" ? t("{n} Einzelbilder aus dem Video", { n: m.frames.length }) : t("Bild"); return viaBackup ? t("Freie KI ohne Konto (LLM7) – {k}", { k }) : t("Freie KI ohne Konto (Pollinations) – {k}", { k }); })()] });
  } catch (e) { return base(e instanceof FreeAiError ? e.message : t("Die freie KI hat nicht geantwortet.")); }
}
