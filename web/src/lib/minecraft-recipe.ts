// Crafting recipes in Minecraft: wikis show them as pictures, so the text services leave them out and an AI makes them up. Here it is read from the drawing itself.
import { t } from "./i18n";
const EN = "https://minecraft.wiki/api.php", DE = "https://de.minecraft.wiki/api.php", enc = encodeURIComponent;

/** "Wie craftet man in Minecraft einen Trichter?" → "Trichter". */
export function asksRecipe(q: string): string | null {
  if (!/\bminecraft\b/i.test(q)) return null;
  const s = q.replace(/\b(?:in|bei|für|fuer|von)?\s*minecraft\b/gi, " ").replace(/[?!.„“"]/g, " ").replace(/\s+/g, " ").trim();
  const m = /\b(?:crafte?t?|craften|herstellen|stelle?|baue?|bauen|macht?|mache)\b\s*(?:man|ich|wir)?\s*(?:einen?|eine|ein|den|die|das)\s+(.{2,40}?)(?:\s+(?:her|craften|bauen|herstellen|machen))?$/i.exec(s)
    ?? /\brezept\w*\s+(?:für|fuer|von|vom)?\s*(?:einen?|eine|ein|den|die|das)?\s*(.{2,40})$/i.exec(s) ?? /^(?:wie\s+)?(?:einen?|eine|ein)?\s*(.{2,40}?)\s+(?:craften|herstellen)$/i.exec(s);
  const item = m?.[1].trim() ?? null;
  return item && !/\b(farm|haus|burg|schloss|falle|stadt|brücke|server|welt|portal)\b|farm$|haus$/i.test(item) ? item : null;
}

export interface Recipe { rows: string[][][]; out: string; count: number }
/** The crafting grid of the German wiki, as it is drawn there: three rows of slots, a slot may show several things that fit. */
export function recipeFromHtml(html: string): Recipe | null {
  const at = html.indexOf('class="mcui-input"'), end = html.indexOf('class="mcui-output"', at); if (at < 0 || end < 0) return null;
  const names = (x: string) => [...new Set([...x.matchAll(/class="invslot-item[^"]*">\s*<a[^>]*title="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&").replace(/&#39;/g, "'")))];
  const rows = html.slice(at, end).split('class="mcui-row"').slice(1).map((r) => r.split(/class="invslot(?: animated)?"/).slice(1).map(names));
  const o = html.slice(end, end + 900), out = names(o)[0] ?? ""; if (!out || !rows.flat(2).length) return null;
  return { rows, out, count: Number(/invslot-stacksize"[^>]*>(\d+)</.exec(o)?.[1] ?? 1) };
}
export function recipeText(r: Recipe): string {
  const n = new Map<string, number>(); for (const c of r.rows.flat()) if (c.length) { const k = c[0] + (c.length > 1 ? ` (${t("oder")} ${c.slice(1, 4).join(", ")}${c.length > 4 ? " …" : ""})` : ""); n.set(k, (n.get(k) ?? 0) + 1); }
  const l = [...n].map(([k, v]) => `${v}× ${k}`), list = l.length > 1 ? `${l.slice(0, -1).join(", ")} ${t("und")} ${l.at(-1)}` : l[0];
  const place = r.rows.length === 3 ? [t("oben"), t("Mitte"), t("unten")] : [t("oben"), t("unten")];
  return `${r.count > 1 ? t("Für {n}× {x} brauchst du {l}.", { n: r.count, x: r.out, l: list }) : t("Für einmal {x} brauchst du {l}.", { x: r.out, l: list })}\n\n${t("So liegt es in der Werkbank:")}\n${r.rows.map((x, i) => `${place[i]}: ${x.map((c) => c[0] ?? "–").join(" · ")}`).join("\n")}`;
}

/** The recipe for the question, or null. German names directly; English ones over the English wiki to the German page. */
export async function recipeFor(q: string, f: typeof fetch = fetch): Promise<{ text: string; url: string } | null> {
  const item = asksRecipe(q); if (!item) return null;
  const get = async <T,>(url: string): Promise<T | null> => { const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 6000); try { const r = await f(url, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" }); return r.ok ? await r.json() as T : null; } catch { return null; } finally { clearTimeout(timer); } };
  type S = { query?: { search?: { title: string }[]; pages?: Record<string, { langlinks?: { "*": string }[] }> } };
  const grid = async (name: string) => { const j = await get<{ parse?: { text?: { "*": string } } }>(`${DE}?action=parse&text=${enc(`{{Rezept|${name.replace(/[{}|[\]]/g, "")}}}`)}&contentmodel=wikitext&prop=text&disablelimitreport=1&format=json&origin=*`); const r = recipeFromHtml(j?.parse?.text?.["*"] ?? ""); return r && { text: recipeText(r), url: `https://de.minecraft.wiki/w/${enc(name.replace(/ /g, "_"))}` }; };
  const search = async (api: string) => (await get<S>(`${api}?action=query&list=search&srsearch=${enc(item)}&srlimit=1&format=json&origin=*`))?.query?.search?.[0]?.title;
  const name = item.charAt(0).toUpperCase() + item.slice(1), first = await grid(name); if (first) return first;
  const de = await search(DE); if (de && de !== name) { const r = await grid(de); if (r) return r; }
  const en = await search(EN); if (!en) return null;
  const j = await get<S>(`${EN}?action=query&titles=${enc(en)}&prop=langlinks&lllang=de&redirects=1&format=json&origin=*`), back = Object.values(j?.query?.pages ?? {})[0]?.langlinks?.[0]?.["*"];
  return back ? grid(back) : null;
}
