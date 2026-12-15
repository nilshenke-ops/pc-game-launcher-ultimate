import type { PendingSound } from "./pending-sounds";
import { GALLERY } from "./soundboard-gallery-data";

const GROUP_OF_URL = new Map(GALLERY.flatMap((b) => b.sounds.map((x) => [x.url, b.title] as const)));
const GROUP_WORDS: [RegExp, string][] = [[/discord|teamspeak|join call|leave|disconnect/i, "Discord"], [/minecraft|creeper/i, "Minecraft"], [/chess|schach/i, "Schach"], [/fortnite/i, "Fortnite"], [/roblox|oof/i, "Roblox"], [/windows|xp\b|error|startup/i, "Windows"]];
/** Group of a waiting sound: the board it came from, else by its link/name, else "Weitere". Groups sorted by size, "Weitere" last. */
export function groupPending(items: PendingSound[]): { name: string; items: PendingSound[] }[] {
  const m = new Map<string, PendingSound[]>();
  for (const p of items) {
    const g = p.group || (p.url && GROUP_OF_URL.get(p.url)) || GROUP_WORDS.find(([r]) => r.test(p.name))?.[1] || "Weitere";
    m.set(g, [...(m.get(g) ?? []), p]);
  }
  return [...m].map(([name, xs]) => ({ name, items: xs })).sort((a, b) => (a.name === "Weitere" ? 1 : b.name === "Weitere" ? -1 : b.items.length - a.items.length));
}

