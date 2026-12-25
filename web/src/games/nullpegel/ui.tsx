// Small building blocks shared by the menus.
import { useEffect, useRef } from "react";
import type { BotLevel } from "./sim/data";
import { ARENAS, GROUND, MAPS, RESCUES, SMALL, fits } from "./sim/map";
import type { MapId, Solid } from "./sim/map";
import type { Mode } from "./sim/game";

export type Lang = (de: string, en: string) => string;
export const LEVELS: BotLevel[] = ["einsteiger", "leicht", "normal", "schwer", "experte", "profi"];
export const LEVEL_LABEL: Record<BotLevel, [string, string]> = { einsteiger: ["Einsteiger", "Beginner"], leicht: ["Leicht", "Easy"], normal: ["Normal", "Normal"], schwer: ["Schwer", "Hard"], experte: ["Experte", "Expert"], profi: ["Profi", "Pro"] };
export function Seg<T extends string | number>({ value, options, onChange }: { value: T; options: { v: T; label: string; sub?: string }[]; onChange: (v: T) => void }) {
  return <div className="np-seg">{options.map((o) => <button key={String(o.v)} className={o.v === value ? "on" : ""} aria-pressed={o.v === value} onClick={() => onChange(o.v)}>{o.label}{o.sub && <small>{o.sub}</small>}</button>)}</div>;
}
/** Small plan of a map, drawn from the real layout. */
export function MapPlan({ id }: { id: MapId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const m = MAPS[id](), c = ref.current; if (!c) return; const k = 3; c.width = m.d * k; c.height = m.w * k; const x = c.getContext("2d"); if (!x) return;
    // turned by 90° so that the plan fits a wide card: defence right, attack left
    const box = (x0: number, z0: number, x1: number, z1: number, f: string) => { x.fillStyle = f; x.fillRect((m.d - z1) * k, x0 * k, (z1 - z0) * k, (x1 - x0) * k); }, solids = m.solids!.filter((s) => !s.only && s.look !== "none" && s.mat !== "rail"), HOUSE = "#0d2227";
    for (let z = 0; z < m.d; z++) for (let i = 0; i < m.w; i++) { const e = m.cells[z * m.w + i]; box(i, z, i + 1, z + 1, e.ch === "b" ? "#174a58" : e.top < -2 ? "#2b7480" : e.top < 0 ? "#5f8d93" : e.top > 1.05 || e.ch === "x" ? HOUSE : e.ch === "A" || e.ch === "B" ? "#c9a637" : "#93a5aa"); }
    // bridges and stairs over the ground, then cover, then everything one cannot walk through
    const deep = (s: Solid) => m.cells[Math.floor((s.z0 + s.z1) / 2) * m.w + Math.floor((s.x0 + s.x1) / 2)]?.top < -0.6, thin = (s: Solid) => Math.min(s.x1 - s.x0, s.z1 - s.z0) < 0.5;
    for (const s of solids) if (s.rise && s.y0 < 1 && s.y1 < 4) { const X = s.rise.ax === "x", n = Math.round(X ? s.x1 - s.x0 : s.z1 - s.z0); for (let i = 0; i < n; i++) box(X ? s.x0 + i : s.x0, X ? s.z0 : s.z0 + i, X ? s.x0 + i + 0.5 : s.x1, X ? s.z1 : s.z0 + i + 0.5, "#c4d0d1"); } else if (!s.rise && Math.abs(s.y1) < 0.05 && deep(s)) box(s.x0, s.z0, s.x1, s.z1, "#a9b9bc"); else if (!s.rise && s.y0 > 2.4 && s.y1 < 3.4 && s.mat === "grate" && !thin(s)) box(s.x0, s.z0, s.x1, s.z1, "#b9c6c7");
    for (const s of solids) if (!s.rise && s.y0 < 0.3 && s.y1 > 0.4 && s.y1 <= 1.7) box(s.x0, s.z0, s.x1, s.z1, "#5b7076"); for (const s of solids) if (!s.rise && s.y0 < 0.3 && s.y1 > 1.7) { const e = thin(s) ? 0.2 : 0; box(s.x0 - e, s.z0 - e, s.x1 + e, s.z1 + e, s.mat === "wood" || (s.mat === "metal" && !thin(s) && s.y1 < 5) ? "#3f555c" : HOUSE); }
    for (const s of m.sites) { const u = (m.d - s.center.z) * k, v = s.center.x * k; x.fillStyle = "#f2c230"; x.beginPath(); x.arc(u, v, 19, 0, 7); x.fill(); x.fillStyle = "#10282d"; x.font = "bold 28px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s.id, u, v + 2); }
  }, [id]);
  return <canvas ref={ref} className="np-plan" aria-hidden="true" />;
}
export const MAP_LIST: { v: MapId; name: string; de: string; en: string }[] = [
  { v: "siel", name: "Siel", de: "Alte Hafenstadt · enge Mitte, Spülkanal", en: "old harbour town · tight middle, flush channel" },
  { v: "werft", name: "Werft", de: "Stahlwerft an der Küste · Kranbahn, Trockendock, begehbarer Rumpf", en: "steel shipyard on the coast · crane runway, dry dock, hull you can walk through" },
  { v: "speicher", name: "Speicher", de: "Altes Lagerviertel bei Ebbe · drei Brücken über das Fleet, Lagerböden, Hochsteg", en: "old warehouse quarter at low tide · three bridges over the canal, storage floors, high footbridge" },
  { v: "plattform", name: "Plattform", de: "Bohrinsel im Sturm · zwei Ziele übereinander, vier Stege über der See", en: "drilling rig in a storm · two sites on top of each other, four walkways above the sea" },
  { v: "leuchtfeuer", name: "Leuchtfeuer", de: "Düneninsel am Abend · Leuchtturmhof, alter Bunker, Priel mit drei Stegen", en: "dune island in the evening · lighthouse yard, old bunker, tidal creek with three bridges" },
  { v: "zeche", name: "Zeche", de: "Kokerei unter Dampf · Ofenhof, Gebläsehalle, begehbare Bandbrücke", en: "coking plant under steam · oven yard, blower hall, belt bridge to walk on" },
  { v: "winterhafen", name: "Winterhafen", de: "Vereister Fischereihafen · Markthalle, Kutterkai, Weg übers Eis", en: "frozen fishing harbour · market hall, cutter quay, way across the ice" },
  { v: "seilerhof", name: "Seilerhof", de: "Klein · Hof hinterm Deich, Seilhalle, Trockenboden", en: "small · yard behind the dike, rope hall, drying loft" },
  { v: "containerhof", name: "Containerhof", de: "Klein · Umschlagplatz am Morgen, Zollschuppen, Containerstapel", en: "small · freight yard at dawn, customs shed, container stacks" },
  { v: "kurhaus", name: "Kurhaus", de: "Geiselkarte · Seebad mit Ballsaal, Gästetrakt, Pavillon und Promenade", en: "hostage map · seaside spa with ballroom, guest wing, bandstand and promenade" },
  { v: "faehre", name: "Fähre", de: "Geiselkarte · Autofähre am Kai: Autodeck unten, Salon oben", en: "hostage map · car ferry at the quay: car deck below, salon above" },
  { v: "sturm", name: "Sturmlauf", de: "15 kleine Arenen · 7 werden ausgelost, an jedem Ende steht eine Festung", en: "15 small arenas · 7 are drawn, with a fortress at each end" },
  { v: "eismarkt", name: "Eismarkt", de: "Arena · verschneiter Marktplatz, Wärmehalle mit begehbarem Dach", en: "arena · snowy market square, warming hall with a roof to stand on" },
  { v: "maschinenraum", name: "Maschinenraum", de: "Arena · Schiffsmaschinen auf zwei Ebenen, Galerien und Brücke", en: "arena · ship engines on two levels, galleries and a bridge" },
  { v: "uebungsplatz", name: "Übungsplatz", de: "Trainingsgelände · Schießbahn bis 38 m, Rückstoßwand, Granatenhaus, Parcours", en: "training ground · firing range up to 38 m, recoil wall, grenade house, course" },
];
const own = (m: MapId, mode: Mode) => Number(mode === "train" ? GROUND.includes(m) : mode === "duo" ? SMALL.includes(m) : mode === "ladder" && ARENAS.includes(m));
/** The maps a mode is played on, the small ones first where they belong. */
export const mapsFor = (mode: Mode) => MAP_LIST.filter((m) => fits(m.v, mode)).sort((a, b) => own(b.v, mode) - own(a.v, mode));
/** Keeps the chosen map if the mode allows it. */
export const mapFor = (mode: Mode, map: MapId): MapId => mode === "storm" ? "sturm" : mode === "rescue" && !RESCUES.includes(map) ? RESCUES[0] : mode === "train" ? GROUND[0] : mode === "duo" && !SMALL.includes(map) ? SMALL[0] : mode === "ladder" && !ARENAS.includes(map) ? ARENAS[0] : fits(map, mode) ? map : "siel";
export const MODE_NAME: Record<Mode, [string, string]> = { storm: ["Sturmlauf", "Storm run"], rescue: ["Geiselrettung", "Hostage rescue"], casual: ["Locker", "Casual"], duo: ["Zu zweit", "Two on two"], retake: ["Rückeroberung", "Retake"], heads: ["Nur Kopftreffer", "Headshots only"], custom: ["Eigenes Spiel", "Custom game"], short: ["Kurzes Match", "Short match"], match: ["Wettkampf", "Competitive"], premier: ["Premier", "Premier"], dm: ["Jeder gegen jeden", "Free for all"], team: ["Teamkampf", "Team battle"], ladder: ["Wettrüsten", "Arms race"], train: ["Training", "Training"] };
export function Tick({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) { return <button type="button" className={`np-flag ${value ? "on" : ""}`} aria-pressed={value} onClick={() => onChange(!value)}><i />{label}</button>; }
/** Profile level from all XP, at most 40. */
export const level = (xp: number) => { const lvl = Math.min(40, Math.floor(Math.sqrt(xp / 60)) + 1), lo = (lvl - 1) ** 2 * 60, hi = lvl ** 2 * 60, max = lvl === 40; return { lvl, max, k: max ? 1 : (xp - lo) / (hi - lo), next: max ? 0 : hi - xp }; };
