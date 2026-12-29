// The lines of "Angemeldete Geräte" from what the cloud answers (see account-devices.ts).
import type { OwnDevice, OwnKind } from "./device-id";
import { getLanguage, t } from "./i18n";

export interface Info extends OwnDevice { place?: string; pc?: string }
export interface RawDevice { id: string; me: boolean; name: string; info: string | null; place: string | null; region: string | null; country: string | null; at: number; seen: number }
export interface AccountDevice { ids: string[]; me: boolean; name: string; kind: OwnKind; app: string; place: string; exact: boolean; online: boolean; seen: number; since: number; pc: boolean }

const country = (c: string | null) => { if (!c || c === "DE") return ""; try { return new Intl.DisplayNames([getLanguage()], { type: "region" }).of(c) ?? c; } catch { return c; } };
const pcKind = (name: string): OwnKind => (/laptop|notebook|macbook|victus|surface|book/i.test(name) ? "laptop" : "pc");

/** now = the cloud's clock, so a wrong clock on this device does not make anything "online". */
export function toDevice(r: RawDevice, info: Info | null, now: number): AccountDevice {
  const comp = r.name.startsWith("PC "), name = info?.pc || info?.name || (comp ? r.name.slice(3) : r.name), exact = !!info?.place;
  return { ids: [r.id], me: r.me, name, kind: info && !info.pc ? info.kind : comp || info?.pc ? pcKind(name) : /iPad|Tablet/.test(name) ? "tablet" : /iPhone|Android/.test(name) ? "phone" : "pc", app: info ? info.app : comp ? t("Begleiter") : "", exact,
    place: info?.place || [r.place ?? r.region, country(r.country)].filter(Boolean).join(", "), online: now - r.seen < (comp ? 420_000 : 210_000), seen: Date.now() - Math.max(0, now - r.seen), since: r.at, pc: comp || !!info?.pc };
}
/** The PC is there twice – its companion and the page open on it. One line is enough. */
export function mergePcs(list: AccountDevice[]): AccountDevice[] {
  const out: AccountDevice[] = [];
  for (const d of list) {
    const o = d.pc ? out.find((x) => x.pc && x.name.toLowerCase() === d.name.toLowerCase()) : undefined;
    if (!o) { out.push({ ...d }); continue; }
    const place = o.exact ? o : d.exact ? d : o.seen >= d.seen && o.place ? o : d.place ? d : o;
    Object.assign(o, { ids: [...o.ids, ...d.ids], me: o.me || d.me, online: o.online || d.online, seen: Math.max(o.seen, d.seen), since: Math.min(o.since, d.since), app: [...new Set([o.app, d.app].filter(Boolean))].join(", "), place: place.place, exact: place.exact });
  }
  return out.sort((a, b) => Number(b.me) - Number(a.me) || Number(b.online) - Number(a.online) || b.seen - a.seen);
}
