// Facts that change, looked up instead of remembered: who holds an office now, and when a game or film comes out. Wikidata (free, no key) keeps
// them as data with dates – so the answer is exact and needs no AI. Nothing certain found = null, then the question goes the usual way.
import { t } from "./i18n";

interface Claim { rank: string; mainsnak: { datavalue?: { value: { id?: string; time?: string; precision?: number } } }; qualifiers?: Record<string, { datavalue?: { value: { time?: string; precision?: number } } }[]> }
type Fact = { kind: "office"; title: string; prop: "P6" | "P35"; place: string } | { kind: "release"; name: string };

const OFFICE: [RegExp, "P6" | "P35"][] = [[/^(?:bundes)?kanzler(?:in)?$|^premierminister(?:in)?$|^regierungschef(?:in)?$|^ministerpräsident(?:in)?$/i, "P6"], [/^(?:bundes|staats)?präsident(?:in)?$|^staatsoberhaupt$|^könig(?:in)?$/i, "P35"]];
/** Is this a question Wikidata answers with one fact? */
export function asksFact(q: string): Fact | null {
  const s = q.trim().replace(/[?!.\s]+$/, "");
  const o = /^(?:wer|wie heißt) (?:ist|war|heißt )?\s*(?:denn )?(?:gerade |aktuell |derzeit |momentan |zurzeit |heute )?(?:der |die |das |unser(?:e)? )?(?:aktuelle[rn]? |derzeitige[rn]? |jetzige[rn]? |neue[rn]? )?([a-zäöüß]+)(?:\s+(?:von|in|der|des|vom|aus)\s+(?:der |den |dem )?([\wäöüß .-]{3,40}?))?(?:\s+(?:gerade|aktuell|derzeit|momentan|jetzt))?$/i.exec(s);
  if (o && !/^wer war/i.test(s)) { const hit = OFFICE.find(([re]) => re.test(o[1])); if (hit) return { kind: "office", title: o[1].charAt(0).toUpperCase() + o[1].slice(1), prop: hit[1], place: (o[2] ?? "Deutschland").replace(/^usa$|^amerika$|^vereinigten staaten$/i, "Vereinigte Staaten") }; }
  const r = /^wann (?:kommt|erscheint|kam|erschien|ist|wird) (?:denn |eigentlich |endlich )?(?:das spiel |der film |die serie |das neue |der neue )?(.{2,60}?) (?:raus|heraus|erschienen|rausgekommen|veröffentlicht)(?: gekommen| worden)?$|^wann erscheint (.{2,60})$|^(?:release|erscheinungsdatum|releasedatum|release-datum) (?:von |vom )?(.{2,60})$/i.exec(s), name = r?.[1] ?? r?.[2] ?? r?.[3];
  if (name && !/^(?:der|die|das|er|sie|es|ein[e]?|mein\w*|unser\w*)\b|\b(?:bus|zug|bahn|post|paket|bayern|bvb|dortmund|schalke|update|patch)\b/i.test(name)) return { kind: "release", name };
  return null;
}

/** "18. März 2027", "März 2027" or "2027" – only as exact as the data is. */
function dayText(time: string, precision: number): string {
  const m = /^\+?(\d{4})-(\d\d)-(\d\d)/.exec(time); if (!m) return "";
  const d = new Date(Date.UTC(Number(m[1]), Math.max(0, Number(m[2]) - 1), Math.max(1, Number(m[3]))));
  return precision >= 11 ? d.toLocaleDateString("de-DE", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }) : precision === 10 ? d.toLocaleDateString("de-DE", { timeZone: "UTC", month: "long", year: "numeric" }) : m[1];
}
const stamp = (time?: string) => { const m = /^\+?(\d{4})-(\d\d)-(\d\d)/.exec(time ?? ""); return m ? Date.UTC(Number(m[1]), Math.max(0, Number(m[2]) - 1), Math.max(1, Number(m[3]))) : NaN; };
const q0 = (c: Claim, p: string) => c.qualifiers?.[p]?.[0]?.datavalue?.value;

export async function factAnswer(question: string, f: typeof fetch = fetch, now = new Date()): Promise<{ text: string; url: string } | null> {
  const a = asksFact(question); if (!a) return null;
  const get = async <T,>(params: string): Promise<T> => { const c = new AbortController(), timer = setTimeout(() => c.abort(), 5000); try { const r = await f(`https://www.wikidata.org/w/api.php?${params}&format=json&origin=*`, { signal: c.signal, credentials: "omit", referrerPolicy: "no-referrer" }); if (!r.ok) throw new Error(String(r.status)); return await r.json() as T; } finally { clearTimeout(timer); } };
  const find = async (s: string) => (await get<{ search?: { id: string; label?: string; description?: string }[] }>(`action=wbsearchentities&search=${encodeURIComponent(s)}&language=de&uselang=de&type=item&limit=7`)).search ?? [];
  const claims = async (id: string, p: string) => ((await get<{ claims?: Record<string, Claim[]> }>(`action=wbgetclaims&entity=${id}&property=${p}`)).claims?.[p] ?? []).filter((c) => c.rank !== "deprecated" && c.mainsnak.datavalue);
  const best = (l: Claim[]) => { const p = l.filter((c) => c.rank === "preferred"); return p.length ? p : l; };
  try {
    if (a.kind === "office") {
      const place = (await find(a.place))[0]; if (!place) return null;
      const list = best(await claims(place.id, a.prop)).filter((c) => !q0(c, "P582")).sort((x, y) => (stamp(q0(y, "P580")?.time) || 0) - (stamp(q0(x, "P580")?.time) || 0)), c = list[0], id = c?.mainsnak.datavalue?.value.id; if (!id) return null;
      const e = await get<{ entities?: Record<string, { labels?: Record<string, { value: string }> }> }>(`action=wbgetentities&ids=${id}&props=labels&languages=de|en`), l = e.entities?.[id]?.labels, who = l?.de?.value ?? l?.en?.value; if (!who) return null;
      const since = q0(c, "P580");
      return { text: `${t("{w} ist {a} von {o}", { w: who, a: a.title, o: place.label ?? a.place })}${since?.time ? t(", im Amt seit {d}", { d: dayText(since.time, since.precision ?? 11) }) : ""}.`, url: `https://www.wikidata.org/wiki/${place.id}#${a.prop}` };
    }
    const hit = (await find(a.name)).find((x) => /spiel|game|film|serie|album|konsole|console|series|franchise/i.test(x.description ?? "")); if (!hit) return null;
    const dates = best(await claims(hit.id, "P577")).map((c) => c.mainsnak.datavalue!.value).filter((v) => !Number.isNaN(stamp(v.time))).sort((x, y) => stamp(x.time) - stamp(y.time)), d = dates[0]; if (!d?.time) return null;
    const day = dayText(d.time, d.precision ?? 11), exact = (d.precision ?? 11) >= 11, coming = (d.precision ?? 11) >= 10 ? stamp(d.time) > now.getTime() : Number(day) >= now.getUTCFullYear(), name = hit.label ?? a.name;
    return { text: coming ? t(exact ? "{n} soll am {d} erscheinen." : "{n} soll {d} erscheinen.", { n: name, d: day }) : t(exact ? "{n} ist am {d} erschienen." : "{n} ist {d} erschienen.", { n: name, d: day }), url: `https://www.wikidata.org/wiki/${hit.id}#P577` };
  } catch { return null; }
}
