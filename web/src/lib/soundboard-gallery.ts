// Soundboard gallery: ready-made boards (links to MyInstants sounds) and community boards (published by signed-in people through the cloud account).
// Adding a sound = the PC imports the link (connected: at once; not connected: kept on this device and sent through the cloud, see pending-sounds.ts).
import { client } from "./rpc";
import { addPendingUrl } from "./pending-sounds";
import { cloudCall } from "./cloud-sync";
import { readJson } from "./rpc";
import type { GallerySound } from "./soundboard-gallery-data";
import { allowedSoundUrl } from "./soundboard-links";
export { allowedSoundUrl, CATEGORIES, parseSoundLines, soundLines } from "./soundboard-links";
export { GALLERY } from "./soundboard-gallery-data";
export type { GallerySound, GalleryBoard } from "./soundboard-gallery-data";

export interface CommunityBoard { id: string; title: string; desc: string; category: string; sounds: GallerySound[]; by: string; mine: boolean; at: string }

export const signedInToCloud = () => !!readJson<{ cloud?: boolean }>("pgl.designAccount")?.cloud;

/** Adds one sound: straight to the PC when connected, otherwise kept and sent along later. */
export async function addGallerySound(s: GallerySound, online: boolean, group?: string): Promise<void> {
  if (!allowedSoundUrl(s.url)) throw new Error("Nur Sounds von MyInstants können hinzugefügt werden.");
  if (online) { await client.call("sounds.importUrl", { url: s.url, name: s.name }); return; }
  await addPendingUrl(s.url, s.name, group);
}

export const listCommunity = async (category?: string) => ((await cloudCall("boardlist", category ? { category } : {})).boards ?? []) as CommunityBoard[];
export const publishBoard = (b: { title: string; desc: string; category: string; sounds: GallerySound[] }) => cloudCall("boardpublish", b);
export const deleteBoard = (id: string) => cloudCall("boarddelete", { id });
export const reportBoard = (id: string) => cloudCall("boardreport", { id });

let playing: HTMLAudioElement | null = null;
/** Preview straight from MyInstants (only one at a time). */
export function preview(url: string): Promise<void> {
  try { playing?.pause(); } catch { /* none */ }
  if (!allowedSoundUrl(url)) return Promise.resolve();
  playing = new Audio(url); playing.volume = 0.8;
  return playing.play().catch(() => undefined);
}
