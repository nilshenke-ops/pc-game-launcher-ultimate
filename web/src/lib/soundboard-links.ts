// Pure helpers of the soundboard gallery (no browser or account code, so tests can load them).
import type { GallerySound } from "./soundboard-gallery-data";

export const CATEGORIES: { id: string; label: string }[] = [
  { id: "schach", label: "Schach" }, { id: "minecraft", label: "Minecraft" }, { id: "freunde", label: "Mit Freunden reden" }, { id: "beliebt", label: "Beliebt" }, { id: "sonstiges", label: "Sonstiges" },
];
const ALLOWED = /^https:\/\/(www\.)?myinstants\.com\//;
export const allowedSoundUrl = (u: string) => ALLOWED.test(u.trim());

/** "Name | https://www.myinstants.com/media/sounds/x.mp3" per line (the name may be left out: then the file name is used). */
export function parseSoundLines(text: string): GallerySound[] {
  const out: GallerySound[] = [], seen = new Set<string>();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue;
    const m = /(https:\/\/\S+)/.exec(line); if (!m) continue;
    const url = m[1].replace(/[),.;]+$/, "");
    if (!allowedSoundUrl(url) || seen.has(url)) continue;
    seen.add(url);
    const name = line.replace(m[1], "").replace(/[|:–-]+\s*$/, "").replace(/^\s*[|:–-]+/, "").trim() || decodeURIComponent(url.split("/").pop() ?? "Sound").replace(/\.(mp3|wav|ogg)$/i, "").replace(/[_-]+/g, " ");
    out.push({ name: name.slice(0, 60), url });
  }
  return out.slice(0, 40);
}
export const soundLines = (l: GallerySound[]) => l.map((s) => `${s.name} | ${s.url}`).join("\n");

