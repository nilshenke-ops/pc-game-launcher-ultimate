// Playing cards and chips for Poker and Blackjack (3.85). Cards are drawn with CSS, the size comes from --cw.
import type { CSSProperties } from "react";
import { t } from "../../lib/i18n";

const PIPS: Record<number, [number, number][]> = {
  2: [[50, 18], [50, 82]], 3: [[50, 18], [50, 50], [50, 82]], 4: [[30, 18], [70, 18], [30, 82], [70, 82]],
  5: [[30, 18], [70, 18], [50, 50], [30, 82], [70, 82]], 6: [[30, 18], [70, 18], [30, 50], [70, 50], [30, 82], [70, 82]],
  7: [[30, 18], [70, 18], [50, 34], [30, 50], [70, 50], [30, 82], [70, 82]], 8: [[30, 18], [70, 18], [50, 34], [30, 50], [70, 50], [50, 66], [30, 82], [70, 82]],
  9: [[30, 16], [70, 16], [30, 39], [70, 39], [50, 50], [30, 61], [70, 61], [30, 84], [70, 84]],
  10: [[30, 16], [70, 16], [50, 28], [30, 39], [70, 39], [30, 61], [70, 61], [50, 72], [30, 84], [70, 84]],
};
const SUIT = ["♠", "♥", "♦", "♣"];
const SUIT_NAME = ["Pik", "Herz", "Karo", "Kreuz"];
/** Rank 1 or 14 = ass, 11–13 = Bube, Dame, König (German letters B, D, K). */
const RANK: Record<number, string> = { 1: "A", 14: "A", 11: "B", 12: "D", 13: "K" };
const RANK_NAME: Record<number, string> = { 1: "Ass", 14: "Ass", 11: "Bube", 12: "Dame (Karte)", 13: "König" };
export const cardLabel = (r: number, s: number) => `${t(SUIT_NAME[s])} ${RANK_NAME[r] ? t(RANK_NAME[r]) : String(r)}`;

export function PlayingCard({ r, s, down, delay = 0, small, glow, className = "" }: { r: number; s: number; down?: boolean; delay?: number; small?: boolean; glow?: boolean; className?: string }) {
  const red = s === 1 || s === 2, rank = RANK[r] ?? String(r), court = r >= 11 && r <= 13;
  return (
    <span className={`pc-card ${down ? "down" : ""} ${small ? "small" : ""} ${glow ? "glow" : ""} ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties}
      role="img" aria-label={down ? t("verdeckte Karte") : cardLabel(r, s)}>
      {!down && (
        <span className={`pc-face ${red ? "red" : ""}`}>
          <i className="tl">{rank}<em>{SUIT[s]}</em></i>
          {court ? <span className="pc-royal"><b>{rank}</b><em>{SUIT[s]}</em><svg viewBox="0 0 24 24" aria-hidden="true"><path d={r === 13 ? "M3 17 5 7l4 4 3-6 3 6 4-4 2 10z" : r === 12 ? "M12 3 14 8l5 1-4 3 1 6-4-3-4 3 1-6-4-3 5-1z" : "M4 18c0-6 3-10 8-10s8 4 8 10M9 8V5h6v3"} /></svg></span>
            : small || !PIPS[r] ? <b>{r === 1 || r === 14 ? SUIT[s] : SUIT[s]}</b>
            : <span className="pc-pips">{PIPS[r === 14 ? 1 : r]?.map(([x, y], k) => <i key={k} style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) ${y > 55 ? "rotate(180deg)" : ""}` }}>{SUIT[s]}</i>) ?? <b>{SUIT[s]}</b>}</span>}
          <i className="br">{rank}<em>{SUIT[s]}</em></i>
        </span>
      )}
    </span>
  );
}

const CHIP_COLORS: [number, string][] = [[500, "#7c3aed"], [100, "#111827"], [25, "#16a34a"], [10, "#2563eb"], [5, "#dc2626"], [1, "#e5e7eb"]];
/** A small stack of chips that roughly shows the amount. */
export function Chips({ amount, label = true }: { amount: number; label?: boolean }) {
  const stack: string[] = [];
  let rest = amount;
  for (const [v, col] of CHIP_COLORS) while (rest >= v && stack.length < 7) { stack.push(col); rest -= v; }
  return (
    <span className="pc-chips">
      <span className="pc-stack">{stack.map((c, k) => <i key={k} style={{ "--c": c, "--k": k } as CSSProperties} />)}</span>
      {label && <b>{amount.toLocaleString()}</b>}
    </span>
  );
}
export function Chip({ value, onClick, disabled }: { value: number; onClick: () => void; disabled?: boolean }) {
  const col = CHIP_COLORS.find(([v]) => v === value)?.[1] ?? "#2563eb";
  return <button type="button" className="pc-chip" style={{ "--c": col } as CSSProperties} onClick={onClick} disabled={disabled} aria-label={t("{n} setzen").replace("{n}", String(value))}>{value}</button>;
}
