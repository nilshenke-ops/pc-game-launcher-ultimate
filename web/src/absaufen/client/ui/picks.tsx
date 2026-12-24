// What can be chosen before a stake is placed: colours, numbers, pearls, bubbles, mines, chance.
import { useMemo } from "react";
import { DEPTH, depthFactor, KENO, MINES, minesFactor, PLINKO, ROULETTE, ROULETTE_OUTSIDE, ROULETTE_RED, type GameId } from "../../shared/balance";
import { factor, fmt, pickName, PICK_PAYS, short, T } from "../i18n";
import { useSettings } from "../settings";
import { game } from "../game";
import { Shape } from "./icons";
import { Btn } from "./parts";

export interface Choice { picks: number[]; nums: number[]; deeper: boolean }
export const startChoice = (g: GameId): Choice => ({ picks: g === "plinko" ? [1] : g === "mines" ? [3] : g === "depth" ? [50] : [], nums: [], deeper: true });
const PICK_COLORS: Partial<Record<GameId, string[]>> = { cannon: ["#F2694B", "#4FB3AC", "#F6E7C8"], crabs: ["#F2694B", "#D9A441", "#F6E7C8", "#C85C8E", "#8FB8DE"], dice: ["#8FB8DE", "#D9A441", "#F2694B"], baccarat: ["#D9A441", "#C85C8E", "#4FB3AC"] };
const tap = () => game.sound?.play("click");
/** Everything chosen that the game needs? */
export const complete = (g: GameId, c: Choice) => (g === "keno" ? c.nums.length === KENO.choose : PICK_PAYS[g] || g === "roulette" ? c.picks.length > 0 : true);

export function Picks({ g, c, set, taken }: { g: GameId; c: Choice; set: (c: Choice) => void; taken: number[] }) {
  const aid = useSettings((x) => x.colorAid), pays = PICK_PAYS[g];
  if (pays) return (
    <div className={`ab-picks ab-picks-${pays.length}`} role="radiogroup" aria-label={T.table.chooseFirst}>
      {pays.map((f, i) => <button key={i} type="button" role="radio" aria-checked={c.picks[0] === i} disabled={taken.includes(i)} className="ab-pick" data-testid={`pick-${i}`} onClick={() => { tap(); set({ ...c, picks: [i] }); }}><span className="ab-pick-dot" style={{ background: PICK_COLORS[g]![i] }}>{aid && <Shape n={i} size={16} />}</span><b>{pickName(g, i)}</b><small>×{short(f)}</small></button>)}
    </div>
  );
  if (g === "roulette") return <RouletteBoard c={c} set={set} taken={taken} />;
  if (g === "keno") return <KenoBoard c={c} set={set} />;
  if (g === "plinko") return <div className="ab-balls" role="radiogroup" aria-label={fmt(T.table.balls, { n: c.picks[0] })}>{Array.from({ length: PLINKO.maxBalls }, (_, i) => i + 1).map((n) => <button key={n} type="button" role="radio" aria-checked={c.picks[0] === n} data-testid={`pick-${n}`} onClick={() => { tap(); set({ ...c, picks: [n] }); }}>{Array.from({ length: n }, (_, k) => <i key={k} />)}<b>{n}</b></button>)}</div>;
  if (g === "mines") { const n = c.picks[0]; return (
    <div className="ab-dial"><label><span>{fmt(T.table.mines, { n })}</span><input type="range" min={MINES.min} max={MINES.max} value={n} data-testid="mines" onChange={(e) => set({ ...c, picks: [Number(e.target.value)] })} /></label><p>{fmt(T.table.minesNext, { m: factor(minesFactor(n, 1)) })}</p></div>
  ); }
  if (g === "depth") { const n = c.picks[0], edge = c.deeper ? 100 - n : n; return (
    <div className="ab-dial">
      <div className="ab-seg ab-seg-2" role="radiogroup" aria-label={T.table.depthHint}>{([true, false] as const).map((d) => <button key={String(d)} type="button" role="radio" aria-checked={c.deeper === d} onClick={() => { tap(); set({ ...c, deeper: d }); }}>{d ? T.table.deeper : T.table.shallower}</button>)}</div>
      <label><span>{fmt(T.table.chance, { n })}</span><input type="range" min={DEPTH.min} max={DEPTH.max} value={n} data-testid="depth" onChange={(e) => set({ ...c, picks: [Number(e.target.value)] })} /></label>
      <div className="ab-scale" aria-hidden="true"><i style={c.deeper ? { left: `${edge}%`, right: 0 } : { left: 0, width: `${edge}%` }} /></div>
      <p>{fmt(c.deeper ? T.table.depthDeep : T.table.depthShallow, { n: edge })}, <b>{fmt(T.table.pays, { m: factor(depthFactor(n)) })}</b></p>
    </div>
  ); }
  return null;
}

const ROWS = [3, 2, 1].map((r) => Array.from({ length: 12 }, (_, i) => i * 3 + r));
function RouletteBoard({ c, set, taken }: { c: Choice; set: (c: Choice) => void; taken: number[] }) {
  const room = ROULETTE.maxBets - taken.length;
  const cell = (n: number, cls: string, text: string, aria = text) => <button key={n} type="button" aria-pressed={c.picks.includes(n)} aria-label={aria} disabled={taken.includes(n)} className={cls} data-testid={`pick-${n}`} onClick={() => { tap(); set({ ...c, picks: c.picks.includes(n) ? c.picks.filter((x) => x !== n) : [...c.picks, n].slice(-room) }); }}>{text}</button>;
  const out = (n: number) => ({ text: pickName("roulette", n), cls: ROULETTE_OUTSIDE[n - 37] === "red" ? "ab-red" : ROULETTE_OUTSIDE[n - 37] === "black" ? "ab-black" : "" });
  return (
    <div className="ab-roulette" role="group" aria-label={T.table.chooseFirst}>
      {cell(0, "ab-zero", "0")}
      {ROWS.flat().map((n) => cell(n, ROULETTE_RED.includes(n) ? "ab-red" : "ab-black", String(n)))}
      {[48, 47, 46].map((n) => cell(n, "ab-col", "2:1", pickName("roulette", n)))}
      {[43, 44, 45].map((n) => cell(n, "ab-doz", out(n).text))}
      {[41, 39, 37, 38, 40, 42].map((n) => cell(n, `ab-half ${out(n).cls}`, out(n).text))}
    </div>
  );
}
function KenoBoard({ c, set }: { c: Choice; set: (c: Choice) => void }) {
  const all = useMemo(() => Array.from({ length: KENO.fields }, (_, i) => i + 1), []);
  const random = () => { const pool = [...all], nums: number[] = []; while (nums.length < KENO.choose) nums.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); tap(); set({ ...c, nums }); };
  return (
    <>
      <p className="ab-small">{fmt(T.table.kenoPick, { n: c.nums.length })}</p>
      <div className="ab-keno">{all.map((n) => <button key={n} type="button" aria-pressed={c.nums.includes(n)} data-testid={`keno-${n}`} onClick={() => { tap(); set({ ...c, nums: c.nums.includes(n) ? c.nums.filter((x) => x !== n) : [...c.nums, n].slice(-KENO.choose) }); }}>{n}</button>)}</div>
      <Btn kind="plain" data-testid="keno-random" onClick={random}>{T.table.kenoRandom}</Btn>
    </>
  );
}
