// Shared table for the card games (3.105): who plays (computers, one device, online), seats around an oval table,
// and the hand cover when one device is passed around.
import { useMemo, type CSSProperties, type ReactNode } from "react";
import { Bot, Globe2, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Seg } from "./shared";
import "./tables.css";
import "./polish.css";

export type Mode = "cpu" | "local" | "online";
export const SEAT_COLORS = ["#f59e0b", "#3b82f6", "#ef4444", "#22c55e", "#a855f7", "#ec4899"];

export function TableSetup({ mode, setMode, n, setN, disabled, extra }: { mode: Mode; setMode: (m: Mode) => void; n: number; setN: (n: number) => void; disabled?: boolean; extra?: ReactNode }) {
  return (
    <div className="mg-controls">
      <Seg label={t("Gegner")} value={mode} onChange={setMode} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("An einem Gerät"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
      <Seg label={t("Spieler")} value={String(n)} onChange={(v) => setN(Number(v))} small disabled={disabled} options={[2, 3, 4, 5, 6].map((k) => ({ id: String(k), label: `${k} ${t("Spieler")}` }))} />
      {extra}
    </div>
  );
}

/** Seats around the table: `me` sits at the bottom, the others along the top arc in playing order. */
export function Seats({ n, me, turn, names, render }: { n: number; me: number; turn: number; names: string[]; render: (p: number) => ReactNode }) {
  const pos = useMemo(() => {
    const out: { p: number; x: number; y: number }[] = [];
    for (let k = 1; k < n; k++) {
      const a = Math.PI + (Math.PI * k) / n;
      out.push({ p: (me + k) % n, x: 50 + 44 * Math.cos(a), y: 46 + 40 * Math.sin(a) });
    }
    return out;
  }, [n, me]);
  return (
    <>
      {pos.map(({ p, x, y }) => (
        <div key={p} className={`tb-seat ${turn === p ? "on" : ""}`} style={{ left: `${x}%`, top: `${y}%`, "--sc": SEAT_COLORS[p] } as CSSProperties}>
          <span className="tb-avatar">{(names[p] || "?").slice(0, 1).toUpperCase()}</span>
          <b>{names[p]}</b>
          {render(p)}
        </div>
      ))}
    </>
  );
}

/** Fan of face-down cards (the other players' hands). */
export function BackFan({ count, back }: { count: number; back: ReactNode }) {
  const show = Math.min(count, 9);
  return (
    <span className="tb-fan" aria-label={t("{n} Karten").replace("{n}", String(count))}>
      {Array.from({ length: show }, (_, i) => <span key={i} className="tb-fan-c" style={{ "--r": `${(i - (show - 1) / 2) * 7}deg` } as CSSProperties}>{back}</span>)}
      <em>{count}</em>
    </span>
  );
}

/** One device, several people: covers the hand until the next player taps. */
export function PassCover({ name, onReveal }: { name: string; onReveal: () => void }) {
  return (
    <button type="button" className="tb-cover" onClick={onReveal}>
      <b>{t("{n} ist dran").replace("{n}", name)}</b>
      <span>{t("Gerät weitergeben – dann tippen, um die Karten zu sehen")}</span>
    </button>
  );
}
