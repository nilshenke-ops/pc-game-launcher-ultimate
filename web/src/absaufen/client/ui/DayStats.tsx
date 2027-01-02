// The end of the day in figures: who is how much up or down, how it went over the round, and the biggest moments.
import { useEffect, useRef } from "react";
import type { DayEntry } from "../../shared/protocol";
import { fmt, gameName, money, short, T } from "../i18n";
import { useUi } from "../store";
import { COLORS } from "../../shared/balance";
import { Btn, Dot } from "./parts";
import { Icon } from "./icons";

const W = 460, H = 200, L = 52, B = 18, TOP = 8;
export const clockOf = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : "±"}${money(Math.abs(n))}`;
const tone = (n: number) => (n > 0 ? "ab-plus" : n < 0 ? "ab-minus" : "");

/** The moment the lever has paid: nobody can miss that the day is over. */
export function DayOver() {
  const s = useUi((u) => u.state)!, t = T.dayStats, b = s.lastBill, today = (s.day?.log ?? []).reduce((a, e) => a + e[2], 0);
  return (
    <div className="ab-dayover" role="status" data-testid="paid">
      <Icon n="moon" size={64} />
      <h1>{fmt(t.title, { n: s.day?.round ?? s.round })}</h1>
      <p>{b?.paid ? T.phases.cheers : T.phases.buoyGone}</p>
      <dl>{b?.paid && <><div><dt>{t.bill}</dt><dd>{money(b.amount)}</dd></div><div><dt>{t.left}</dt><dd>{money(b.surplus)}</dd></div></>}<div className={tone(today)}><dt>{t.today}</dt><dd>{signed(today)}</dd></div></dl>
      <small>{t.soon}</small>
    </div>
  );
}
/** Which keys put this away (on a touch screen one simply taps the button). */
export function CloseHint() {
  const touch = useUi((u) => u.touch), pad = useUi((u) => u.pad), t = T.dayStats;
  return touch ? null : <p className="ab-keyhint" data-testid="close-hint">{fmt(t.cont, { keys: pad ? fmt(t.pad, { a: pad === "ps" ? "✕" : "A" }) : t.keys })}</p>;
}
/** Enter or Escape, wherever the focus is. */
export function Keys({ on }: { on: () => void }) {
  const last = useRef(on); last.current = on;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.code !== "Enter" && e.code !== "NumpadEnter" && e.code !== "Escape") || e.repeat || useUi.getState().film || (e.target as HTMLElement | null)?.matches?.("input, textarea, select")) return;
      e.preventDefault(); e.stopImmediatePropagation(); last.current();
    };
    addEventListener("keydown", key, true); return () => removeEventListener("keydown", key, true);
  }, []);
  return null;
}
import { Revealed } from "./Spice";
export function DayStats({ onNext }: { onNext: () => void }) {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), t = T.dayStats, log: DayEntry[] = s.day?.log ?? [];
  const sum = (list: DayEntry[]) => list.reduce((a, e) => a + e[2], 0);
  const people = s.players.map((p) => ({ p, mine: log.filter((e) => e[1] === p.id) })).map((x) => ({ ...x, net: sum(x.mine) })).sort((a, b) => b.net - a.net);
  let lo = 0, hi = 0, end = 60;
  for (const x of people) { let n = 0; for (const e of x.mine) { n += e[2]; lo = Math.min(lo, n); hi = Math.max(hi, n); end = Math.max(end, e[0]); } }
  const top = Math.max(hi, -lo, 10), x = (sec: number) => L + (sec / end) * (W - L - 8), y = (n: number) => TOP + ((top - n) / (2 * top)) * (H - TOP - B);
  const big = [...log].sort((a, b) => Math.abs(b[2]) - Math.abs(a[2])).slice(0, 5).sort((a, b) => a[0] - b[0]);
  const jobs = sum(log.filter((e) => e[3] === "job")), tables = sum(log) - jobs, name = (id: string) => s.players.find((p) => p.id === id);
  const what = (e: DayEntry) => (e[3] === "job" ? t.job : gameName(e[3]));
  return (
    <div className="ab-figures" data-testid="day-stats">
      <header><h2><Icon n="moon" size={30} />{fmt(t.title, { n: s.day?.round ?? s.round })}</h2><p>{fmt(t.sub, { n: s.day?.round ?? s.round })}</p></header>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.chart}>
        {[1, 0.5, 0, -0.5, -1].map((k) => <g key={k}><line x1={L} x2={W - 8} y1={y(k * top)} y2={y(k * top)} className={k ? "ab-grid" : "ab-zero"} /><text x={L - 6} y={y(k * top) + 4} textAnchor="end">{k > 0 ? "+" : k < 0 ? "−" : ""}{short(Math.round(Math.abs(k) * top))}</text></g>)}
        {[0, 1 / 3, 2 / 3, 1].map((k) => <text key={k} x={x(k * end)} y={H - 4} textAnchor={k === 0 ? "start" : k === 1 ? "end" : "middle"}>{clockOf(k * end)}</text>)}
        {people.map(({ p, mine }) => { let n = 0; const dots = mine.map((e) => { n += e[2]; return [x(e[0]), y(n)] as const; }); const line = [[x(0), y(0)] as const, ...dots, [x(end), y(n)] as const]; return (
          <g key={p.id} style={{ color: COLORS[p.color] }} data-testid="day-line"><polyline points={line.map((q) => q.join(",")).join(" ")} />{dots.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={3.5} />)}</g>); })}
      </svg>
      <ol className="ab-figures-people">{people.map(({ p, net }) => <li key={p.id} data-testid="day-person" data-net={net} className={`${tone(net)} ${p.id === you ? "ab-me" : ""}`}><Dot color={p.color} size={14} /><span>{p.name}</span><b>{signed(net)}</b></li>)}</ol>
      {big.length ? <ul className="ab-figures-moments">{big.map((e, i) => <li key={i} className={tone(e[2])}><b>{signed(e[2])}</b><span><Dot color={name(e[1])?.color ?? 0} size={10} />{name(e[1])?.name ?? "?"}, {what(e)}</span><time>{clockOf(e[0])}</time></li>)}</ul> : <p className="ab-figures-none">{t.none}</p>}
      <dl>{([[t.total, tables + jobs], [t.tables, tables], [t.jobs, jobs]] as [string, number][]).map(([label, n]) => <div key={label} className={tone(n)}><dt>{label}</dt><dd>{signed(n)}</dd></div>)}</dl>
      <Revealed />
      <p className="ab-figures-jobs">{t.jobsWhat}</p>
      <Btn kind="brass" data-testid="day-next" onClick={onNext}>{t.next}</Btn>
      <CloseHint />
      <Keys on={onNext} />
    </div>
  );
}
