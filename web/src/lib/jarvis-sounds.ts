// JARVIS finds sounds: "Mach mir ein Soundboard zu Minecraft", "Such mir einen guten Sound für einen Fail". Known topics (chess, Minecraft, friends,
// popular) come straight from the ready-made boards – no network. Everything else is searched at MyInstants through the cloud account
// (the browser cannot read that site itself), without the PC. Results are buttons in the chat: ▶ to listen, "add" to put them on the soundboard.
import { t } from "./i18n";
import type { AssistantAction, AssistantReply } from "./assistant";
import { GALLERY } from "./soundboard-gallery-data";
import type { GallerySound } from "./soundboard-gallery-data";

export type SoundIntent = { kind: "board" | "single"; topic: string };
const clean = (s: string) => s.replace(/[?!.]+$/, "").replace(/^(?:das\s+thema|thema|dem\s+thema|ein(?:em|en|er)?|den|die|das)\s+/i, "").replace(/\s+(?:bitte|zusammen)$/i, "").trim();

export function soundIntent(raw: string): SoundIntent | null {
  const q = raw.trim().replace(/[?!]+$/, "");
  let m = /\b(?:sound-?\s?board|soundpad)\b.*?\b(?:zu(?:m|r)?|f[üu]r|mit|[üu]ber|rund\s+um|zum\s+thema|thema)\s+(.{2,60})$/i.exec(q);
  if (m && /\b(mach|mache|erstell|erzeug|bau|stell|generier|zusammen|such|find|zeig|gib|hol|brauch|will|m[öo]cht|kannst)\w*/i.test(q)) return { kind: "board", topic: clean(m[1]) };
  m = /^(?:such|find|zeig|gib|hol|hast\s+du|kennst\s+du|kannst\s+du\s+(?:mir\s+)?(?:einen\s+)?)\w*\s*(?:mir\s+)?(?:bitte\s+)?(?:einen|ein|den|nen|mal\s+einen)?\s*(?:guten|lustigen|coolen|passenden|besten|witzigen|geilen|krassen)?\s*sound(?:s|effekt\w*)?\s+(?:f[üu]r|zu|von|wie|nach|mit|bei)\s+(.{2,60})$/i.exec(q)
    ?? /^welcher\s+sound\s+passt\s+(?:zu|f[üu]r|bei)\s+(.{2,60})$/i.exec(q);
  if (m) return { kind: "single", topic: clean(m[1]) };
  return null;
}

const PRESETS: [RegExp, string][] = [[/fortnite/i, "fortnite"], [/among\s?us|amogus|imposter|impostor/i, "amongus"], [/roblox|oof\b/i, "roblox"], [/\bgta\b|grand\s+theft/i, "gta"], [/counter[\s-]?strike|\bcs\s?go\b|\bcs2\b|\bcs\b/i, "csgo"], [/valorant/i, "valorant"], [/league\s+of\s+legends|\blol\b/i, "lol"], [/fu(?:ß|ss)ball|fifa|\btor\b|goal|soccer/i, "fifa"], [/schach|chess|zug|matt\b/i, "schach"], [/minecraft|creeper|mc\b/i, "minecraft"], [/discord|freund|reden|sprachchat|voicechat|teamspeak|gruppe|runde/i, "freunde"], [/beliebt|popul|meme|klassiker|viral|lustig/i, "beliebt"]];
export function presetFor(topic: string) { const id = PRESETS.find(([r]) => r.test(topic))?.[1]; return id ? GALLERY.find((b) => b.id === id) ?? null : null; }

const act = (kind: string, label: string, params: Record<string, unknown>): AssistantAction => ({ kind, label, params });
const short = (s: string) => (s.length > 26 ? s.slice(0, 25) + "…" : s);

export function soundReply(i: SoundIntent, sounds: GallerySound[], source: string): AssistantReply {
  const board = i.kind === "board";
  const list = sounds.slice(0, board ? 12 : 3);
  const head = board ? t("🎛️ Soundboard „{x}“ – {n} Sounds:", { x: i.topic, n: list.length }) : t("🔊 Das passt zu „{x}“:", { x: i.topic });
  const actions: AssistantAction[] = [];
  for (const s of list.slice(0, board ? 6 : 3)) actions.push(act("soundPlay", `▶ ${short(s.name)}`, { url: s.url }));
  if (board) actions.push(act("soundAddAll", t("Alle {n} ins Soundboard", { n: list.length }), { sounds: list, group: i.topic.charAt(0).toUpperCase() + i.topic.slice(1) }));
  else for (const s of list) actions.push(act("soundAdd", `＋ ${short(s.name)}`, { name: s.name, url: s.url }));
  actions.push({ kind: "navigate", label: t("Soundboard öffnen"), path: "/soundboard" });
  return { text: `${head}\n${list.map((s) => `• ${s.name}`).join("\n")}\n${t("Tippe ▶ zum Probehören und „Alle ins Soundboard“ oder ＋ zum Hinzufügen – das geht auch ohne PC.")}`, actions, sources: [source], suggestions: [], mode: "device" };
}

export type Searcher = (topic: string, max: number) => Promise<GallerySound[]>;
const cloudSearch: Searcher = async (topic, max) => {
  const { cloudCall } = await import("./cloud-sync");
  return ((await cloudCall("soundsearch", { q: topic, max })).sounds ?? []) as GallerySound[];
};

/** null = not a sound request. */
export async function soundAnswer(q: string, search: Searcher = cloudSearch, signedIn = (): boolean => !!(JSON.parse(localStorage.getItem("pgl.designAccount") ?? "null") as { cloud?: boolean } | null)?.cloud): Promise<AssistantReply | null> {
  const i = soundIntent(q); if (!i) return null;
  const preset = presetFor(i.topic);
  if (preset && (i.kind === "board" || preset.sounds.length)) return soundReply({ ...i, topic: i.topic }, preset.sounds, t("Fertige Boards der Galerie"));
  if (!signedIn()) return { text: t("Für „{x}“ muss ich bei MyInstants suchen – dafür brauche ich dein Cloud-Konto (Konto-Symbol oben → Anmelden, geht ohne PC). Ohne Konto kenne ich fertige Boards zu Schach, Minecraft, Freunden und Beliebtem – oder öffne die Galerie.", { x: i.topic }), actions: [{ kind: "navigate", label: t("Galerie öffnen"), path: "/soundboard" }], sources: [], suggestions: [], mode: "device" };
  try {
    const found = await search(i.topic, i.kind === "board" ? 12 : 3);
    if (found.length) return soundReply(i, found, t("MyInstants (frei, ohne Konto)"));
    return { text: t("Zu „{x}“ habe ich bei MyInstants nichts gefunden. Versuch ein anderes Stichwort – zum Beispiel auf Englisch.", { x: i.topic }), actions: [], sources: [], suggestions: [], mode: "device" };
  } catch (e) { return { text: t("Die Soundsuche ist gerade nicht erreichbar: {e}", { e: (e as Error).message }), actions: [], sources: [], suggestions: [], mode: "device" }; }
}
