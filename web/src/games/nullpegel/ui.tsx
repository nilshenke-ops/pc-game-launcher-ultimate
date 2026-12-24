// Small building blocks shared by the menus.
import { useEffect, useRef } from "react";
import type { BotLevel } from "./sim/data";
import { MAPS } from "./sim/map";
import type { MapId } from "./sim/map";
import type { Mode } from "./sim/game";

export type Lang = (de: string, en: string) => string;
export const LEVELS: BotLevel[] = ["leicht", "normal", "schwer", "experte"];
export const LEVEL_LABEL: Record<BotLevel, [string, string]> = { leicht: ["Leicht", "Easy"], normal: ["Normal", "Normal"], schwer: ["Schwer", "Hard"], experte: ["Experte", "Expert"] };
export function Seg<T extends string | number>({ value, options, onChange }: { value: T; options: { v: T; label: string; sub?: string }[]; onChange: (v: T) => void }) {
  return <div className="np-seg">{options.map((o) => <button key={String(o.v)} className={o.v === value ? "on" : ""} aria-pressed={o.v === value} onClick={() => onChange(o.v)}>{o.label}{o.sub && <small>{o.sub}</small>}</button>)}</div>;
}
/** Small plan of a map, drawn from the real layout. */
export function MapPlan({ id }: { id: MapId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const m = MAPS[id](), c = ref.current; if (!c) return; const k = 3; c.width = m.d * k; c.height = m.w * k; const x = c.getContext("2d"); if (!x) return;
    // turned by 90° so that the plan fits a wide card: defence right, attack left
    for (let z = 0; z < m.d; z++) for (let i = 0; i < m.w; i++) { const e = m.cells[z * m.w + i]; if (e.ch === "#") continue; x.fillStyle = e.ch === "b" ? "#123a44" : e.ch === "~" ? "#2b7480" : e.ch === "A" || e.ch === "B" ? "#f2c230" : e.top > 1.05 ? "#3a4d54" : e.top > 0.3 ? "#63777e" : "#93a5aa"; x.fillRect((m.d - 1 - z) * k, i * k, k, k); }
    x.fillStyle = "#10282d"; x.font = "bold 30px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; for (const s of m.sites) x.fillText(s.id, (m.d - s.center.z) * k, s.center.x * k);
  }, [id]);
  return <canvas ref={ref} className="np-plan" aria-hidden="true" />;
}
export const MAP_LIST: { v: MapId; name: string; de: string; en: string }[] = [
  { v: "siel", name: "Siel", de: "Alte Hafenstadt · enge Mitte, Spülkanal", en: "old harbour town · tight middle, flush channel" },
  { v: "werft", name: "Werft", de: "Stahlwerft an der Küste · Kranbahn, Trockendock, begehbarer Rumpf", en: "steel shipyard on the coast · crane runway, dry dock, hull you can walk through" },
];
export const MODE_NAME: Record<Mode, [string, string]> = { casual: ["Locker", "Casual"], duo: ["Zu zweit", "Two on two"], retake: ["Rückeroberung", "Retake"], heads: ["Nur Kopftreffer", "Headshots only"], custom: ["Eigenes Spiel", "Custom game"], short: ["Kurzes Match", "Short match"], match: ["Match", "Match"], dm: ["Jeder gegen jeden", "Free for all"], team: ["Teamkampf", "Team battle"], ladder: ["Wettrüsten", "Arms race"], train: ["Training", "Training"] };
export function Tick({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) { return <button type="button" className={`np-flag ${value ? "on" : ""}`} aria-pressed={value} onClick={() => onChange(!value)}><i />{label}</button>; }
