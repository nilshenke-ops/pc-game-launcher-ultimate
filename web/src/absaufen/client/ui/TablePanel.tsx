import { useEffect, useRef, useState } from "react";
import { betAmount, BET_STEPS, BOILER, CHESTS, COLORS, ITEMS, type BetStep, type GameId } from "../../shared/balance";
import type { GameState, TableState } from "../../shared/protocol";
import { de, factor, fmt, money } from "../i18n/de";
import { useSettings } from "../settings";
import { useUi } from "../store";
import { game, send } from "../game";
import { GameIcon, Icon, Shape, Suit } from "./icons";
import { cardColor, cardLabel, cardSuit } from "../engine/tables";
import { Btn, Dot, Plate } from "./parts";

const PICK_COLORS: Partial<Record<GameId, string[]>> = { cannon: ["#F2694B", "#4FB3AC", "#F6E7C8"], crabs: ["#F2694B", "#D9A441", "#F6E7C8", "#C85C8E", "#8FB8DE"], dice: ["#8FB8DE", "#D9A441", "#F2694B"] };
const PICK_FACTOR: Partial<Record<GameId, string[]>> = { cannon: ["×2,1", "×2,1", "×12"], crabs: ["×2,8", "×3,9", "×5,4", "×7,5", "×10,8"], dice: ["×2,1", "×2,1", "×12"] };
const value = (cards: number[]) => { let sum = 0, a = 0; for (const c of cards) { const r = c % 13; sum += r === 0 ? 11 : Math.min(10, r + 1); if (!r) a++; } while (sum > 21 && a) { sum -= 10; a--; } return sum; };

function useSeconds(until: number): number {
  const [n, set] = useState(0);
  useEffect(() => { const f = () => set(Math.max(0, Math.ceil(until - (game.world?.serverNow() ?? 0)))); f(); const id = window.setInterval(f, 100); return () => clearInterval(id); }, [until]);
  return n;
}
/** The rising value on the button, written straight into the text node 20 times per second. */
function LiveMultiplier({ start, text }: { start: number; text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const f = () => { if (ref.current) ref.current.textContent = fmt(text, { m: factor(Math.floor(Math.min(BOILER.cap, Math.exp(BOILER.growth * Math.max(0, (game.world?.serverNow() ?? 0) - start))) * 100) / 100) }); };
    f(); const id = window.setInterval(f, 50); return () => clearInterval(id);
  }, [start, text]);
  return <span ref={ref} />;
}
const Card = ({ c }: { c: number }) => <span className="ab-card" style={{ color: cardColor(c) }}><b>{cardLabel(c)}</b><Suit n={cardSuit(c)} size={20} /></span>;

function Betting({ s, t, you }: { s: GameState; t: TableState; you: string }) {
  const id = t.game, picks = de.games[id].picks, aid = useSettings((x) => x.colorAid);
  const [pick, setPick] = useState(-1), [step, setStep] = useState<BetStep>("10"), [sure, setSure] = useState(false);
  const mine = t.bets.filter((b) => b.pid === you), locked = s.lockUntil > s.now;
  const blocked = id === "crabs" ? mine.some((b) => b.pick === pick) : mine.length > 0;
  const cap = locked ? Math.floor(s.money * ITEMS.lockRatio) : s.money;
  const amount = betAmount(step, s.money), possible = amount > 0 && amount <= cap;
  const single = id === "blackjack" || id === "chests" || id === "slots";
  const ready = possible && !blocked && (!picks.length || pick >= 0);
  const place = () => {
    if (!ready) return;
    if (step === "all" && !sure) { setSure(true); return; }
    send({ t: "bet", table: id, step, ...(pick >= 0 ? { pick } : {}) }); setSure(false);
  };
  if (s.timeLeft <= 0) return <p className="ab-say">{de.table.closed}</p>;
  if (id === "allin" && t.used) return <p className="ab-say">{de.table.usedUp}</p>;
  if (s.money <= 0 && !mine.length) return <p className="ab-say">{de.table.noMoney}</p>;
  return (
    <>
      {picks.length > 0 && <div className={`ab-picks ab-picks-${picks.length}`} role="radiogroup" aria-label={de.table.chooseFirst}>
        {picks.map((p, i) => (
          <button key={p} type="button" role="radio" aria-checked={pick === i} className="ab-pick" onClick={() => { game.sound?.play("click"); setPick(i); setSure(false); }}>
            <span className="ab-pick-dot" style={{ background: PICK_COLORS[id]![i] }}>{aid && <Shape n={i} size={16} />}</span><b>{p}</b><small>{PICK_FACTOR[id]![i]}</small>
          </button>))}
      </div>}
      <div className="ab-steps" role="radiogroup" aria-label={de.table.bet}>
        {BET_STEPS.map((b) => { const v = betAmount(b, s.money), ok = v > 0 && v <= cap; return (
          <button key={b} type="button" role="radio" aria-checked={step === b} disabled={!ok} className={`ab-chip ab-chip-${b}`} onClick={() => { game.sound?.play("chips", null, { gain: 0.5 }); setStep(b); setSure(false); }}>
            <b>{b === "quarter" ? de.table.quarter : b === "all" ? de.table.all : b}</b>{(b === "quarter" || b === "all") && <small>{money(v)}</small>}
          </button>); })}
      </div>
      <Btn kind="main" className="ab-place" data-testid="place" disabled={!ready} onClick={place}>
        {sure ? de.table.confirmAll : picks.length && pick < 0 ? de.table.chooseFirst : blocked ? fmt(de.table.yourBet, { amount: mine.reduce((p, b) => p + b.amount, 0) }) : `${de.table.place}: ${money(amount)}`}
      </Btn>
      {locked && <p className="ab-small">{de.table.lockHint}</p>}
      {single && s.players.length > 1 && <p className="ab-small">{de.table.spectate}</p>}
    </>
  );
}

function Running({ s, t, you }: { s: GameState; t: TableState; you: string }) {
  const mine = t.bets.find((b) => b.pid === you), left = useSeconds(t.until), name = (id?: string) => s.players.find((p) => p.id === id)?.name ?? "";
  const act = (a: "cashout" | "hit" | "stand" | "open" | "pass" | "leave" | "press") => send({ t: "act", table: t.game, a });
  const turn = t.turn === you, awake = s.players.filter((p) => !p.asleep).length;
  switch (t.game) {
    case "boiler":
      if (!mine) return <p className="ab-say">{de.table.spectate}</p>;
      if (mine.out) return <p className="ab-say ab-good">{fmt(de.table.out, { m: factor(mine.out) })}</p>;
      return <Btn kind="main" className="ab-huge" data-testid="cashout" onClick={() => act("cashout")}><LiveMultiplier start={t.startedAt} text={de.table.cashout} /></Btn>;
    case "chests": {
      const n = t.opened ?? 0;
      if (!turn) return <p className="ab-say">{fmt(de.table.turn, { name: name(t.turn) })}</p>;
      return <>
        <p className="ab-say">{de.table.yourTurn}, {left} s. {n < 5 && fmt(de.table.nextChest, { m: factor(CHESTS.factors[n]) })}</p>
        <div className="ab-row"><Btn kind="main" onClick={() => act("open")}>{de.table.open}</Btn>{n > 0 && <Btn kind="brass" onClick={() => act("leave")}>{fmt(de.table.leave, { m: factor(CHESTS.factors[n - 1]) })}</Btn>}{awake > 1 && <Btn onClick={() => act("pass")}>{de.table.pass}</Btn>}</div>
      </>;
    }
    case "blackjack":
      return <><Hands t={t} />{turn ? <div className="ab-row"><Btn kind="main" onClick={() => act("hit")}>{de.table.hit}</Btn><Btn kind="brass" onClick={() => act("stand")}>{de.table.stand}</Btn></div> : <p className="ab-say">{fmt(de.table.turn, { name: name(t.turn) })}</p>}</>;
    case "allin": {
      if (t.result !== undefined) return <p className="ab-say">{de.table.running}</p>;
      const done = t.pressed?.includes(you);
      return <Btn kind="main" className="ab-huge ab-alarm" data-testid="press" disabled={done} onClick={() => act("press")}>{done ? fmt(de.table.pressed, { a: t.pressed!.length, b: awake }) : de.table.press}</Btn>;
    }
    case "crabs": return <><MyBets t={t} you={you} /><Btn onClick={() => act("press")}>{de.table.feed}</Btn></>;
    case "cannon": return <><p className="ab-say">{fmt(de.table.volunteer, { name: name(t.turn) })}</p><MyBets t={t} you={you} /></>;
    default: return <><p className="ab-say">{de.table.running}</p><MyBets t={t} you={you} /></>;
  }
}
function Hands({ t }: { t: TableState }) {
  return (
    <div className="ab-hands">
      <div><small>{de.table.dealer}{t.state === "show" && t.dealer ? `: ${fmt(de.table.handValue, { n: value(t.dealer) })}` : ""}</small><p>{(t.dealer ?? []).map((c, i) => <Card key={i} c={c} />)}{t.state === "running" && <span className="ab-card ab-hidden" />}</p></div>
      <div><small>{de.table.you}: {fmt(de.table.handValue, { n: value(t.hand ?? []) })}</small><p>{(t.hand ?? []).map((c, i) => <Card key={i} c={c} />)}</p></div>
    </div>
  );
}
function MyBets({ t, you }: { t: TableState; you: string }) {
  const mine = t.bets.filter((b) => b.pid === you), picks = de.games[t.game].picks;
  if (!mine.length) return <p className="ab-small">{de.table.spectate}</p>;
  return <p className="ab-small">{mine.map((b) => `${picks[b.pick] ? `${picks[b.pick]}: ` : ""}${money(b.amount)}`).join(", ")}</p>;
}
function Outcome({ t, you }: { t: TableState; you: string }) {
  const mine = t.bets.filter((b) => b.pid === you);
  const paid = (b: { amount: number; pick: number; out?: number }) => {
    switch (t.game) {
      case "boiler": return b.amount * (b.out ?? 0);
      case "cannon": { const f = t.result!, k = f === 0 || f === 12 ? 2 : f < 12 ? (f % 2 ? 0 : 1) : f % 2 ? 1 : 0; return b.pick === k ? b.amount * [2.1, 2.1, 12][k] : 0; }
      case "crabs": return b.pick === t.result ? b.amount * [2.8, 3.9, 5.4, 7.5, 10.8][b.pick] : 0;
      case "dice": { const n = (t.dice ?? []).reduce((p, c) => p + c, 0), k = n < 28 ? 0 : n > 28 ? 1 : 2; return b.pick === k ? b.amount * [2.1, 2.1, 12][k] : 0; }
      case "allin": return t.result === 1 ? b.amount * 2.2 : 0;
      default: return b.amount * Math.max(0, t.result ?? 0);
    }
  };
  const bet = mine.reduce((p, b) => p + b.amount, 0), got = Math.floor(mine.reduce((p, b) => p + paid(b), 0));
  return <>{t.game === "blackjack" && <Hands t={t} />}{mine.length > 0 && <p className={`ab-say ${got > bet ? "ab-good" : got < bet ? "ab-bad" : ""}`} data-testid="outcome">{got > 0 ? fmt(de.table.won, { amount: got }) : fmt(de.table.lost, { amount: bet })}</p>}</>;
}

export function TablePanel() {
  const { state: s, table, you } = useUi();
  const [odds, setOdds] = useState(false);
  const t = s?.tables.find((x) => x.id === table), left = useSeconds(t?.state === "betting" ? t.until : 0);
  useEffect(() => setOdds(false), [table]);
  if (!s || !t || !table) return null;
  const g = de.games[t.game], others = t.bets.filter((b) => b.pid !== you), happy = s.happyGame === t.game && s.happyUntil > s.now;
  return (
    <Plate className="ab-table" label={g.name}>
      <header><GameIcon id={t.game} size={34} /><h2>{g.name}</h2><Btn kind="quiet" className="ab-x" aria-label={de.table.close} onClick={() => game.world?.closeTable()}><Icon n="close" size={24} /></Btn></header>
      <p className="ab-rule">{g.rule}</p>
      {happy && <p className="ab-happy">{fmt(de.hud.happy, { game: "+10 %" })}</p>}
      {t.flooded && t.state === "idle" ? <p className="ab-say">{de.table.flooded}</p>
        : t.state === "idle" || (t.state === "betting" && t.game !== "allin") ? <Betting key={t.game} s={s} t={t} you={you} />
        : t.state === "betting" ? <p className="ab-say ab-prep">{fmt(de.table.prepare, { n: left })}</p>
        : t.state === "running" ? <Running s={s} t={t} you={you} /> : <Outcome t={t} you={you} />}
      {t.state === "betting" && t.game !== "allin" && <p className="ab-small" role="timer">{fmt(de.table.betting, { n: left })}</p>}
      {others.length > 0 && <ul className="ab-others">{others.map((b, i) => { const p = s.players.find((x) => x.id === b.pid); return p ? <li key={i}><Dot color={p.color} size={14} /><span style={{ color: COLORS[p.color] === "#5B5F97" ? "#B9BCE8" : undefined }}>{p.name}</span><b>{money(b.amount)}{g.picks[b.pick] ? `, ${g.picks[b.pick]}` : ""}{b.out ? `, ×${factor(b.out)}` : ""}</b></li> : null; })}</ul>}
      <details className="ab-odds" open={odds} onToggle={(e) => setOdds((e.target as HTMLDetailsElement).open)}><summary>{de.table.odds}</summary><ul>{g.odds.map((o) => <li key={o}>{o}</li>)}</ul></details>
    </Plate>
  );
}
